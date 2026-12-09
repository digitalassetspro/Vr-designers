import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  GOOGLE_SHEETS_WEBHOOK_URL,
  formatWithIndiaCode,
  sanitizeQuotationPayload,
  validateQuotationPayload,
} from './src/lib/bookingValidation.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Confined server-side directory for persisting validated quotation leads
const DATA_DIR = path.resolve(process.cwd(), 'data');
const ENQUIRIES_FILE = path.resolve(DATA_DIR, 'site-visit-enquiries.jsonl');

// Strict allowlist for Google Apps Script webhook hosts (prevents SSRF)
const ALLOWED_APPS_SCRIPT_HOSTS = new Set([
  'script.google.com',
  'script.googleusercontent.com',
]);

// Verified public Apps Script Web App endpoint for the VR Designers Leads Sheet
const VERIFIED_APPS_SCRIPT_URL = GOOGLE_SHEETS_WEBHOOK_URL;

// Basic in-memory sliding window rate limit per client IP
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 15;
const rateLimitMap = new Map<string, number[]>();

function isRateLimited(ipKey: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ipKey) ?? [];
  const recent = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    rateLimitMap.set(ipKey, recent);
    return true;
  }
  recent.push(now);
  rateLimitMap.set(ipKey, recent);
  return false;
}

function createBookingReference(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `VR-${y}${m}${d}-${suffix}`;
}

function parseAllowedGoogleScriptUrl(raw: string, base?: URL): URL {
  const parsed = base ? new URL(raw, base) : new URL(raw);
  if (parsed.protocol !== 'https:') {
    throw new Error('Google Apps Script URL must use https.');
  }
  if (!ALLOWED_APPS_SCRIPT_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error(`Disallowed host for Apps Script webhook: ${parsed.hostname}`);
  }
  return parsed;
}

function getCandidateAppsScriptUrls(): URL[] {
  const candidates: URL[] = [];
  const envRaw = process.env.GOOGLE_SHEETS_APPS_SCRIPT_URL?.trim();
  if (envRaw) {
    try {
      candidates.push(parseAllowedGoogleScriptUrl(envRaw));
    } catch {
      // Ignore malformed env URL and fall back to verified endpoint
    }
  }
  const verified = parseAllowedGoogleScriptUrl(VERIFIED_APPS_SCRIPT_URL);
  if (!candidates.some((u) => u.toString() === verified.toString())) {
    candidates.push(verified);
  }
  return candidates;
}

async function persistEnquiryLocally(record: Record<string, unknown>): Promise<void> {
  if (!ENQUIRIES_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path configuration');
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.appendFile(ENQUIRIES_FILE, `${JSON.stringify(record)}\n`, 'utf8');
}

async function forwardLeadToGoogleSheet(
  appsScriptUrl: URL,
  payload: {
    referenceId: string;
    submittedAt: string;
    fullName: string;
    phoneNumber: string;
    plotSizeRange: string;
    plotLocation: string;
    constructionBudget: string;
    planningToStart: string;
    sourceNote: string;
  },
): Promise<{ synced: boolean; reason?: string }> {
  if (appsScriptUrl.pathname.endsWith('/dev')) {
    return {
      synced: false,
      reason:
        'Configured URL uses /dev (test deployment). Deploy as a Web App and use the /exec URL.',
    };
  }

  let currentUrl = appsScriptUrl;
  let method: 'POST' | 'GET' = 'POST';
  const serializedBody = JSON.stringify(payload);

  // Google Apps Script executes doPost() and responds with 302 to script.googleusercontent.com.
  // Follow allowlisted redirects manually, switching POST -> GET on 301/302/303 cleanly.
  for (let hop = 0; hop < 4; hop += 1) {
    const headers: Record<string, string> = {
      Accept: 'application/json, text/plain, */*',
    };
    if (method === 'POST') {
      headers['Content-Type'] = 'text/plain;charset=utf-8';
    }

    const res = await fetch(currentUrl.toString(), {
      method,
      headers,
      body: method === 'POST' ? serializedBody : undefined,
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) {
        return { synced: false, reason: `Redirect (${res.status}) missing Location header.` };
      }

      const nextUrl = new URL(location, currentUrl);
      if (nextUrl.hostname.toLowerCase() === 'accounts.google.com') {
        return {
          synced: false,
          reason:
            'Apps Script redirected to Google Sign-In. Redeploy Web App with "Execute as: Me" and "Who has access: Anyone".',
        };
      }

      currentUrl = parseAllowedGoogleScriptUrl(nextUrl.toString());
      if (res.status === 301 || res.status === 302 || res.status === 303) {
        method = 'GET';
      }
      continue;
    }

    if (res.status === 401 || res.status === 403) {
      return {
        synced: false,
        reason:
          'Google Apps Script returned 403 Forbidden. Check deployment settings: "Execute as: Me", "Who has access: Anyone", and ensure the /exec URL is used.',
      };
    }

    if (!res.ok) {
      return {
        synced: false,
        reason: `Google Apps Script responded with HTTP ${res.status}.`,
      };
    }

    const text = await res.text().catch(() => '');
    const trimmed = text.trim();
    if (!trimmed.startsWith('{')) {
      return {
        synced: false,
        reason: 'Google Apps Script returned an unexpected non-JSON response.',
      };
    }

    try {
      const parsed = JSON.parse(trimmed) as { ok?: boolean; error?: string };
      if (parsed.ok !== true) {
        return {
          synced: false,
          reason: parsed.error || 'Google Apps Script reported an execution error.',
        };
      }
    } catch {
      return {
        synced: false,
        reason: 'Could not parse JSON confirmation from Google Apps Script.',
      };
    }

    return { synced: true };
  }

  return { synced: false, reason: 'Exceeded maximum redirect hops to Google Apps Script.' };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Restrict JSON body size to protect against payload abuse
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/site-visit', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        message: 'Too many requests from this device. Please wait a few minutes and try again.',
      });
      return;
    }

    const quotation = sanitizeQuotationPayload(req.body);
    const { valid, errors } = validateQuotationPayload(quotation);

    if (!valid) {
      res.status(400).json({
        ok: false,
        message: 'Please review the highlighted fields and correct any errors.',
        fieldErrors: errors,
      });
      return;
    }

    const referenceId = createBookingReference();
    const receivedAt = new Date().toISOString();
    const submittedAtIst = new Date(receivedAt).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const formattedPhone = formatWithIndiaCode(quotation.phoneNumber);

    const record = {
      referenceId,
      receivedAt,
      submittedAt: submittedAtIst,
      fullName: quotation.fullName,
      phoneNumber: formattedPhone,
      plotSizeRange: quotation.plotSizeRange,
      plotLocation: quotation.plotLocation,
      constructionBudget: quotation.constructionBudget,
      planningToStart: quotation.planningToStart,
      sourceNote: quotation.sourceNote || 'Website Instant Quotation Form',
    };

    try {
      // 1. Always save a verified server-side backup copy
      await persistEnquiryLocally(record);
    } catch (err) {
      console.error('Local enquiry persistence failed:', err instanceof Error ? err.message : err);
      res.status(500).json({
        ok: false,
        message:
          'Unable to save your quotation request right now. Please retry or contact us directly on WhatsApp.',
      });
      return;
    }

    // 2. Forward to backend Google Sheet via Apps Script.
    let sheetSynced = false;
    try {
      const candidateUrls = getCandidateAppsScriptUrls();
      for (const candidateUrl of candidateUrls) {
        const result = await forwardLeadToGoogleSheet(candidateUrl, record);
        if (result.synced) {
          sheetSynced = true;
          break;
        }
        console.warn(
          `[Google Sheets Sync Attempt Skipped for ${referenceId}]: ${result.reason}`,
        );
      }
    } catch (err) {
      console.warn(
        `[Google Sheets Sync Warning for ${referenceId}]:`,
        err instanceof Error ? err.message : err,
      );
    }

    res.status(201).json({
      ok: true,
      referenceId,
      receivedAt,
      sheetSynced,
      quotation: {
        ...quotation,
        formattedPhone,
      },
    });
  });

  // Ensure malformed JSON or unexpected errors on /api/* always return JSON rather than HTML
  app.use('/api', (err: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
    console.error('API route error:', err instanceof Error ? err.message : err);
    if (!res.headersSent) {
      res.status(400).json({
        ok: false,
        message: 'Invalid request received. Please check your details and try again.',
      });
    }
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VR Designers server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VR Designers server:', err);
  process.exit(1);
});

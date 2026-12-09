import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  CalendarDays,
  Check,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  CONSTRUCTION_BUDGET_OPTIONS,
  GOOGLE_SHEETS_WEBHOOK_URL,
  PLOT_SIZE_RANGES,
  START_TIMELINE_OPTIONS,
  type ConstructionBudgetOption,
  type QuotationFieldErrors,
  type QuotationFormData,
  type QuotationSubmissionError,
  type QuotationSubmissionSuccess,
  formatWithIndiaCode,
  normalizeIndianPhone,
  sanitizeQuotationPayload,
  validateQuotationPayload,
} from '../lib/bookingValidation';
import { buildWhatsAppUrl } from '../data/siteContent';

export interface QuotationPrefill {
  constructionBudget?: ConstructionBudgetOption;
  sourceNote?: string;
  token: number;
}

interface SiteVisitFormSectionProps {
  prefill?: QuotationPrefill | null;
  highlightToken?: number;
}

const INITIAL_FORM_STATE: QuotationFormData = {
  fullName: '',
  phoneNumber: '',
  plotSizeRange: '',
  plotLocation: '',
  constructionBudget: '',
  planningToStart: '',
  sourceNote: '',
};

const TOOLTIP_LOCK_SECONDS = 6;

export function SiteVisitFormSection({
  prefill,
  highlightToken = 0,
}: SiteVisitFormSectionProps) {
  const [formData, setFormData] = useState<QuotationFormData>(INITIAL_FORM_STATE);
  const [fieldErrors, setFieldErrors] = useState<QuotationFieldErrors>({});
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<QuotationSubmissionSuccess | null>(null);
  const formCardRef = useRef<HTMLDivElement | null>(null);

  // Redirect visual cue state: idle -> attention (animated red) -> engaged (encouraging green)
  const [highlightState, setHighlightState] = useState<'idle' | 'attention' | 'engaged'>('idle');
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipFading, setTooltipFading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TOOLTIP_LOCK_SECONDS);

  // Apply prefill from Construction or Interior package CTAs
  useEffect(() => {
    if (!prefill) {
      return;
    }
    setConfirmation(null);
    setSubmitStatus('idle');
    setServerError(null);
    setFormData((prev) => ({
      ...prev,
      constructionBudget: prefill.constructionBudget ?? prev.constructionBudget,
      sourceNote: prefill.sourceNote ?? prev.sourceNote,
    }));
  }, [prefill]);

  // Trigger animated red border + 6-second guided tooltip on any Get Quotation CTA redirect
  useEffect(() => {
    if (!highlightToken) {
      return;
    }
    setHighlightState('attention');
    setTooltipVisible(true);
    setTooltipFading(false);
    setSecondsLeft(TOOLTIP_LOCK_SECONDS);
  }, [highlightToken]);

  // 6-second countdown timer unlocking the exit button + smooth auto fade-away
  useEffect(() => {
    if (!tooltipVisible) {
      return;
    }

    if (secondsLeft > 0) {
      const tick = window.setTimeout(() => {
        setSecondsLeft((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => window.clearTimeout(tick);
    }

    const startFade = window.setTimeout(() => {
      setTooltipFading(true);
    }, 1400);

    const hideCompletely = window.setTimeout(() => {
      setTooltipVisible(false);
      setTooltipFading(false);
    }, 1900);

    return () => {
      window.clearTimeout(startFade);
      window.clearTimeout(hideCompletely);
    };
  }, [tooltipVisible, secondsLeft]);

  // Once user catches the clue (focuses/interacts with form), switch red highlighter to encouraging green
  const handleUserCaughtClue = () => {
    if (highlightState === 'attention') {
      setHighlightState('engaged');
      setTooltipVisible(false);
      setTooltipFading(false);
    }
  };

  const handleDismissTooltip = () => {
    if (secondsLeft > 0) {
      return;
    }
    setTooltipFading(true);
    window.setTimeout(() => {
      setTooltipVisible(false);
      setTooltipFading(false);
    }, 220);
  };

  const updateField = <K extends keyof QuotationFormData>(
    key: K,
    value: QuotationFormData[K],
  ) => {
    handleUserCaughtClue();
    setFormData((prev) => ({
      ...prev,
      [key]: key === 'phoneNumber' ? normalizeIndianPhone(String(value)) : value,
    }));

    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const createClientReferenceId = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const bytes = new Uint8Array(2);
    window.crypto.getRandomValues(bytes);
    const suffix = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
    return `VR-${y}${m}${d}-${suffix}`;
  };

  const submitDirectlyToGoogleSheet = async (
    prepared: QuotationFormData,
    existingRefId?: string,
    existingReceivedAt?: string,
  ): Promise<QuotationSubmissionSuccess> => {
    const referenceId = existingRefId || createClientReferenceId();
    const receivedAt = existingReceivedAt || new Date().toISOString();
    const submittedAt = new Date(receivedAt).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const formattedPhone = formatWithIndiaCode(prepared.phoneNumber);

    const record = {
      referenceId,
      receivedAt,
      submittedAt,
      fullName: prepared.fullName,
      phoneNumber: formattedPhone,
      plotSizeRange: prepared.plotSizeRange,
      plotLocation: prepared.plotLocation,
      constructionBudget: prepared.constructionBudget,
      planningToStart: prepared.planningToStart,
      sourceNote: prepared.sourceNote || 'Website Instant Quotation Form',
    };

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 16000);

    try {
      const sheetRes = await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(record),
        signal: controller.signal,
      });

      if (!sheetRes.ok) {
        throw new Error(`Sheet webhook responded with status ${sheetRes.status}`);
      }

      const text = await sheetRes.text().catch(() => '');
      const trimmed = text.trim();
      if (!trimmed.startsWith('{')) {
        throw new Error('Unexpected non-JSON response from Google Sheet webhook');
      }
      const parsed = JSON.parse(trimmed) as { ok?: boolean; error?: string };
      if (parsed.ok !== true) {
        throw new Error(parsed.error || 'Google Sheet storage failed');
      }

      return {
        ok: true,
        referenceId,
        receivedAt,
        sheetSynced: true,
        quotation: {
          ...prepared,
          formattedPhone,
        },
      };
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const completeSubmissionSuccess = (result: QuotationSubmissionSuccess) => {
    setConfirmation(result);
    setSubmitStatus('success');
    setHighlightState('engaged');
    setTooltipVisible(false);
    window.requestAnimationFrame(() => {
      formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const prepared = sanitizeQuotationPayload(formData);
    const validation = validateQuotationPayload(prepared);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setSubmitStatus('idle');
      return;
    }

    setFieldErrors({});
    setSubmitStatus('submitting');

    let fallbackRefId: string | undefined;
    let fallbackReceivedAt: string | undefined;

    // 1. Primary path: submit via Express backend (/api/site-visit)
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 18000);
      const response = await fetch('/api/site-visit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(prepared),
        signal: controller.signal,
      }).finally(() => window.clearTimeout(timeoutId));

      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? ((await response.json().catch(() => null)) as
            | QuotationSubmissionSuccess
            | QuotationSubmissionError
            | null)
        : null;

      // Handle genuine server validation or rate-limit errors immediately
      if (payload && !payload.ok && (response.status === 400 || response.status === 429)) {
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setServerError(payload.message);
        setSubmitStatus('error');
        return;
      }

      // Backend saved AND confirmed Google Sheet sync
      if (response.ok && payload && payload.ok && payload.sheetSynced) {
        completeSubmissionSuccess(payload);
        return;
      }

      // Backend saved locally, but Google Sheet sync didn't confirm -> preserve refId for direct sync
      if (response.ok && payload && payload.ok) {
        fallbackRefId = payload.referenceId;
        fallbackReceivedAt = payload.receivedAt;
      }
    } catch {
      // Backend unavailable (e.g. static preview or transient restart) -> continue to direct Google Sheet sync
    }

    // 2. Resilient fallback: submit directly to the integrated Google Apps Script Web App
    try {
      const sheetResult = await submitDirectlyToGoogleSheet(
        prepared,
        fallbackRefId,
        fallbackReceivedAt,
      );
      completeSubmissionSuccess(sheetResult);
    } catch {
      setServerError(
        'We could not save your quotation request to our sheet right now. Please try again in a moment or reach us directly on WhatsApp.',
      );
      setSubmitStatus('error');
    }
  };

  const handleSubmitAnother = () => {
    setFormData(INITIAL_FORM_STATE);
    setFieldErrors({});
    setServerError(null);
    setConfirmation(null);
    setSubmitStatus('idle');
    setHighlightState('idle');
  };

  const buildFollowUpMessage = (
    quotation: QuotationFormData & { formattedPhone?: string },
    referenceId?: string,
  ) => {
    const phoneDisplay =
      quotation.formattedPhone ||
      (quotation.phoneNumber ? `+91 ${quotation.phoneNumber}` : 'Not provided');
    const lines = [
      'Hello VR Designers,',
      referenceId
        ? `I requested an Instant Quotation (Ref: ${referenceId}).`
        : 'I would like to request an Instant Quotation for Home Construction.',
      `Full Name: ${quotation.fullName || 'Not provided'}`,
      `Phone Number: ${phoneDisplay}`,
      `Plot Size Range: ${quotation.plotSizeRange || 'Not specified'}`,
      `Plot Located At: ${quotation.plotLocation || 'Not provided'}`,
      `Construction Budget: ${quotation.constructionBudget || 'Not specified'}`,
      `Planning to Start: ${quotation.planningToStart || 'Not specified'}`,
      quotation.sourceNote ? `Note: ${quotation.sourceNote}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const inputBaseClass =
    'mt-1.5 block w-full rounded-lg border bg-[#FFFFFF] px-3.5 py-2.5 text-[0.94rem] text-[#061B3A] placeholder:text-[#061B3A]/40 transition-colors focus:outline-none focus:ring-2 focus:ring-[#D9A52E]/40 focus:border-[#061B3A]';

  const borderFrameClass =
    highlightState === 'attention'
      ? 'form-border-attention p-[3px] rounded-[18px]'
      : highlightState === 'engaged'
        ? 'form-border-engaged p-[2.5px] rounded-[18px]'
        : 'p-[1px] rounded-[17px] bg-[#D9A52E]/45';

  const progressPercent = Math.max(0, (secondsLeft / TOOLTIP_LOCK_SECONDS) * 100);

  return (
    <section
      id="site-visit-form"
      className="bg-[#FAF7F0] py-16 sm:py-22 lg:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Architectural Guidance Column */}
          <div className="lg:col-span-4">
            <p className="text-[0.85rem] font-semibold tracking-[0.04em] text-[#9A7012]">
              Instant Quotation &amp; Free Consultation
            </p>
            <h2 className="mt-2.5 font-display text-[clamp(2rem,3.4vw,2.8rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B3A]">
              Let&apos;s Build Your Dream Home
            </h2>
            <p className="mt-4 text-[1rem] leading-[1.65] text-[#061B3A]/78">
              Share your plot and budget details to receive a tailored home construction quotation
              starting from <strong className="font-semibold text-[#061B3A]">₹1859/sq.ft</strong>.
            </p>

            {/* Structured What Happens Next */}
            <div className="mt-7 rounded-2xl border border-[#D9A52E]/35 bg-[#061B3A] p-6 sm:p-7 text-[#FAF7F0]">
              <h3 className="font-display text-base font-semibold text-[#D9A52E]">
                How Your Instant Quotation Works
              </h3>
              <ol className="mt-5 space-y-4 text-sm leading-relaxed text-[#FAF7F0]/85">
                <li className="flex gap-3.5">
                  <span className="font-display text-xs font-bold tabular-nums text-[#D9A52E] pt-0.5">
                    01
                  </span>
                  <span>
                    Fill in your 6 quick project details — plot size, location in Chennai, budget,
                    and start timeline.
                  </span>
                </li>
                <li className="flex gap-3.5">
                  <span className="font-display text-xs font-bold tabular-nums text-[#D9A52E] pt-0.5">
                    02
                  </span>
                  <span>
                    Our project engineer prepares a clear, phase-wise quotation tailored to your
                    preferred brands and Vastu layout.
                  </span>
                </li>
                <li className="flex gap-3.5">
                  <span className="font-display text-xs font-bold tabular-nums text-[#D9A52E] pt-0.5">
                    03
                  </span>
                  <span>
                    Get instant follow-up on phone or WhatsApp and schedule your free site visit at
                    your convenience.
                  </span>
                </li>
              </ol>

              <div className="mt-6 border-t border-white/15 pt-5 flex items-center gap-2.5 text-xs text-[#FAF7F0]/75">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#D9A52E]" aria-hidden="true" />
                <span>Your details remain confidential and are used solely for your project quotation.</span>
              </div>
            </div>
          </div>

          {/* Right Interactive Quotation Form Card */}
          <div className="lg:col-span-8">
            {/* Compact Responsive Animated Guided Tooltip on CTA Redirect */}
            {tooltipVisible && (
              <div
                role="status"
                aria-live="polite"
                className={`vr-tooltip-animate relative mb-3.5 transition-opacity duration-300 ${
                  tooltipFading ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#B91C1C] px-4 py-3 text-[#FAF7F0] shadow-lg">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#FAF7F0]">
                        <ArrowDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
                      </span>
                      <p className="font-display text-[0.88rem] sm:text-[0.95rem] font-semibold leading-snug tracking-[-0.01em]">
                        Please Share Details to Get Instant Quotation
                      </p>
                    </div>

                    {/* Small Exit Button unlocked after 6-second countdown */}
                    <button
                      type="button"
                      onClick={handleDismissTooltip}
                      disabled={secondsLeft > 0}
                      aria-label={
                        secondsLeft > 0
                          ? `Close unlocks in ${secondsLeft} seconds`
                          : 'Close tooltip'
                      }
                      title={
                        secondsLeft > 0
                          ? `Exit unlocks in ${secondsLeft}s`
                          : 'Close'
                      }
                      className={`inline-flex h-7 min-w-[2.25rem] shrink-0 items-center justify-center gap-1 rounded-md px-2 text-xs font-bold tabular-nums transition-all ${
                        secondsLeft > 0
                          ? 'bg-black/25 text-white/85 cursor-not-allowed'
                          : 'bg-white text-[#991B1B] hover:bg-[#FAF7F0] shadow-xs'
                      }`}
                    >
                      {secondsLeft > 0 ? (
                        <span>{secondsLeft}s</span>
                      ) : (
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* Smooth 6-second timer progress bar */}
                  <div
                    aria-hidden="true"
                    className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-white/20"
                  >
                    <div
                      className="h-full rounded-full bg-[#FDE68A] transition-[width] duration-1000 ease-linear"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Downward Tooltip Pointer */}
                <div
                  aria-hidden="true"
                  className="mx-auto h-0 w-0 border-x-[8px] border-t-[8px] border-x-transparent border-t-[#DC2626]"
                />
              </div>
            )}

            {/* Animated Border Frame: Red (Attention) -> Green (User Engaged) -> Gold (Idle) */}
            <div ref={formCardRef} className={`transition-all duration-300 ${borderFrameClass}`}>
              <div
                onFocusCapture={handleUserCaughtClue}
                className="rounded-2xl bg-[#FFFFFF] p-5 sm:p-8 shadow-sm"
              >
                {/* Encouraging Green Confirmation Cue when user starts interacting */}
                {highlightState === 'engaged' && submitStatus !== 'success' && (
                  <div className="mb-5 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span>You&apos;re in the right place — share your 6 details below for your instant quotation.</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setHighlightState('idle')}
                      aria-label="Dismiss indicator"
                      className="text-emerald-700/75 hover:text-emerald-900 p-0.5"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {submitStatus === 'success' && confirmation ? (
                  <div className="py-3" role="status" aria-live="polite">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-[#FAF7F0] shadow-xs">
                        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-emerald-700">
                          Submitted &amp; Recorded Successfully
                        </p>
                        <h3 className="mt-1 font-display text-2xl sm:text-[1.7rem] font-bold text-[#061B3A]">
                          Thank You, {confirmation.quotation.fullName}!
                        </h3>
                        <p className="mt-2 text-[0.95rem] leading-relaxed text-[#061B3A]/78">
                          Your quotation enquiry has been successfully submitted and saved. Our
                          Chennai construction specialist will contact you shortly with your
                          personalised home construction estimate.
                        </p>
                      </div>
                    </div>

                    {/* Submitted Details Summary */}
                    <div className="mt-6 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DEC9] pb-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                          <Check className="h-3.5 w-3.5 text-emerald-700" strokeWidth={2.5} aria-hidden="true" />
                          <span>Quotation Reference</span>
                        </span>
                        <span className="font-display text-base font-bold tabular-nums text-[#061B3A]">
                          {confirmation.referenceId}
                        </span>
                      </div>

                      <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-xs text-[#061B3A]/60">Phone Number</dt>
                          <dd className="font-semibold tabular-nums text-[#061B3A]">
                            {confirmation.quotation.formattedPhone}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#061B3A]/60">Plot Size Range</dt>
                          <dd className="font-semibold text-[#061B3A]">
                            {confirmation.quotation.plotSizeRange}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#061B3A]/60">Plot Located At</dt>
                          <dd className="font-semibold text-[#061B3A]">
                            {confirmation.quotation.plotLocation}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#061B3A]/60">Construction Budget</dt>
                          <dd className="font-semibold text-[#061B3A]">
                            {confirmation.quotation.constructionBudget}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-xs text-[#061B3A]/60">
                            Planning to Start Construction
                          </dt>
                          <dd className="font-semibold text-[#061B3A]">
                            {confirmation.quotation.planningToStart}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* WhatsApp Follow-Up & Reset Actions */}
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <a
                        href={buildWhatsAppUrl(
                          buildFollowUpMessage(confirmation.quotation, confirmation.referenceId),
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cta-navy-shimmer inline-flex items-center justify-center gap-2.5 rounded-lg px-6 py-3.5 text-sm font-semibold text-[#FAF7F0] whitespace-nowrap"
                      >
                        <MessageCircle className="h-4 w-4 text-[#D9A52E]" aria-hidden="true" />
                        <span>Follow Up on WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleSubmitAnother}
                        className="inline-flex items-center justify-center rounded-lg border border-[#061B3A]/20 px-5 py-3.5 text-sm font-semibold text-[#061B3A] hover:border-[#D9A52E] transition-colors whitespace-nowrap"
                      >
                        Submit Another Enquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    {serverError && (
                      <div
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3.5 text-sm text-red-900"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                          aria-hidden="true"
                        />
                        <div className="space-y-2">
                          <p className="font-medium">{serverError}</p>
                          <a
                            href={buildWhatsAppUrl(buildFollowUpMessage(formData))}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#061B3A] underline underline-offset-2 hover:text-[#9A7012]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Send quotation request via WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
                      {/* 1. Full Name */}
                      <div>
                        <label
                          htmlFor="vr-fullName"
                          className="block text-xs font-semibold text-[#061B3A]"
                        >
                          Full Name <span className="text-red-700" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="vr-fullName"
                          name="fullName"
                          type="text"
                          required
                          autoComplete="name"
                          placeholder="Enter your full name"
                          value={formData.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          aria-invalid={Boolean(fieldErrors.fullName)}
                          aria-describedby={fieldErrors.fullName ? 'vr-fullName-err' : undefined}
                          className={`${inputBaseClass} ${
                            fieldErrors.fullName ? 'border-red-600' : 'border-[#D8D0BC]'
                          }`}
                        />
                        {fieldErrors.fullName && (
                          <p id="vr-fullName-err" className="mt-1 text-xs font-medium text-red-700">
                            {fieldErrors.fullName}
                          </p>
                        )}
                      </div>

                      {/* 2. Phone Number with default country code +91 */}
                      <div>
                        <label
                          htmlFor="vr-phoneNumber"
                          className="block text-xs font-semibold text-[#061B3A]"
                        >
                          Phone Number <span className="text-red-700" aria-hidden="true">*</span>
                        </label>
                        <div
                          className={`mt-1.5 flex overflow-hidden rounded-lg border bg-[#FFFFFF] transition-colors focus-within:ring-2 focus-within:ring-[#D9A52E]/40 focus-within:border-[#061B3A] ${
                            fieldErrors.phoneNumber ? 'border-red-600' : 'border-[#D8D0BC]'
                          }`}
                        >
                          <span
                            aria-label="Country code India +91"
                            className="inline-flex items-center border-r border-[#E5DEC9] bg-[#FAF7F0] px-3 text-sm font-bold tabular-nums text-[#061B3A] select-none shrink-0"
                          >
                            +91
                          </span>
                          <input
                            id="vr-phoneNumber"
                            name="phoneNumber"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            required
                            autoComplete="tel-national"
                            placeholder="10-digit mobile number"
                            value={formData.phoneNumber}
                            onChange={(e) => updateField('phoneNumber', e.target.value)}
                            aria-invalid={Boolean(fieldErrors.phoneNumber)}
                            aria-describedby={
                              fieldErrors.phoneNumber ? 'vr-phoneNumber-err' : undefined
                            }
                            className="block w-full bg-transparent px-3.5 py-2.5 text-[0.94rem] tabular-nums text-[#061B3A] placeholder:text-[#061B3A]/40 focus:outline-none"
                          />
                        </div>
                        {fieldErrors.phoneNumber && (
                          <p
                            id="vr-phoneNumber-err"
                            className="mt-1 text-xs font-medium text-red-700"
                          >
                            {fieldErrors.phoneNumber}
                          </p>
                        )}
                      </div>

                      {/* 3. Plot Size Range */}
                      <div>
                        <label
                          htmlFor="vr-plotSizeRange"
                          className="block text-xs font-semibold text-[#061B3A]"
                        >
                          Plot Size Range <span className="text-red-700" aria-hidden="true">*</span>
                        </label>
                        <select
                          id="vr-plotSizeRange"
                          name="plotSizeRange"
                          required
                          value={formData.plotSizeRange}
                          onChange={(e) =>
                            updateField(
                              'plotSizeRange',
                              e.target.value as QuotationFormData['plotSizeRange'],
                            )
                          }
                          aria-invalid={Boolean(fieldErrors.plotSizeRange)}
                          aria-describedby={
                            fieldErrors.plotSizeRange ? 'vr-plotSizeRange-err' : undefined
                          }
                          className={`${inputBaseClass} ${
                            fieldErrors.plotSizeRange ? 'border-red-600' : 'border-[#D8D0BC]'
                          }`}
                        >
                          <option value="">Select plot size range</option>
                          {PLOT_SIZE_RANGES.map((range) => (
                            <option key={range} value={range}>
                              {range}
                            </option>
                          ))}
                        </select>
                        {fieldErrors.plotSizeRange && (
                          <p
                            id="vr-plotSizeRange-err"
                            className="mt-1 text-xs font-medium text-red-700"
                          >
                            {fieldErrors.plotSizeRange}
                          </p>
                        )}
                      </div>

                      {/* 4. Plot Located at */}
                      <div>
                        <label
                          htmlFor="vr-plotLocation"
                          className="block text-xs font-semibold text-[#061B3A]"
                        >
                          Plot Located at <span className="text-red-700" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="vr-plotLocation"
                          name="plotLocation"
                          type="text"
                          required
                          placeholder="e.g., OMR, Velachery, Porur, Tambaram"
                          value={formData.plotLocation}
                          onChange={(e) => updateField('plotLocation', e.target.value)}
                          aria-invalid={Boolean(fieldErrors.plotLocation)}
                          aria-describedby={
                            fieldErrors.plotLocation ? 'vr-plotLocation-err' : undefined
                          }
                          className={`${inputBaseClass} ${
                            fieldErrors.plotLocation ? 'border-red-600' : 'border-[#D8D0BC]'
                          }`}
                        />
                        {fieldErrors.plotLocation && (
                          <p
                            id="vr-plotLocation-err"
                            className="mt-1 text-xs font-medium text-red-700"
                          >
                            {fieldErrors.plotLocation}
                          </p>
                        )}
                      </div>

                      {/* 5. Construction Budget */}
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="vr-constructionBudget"
                          className="block text-xs font-semibold text-[#061B3A]"
                        >
                          Construction Budget <span className="text-red-700" aria-hidden="true">*</span>
                        </label>
                        <select
                          id="vr-constructionBudget"
                          name="constructionBudget"
                          required
                          value={formData.constructionBudget}
                          onChange={(e) =>
                            updateField(
                              'constructionBudget',
                              e.target.value as QuotationFormData['constructionBudget'],
                            )
                          }
                          aria-invalid={Boolean(fieldErrors.constructionBudget)}
                          aria-describedby={
                            fieldErrors.constructionBudget
                              ? 'vr-constructionBudget-err'
                              : undefined
                          }
                          className={`${inputBaseClass} ${
                            fieldErrors.constructionBudget ? 'border-red-600' : 'border-[#D8D0BC]'
                          }`}
                        >
                          <option value="">Select expected construction budget</option>
                          {CONSTRUCTION_BUDGET_OPTIONS.map((budget) => (
                            <option key={budget} value={budget}>
                              {budget}
                            </option>
                          ))}
                        </select>
                        {fieldErrors.constructionBudget && (
                          <p
                            id="vr-constructionBudget-err"
                            className="mt-1 text-xs font-medium text-red-700"
                          >
                            {fieldErrors.constructionBudget}
                          </p>
                        )}
                      </div>

                      {/* 6. Planning to start construction ? */}
                      <div className="sm:col-span-2">
                        <fieldset>
                          <legend className="block text-xs font-semibold text-[#061B3A]">
                            Planning to start construction ?{' '}
                            <span className="text-red-700" aria-hidden="true">*</span>
                          </legend>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {START_TIMELINE_OPTIONS.map((option) => {
                              const selected = formData.planningToStart === option;
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  onClick={() => updateField('planningToStart', option)}
                                  aria-pressed={selected}
                                  className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-[0.84rem] font-medium transition-all ${
                                    selected
                                      ? 'border-[#061B3A] bg-[#061B3A] text-[#FAF7F0] shadow-xs'
                                      : 'border-[#D8D0BC] bg-[#FAF7F0]/60 text-[#061B3A] hover:border-[#D9A52E] hover:bg-[#FAF7F0]'
                                  }`}
                                >
                                  <span className="leading-snug">{option}</span>
                                  {selected && (
                                    <Check
                                      className="h-4 w-4 shrink-0 text-[#D9A52E]"
                                      strokeWidth={2.5}
                                      aria-hidden="true"
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          {fieldErrors.planningToStart && (
                            <p className="mt-1.5 text-xs font-medium text-red-700">
                              {fieldErrors.planningToStart}
                            </p>
                          )}
                        </fieldset>
                      </div>
                    </div>

                    {/* Submit Action */}
                    <div className="mt-7 flex flex-col gap-4 border-t border-[#E5DEC9] pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p className="inline-flex items-center gap-2 text-xs text-[#061B3A]/70">
                        <CalendarDays
                          className="h-4 w-4 shrink-0 text-[#9A7012]"
                          aria-hidden="true"
                        />
                        <span>Zero obligation instant quotation &amp; free site visit.</span>
                      </p>

                      <button
                        type="submit"
                        disabled={submitStatus === 'submitting'}
                        className="cta-gold-shimmer inline-flex items-center justify-center gap-2.5 rounded-lg px-7 py-3.5 text-sm font-bold tracking-[0.02em] text-[#061B3A] disabled:opacity-65 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061B3A]"
                      >
                        {submitStatus === 'submitting' ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>SUBMITTING…</span>
                          </>
                        ) : (
                          <span>Get Instant Quotation</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

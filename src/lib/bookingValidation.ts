export const PLOT_SIZE_RANGES = [
  'Below 800 Sq.ft.',
  '800 – 1,200 Sq.ft.',
  '1,200 – 1,800 Sq.ft.',
  '1,800 – 2,400 Sq.ft.',
  '2,400 – 3,600 Sq.ft.',
  'Above 3,600 Sq.ft.',
] as const;

export const CONSTRUCTION_BUDGET_OPTIONS = [
  '₹15 Lakhs – ₹25 Lakhs',
  '₹25 Lakhs – ₹40 Lakhs',
  '₹40 Lakhs – ₹60 Lakhs',
  '₹60 Lakhs – ₹1 Crore',
  'Above ₹1 Crore',
  '2 BHK Interiors (₹3,00,000)',
  '3 BHK Interiors (₹5,00,000)',
] as const;

export const START_TIMELINE_OPTIONS = [
  'Immediately (Within 1 Month)',
  'Within 1 – 3 Months',
  'Within 3 – 6 Months',
  'After 6 Months',
  'Just Exploring / Planning Stage',
] as const;

export type PlotSizeRange = (typeof PLOT_SIZE_RANGES)[number];
export type ConstructionBudgetOption = (typeof CONSTRUCTION_BUDGET_OPTIONS)[number];
export type StartTimelineOption = (typeof START_TIMELINE_OPTIONS)[number];

export interface QuotationFormData {
  fullName: string;
  phoneNumber: string;
  plotSizeRange: PlotSizeRange | '';
  plotLocation: string;
  constructionBudget: ConstructionBudgetOption | '';
  planningToStart: StartTimelineOption | '';
  sourceNote?: string;
}

export type QuotationFieldErrors = Partial<Record<keyof QuotationFormData, string>>;

export const GOOGLE_SHEETS_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbwmwR-JNDHgKmWlAoT-yAKESwOiU1NFo1M_T9mhgbMjAJgMj8dSck5flARKJaOs9gJK/exec';

export interface QuotationSubmissionSuccess {
  ok: true;
  referenceId: string;
  receivedAt: string;
  sheetSynced?: boolean;
  quotation: QuotationFormData & { formattedPhone: string };
}

export interface QuotationSubmissionError {
  ok: false;
  message: string;
  fieldErrors?: QuotationFieldErrors;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function formatWithIndiaCode(raw: string): string {
  const digits = normalizeIndianPhone(raw);
  return digits ? `+91 ${digits}` : '+91';
}

export function isValidMobileNumber(raw: string): boolean {
  const normalized = normalizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLength);
}

export function sanitizeQuotationPayload(input: unknown): QuotationFormData {
  const obj = typeof input === 'object' && input !== null ? (input as Record<string, unknown>) : {};
  const plotSizeRaw = cleanString(obj.plotSizeRange, 60);
  const budgetRaw = cleanString(obj.constructionBudget, 60);
  const timelineRaw = cleanString(obj.planningToStart, 60);

  return {
    fullName: cleanString(obj.fullName, 100),
    phoneNumber: normalizeIndianPhone(cleanString(obj.phoneNumber, 20)),
    plotSizeRange: (PLOT_SIZE_RANGES as readonly string[]).includes(plotSizeRaw)
      ? (plotSizeRaw as PlotSizeRange)
      : '',
    plotLocation: cleanString(obj.plotLocation, 140),
    constructionBudget: (CONSTRUCTION_BUDGET_OPTIONS as readonly string[]).includes(budgetRaw)
      ? (budgetRaw as ConstructionBudgetOption)
      : '',
    planningToStart: (START_TIMELINE_OPTIONS as readonly string[]).includes(timelineRaw)
      ? (timelineRaw as StartTimelineOption)
      : '',
    sourceNote: cleanString(obj.sourceNote, 200),
  };
}

export function validateQuotationPayload(
  data: QuotationFormData,
): { valid: boolean; errors: QuotationFieldErrors } {
  const errors: QuotationFieldErrors = {};

  if (data.fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!data.phoneNumber) {
    errors.phoneNumber = 'Please enter your 10-digit phone number.';
  } else if (!isValidMobileNumber(data.phoneNumber)) {
    errors.phoneNumber = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
  }

  if (!data.plotSizeRange) {
    errors.plotSizeRange = 'Please select your plot size range.';
  }

  if (data.plotLocation.length < 2) {
    errors.plotLocation = 'Please enter where your plot is located (area or locality).';
  }

  if (!data.constructionBudget) {
    errors.constructionBudget = 'Please select your expected construction budget.';
  }

  if (!data.planningToStart) {
    errors.planningToStart = 'Please let us know when you plan to start construction.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

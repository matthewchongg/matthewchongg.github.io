/**
 * Security utilities for validating environment-driven URLs and email addresses.
 * Prevents javascript:/data: URI injection and mailto header injection.
 */

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function sanitizeExternalUrl(
  rawUrl: string | undefined,
  fallback: string
): string {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeEmail(
  rawEmail: string | undefined,
  fallback: string
): string {
  if (!rawEmail || typeof rawEmail !== 'string') return fallback;
  const cleaned = rawEmail.replace(/[\r\n]/g, '').trim();
  return EMAIL_REGEX.test(cleaned) ? cleaned : fallback;
}

export function stripControlChars(value: string, maxLength: number): string {
  return value.replace(/[\r\n\t\x00-\x1F\x7F]+/g, ' ').trim().slice(0, maxLength);
}

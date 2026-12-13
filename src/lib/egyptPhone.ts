/**
 * Egyptian mobile → "+201XXXXXXXXX", or null if invalid.
 * Accepts 01X…, 1X…, 201X…, +201X…, 00201X…, with spaces/dashes and Arabic digits.
 */
export function normalizeEgyptPhone(raw: string): string | null {
  const digits = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-().]/g, '')
    .replace(/^\+/, '')
    .replace(/^00/, '');
  let local: string;
  if (/^201[0125]\d{8}$/.test(digits)) local = digits.slice(2);
  else if (/^01[0125]\d{8}$/.test(digits)) local = digits.slice(1);
  else if (/^1[0125]\d{8}$/.test(digits)) local = digits;
  else return null;
  return `+20${local}`;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

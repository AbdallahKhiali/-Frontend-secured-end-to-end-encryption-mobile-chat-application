// Normalisation des numéros au format E.164 (ex: +48612345678).
// ⚠️ Sans librairie type libphonenumber, on fait du best-effort :
//    adapte DEFAULT_COUNTRY_CODE à ton pays pour le matching local.
export const DEFAULT_COUNTRY_CODE = '+48';

const E164 = /^\+[1-9]\d{6,14}$/;

export function normalizePhone(raw, cc = DEFAULT_COUNTRY_CODE) {
  if (!raw) return null;
  let s = String(raw).trim();
  let intl = false;
  if (s.startsWith('+')) {
    intl = true;
  } else if (s.startsWith('00')) {
    intl = true;
    s = s.slice(2);
  }
  const digits = s.replace(/\D/g, '');
  if (!digits) return null;

  let e164;
  if (intl) e164 = `+${digits}`;
  else if (digits.startsWith('0')) e164 = cc + digits.slice(1);
  else e164 = cc + digits;

  return E164.test(e164) ? e164 : null;
}

export function isValidE164(value) {
  return E164.test(value || '');
}

import { sodium } from './primitives';

// SHA-256 (hex) d'un numéro normalisé E.164 — identique au calcul serveur,
// utilisé pour apparier les contacts sans envoyer les numéros en clair.
export async function hashPhone(e164) {
  const s = await sodium();
  return s.to_hex(s.crypto_hash_sha256(s.from_string(e164)));
}

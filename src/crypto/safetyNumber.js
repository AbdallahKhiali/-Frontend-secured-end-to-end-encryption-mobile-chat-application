import { sodium, unb64, concat } from './primitives';

// Safety Number façon Signal :
// - fingerprint par utilisateur = 5200 itérations de SHA-512 sur
//   (version || identityKey || stableId), puis 30 chiffres (6 blocs de 5).
// - safety number = concaténation TRIÉE des deux fingerprints -> identique
//   des deux côtés (60 chiffres, affichés en 12 groupes de 5).
const ITERATIONS = 5200;

function chunk5(hash, offset) {
  let v = 0;
  for (let i = 0; i < 5; i += 1) v = v * 256 + hash[offset + i];
  return String(v % 100000).padStart(5, '0');
}

async function fingerprint(s, identityKeyB64, stableId) {
  const ik = unb64(s, identityKeyB64);
  const version = new Uint8Array([0, 0]);
  const stable = s.from_string(String(stableId));
  let hash = concat(version, ik, stable);
  for (let i = 0; i < ITERATIONS; i += 1) {
    hash = s.crypto_hash_sha512(concat(hash, ik));
  }
  let digits = '';
  for (const off of [0, 5, 10, 15, 20, 25]) digits += chunk5(hash, off);
  return digits; // 30 chiffres
}

/**
 * Calcule le Safety Number partagé entre l'utilisateur local et le pair.
 * Le résultat est déterministe et identique sur les deux appareils.
 * @returns {{ raw: string, display: string }}
 */
export async function computeSafetyNumber({
  localIdentityKey,
  localId,
  remoteIdentityKey,
  remoteId,
}) {
  const s = await sodium();
  const a = await fingerprint(s, localIdentityKey, localId);
  const b = await fingerprint(s, remoteIdentityKey, remoteId);
  const raw = a < b ? a + b : b + a; // tri déterministe
  const display = raw.match(/.{1,5}/g).join(' ');
  return { raw, display };
}

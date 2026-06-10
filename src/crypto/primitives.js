import { getSodium } from './sodium';

// Primitives bas niveau partagées par X3DH et le Double Ratchet.
// Toute la logique a été validée en isolation (banc d'essai Node).

export async function sodium() {
  return getSodium();
}

export function b64(s, u8) {
  return s.to_base64(u8, s.base64_variants.ORIGINAL);
}
export function unb64(s, t) {
  return s.from_base64(t, s.base64_variants.ORIGINAL);
}
export function strBytes(s, t) {
  return s.from_string(t);
}
export function concat(...arrs) {
  const len = arrs.reduce((a, x) => a + x.length, 0);
  const out = new Uint8Array(len);
  let o = 0;
  for (const a of arrs) {
    out.set(a, o);
    o += a.length;
  }
  return out;
}

// HMAC-SHA256 (clé 32 octets -> 32 octets)
export function hmac(s, key, data) {
  return s.crypto_auth_hmacsha256(data, key);
}

// HKDF-SHA256 (extract + expand)
export function hkdf(s, ikm, salt, info, length) {
  const realSalt = salt || new Uint8Array(32);
  const prk = hmac(s, realSalt, ikm);
  let prev = new Uint8Array(0);
  let total = new Uint8Array(0);
  let counter = 1;
  while (total.length < length) {
    prev = hmac(s, prk, concat(prev, info, new Uint8Array([counter])));
    total = concat(total, prev);
    counter += 1;
  }
  return total.slice(0, length);
}

// Diffie-Hellman X25519
export function dh(s, priv, pub) {
  return s.crypto_scalarmult(priv, pub);
}
export function genDH(s) {
  const kp = s.crypto_box_keypair();
  return { pub: kp.publicKey, priv: kp.privateKey };
}

// Identité Ed25519 (signe les prekeys ; convertie en Curve25519 pour les DH)
export function genIdentity(s) {
  const kp = s.crypto_sign_keypair();
  return { pub: kp.publicKey, priv: kp.privateKey };
}
export function idCurvePub(s, edpk) {
  return s.crypto_sign_ed25519_pk_to_curve25519(edpk);
}
export function idCurvePriv(s, edsk) {
  return s.crypto_sign_ed25519_sk_to_curve25519(edsk);
}
export function sign(s, edsk, msg) {
  return s.crypto_sign_detached(msg, edsk);
}
export function verify(s, edpk, sig, msg) {
  return s.crypto_sign_verify_detached(sig, msg, edpk);
}

// KDF du Double Ratchet
export function kdfRK(s, rk, dhOut) {
  const out = hkdf(s, dhOut, rk, strBytes(s, 'DR_RootKey'), 64);
  return { rk: out.slice(0, 32), ck: out.slice(32, 64) };
}
export function kdfCK(s, ck) {
  const mk = hmac(s, ck, new Uint8Array([0x01]));
  const nck = hmac(s, ck, new Uint8Array([0x02]));
  return { ck: nck, mk };
}
function msgKey(s, mk) {
  const out = hkdf(s, mk, new Uint8Array(32), strBytes(s, 'DR_MsgKey'), 56);
  return { key: out.slice(0, 32), nonce: out.slice(32, 56) };
}
export function aeadEncrypt(s, mk, plaintext, ad) {
  const { key, nonce } = msgKey(s, mk);
  return s.crypto_aead_xchacha20poly1305_ietf_encrypt(plaintext, ad, null, nonce, key);
}
export function aeadDecrypt(s, mk, ciphertext, ad) {
  const { key, nonce } = msgKey(s, mk);
  return s.crypto_aead_xchacha20poly1305_ietf_decrypt(null, ciphertext, ad, nonce, key);
}

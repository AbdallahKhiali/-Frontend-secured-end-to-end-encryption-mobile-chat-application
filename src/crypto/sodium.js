import _sodium from 'libsodium-wrappers-sumo';

// Build "sumo" = API libsodium complète (HMAC-SHA256, HKDF, conversion
// Ed25519<->Curve25519...) requise par le Signal Protocol.
// Initialisation asynchrone (asm.js sous Hermes) exposée via une promesse.
let ready = null;

export async function getSodium() {
  if (!ready) {
    ready = _sodium.ready.then(() => _sodium);
  }
  return ready;
}

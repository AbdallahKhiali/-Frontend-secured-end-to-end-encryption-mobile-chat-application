import {
  sodium,
  b64,
  unb64,
  strBytes,
  concat,
  hkdf,
  dh,
  genDH,
  idCurvePub,
  idCurvePriv,
  sign,
  verify,
} from './primitives';

const INFO = 'MyApp_X3DH';

function sk(s, km) {
  const F = new Uint8Array(32).fill(0xff); // préfixe X3DH pour Curve25519
  return hkdf(s, concat(F, km), new Uint8Array(32), strBytes(s, INFO), 32);
}

/**
 * Côté INITIATEUR (Alice). Prend le bundle de prekeys du destinataire
 * (clés en base64) et produit le secret racine + l'éphémère à transmettre.
 *
 * bundle = {
 *   identityKey,                       // Ed25519 pub (b64)
 *   signedPreKey: { keyId, publicKey, signature }, // X25519 pub + sig Ed25519 (b64)
 *   oneTimePreKey: { keyId, publicKey } | null,     // X25519 pub (b64)
 * }
 * identity = { pub, priv } (Uint8Array Ed25519)
 */
export async function x3dhInitiator(identity, bundle) {
  const s = await sodium();
  const ikB = unb64(s, bundle.identityKey);
  const spkPub = unb64(s, bundle.signedPreKey.publicKey);
  const spkSig = unb64(s, bundle.signedPreKey.signature);

  if (!verify(s, ikB, spkSig, spkPub)) {
    throw new Error('Signature de la signed prekey invalide');
  }

  const EK = genDH(s);
  const DH1 = dh(s, idCurvePriv(s, identity.priv), spkPub);
  const DH2 = dh(s, EK.priv, idCurvePub(s, ikB));
  const DH3 = dh(s, EK.priv, spkPub);
  let km = concat(DH1, DH2, DH3);

  let oneTimePreKeyId = null;
  if (bundle.oneTimePreKey) {
    km = concat(km, dh(s, EK.priv, unb64(s, bundle.oneTimePreKey.publicKey)));
    oneTimePreKeyId = bundle.oneTimePreKey.keyId;
  }

  return {
    SK: sk(s, km),
    ephemeralPublicKey: b64(s, EK.pub),
    AD: concat(identity.pub, ikB), // associated data X3DH
    signedPreKeyId: bundle.signedPreKey.keyId,
    oneTimePreKeyId,
    signedPreKeyPublicKey: bundle.signedPreKey.publicKey, // sert d'init au ratchet
  };
}

/**
 * Côté RÉPONDEUR (Bob). Reçoit les éléments X3DH dans le message "prekey"
 * et reconstruit le même secret racine.
 *
 * identity = { pub, priv } Ed25519 (Bob)
 * spk = { pub, priv } X25519 (sa signed prekey)
 * opk = { pub, priv } X25519 | null (sa one-time prekey si utilisée)
 * prekeyInfo = { identityKey, ephemeralKey } (b64, ceux d'Alice)
 */
export async function x3dhResponder(identity, spk, opk, prekeyInfo) {
  const s = await sodium();
  const ikA = unb64(s, prekeyInfo.identityKey);
  const ekA = unb64(s, prekeyInfo.ephemeralKey);

  const DH1 = dh(s, spk.priv, idCurvePub(s, ikA));
  const DH2 = dh(s, idCurvePriv(s, identity.priv), ekA);
  const DH3 = dh(s, spk.priv, ekA);
  let km = concat(DH1, DH2, DH3);
  if (opk) km = concat(km, dh(s, opk.priv, ekA));

  return {
    SK: sk(s, km),
    AD: concat(ikA, identity.pub),
  };
}

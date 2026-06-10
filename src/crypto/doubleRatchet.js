import {
  sodium,
  b64,
  unb64,
  strBytes,
  concat,
  dh,
  genDH,
  kdfRK,
  kdfCK,
  aeadEncrypt,
  aeadDecrypt,
} from './primitives';

const MAX_SKIP = 1000;

// L'état d'une session est conservé en Uint8Array en mémoire ; la
// (dé)sérialisation pour le stockage est gérée par serialize/deserialize.

/** Initialise la session côté Alice (initiatrice), après X3DH. */
export async function initAlice(SK, bobSignedPreKeyPubB64, AD) {
  const s = await sodium();
  const bobSPK = unb64(s, bobSignedPreKeyPubB64);
  const DHs = genDH(s);
  const { rk, ck } = kdfRK(s, SK, dh(s, DHs.priv, bobSPK));
  return {
    DHs,
    DHr: bobSPK,
    RK: rk,
    CKs: ck,
    CKr: null,
    Ns: 0,
    Nr: 0,
    PN: 0,
    SKIP: {},
    AD,
  };
}

/**
 * Initialise la session côté Bob (répondeur), après X3DH.
 * bobSPK = { pub, priv } (sa signed prekey, qui sert de clé ratchet initiale).
 */
export async function initBob(SK, bobSPK, AD) {
  return {
    DHs: { pub: bobSPK.pub, priv: bobSPK.priv },
    DHr: null,
    RK: SK,
    CKs: null,
    CKr: null,
    Ns: 0,
    Nr: 0,
    PN: 0,
    SKIP: {},
    AD,
  };
}

function adFor(s, state, header) {
  return concat(state.AD, strBytes(s, JSON.stringify(header)));
}

/** Chiffre un message ; renvoie { header, ciphertext } (ciphertext en b64). */
export async function ratchetEncrypt(state, plaintext) {
  const s = await sodium();
  const { ck, mk } = kdfCK(s, state.CKs);
  state.CKs = ck;
  const header = { dh: b64(s, state.DHs.pub), pn: state.PN, n: state.Ns };
  state.Ns += 1;
  const ct = aeadEncrypt(s, mk, strBytes(s, plaintext), adFor(s, state, header));
  return { header, ciphertext: b64(s, ct) };
}

function trySkipped(s, state, header, ct) {
  const key = `${header.dh}:${header.n}`;
  if (state.SKIP[key]) {
    const mk = unb64(s, state.SKIP[key]);
    delete state.SKIP[key];
    return aeadDecrypt(s, mk, ct, adFor(s, state, header));
  }
  return null;
}

function skipMessageKeys(s, state, until) {
  if (state.CKr === null) return;
  if (state.Nr + MAX_SKIP < until) throw new Error('Trop de messages sautés');
  while (state.Nr < until) {
    const { ck, mk } = kdfCK(s, state.CKr);
    state.CKr = ck;
    state.SKIP[`${b64(s, state.DHr)}:${state.Nr}`] = b64(s, mk);
    state.Nr += 1;
  }
}

function dhRatchet(s, state, header) {
  state.PN = state.Ns;
  state.Ns = 0;
  state.Nr = 0;
  state.DHr = unb64(s, header.dh);
  let r = kdfRK(s, state.RK, dh(s, state.DHs.priv, state.DHr));
  state.RK = r.rk;
  state.CKr = r.ck;
  state.DHs = genDH(s);
  r = kdfRK(s, state.RK, dh(s, state.DHs.priv, state.DHr));
  state.RK = r.rk;
  state.CKs = r.ck;
}

/** Déchiffre un message ; gère le ratchet DH et les messages en désordre. */
export async function ratchetDecrypt(state, header, ciphertextB64) {
  const s = await sodium();
  const ct = unb64(s, ciphertextB64);

  const skipped = trySkipped(s, state, header, ct);
  if (skipped !== null) return s.to_string(skipped);

  const dhrB64 = state.DHr ? b64(s, state.DHr) : null;
  if (dhrB64 !== header.dh) {
    skipMessageKeys(s, state, header.pn);
    dhRatchet(s, state, header);
  }
  skipMessageKeys(s, state, header.n);

  const { ck, mk } = kdfCK(s, state.CKr);
  state.CKr = ck;
  state.Nr += 1;
  const pt = aeadDecrypt(s, mk, ct, adFor(s, state, header));
  return s.to_string(pt);
}

// --- (Dé)sérialisation pour la persistance (Uint8Array <-> base64) ---
export async function serialize(state) {
  const s = await sodium();
  const enc = (u8) => (u8 ? b64(s, u8) : null);
  return JSON.stringify({
    DHs: { pub: enc(state.DHs.pub), priv: enc(state.DHs.priv) },
    DHr: enc(state.DHr),
    RK: enc(state.RK),
    CKs: enc(state.CKs),
    CKr: enc(state.CKr),
    Ns: state.Ns,
    Nr: state.Nr,
    PN: state.PN,
    SKIP: state.SKIP,
    AD: enc(state.AD),
  });
}

export async function deserialize(json) {
  const s = await sodium();
  const o = JSON.parse(json);
  const dec = (t) => (t ? unb64(s, t) : null);
  return {
    DHs: { pub: dec(o.DHs.pub), priv: dec(o.DHs.priv) },
    DHr: dec(o.DHr),
    RK: dec(o.RK),
    CKs: dec(o.CKs),
    CKr: dec(o.CKr),
    Ns: o.Ns,
    Nr: o.Nr,
    PN: o.PN,
    SKIP: o.SKIP || {},
    AD: dec(o.AD),
  };
}

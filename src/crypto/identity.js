import { saveItem, getItem } from '../utils/secureStore';
import { sodium, b64, unb64, genIdentity } from './primitives';

// Clé d'identité Ed25519 (long terme) + registrationId, par utilisateur.
// Stockées dans le stockage sécurisé du device (Keychain / Keystore).

const privKey = (uid) => `sig_id_priv_${uid}`;
const pubKey = (uid) => `sig_id_pub_${uid}`;
const regKey = (uid) => `sig_regid_${uid}`;

/** Charge (ou génère puis persiste) l'identité de l'utilisateur. */
export async function ensureIdentity(userId) {
  const s = await sodium();
  let priv = await getItem(privKey(userId));
  let pub = await getItem(pubKey(userId));
  let regRaw = await getItem(regKey(userId));

  if (!priv || !pub) {
    const id = genIdentity(s);
    priv = b64(s, id.priv);
    pub = b64(s, id.pub);
    await saveItem(privKey(userId), priv);
    await saveItem(pubKey(userId), pub);
  }
  if (!regRaw) {
    regRaw = String(1 + Math.floor(Math.random() * 16380)); // registrationId 14 bits
    await saveItem(regKey(userId), regRaw);
  }

  return {
    pub: unb64(s, pub),
    priv: unb64(s, priv),
    publicKeyB64: pub,
    registrationId: Number(regRaw),
  };
}

export async function getIdentity(userId) {
  const s = await sodium();
  const priv = await getItem(privKey(userId));
  const pub = await getItem(pubKey(userId));
  if (!priv || !pub) return null;
  return { pub: unb64(s, pub), priv: unb64(s, priv), publicKeyB64: pub };
}

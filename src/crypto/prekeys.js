import { saveItem, getItem } from '../utils/secureStore';
import { getJSON, setJSON } from './storage';
import { sodium, b64, unb64, genDH, sign } from './primitives';
import { ensureIdentity } from './identity';
import { publishBundleApi, replenishOneTimeKeysApi, oneTimeCountApi } from '../api/keys.api';

const ONE_TIME_BATCH = 20; // nb d'OPK générées par lot
const LOW_WATERMARK = 5; // seuil de réapprovisionnement

const spkKey = (uid) => `sig_spk_${uid}`; // signed prekey (b64) - secure store
const opksKey = (uid) => `sig_opks_${uid}`; // map keyId -> {pub,priv} (b64) - async
const counterKey = (uid) => `sig_keycounter_${uid}`; // prochain keyId - async

async function nextKeyId(userId) {
  const cur = (await getJSON(counterKey(userId), 1)) || 1;
  await setJSON(counterKey(userId), cur + 1);
  return cur;
}

/** Génère une signed prekey X25519 signée par l'identité Ed25519. */
async function generateSignedPreKey(s, identity, keyId) {
  const kp = genDH(s);
  const signature = sign(s, identity.priv, kp.pub);
  const record = {
    keyId,
    pub: b64(s, kp.pub),
    priv: b64(s, kp.priv),
    signature: b64(s, signature),
  };
  return record;
}

async function generateOneTimeKeys(s, userId, count) {
  const map = (await getJSON(opksKey(userId), {})) || {};
  const published = [];
  for (let i = 0; i < count; i += 1) {
    const keyId = await nextKeyId(userId);
    const kp = genDH(s);
    map[keyId] = { pub: b64(s, kp.pub), priv: b64(s, kp.priv) };
    published.push({ keyId, publicKey: map[keyId].pub });
  }
  await setJSON(opksKey(userId), map);
  return published;
}

/**
 * Génère (si besoin) identité + signed prekey + lot d'OPK, et publie le
 * bundle sur le serveur. À appeler après login.
 */
export async function generateAndPublishBundle(userId) {
  const s = await sodium();
  const identity = await ensureIdentity(userId);

  // Signed prekey : on en crée une si absente.
  let spk = await getItem(spkKey(userId));
  if (!spk) {
    const keyId = await nextKeyId(userId);
    const record = await generateSignedPreKey(s, identity, keyId);
    spk = JSON.stringify(record);
    await saveItem(spkKey(userId), spk);
  }
  const spkRecord = JSON.parse(spk);

  const oneTimePreKeys = await generateOneTimeKeys(s, userId, ONE_TIME_BATCH);

  await publishBundleApi({
    identityKey: identity.publicKeyB64,
    registrationId: identity.registrationId,
    signedPreKey: {
      keyId: spkRecord.keyId,
      publicKey: spkRecord.pub,
      signature: spkRecord.signature,
    },
    oneTimePreKeys,
  });
}

/** Récupère la signed prekey locale ({keyId, pub, priv} Uint8Array). */
export async function getSignedPreKey(userId) {
  const s = await sodium();
  const raw = await getItem(spkKey(userId));
  if (!raw) return null;
  const r = JSON.parse(raw);
  return { keyId: r.keyId, pub: unb64(s, r.pub), priv: unb64(s, r.priv) };
}

/** Récupère et CONSOMME une one-time prekey par son id (usage unique). */
export async function takeOneTimePreKey(userId, keyId) {
  if (keyId == null) return null;
  const s = await sodium();
  const map = (await getJSON(opksKey(userId), {})) || {};
  const rec = map[keyId];
  if (!rec) return null;
  delete map[keyId];
  await setJSON(opksKey(userId), map);
  return { pub: unb64(s, rec.pub), priv: unb64(s, rec.priv) };
}

/** Réapprovisionne le serveur en OPK si le stock est bas. */
export async function replenishIfNeeded(userId) {
  try {
    const { count } = await oneTimeCountApi();
    if (count > LOW_WATERMARK) return;
    const s = await sodium();
    const fresh = await generateOneTimeKeys(s, userId, ONE_TIME_BATCH);
    await replenishOneTimeKeysApi({ oneTimePreKeys: fresh });
  } catch (_err) {
    // non bloquant
  }
}

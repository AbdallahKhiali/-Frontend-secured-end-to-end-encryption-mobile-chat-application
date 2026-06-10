import { fetchBundleApi } from '../api/keys.api';
import { ensureIdentity } from './identity';
import { getSignedPreKey, takeOneTimePreKey } from './prekeys';
import { x3dhInitiator, x3dhResponder } from './x3dh';
import { initAlice, initBob, ratchetEncrypt, ratchetDecrypt } from './doubleRatchet';
import { loadSession, saveSession } from './sessionStore';

// Verrou par conversation : sérialise les opérations ratchet (l'état muté
// ne doit jamais être manipulé en parallèle, sous peine de désynchronisation).
const locks = {};
function withLock(conversationId, fn) {
  const prev = locks[conversationId] || Promise.resolve();
  const next = prev.then(fn, fn);
  locks[conversationId] = next.catch(() => {});
  return next;
}

/**
 * Chiffre un texte pour une conversation. Établit la session (X3DH initiateur)
 * au premier message. Renvoie l'enveloppe à transmettre au serveur.
 */
export async function encryptForConversation(userId, conversationId, peerUserId, plaintext) {
  return withLock(conversationId, async () => {
    let session = await loadSession(userId, conversationId);
    let prekey = null;

    if (!session) {
      const bundle = await fetchBundleApi(peerUserId);
      const identity = await ensureIdentity(userId);
      const init = await x3dhInitiator(identity, bundle);
      session = await initAlice(init.SK, init.signedPreKeyPublicKey, init.AD);
      prekey = {
        identityKey: identity.publicKeyB64,
        ephemeralKey: init.ephemeralPublicKey,
        signedPreKeyId: init.signedPreKeyId,
        oneTimePreKeyId: init.oneTimePreKeyId,
        registrationId: identity.registrationId,
      };
    }

    const { header, ciphertext } = await ratchetEncrypt(session, plaintext);
    await saveSession(userId, conversationId, session);

    return {
      messageType: prekey ? 'prekey' : 'normal',
      header,
      body: ciphertext,
      prekey,
    };
  });
}

/**
 * Déchiffre une enveloppe reçue. Établit la session (X3DH répondeur) si c'est
 * un message "prekey" et qu'aucune session n'existe encore.
 */
export async function decryptEnvelope(userId, conversationId, envelope) {
  return withLock(conversationId, async () => {
    let session = await loadSession(userId, conversationId);

    if (!session) {
      if (envelope.messageType !== 'prekey' || !envelope.prekey) {
        throw new Error('NO_SESSION');
      }
      const identity = await ensureIdentity(userId);
      const spk = await getSignedPreKey(userId);
      const opk = await takeOneTimePreKey(userId, envelope.prekey.oneTimePreKeyId);
      const resp = await x3dhResponder(identity, spk, opk, {
        identityKey: envelope.prekey.identityKey,
        ephemeralKey: envelope.prekey.ephemeralKey,
      });
      session = await initBob(resp.SK, spk, resp.AD);
    }

    const text = await ratchetDecrypt(session, envelope.header, envelope.body);
    await saveSession(userId, conversationId, session);
    return text;
  });
}

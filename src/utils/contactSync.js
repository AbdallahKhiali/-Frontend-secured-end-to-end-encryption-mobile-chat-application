import * as Contacts from 'expo-contacts';

import { normalizePhone } from './phone';
import { hashPhone } from '../crypto/phoneHash';
import { syncContactsApi } from '../api/contacts.api';

const MAX_ENTRIES = 5000;

/**
 * Lit le carnet d'adresses (avec permission), normalise + hash les numéros,
 * puis interroge le serveur pour ajouter automatiquement les contacts qui
 * utilisent l'app. Le serveur ne reçoit que des hashs.
 */
export async function runContactSync() {
  const { status } = await Contacts.requestPermissionsAsync();
  if (status !== 'granted') {
    const err = new Error('PERMISSION_DENIED');
    err.code = 'PERMISSION_DENIED';
    throw err;
  }

  const { data } = await Contacts.getContactsAsync({
    fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Name],
  });

  const entries = [];
  const seen = new Set();
  for (const c of data || []) {
    if (!c.phoneNumbers) continue;
    for (const p of c.phoneNumbers) {
      const e164 = normalizePhone(p.number);
      if (!e164 || seen.has(e164)) continue;
      seen.add(e164);
      // eslint-disable-next-line no-await-in-loop
      const hash = await hashPhone(e164);
      entries.push({ hash, name: c.name || undefined });
      if (entries.length >= MAX_ENTRIES) break;
    }
    if (entries.length >= MAX_ENTRIES) break;
  }

  if (entries.length === 0) return { added: 0, matched: [] };
  return syncContactsApi(entries);
}

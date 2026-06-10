import { useEffect, useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import {
  getVerificationApi,
  setVerifiedApi,
  setUnverifiedApi,
  getIdentityApi,
} from '../api/verification.api';
import { useAuthStore } from '../store/authStore';
import { ensureIdentity } from '../crypto/identity';
import { computeSafetyNumber } from '../crypto/safetyNumber';

/**
 * Charge le Safety Number partagé avec un pair + le statut de vérification.
 * Le calcul (5200 itérations SHA-512) est lancé une fois, en arrière-plan.
 */
export function useVerification(peerUserId) {
  const queryClient = useQueryClient();
  const meId = useAuthStore((s) => s.user?.id);

  const [safety, setSafety] = useState(null); // { raw, display }
  const [peerIdentityKey, setPeerIdentityKey] = useState(null);
  const [computing, setComputing] = useState(true);
  const [error, setError] = useState(null);

  const statusQuery = useQuery({
    queryKey: ['verification', peerUserId],
    queryFn: () => getVerificationApi(peerUserId),
    enabled: !!peerUserId,
  });

  useEffect(() => {
    let active = true;
    (async () => {
      setComputing(true);
      setError(null);
      try {
        const me = await ensureIdentity(meId);
        const peer = await getIdentityApi(peerUserId);
        const sn = await computeSafetyNumber({
          localIdentityKey: me.publicKeyB64,
          localId: meId,
          remoteIdentityKey: peer.identityKey,
          remoteId: peerUserId,
        });
        if (active) {
          setPeerIdentityKey(peer.identityKey);
          setSafety(sn);
        }
      } catch (_err) {
        if (active) setError('Impossible de calculer le Safety Number');
      } finally {
        if (active) setComputing(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [meId, peerUserId]);

  const verifyMutation = useMutation({
    mutationFn: () => setVerifiedApi(peerUserId, peerIdentityKey),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['verification', peerUserId] }),
  });
  const unverifyMutation = useMutation({
    mutationFn: () => setUnverifiedApi(peerUserId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['verification', peerUserId] }),
  });

  // Compare un Safety Number scanné (QR) au nôtre, puis valide si identique.
  const verifyFromScan = useCallback(
    (scannedRaw) => {
      if (!safety) return false;
      const ok = scannedRaw === safety.raw;
      if (ok) verifyMutation.mutate();
      return ok;
    },
    [safety, verifyMutation]
  );

  return {
    safety,
    computing,
    error,
    verified: statusQuery.data?.verified || false,
    verifiedStale:
      statusQuery.data?.verified &&
      peerIdentityKey &&
      statusQuery.data?.identityKey &&
      statusQuery.data.identityKey !== peerIdentityKey, // clé changée depuis !
    markVerified: verifyMutation.mutate,
    unverify: unverifyMutation.mutate,
    verifyFromScan,
  };
}

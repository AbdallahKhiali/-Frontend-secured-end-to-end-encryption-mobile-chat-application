import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView, Platform } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { CameraView, useCameraPermissions } from 'expo-camera';

import { useVerification } from '../hooks/useVerification';
import { colors, spacing, radius, typography, shadow } from '../theme';
import Button from '../components/Button';

export default function VerifyScreen({ route }) {
  const { peerUserId, title } = route.params || {};
  const {
    safety,
    computing,
    error,
    verified,
    verifiedStale,
    markVerified,
    unverify,
    verifyFromScan,
  } = useVerification(peerUserId);

  const [scanning, setScanning] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [handled, setHandled] = useState(false);

  const openScanner = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert('Caméra refusée', "Autorise l'accès caméra pour scanner le QR.");
        return;
      }
    }
    setHandled(false);
    setScanning(true);
  };

  const onScan = ({ data }) => {
    if (handled) return;
    setHandled(true);
    setScanning(false);
    const ok = verifyFromScan((data || '').trim());
    Alert.alert(
      ok ? '✅ Vérifié' : '❌ Non concordant',
      ok
        ? `Le Safety Number correspond. ${title || 'Ce contact'} est vérifié.`
        : "Les Safety Numbers ne correspondent PAS. Attention : possible interception (MITM).",
    );
  };

  if (computing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.hint}>Calcul du Safety Number…</Text>
      </View>
    );
  }
  if (error || !safety) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>{error || 'Safety Number indisponible'}</Text>
      </View>
    );
  }

  if (scanning) {
    return (
      <View style={styles.flex}>
        <CameraView
          style={styles.flex}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={onScan}
        />
        <TouchableOpacity style={styles.cancelScan} onPress={() => setScanning(false)}>
          <Text style={styles.cancelScanText}>Annuler le scan</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const ok = verified && !verifiedStale;

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View style={[styles.badge, ok ? styles.badgeOk : styles.badgeNo]}>
        <Text style={[styles.badgeText, { color: ok ? colors.successDark : colors.danger }]}>
          {verifiedStale ? '⚠️ Clé modifiée — à revérifier' : verified ? '✅ Contact vérifié' : '🔓 Non vérifié'}
        </Text>
      </View>

      <Text style={styles.subtitle}>
        Compare ce code avec {title || 'ton contact'} : il doit être identique sur les deux
        téléphones. Scanne son QR pour vérifier automatiquement.
      </Text>

      <View style={styles.qrCard}>
        <QRCode value={safety.raw} size={216} />
      </View>

      <Text style={styles.numberLabel}>SAFETY NUMBER</Text>
      <Text style={styles.number}>{safety.display}</Text>

      <View style={styles.actions}>
        <Button title="Scanner le QR du contact" onPress={openScanner} />
        <View style={{ height: spacing.sm }} />
        {verified ? (
          <Button title="Annuler la vérification" variant="secondary" onPress={() => unverify()} />
        ) : (
          <Button title="Marquer vérifié manuellement" variant="secondary" onPress={() => markVerified()} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.xl, alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.bg },
  hint: { marginTop: spacing.md, color: colors.textMuted },
  err: { color: colors.danger },
  badge: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill, marginBottom: spacing.lg },
  badgeOk: { backgroundColor: colors.successSoft },
  badgeNo: { backgroundColor: colors.dangerSoft },
  badgeText: { ...typography.bodyStrong },
  subtitle: { ...typography.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: spacing.xl, maxWidth: 320 },
  qrCard: {
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    marginBottom: spacing.xl,
    ...shadow.card,
  },
  numberLabel: { ...typography.caption, color: colors.textMuted, letterSpacing: 1, marginBottom: spacing.sm },
  number: {
    fontSize: 18,
    letterSpacing: 1,
    textAlign: 'center',
    color: colors.text,
    marginBottom: spacing.xl,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  actions: { alignSelf: 'stretch' },
  cancelScan: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  cancelScanText: { color: '#fff', fontWeight: '600' },
});

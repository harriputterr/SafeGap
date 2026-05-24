import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DriveCamera } from '../src/components/DriveCamera';
import { GapBars, SafetyBadge, StatCard } from '../src/components/SafetyUI';
import { Colors, Spacing } from '../src/constants/theme';
import { useVehicleSpeed } from '../src/hooks/useVehicleSpeed';
import { analyzeGap, safetyColor } from '../src/lib/safeDistance';

export default function DriveScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [estimatedGapMeters, setEstimatedGapMeters] = useState<number | null>(null);

  const { speedKmh, permissionGranted, error: speedError } = useVehicleSpeed(true);

  const analysis = useMemo(
    () => analyzeGap(speedKmh, estimatedGapMeters),
    [speedKmh, estimatedGapMeters],
  );

  const fillRatio = useMemo(() => {
    if (analysis.estimatedGapMeters == null) return 0;
    return analysis.estimatedGapMeters / analysis.requiredGapMeters;
  }, [analysis.estimatedGapMeters, analysis.requiredGapMeters]);

  const handleGapUpdate = useCallback((gap: number | null) => {
    setEstimatedGapMeters(gap);
  }, []);

  return (
    <View style={styles.container}>
      <DriveCamera active onGapUpdate={handleGapUpdate} />

      <View
        style={[
          styles.overlay,
          { paddingTop: insets.top + Spacing.sm, paddingBottom: insets.bottom + Spacing.sm },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.topBar}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Stop driving"
          >
            <Text style={styles.backButtonText}>← Stop</Text>
          </Pressable>
          <Text style={styles.brand}>
            <Text style={styles.brandSafe}>Safe</Text>
            <Text style={styles.brandGap}>Gap</Text>
          </Text>
          <View style={styles.backButtonSpacer} />
        </View>

        <View style={styles.centerContent} pointerEvents="none">
          <GapBars level={analysis.safetyLevel} fillRatio={fillRatio} />
        </View>

        <View style={styles.bottomPanel}>
          <SafetyBadge level={analysis.safetyLevel} message={analysis.message} />

          <View style={styles.statsRow}>
            <StatCard label="Your speed" value={String(speedKmh)} unit="km/h" />
            <StatCard
              label="Required gap"
              value={String(analysis.requiredGapMeters)}
              unit="m"
              accent={Colors.mint}
            />
            <StatCard
              label="Current gap"
              value={
                analysis.estimatedGapMeters != null
                  ? String(Math.round(analysis.estimatedGapMeters))
                  : '—'
              }
              unit="m"
              accent={safetyColor(analysis.safetyLevel)}
            />
          </View>

          {analysis.timeGapSeconds != null ? (
            <Text style={styles.timeGap}>
              Time gap: {analysis.timeGapSeconds.toFixed(1)}s
            </Text>
          ) : null}

          {!permissionGranted && speedError ? (
            <Text style={styles.errorText}>{speedError}</Text>
          ) : null}

          {analysis.estimatedGapMeters == null && speedKmh >= 5 ? (
            <Text style={styles.hintText}>
              Point camera at the vehicle ahead — gap detection activates once a lead vehicle is found.
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    backgroundColor: Colors.overlay,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backButtonSpacer: {
    width: 72,
  },
  backButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  brand: {
    fontSize: 20,
    fontWeight: '800',
  },
  brandSafe: {
    color: Colors.white,
  },
  brandGap: {
    color: Colors.mint,
  },
  centerContent: {
    alignItems: 'center',
  },
  bottomPanel: {
    gap: Spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  timeGap: {
    color: Colors.muted,
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
  errorText: {
    color: Colors.warning,
    fontSize: 13,
    textAlign: 'center',
  },
  hintText: {
    color: Colors.muted,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: Spacing.sm,
  },
});

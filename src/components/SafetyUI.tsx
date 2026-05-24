import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/theme';
import { SafetyLevel, safetyColor } from '../lib/safeDistance';

interface GapBarsProps {
  level: SafetyLevel;
  fillRatio: number;
}

export function GapBars({ level, fillRatio }: GapBarsProps) {
  const color = safetyColor(level);
  const clamped = Math.min(Math.max(fillRatio, 0), 1);

  const bars = [
    { width: 28, height: 6 },
    { width: 44, height: 8 },
    { width: 64, height: 10 },
  ];

  return (
    <View style={styles.container}>
      {bars.map((bar, index) => {
        const threshold = (index + 1) / bars.length;
        const active = clamped >= threshold * 0.5;

        return (
          <View
            key={index}
            style={[
              styles.bar,
              {
                width: bar.width,
                height: bar.height,
                backgroundColor: active ? color : 'rgba(255,255,255,0.25)',
              },
            ]}
          />
        );
      })}
    </View>
  );
}

interface SafetyBadgeProps {
  level: SafetyLevel;
  message: string;
}

export function SafetyBadge({ level, message }: SafetyBadgeProps) {
  const color = safetyColor(level);
  const label =
    level === 'safe'
      ? 'SAFE'
      : level === 'warning'
        ? 'CAUTION'
        : level === 'danger'
          ? 'TOO CLOSE'
          : 'SCANNING';

  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <View style={[styles.badgeDot, { backgroundColor: color }]} />
      <View>
        <Text style={[styles.badgeLabel, { color }]}>{label}</Text>
        <Text style={styles.badgeMessage}>{message}</Text>
      </View>
    </View>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  accent?: string;
}

export function StatCard({ label, value, unit, accent }: StatCardProps) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statRow}>
        <Text style={[styles.statValue, accent ? { color: accent } : null]}>
          {value}
        </Text>
        {unit ? <Text style={styles.statUnit}>{unit}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 6,
  },
  bar: {
    borderRadius: 3,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.overlay,
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  badgeDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  badgeLabel: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  badgeMessage: {
    color: Colors.white,
    fontSize: 13,
    marginTop: 2,
  },
  statCard: {
    backgroundColor: Colors.overlay,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 100,
  },
  statLabel: {
    color: Colors.muted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 4,
  },
  statValue: {
    color: Colors.white,
    fontSize: 28,
    fontWeight: '700',
  },
  statUnit: {
    color: Colors.muted,
    fontSize: 14,
    fontWeight: '500',
  },
});

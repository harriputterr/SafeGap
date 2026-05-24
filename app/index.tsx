import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '../src/constants/theme';
import { useDrivePermissions } from '../src/hooks/useDrivePermissions';

export default function WelcomeScreen() {
  const router = useRouter();
  const { requesting, error, requestAll } = useDrivePermissions();
  const [localError, setLocalError] = useState<string | null>(null);

  async function handleStartDriving() {
    setLocalError(null);
    const granted = await requestAll();
    if (granted) {
      router.push('/drive');
    }
  }

  const displayError = localError ?? error;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require('../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="SafeGap logo"
        />

        <Text style={styles.tagline}>
          Keep a safe gap from the vehicle ahead
        </Text>

        <View style={styles.features}>
          <FeatureRow
            emoji="📷"
            title="Live road scan"
            description="Camera runs continuously while mounted on your dashboard"
          />
          <FeatureRow
            emoji="⚡"
            title="Speed-aware"
            description="Adjusts the safe distance based on how fast you're driving"
          />
          <FeatureRow
            emoji="🛡️"
            title="Instant alerts"
            description="Clear visual feedback when you're too close"
          />
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
          requesting && styles.buttonDisabled,
        ]}
        onPress={handleStartDriving}
        disabled={requesting}
        accessibilityRole="button"
        accessibilityLabel="Start driving"
      >
        {requesting ? (
          <ActivityIndicator color={Colors.navy} />
        ) : (
          <Text style={styles.buttonText}>Start Driving</Text>
        )}
      </Pressable>

      {displayError ? (
        <Text style={styles.errorText}>{displayError}</Text>
      ) : null}

      <Text style={styles.disclaimer}>
        Mount your phone securely before driving. Always keep your eyes on the road.
      </Text>
    </SafeAreaView>
  );
}

function FeatureRow({
  emoji,
  title,
  description,
}: {
  emoji: string;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.featureRow}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <View style={styles.featureText}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDescription}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  logo: {
    width: 220,
    height: 220,
  },
  tagline: {
    fontSize: 17,
    color: Colors.muted,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: Spacing.md,
  },
  features: {
    width: '100%',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: 14,
    padding: Spacing.md,
  },
  featureEmoji: {
    fontSize: 24,
  },
  featureText: {
    flex: 1,
    gap: 2,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.navy,
  },
  featureDescription: {
    fontSize: 14,
    color: Colors.muted,
    lineHeight: 20,
  },
  button: {
    backgroundColor: Colors.mint,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: Colors.navy,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  disclaimer: {
    fontSize: 12,
    color: Colors.muted,
    textAlign: 'center',
    lineHeight: 18,
  },
  errorText: {
    fontSize: 13,
    color: Colors.danger,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    lineHeight: 18,
  },
});

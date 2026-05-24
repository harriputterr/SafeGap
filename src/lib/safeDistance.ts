export type SafetyLevel = 'safe' | 'warning' | 'danger' | 'unknown';

export interface GapAnalysis {
  currentSpeedKmh: number;
  leadVehicleSpeedKmh: number | null;
  estimatedGapMeters: number | null;
  requiredGapMeters: number;
  timeGapSeconds: number | null;
  safetyLevel: SafetyLevel;
  message: string;
}

/** Reaction time before braking (seconds). */
const REACTION_TIME_S = 1.5;

/** Minimum following time gap (2-second rule baseline). */
const MIN_TIME_GAP_S = 2;

/** Average deceleration during emergency braking (m/s²). */
const BRAKING_DECEL = 6;

/**
 * Required safe following distance using time-gap + braking margin.
 * Accounts for closing speed when the lead vehicle is slower.
 */
export function calculateRequiredGapMeters(
  currentSpeedKmh: number,
  leadSpeedKmh: number | null = null,
): number {
  const speedMs = Math.max(currentSpeedKmh, 0) / 3.6;
  const leadSpeedMs = leadSpeedKmh != null ? Math.max(leadSpeedKmh, 0) / 3.6 : speedMs;

  const reactionDistance = speedMs * REACTION_TIME_S;
  const timeGapDistance = speedMs * MIN_TIME_GAP_S;
  const closingSpeedMs = Math.max(speedMs - leadSpeedMs, 0);
  const closingMargin = closingSpeedMs * REACTION_TIME_S;

  const brakingDistance = (speedMs * speedMs) / (2 * BRAKING_DECEL);

  return Math.round(reactionDistance + timeGapDistance + closingMargin + brakingDistance);
}

export function analyzeGap(
  currentSpeedKmh: number,
  estimatedGapMeters: number | null,
  leadVehicleSpeedKmh: number | null = null,
): GapAnalysis {
  const requiredGapMeters = calculateRequiredGapMeters(currentSpeedKmh, leadVehicleSpeedKmh);

  if (estimatedGapMeters == null || currentSpeedKmh < 5) {
    return {
      currentSpeedKmh,
      leadVehicleSpeedKmh,
      estimatedGapMeters,
      requiredGapMeters,
      timeGapSeconds: null,
      safetyLevel: 'unknown',
      message:
        currentSpeedKmh < 5
          ? 'Waiting for movement…'
          : 'Scanning for vehicle ahead…',
    };
  }

  const speedMs = currentSpeedKmh / 3.6;
  const timeGapSeconds = speedMs > 0 ? estimatedGapMeters / speedMs : 0;
  const ratio = estimatedGapMeters / requiredGapMeters;

  let safetyLevel: SafetyLevel;
  let message: string;

  if (ratio >= 1) {
    safetyLevel = 'safe';
    message = 'Safe following distance';
  } else if (ratio >= 0.75) {
    safetyLevel = 'warning';
    message = 'Gap is closing — ease off';
  } else {
    safetyLevel = 'danger';
    message = 'Too close — increase distance';
  }

  return {
    currentSpeedKmh,
    leadVehicleSpeedKmh,
    estimatedGapMeters,
    requiredGapMeters,
    timeGapSeconds,
    safetyLevel,
    message,
  };
}

export function safetyColor(level: SafetyLevel): string {
  switch (level) {
    case 'safe':
      return '#26D07C';
    case 'warning':
      return '#F5A623';
    case 'danger':
      return '#E74C3C';
    default:
      return '#8A94A6';
  }
}

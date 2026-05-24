import { useEffect, useState } from 'react';
import * as Location from 'expo-location';

interface VehicleSpeedState {
  speedKmh: number;
  permissionGranted: boolean;
  error: string | null;
}

export function useVehicleSpeed(active: boolean): VehicleSpeedState {
  const [speedKmh, setSpeedKmh] = useState(0);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!active) {
      return;
    }

    let subscription: Location.LocationSubscription | null = null;
    let cancelled = false;

    async function startTracking() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;

      if (status !== 'granted') {
        setPermissionGranted(false);
        setError('Location permission is required to measure your speed.');
        return;
      }

      setPermissionGranted(true);
      setError(null);

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000,
          distanceInterval: 1,
        },
        (location) => {
          const rawSpeed = location.coords.speed;
          const kmh =
            rawSpeed != null && rawSpeed >= 0
              ? Math.round(rawSpeed * 3.6)
              : 0;
          setSpeedKmh(kmh);
        },
      );
    }

    startTracking();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [active]);

  return { speedKmh, permissionGranted, error };
}

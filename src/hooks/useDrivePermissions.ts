import { useCallback, useState } from 'react';
import { useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';

export interface PermissionState {
  cameraGranted: boolean;
  locationGranted: boolean;
  allGranted: boolean;
  requesting: boolean;
  error: string | null;
}

export function useDrivePermissions() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationGranted, setLocationGranted] = useState<boolean | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestAll = useCallback(async (): Promise<boolean> => {
    setRequesting(true);
    setError(null);

    try {
      const cameraResult = await requestCameraPermission();
      const locationResult = await Location.requestForegroundPermissionsAsync();

      const cameraOk = cameraResult.granted;
      const locationOk = locationResult.status === 'granted';
      setLocationGranted(locationOk);

      if (!cameraOk || !locationOk) {
        const missing = [
          !cameraOk ? 'camera' : null,
          !locationOk ? 'location' : null,
        ]
          .filter(Boolean)
          .join(' and ');
        setError(`SafeGap needs ${missing} access to monitor your drive.`);
        return false;
      }

      return true;
    } finally {
      setRequesting(false);
    }
  }, [requestCameraPermission]);

  const cameraGranted = cameraPermission?.granted ?? false;
  const resolvedLocationGranted = locationGranted ?? false;

  return {
    cameraGranted,
    locationGranted: resolvedLocationGranted,
    allGranted: cameraGranted && resolvedLocationGranted,
    requesting,
    error,
    requestAll,
  };
}

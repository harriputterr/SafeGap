import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Colors } from '../constants/theme';
import { detectLeadVehicle } from '../lib/vehicleDetection';

interface DriveCameraProps {
  active: boolean;
  onGapUpdate: (gapMeters: number | null) => void;
}

const SCAN_INTERVAL_MS = 1000;

export function DriveCamera({ active, onGapUpdate }: DriveCameraProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const scanningRef = useRef(false);
  const [scanning, setScanning] = useState(false);

  const runScan = useCallback(async () => {
    if (scanningRef.current || !cameraRef.current) {
      return;
    }

    scanningRef.current = true;
    setScanning(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.15,
        skipProcessing: true,
        shutterSound: false,
      });

      const detection = detectLeadVehicle(photo);
      onGapUpdate(detection.detected ? detection.estimatedGapMeters : null);
    } catch {
      onGapUpdate(null);
    } finally {
      scanningRef.current = false;
      setScanning(false);
    }
  }, [onGapUpdate]);

  useEffect(() => {
    if (!active || !permission?.granted) {
      return;
    }

    const interval = setInterval(runScan, SCAN_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [active, permission?.granted, runScan]);

  if (!permission) {
    return <View style={styles.placeholder} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionScreen}>
        <Text style={styles.permissionTitle}>Camera access needed</Text>
        <Text style={styles.permissionText}>
          SafeGap needs your camera to scan the road ahead while you drive.
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.permissionButton,
            pressed && styles.permissionButtonPressed,
          ]}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>Grant camera access</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        active={active}
      />
      <View style={styles.scanLine} pointerEvents="none" />
      <View style={styles.targetBox} pointerEvents="none" />
      <View style={styles.scanBadge} pointerEvents="none">
        <View style={[styles.scanDot, scanning && styles.scanDotActive]} />
        <Text style={styles.scanText}>
          {scanning ? 'Scanning road…' : 'Monitoring gap'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  camera: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  permissionScreen: {
    flex: 1,
    backgroundColor: Colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  permissionTitle: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  permissionText: {
    color: Colors.muted,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  permissionButton: {
    backgroundColor: Colors.mint,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 8,
  },
  permissionButtonPressed: {
    opacity: 0.85,
  },
  permissionButtonText: {
    color: Colors.navy,
    fontSize: 16,
    fontWeight: '700',
  },
  scanLine: {
    position: 'absolute',
    top: '38%',
    left: '20%',
    right: '20%',
    height: 2,
    backgroundColor: Colors.mint,
    opacity: 0.6,
  },
  targetBox: {
    position: 'absolute',
    top: '28%',
    left: '25%',
    right: '25%',
    height: '22%',
    borderWidth: 2,
    borderColor: 'rgba(38, 208, 124, 0.45)',
    borderRadius: 8,
  },
  scanBadge: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.overlay,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  scanDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.muted,
  },
  scanDotActive: {
    backgroundColor: Colors.mint,
  },
  scanText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
});

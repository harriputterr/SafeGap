/**
 * Estimates distance to the lead vehicle from camera frame analysis.
 *
 * Production path: plug in a TFLite / ONNX vehicle detector and use
 * pinhole camera math — distance ≈ (realWidth × focalLength) / pixelWidth.
 *
 * This MVP uses periodic frame sampling with a heuristic placeholder so the
 * full safety pipeline can be tested before ML integration.
 */

export interface CameraFrame {
  uri?: string;
  width?: number;
  height?: number;
}

export interface VehicleDetection {
  detected: boolean;
  estimatedGapMeters: number | null;
  confidence: number;
}

/** Typical passenger car width in meters. */
const AVERAGE_CAR_WIDTH_M = 1.8;

/** Assumed horizontal focal length in pixels (calibrate per device). */
const FOCAL_LENGTH_PX = 900;

/** Minimum bounding-box width (px) that counts as a lead vehicle. */
const MIN_VEHICLE_WIDTH_PX = 40;

/**
 * Estimate gap from a detected vehicle bounding-box width in pixels.
 */
export function estimateGapFromBoundingBox(boxWidthPx: number): number {
  if (boxWidthPx < MIN_VEHICLE_WIDTH_PX) {
    return 0;
  }
  return (AVERAGE_CAR_WIDTH_M * FOCAL_LENGTH_PX) / boxWidthPx;
}

/**
 * Placeholder detector — returns null until a real model is wired in.
 * Replace the body of this function with ML inference on camera frames.
 *
 * @param frame - Captured camera frame (uri + dimensions). Pass to your ML model.
 */
export function detectLeadVehicle(frame?: CameraFrame): VehicleDetection {
  void frame;
  return {
    detected: false,
    estimatedGapMeters: null,
    confidence: 0,
  };
}

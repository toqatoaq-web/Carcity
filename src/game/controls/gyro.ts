export type GyroPermissionStatus = 'idle' | 'granted' | 'denied' | 'unsupported';

interface DeviceOrientationEventiOS extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

/**
 * Checks whether DeviceOrientationEvent exists on this browser.
 */
export function isGyroSupported(): boolean {
  return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
}

/**
 * Requests permission inside an explicit user click/tap gesture for iOS 16+ Safari.
 * Returns 'granted', 'denied', or 'unsupported'.
 */
export async function requestGyroPermission(): Promise<GyroPermissionStatus> {
  if (!isGyroSupported()) return 'unsupported';

  const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationEventiOS;
  if (typeof ctor.requestPermission === 'function') {
    try {
      const response = await ctor.requestPermission();
      return response === 'granted' ? 'granted' : 'denied';
    } catch {
      return 'denied';
    }
  }

  // On Android / non-iOS browsers we verify whether actual events arrive
  return await new Promise<GyroPermissionStatus>((resolve) => {
    let settled = false;
    const onSample = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null || e.beta !== null) {
        settled = true;
        cleanup();
        resolve('granted');
      }
    };
    const cleanup = () => {
      window.removeEventListener('deviceorientation', onSample);
      window.clearTimeout(timer);
    };
    const timer = window.setTimeout(() => {
      if (!settled) {
        cleanup();
        resolve('unsupported');
      }
    }, 650);
    window.addEventListener('deviceorientation', onSample);
  });
}

export class GyroController {
  private listening = false;
  private rawTiltDeg = 0;
  private zeroOffsetDeg = 0;
  private smoothedSteer = 0;
  private sensitivity = 1.2;
  private onReading?: (steer: number, angleDeg: number) => void;
  private boundHandler: (e: DeviceOrientationEvent) => void;

  constructor(onReading?: (steer: number, angleDeg: number) => void) {
    this.onReading = onReading;
    this.boundHandler = (e) => this.handleOrientation(e);
  }

  setSensitivity(value: number): void {
    this.sensitivity = Math.max(0.6, Math.min(2.0, value));
  }

  start(): void {
    if (this.listening || !isGyroSupported()) return;
    window.addEventListener('deviceorientation', this.boundHandler);
    this.listening = true;
  }

  stop(): void {
    if (!this.listening) return;
    window.removeEventListener('deviceorientation', this.boundHandler);
    this.listening = false;
    this.smoothedSteer = 0;
  }

  calibrate(): number {
    this.zeroOffsetDeg = this.rawTiltDeg;
    this.smoothedSteer = 0;
    return this.zeroOffsetDeg;
  }

  getSteer(): number {
    return this.smoothedSteer;
  }

  getAngleDeg(): number {
    return this.rawTiltDeg - this.zeroOffsetDeg;
  }

  private handleOrientation(e: DeviceOrientationEvent): void {
    if (e.gamma === null && e.beta === null) return;

    // Handle portrait vs landscape screen orientations
    const orientationAngle =
      typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.angle === 'number'
        ? screen.orientation.angle
        : (window as unknown as { orientation?: number }).orientation ?? 0;

    let tilt = e.gamma ?? 0;
    if (orientationAngle === 90) {
      tilt = e.beta ?? 0;
    } else if (orientationAngle === -90 || orientationAngle === 270) {
      tilt = -(e.beta ?? 0);
    }

    this.rawTiltDeg = tilt;
    const relative = tilt - this.zeroOffsetDeg;

    // Deadzone of 2.2 deg for steady straight-line driving
    const deadzone = 2.2;
    let normalized = 0;
    if (Math.abs(relative) > deadzone) {
      const signed = Math.sign(relative) * (Math.abs(relative) - deadzone);
      const maxRange = 28 / this.sensitivity;
      normalized = Math.max(-1, Math.min(1, signed / maxRange));
    }

    this.smoothedSteer = this.smoothedSteer + (normalized - this.smoothedSteer) * 0.28;
    if (this.onReading) {
      this.onReading(this.smoothedSteer, relative);
    }
  }
}

export interface DrivingInput {
  throttle: boolean;
  brake: boolean;
  nitro: boolean;
  steerLeft: boolean;
  steerRight: boolean;
  /** Analog steering override (-1 left .. +1 right) from Steering Wheel or Gyro */
  analogSteer: number | null;
}

export interface OnFootInput {
  moveX: number; // -1..1 (right positive in camera space)
  moveY: number; // -1..1 (forward positive)
  sprint: boolean;
  shoot: boolean;
  lookDeltaX: number;
  lookDeltaY: number;
}

export interface CombinedInputState {
  driving: DrivingInput;
  onFoot: OnFootInput;
}

export function createEmptyInput(): CombinedInputState {
  return {
    driving: {
      throttle: false,
      brake: false,
      nitro: false,
      steerLeft: false,
      steerRight: false,
      analogSteer: null,
    },
    onFoot: {
      moveX: 0,
      moveY: 0,
      sprint: false,
      shoot: false,
      lookDeltaX: 0,
      lookDeltaY: 0,
    },
  };
}

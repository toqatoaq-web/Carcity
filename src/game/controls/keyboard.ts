export interface KeyboardState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
  nitro: boolean;
  sprint: boolean;
  shoot: boolean;
}

export class KeyboardController {
  readonly state: KeyboardState = {
    up: false,
    down: false,
    left: false,
    right: false,
    brake: false,
    nitro: false,
    sprint: false,
    shoot: false,
  };

  private onToggleVehicle: () => void;
  private onPause: () => void;
  private onResetCar: () => void;
  private onSelectWeaponIndex?: (index: number) => void;
  private onCycleWeapon?: () => void;
  private onToggleZoom?: () => void;
  private boundDown: (e: KeyboardEvent) => void;
  private boundUp: (e: KeyboardEvent) => void;
  private boundBlur: () => void;

  constructor(callbacks: {
    onToggleVehicle: () => void;
    onPause: () => void;
    onResetCar: () => void;
    onSelectWeaponIndex?: (index: number) => void;
    onCycleWeapon?: () => void;
    onToggleZoom?: () => void;
  }) {
    this.onToggleVehicle = callbacks.onToggleVehicle;
    this.onPause = callbacks.onPause;
    this.onResetCar = callbacks.onResetCar;
    this.onSelectWeaponIndex = callbacks.onSelectWeaponIndex;
    this.onCycleWeapon = callbacks.onCycleWeapon;
    this.onToggleZoom = callbacks.onToggleZoom;

    this.boundDown = (e) => this.handleKey(e, true);
    this.boundUp = (e) => this.handleKey(e, false);
    this.boundBlur = () => this.resetAll();

    window.addEventListener('keydown', this.boundDown);
    window.addEventListener('keyup', this.boundUp);
    window.addEventListener('blur', this.boundBlur);
  }

  private handleKey(e: KeyboardEvent, pressed: boolean): void {
    // Do not intercept keys while typing in an input field
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const code = e.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }

    if (pressed && !e.repeat && code.startsWith('Digit')) {
      const n = Number(code.slice(5));
      if (n >= 1 && n <= 8 && this.onSelectWeaponIndex) {
        this.onSelectWeaponIndex(n - 1);
      }
    }

    switch (code) {
      case 'KeyW':
      case 'ArrowUp':
        this.state.up = pressed;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.state.down = pressed;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.state.left = pressed;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.state.right = pressed;
        break;
      case 'Space':
        this.state.brake = pressed;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.state.nitro = pressed;
        this.state.sprint = pressed;
        break;
      case 'KeyF':
        this.state.shoot = pressed;
        break;
      case 'KeyQ':
        if (pressed && !e.repeat && this.onCycleWeapon) this.onCycleWeapon();
        break;
      case 'KeyZ':
        if (pressed && !e.repeat && this.onToggleZoom) this.onToggleZoom();
        break;
      case 'KeyE':
        if (pressed && !e.repeat) this.onToggleVehicle();
        break;
      case 'KeyR':
        if (pressed && !e.repeat) this.onResetCar();
        break;
      case 'Escape':
        if (pressed && !e.repeat) this.onPause();
        break;
      default:
        break;
    }
  }

  resetAll(): void {
    this.state.up = false;
    this.state.down = false;
    this.state.left = false;
    this.state.right = false;
    this.state.brake = false;
    this.state.nitro = false;
    this.state.sprint = false;
    this.state.shoot = false;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.boundDown);
    window.removeEventListener('keyup', this.boundUp);
    window.removeEventListener('blur', this.boundBlur);
  }
}

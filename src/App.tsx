import { useCallback, useEffect, useRef, useState } from 'react';
import { CharacterModal } from './components/CharacterModal';
import { DrivingHud } from './components/DrivingHud';
import { GarageModal } from './components/GarageModal';
import { GarageUpgrade } from './components/GarageUpgrade';
import { MainMenu } from './components/MainMenu';
import { MissionsModal } from './components/MissionsModal';
import { OfflineBanner } from './components/OfflineBanner';
import { OnFootHud } from './components/OnFootHud';
import { PauseModal } from './components/PauseModal';
import { SettingsModal } from './components/SettingsModal';
import { requestGyroPermission, type GyroPermissionStatus } from './game/controls/gyro';
import { GameEngine } from './game/engine';
import {
  createDefaultSaveData,
  createEmptyUpgrades,
  getUpgradeCost,
  getVehicleUpgrades,
  loadSaveData,
  persistSaveData,
} from './game/storage';
import type {
  ControlMode,
  HudSnapshot,
  SaveData,
  ScreenMode,
  TerrainType,
  UpgradeKey,
  UpgradeLevels,
  WeaponId,
  WeatherType,
} from './game/types';

type ActiveModal = 'none' | 'settings' | 'garage' | 'upgrade' | 'characters' | 'missions';

const INITIAL_HUD: HudSnapshot = {
  speedKmh: 0,
  gear: 1,
  rpmRatio: 0.12,
  nitro: 100,
  nitroActive: false,
  drifting: false,
  driftPoints: 0,
  playMode: 'driving',
  nearVehicle: true,
  distanceToVehicle: 0,
  terrain: 'city',
  weather: 'day',
  cash: 2500,
  headingDeg: 0,
  steerVisual: 0,
  gyroAngleDeg: 0,
  playerHealth: 100,
  playerMaxHealth: 100,
  vehicleHealth: 120,
  vehicleMaxHealth: 120,
  selectedWeaponId: 'assault_rifle',
  sniperZoom: false,
  enemiesRemaining: 0,
  enemyVehiclesRemaining: 0,
  mission: null,
  toast: null,
  webglError: null,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const saveRef = useRef<SaveData>(save);
  saveRef.current = save;

  const [screenMode, setScreenMode] = useState<ScreenMode>('menu');
  const screenModeRef = useRef<ScreenMode>('menu');
  screenModeRef.current = screenMode;

  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [hud, setHud] = useState<HudSnapshot>(() => ({
    ...INITIAL_HUD,
    terrain: save.selectedTerrain,
    weather: save.selectedWeather ?? 'day',
    cash: save.cash,
  }));

  const [gyroStatus, setGyroStatus] = useState<GyroPermissionStatus>('idle');
  const [gyroMessage, setGyroMessage] = useState<string | null>(null);

  const commitSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      persistSaveData(next);
      engineRef.current?.updateSave(next);
      return next;
    });
  }, []);

  // Initialize vanilla Three.js engine once inside mountRef
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new GameEngine(container, saveRef.current, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onCashEarned: (amount, distDeltaKm, bestSpeed, bestDrift) => {
        setSave((prev) => {
          const next: SaveData = {
            ...prev,
            cash: prev.cash + Math.max(0, Math.round(amount)),
            totalDistanceKm: prev.totalDistanceKm + distDeltaKm,
            bestSpeedKmh: Math.max(prev.bestSpeedKmh, bestSpeed),
            bestDriftScore: Math.max(prev.bestDriftScore, bestDrift),
          };
          persistSaveData(next);
          return next;
        });
      },
      onMissionComplete: (missionId, rewardCash) => {
        setSave((prev) => {
          const alreadyDone = prev.completedMissions.includes(missionId);
          const next: SaveData = {
            ...prev,
            cash: prev.cash + rewardCash,
            completedMissions: alreadyDone
              ? prev.completedMissions
              : [...prev.completedMissions, missionId],
          };
          persistSaveData(next);
          return next;
        });
      },
      onWeaponChange: (weaponId) => {
        setSave((prev) => {
          const next: SaveData = { ...prev, selectedWeaponId: weaponId };
          persistSaveData(next);
          return next;
        });
      },
      onPauseRequest: () => {
        const cur = screenModeRef.current;
        if (cur === 'playing') {
          setScreenMode('paused');
          engineRef.current?.setScreenMode('paused');
        } else if (cur === 'paused') {
          setScreenMode('playing');
          engineRef.current?.setScreenMode('playing');
        }
      },
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleRequestGyroPermission = useCallback(async () => {
    const status = await requestGyroPermission();
    setGyroStatus(status);
    if (status === 'granted') {
      setGyroMessage('تم تفعيل الجيروسكوب بنجاح. اضغط معايرة الصفر أثناء حمل الجهاز بشكل مريح.');
      commitSave((prev) => ({ ...prev, controlMode: 'gyro' }));
      engineRef.current?.gyro.start();
    } else if (status === 'denied') {
      setGyroMessage(
        'تم رفض إذن مستشعر الحركة من المتصفح. تم التحويل تلقائياً إلى وضع الأسهم + دواسة البنزين.',
      );
      commitSave((prev) => ({ ...prev, controlMode: 'arrows' }));
    } else {
      setGyroMessage(
        'هذا الجهاز أو المتصفح لا يدعم الجيروسكوب (مثل الكمبيوتر). تم التحويل تلقائياً إلى وضع الأسهم.',
      );
      commitSave((prev) => ({ ...prev, controlMode: 'arrows' }));
    }
  }, [commitSave]);

  const handleSelectControlMode = useCallback(
    (mode: ControlMode) => {
      if (mode === 'gyro' && gyroStatus !== 'granted') {
        void handleRequestGyroPermission();
        return;
      }
      setGyroMessage(null);
      commitSave((prev) => ({ ...prev, controlMode: mode }));
    },
    [commitSave, gyroStatus, handleRequestGyroPermission],
  );

  const handleSelectTerrain = useCallback(
    (terrain: TerrainType) => {
      commitSave((prev) => ({ ...prev, selectedTerrain: terrain }));
    },
    [commitSave],
  );

  const handleSelectWeather = useCallback(
    (weather: WeatherType) => {
      commitSave((prev) => ({ ...prev, selectedWeather: weather }));
    },
    [commitSave],
  );

  const handleStartFreeRoam = useCallback(() => {
    setActiveModal('none');
    setScreenMode('playing');
    engineRef.current?.startFreeRoam();
  }, []);

  const handleStartMission = useCallback((missionId: string) => {
    setActiveModal('none');
    setScreenMode('playing');
    engineRef.current?.startMission(missionId);
  }, []);

  const handlePause = useCallback(() => {
    setScreenMode('paused');
    engineRef.current?.setScreenMode('paused');
  }, []);

  const handleResume = useCallback(() => {
    setActiveModal('none');
    setScreenMode('playing');
    engineRef.current?.setScreenMode('playing');
  }, []);

  const handleReturnMenu = useCallback(() => {
    setActiveModal('none');
    setScreenMode('menu');
    engineRef.current?.setScreenMode('menu');
  }, []);

  const handleSelectVehicle = useCallback(
    (vehicleId: string) => {
      commitSave((prev) => {
        const owned = prev.ownedVehicles.includes(vehicleId)
          ? prev.ownedVehicles
          : [...prev.ownedVehicles, vehicleId];
        return {
          ...prev,
          ownedVehicles: owned,
          selectedVehicleId: vehicleId,
          upgrades: {
            ...prev.upgrades,
            [vehicleId]: prev.upgrades[vehicleId] ?? createEmptyUpgrades(),
          },
        };
      });
    },
    [commitSave],
  );

  const handleDriveVehicleNow = useCallback(
    (vehicleId: string) => {
      handleSelectVehicle(vehicleId);
      setActiveModal('none');
      setScreenMode('playing');
      engineRef.current?.startFreeRoam();
    },
    [handleSelectVehicle],
  );

  const handleSelectCharacter = useCallback(
    (characterId: string) => {
      commitSave((prev) => ({ ...prev, selectedCharacterId: characterId }));
    },
    [commitSave],
  );

  const handlePlayCharacterNow = useCallback(
    (characterId: string) => {
      handleSelectCharacter(characterId);
      setActiveModal('none');
      setScreenMode('playing');
      engineRef.current?.startFreeRoam();
    },
    [handleSelectCharacter],
  );

  const handleSelectWeapon = useCallback(
    (weaponId: WeaponId) => {
      engineRef.current?.setWeapon(weaponId, true);
      commitSave((prev) => ({ ...prev, selectedWeaponId: weaponId }));
    },
    [commitSave],
  );

  const handleRetryMission = useCallback(() => {
    setScreenMode('playing');
    engineRef.current?.restartActiveMission();
  }, []);

  const handleNextMission = useCallback(() => {
    setScreenMode('playing');
    engineRef.current?.nextMission();
  }, []);

  const handleBuyUpgrade = useCallback(
    (vehicleId: string, key: UpgradeKey) => {
      commitSave((prev) => {
        const cur = getVehicleUpgrades(prev, vehicleId);
        if (cur[key] >= 5) return prev;
        const cost = getUpgradeCost(key, cur[key]);
        if (prev.cash < cost) return prev;
        return {
          ...prev,
          cash: prev.cash - cost,
          upgrades: {
            ...prev.upgrades,
            [vehicleId]: {
              ...cur,
              [key]: cur[key] + 1,
            },
          },
        };
      });
    },
    [commitSave],
  );

  const handleUpdateCustomization = useCallback(
    (vehicleId: string, patch: Partial<UpgradeLevels>, cost = 0) => {
      commitSave((prev) => {
        const fee = Math.max(0, Math.round(cost));
        if (fee > 0 && prev.cash < fee) return prev;
        const cur = getVehicleUpgrades(prev, vehicleId);
        return {
          ...prev,
          cash: prev.cash - fee,
          upgrades: {
            ...prev.upgrades,
            [vehicleId]: {
              ...cur,
              ...patch,
            },
          },
        };
      });
    },
    [commitSave],
  );

  const handleResetProgress = useCallback(() => {
    const fresh = createDefaultSaveData();
    setSave(fresh);
    persistSaveData(fresh);
    engineRef.current?.updateSave(fresh);
    setGyroMessage(null);
    setActiveModal('none');
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#060b16]" dir="rtl">
      {/* Isolated WebGL canvas container (never torn down by React HUD updates) */}
      <div
        ref={mountRef}
        className="fixed inset-0 w-full h-full z-0"
        aria-label="مشهد اللعبة ثلاثي الأبعاد"
      />

      {/* WebGL Error Fallback */}
      {hud.webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-6">
          <div className="glass-panel max-w-md rounded-3xl p-6 text-center">
            <h2 className="text-xl font-bold text-amber-300 mb-2">تعذر تشغيل الرسوميات ثلاثية الأبعاد</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{hud.webglError}</p>
          </div>
        </div>
      )}

      {/* Main Menu Overlay */}
      {screenMode === 'menu' && (
        <MainMenu
          save={save}
          onStartFreeRoam={handleStartFreeRoam}
          onOpenGarage={() => setActiveModal('garage')}
          onOpenUpgrade={() => setActiveModal('upgrade')}
          onOpenCharacters={() => setActiveModal('characters')}
          onOpenMissions={() => setActiveModal('missions')}
          onOpenSettings={() => setActiveModal('settings')}
          onSelectTerrain={handleSelectTerrain}
          onSelectWeather={handleSelectWeather}
        />
      )}

      {/* In-Game HUD (Driving ⇄ On-Foot) */}
      {screenMode === 'playing' && hud.playMode === 'driving' && (
        <DrivingHud
          engine={engineRef.current}
          hud={hud}
          controlMode={save.controlMode}
          gyroAutoAccel={save.gyroAutoAccel}
          onToggleGyroAutoAccel={() =>
            commitSave((prev) => ({ ...prev, gyroAutoAccel: !prev.gyroAutoAccel }))
          }
          onSwitchTerrain={handleSelectTerrain}
          onSwitchWeather={handleSelectWeather}
          onSelectWeapon={handleSelectWeapon}
          onRetryMission={handleRetryMission}
          onNextMission={handleNextMission}
          onPause={handlePause}
          onRequestGyroPermission={() => void handleRequestGyroPermission()}
          gyroMessage={gyroMessage}
        />
      )}

      {screenMode === 'playing' && hud.playMode === 'on_foot' && (
        <OnFootHud
          engine={engineRef.current}
          hud={hud}
          onSwitchTerrain={handleSelectTerrain}
          onSwitchWeather={handleSelectWeather}
          onSelectWeapon={handleSelectWeapon}
          onRetryMission={handleRetryMission}
          onNextMission={handleNextMission}
          onPause={handlePause}
        />
      )}

      {/* Pause Overlay */}
      {screenMode === 'paused' && activeModal === 'none' && (
        <PauseModal
          controlMode={save.controlMode}
          terrain={save.selectedTerrain}
          weather={save.selectedWeather ?? 'day'}
          onResume={handleResume}
          onRestart={() => {
            setScreenMode('playing');
            engineRef.current?.restartActiveMission();
          }}
          onMainMenu={handleReturnMenu}
          onOpenSettings={() => setActiveModal('settings')}
          onSelectControlMode={handleSelectControlMode}
          onSelectTerrain={handleSelectTerrain}
          onSelectWeather={handleSelectWeather}
        />
      )}

      {/* Settings Modal */}
      {activeModal === 'settings' && (
        <SettingsModal
          save={save}
          gyroStatus={gyroStatus}
          gyroMessage={gyroMessage}
          onClose={() => setActiveModal('none')}
          onSelectControlMode={handleSelectControlMode}
          onRequestGyroPermission={() => void handleRequestGyroPermission()}
          onCalibrateGyro={() => {
            engineRef.current?.gyro.calibrate();
            setGyroMessage('تمت معايرة زاوية الصفر للجيروسكوب.');
          }}
          onUpdateSave={(patch) => commitSave((prev) => ({ ...prev, ...patch }))}
          onResetProgress={handleResetProgress}
        />
      )}

      {/* Garage Modal */}
      {activeModal === 'garage' && (
        <GarageModal
          save={save}
          onClose={() => setActiveModal('none')}
          onSelectVehicle={handleSelectVehicle}
          onDriveNow={handleDriveVehicleNow}
          onBuyUpgrade={handleBuyUpgrade}
          onOpenUpgrade={() => setActiveModal('upgrade')}
          onSwitchToCharacters={() => setActiveModal('characters')}
        />
      )}

      {/* 3D Vehicle Upgrade & Tuning Showroom */}
      {activeModal === 'upgrade' && (
        <GarageUpgrade
          save={save}
          onClose={() => setActiveModal('none')}
          onSelectVehicle={handleSelectVehicle}
          onBuyUpgrade={handleBuyUpgrade}
          onUpdateCustomization={handleUpdateCustomization}
          onDriveNow={handleDriveVehicleNow}
        />
      )}

      {/* Characters Picker Modal */}
      {activeModal === 'characters' && (
        <CharacterModal
          save={save}
          onClose={() => setActiveModal('none')}
          onSelectCharacter={handleSelectCharacter}
          onPlayNow={handlePlayCharacterNow}
        />
      )}

      {/* Missions Modal */}
      {activeModal === 'missions' && (
        <MissionsModal
          save={save}
          onClose={() => setActiveModal('none')}
          onStartMission={handleStartMission}
          onStartFreeRoam={handleStartFreeRoam}
        />
      )}

      <OfflineBanner />
    </div>
  );
}

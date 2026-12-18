import { create } from "zustand";

export type UnitSystem = "metric" | "imperial";

interface SettingsState {
  showHud: boolean;
  showHorizon: boolean;
  showTouchControls: boolean;
  units: UnitSystem;
  fov: number;
  shadows: boolean;

  setSetting: <K extends keyof Omit<SettingsState, "setSetting" | "resetSettings">>(
    key: K,
    value: SettingsState[K]
  ) => void;
  resetSettings: () => void;
}

const STORAGE_KEY = "skyframe_settings_v1";

const DEFAULTS = {
  showHud: true,
  showHorizon: true,
  showTouchControls: true,
  units: "metric" as UnitSystem,
  fov: 65,
  shadows: true,
};

function loadInitial() {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<typeof DEFAULTS>;
    return { ...DEFAULTS, ...parsed };
  } catch {
    return DEFAULTS;
  }
}

function saveSettings(state: typeof DEFAULTS) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export const useSettingsStore = create<SettingsState>((set) => ({
  ...loadInitial(),

  setSetting: (key, value) =>
    set((s) => {
      const next = {
        showHud: s.showHud,
        showHorizon: s.showHorizon,
        showTouchControls: s.showTouchControls,
        units: s.units,
        fov: s.fov,
        shadows: s.shadows,
        [key]: value,
      };
      saveSettings(next);
      return next;
    }),

  resetSettings: () =>
    set(() => {
      saveSettings(DEFAULTS);
      return { ...DEFAULTS };
    }),
}));

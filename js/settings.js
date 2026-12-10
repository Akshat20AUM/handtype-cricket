const STORAGE_KEY = 'handtype_cricket_settings_v1';

export const DEFAULT_SETTINGS = {
  musicVolume: 70,
  sfxVolume: 70,
  muted: false,
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      musicVolume: Number.isFinite(parsed.musicVolume) ? parsed.musicVolume : 70,
      sfxVolume: Number.isFinite(parsed.sfxVolume) ? parsed.sfxVolume : 70,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
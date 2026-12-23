/**
 * localStorage persistence helpers for PosturKu calibration, preferences, and daily summary.
 */

const KEYS = {
  BASELINE: 'posturku_baseline_v1',
  SETTINGS: 'posturku_settings_v1',
  DAILY_SUMMARY: 'posturku_daily_summary_v1',
};

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadBaseline() {
  try {
    const raw = localStorage.getItem(KEYS.BASELINE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveBaseline(baseline) {
  try {
    if (!baseline) {
      localStorage.removeItem(KEYS.BASELINE);
      return;
    }
    localStorage.setItem(KEYS.BASELINE, JSON.stringify(baseline));
  } catch {
    // Ignore storage quota errors
  }
}

export const DEFAULT_SETTINGS = {
  toleranceSeconds: 12,
  soundEnabled: true,
  soundVolume: 0.85,
  privacyMode: false,
  showSkeleton: true,
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function createEmptySummary(date = getTodayKey()) {
  return {
    date,
    totalSeconds: 0,
    goodSeconds: 0,
    warningSeconds: 0,
    poorSeconds: 0,
    correctionsCount: 0,
    stretchCompletedCount: 0,
  };
}

export function loadDailySummary() {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(KEYS.DAILY_SUMMARY);
    if (!raw) return createEmptySummary(today);
    const parsed = JSON.parse(raw);
    if (parsed.date !== today) {
      return createEmptySummary(today);
    }
    return { ...createEmptySummary(today), ...parsed };
  } catch {
    return createEmptySummary(today);
  }
}

export function saveDailySummary(summary) {
  try {
    localStorage.setItem(KEYS.DAILY_SUMMARY, JSON.stringify(summary));
  } catch {
    // Ignore storage quota errors
  }
}

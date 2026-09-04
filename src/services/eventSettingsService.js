export const EVENT_SETTINGS_STORAGE_KEY = "pixelit_event_settings";

export const DEFAULT_EVENT_SETTINGS = {
  registrationsOpen: true,
  maxCapacity: 500,
  registrationFee: 299,
  updatedAt: new Date().toISOString()
};

export function getEventSettings() {
  try {
    const raw = localStorage.getItem(EVENT_SETTINGS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(EVENT_SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_EVENT_SETTINGS));
      return DEFAULT_EVENT_SETTINGS;
    }
    return { ...DEFAULT_EVENT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_EVENT_SETTINGS;
  }
}

export function saveEventSettings(settings) {
  try {
    const current = getEventSettings();
    const updated = {
      ...current,
      ...settings,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(EVENT_SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    // Dispatch event so any open view in the app reacts in real-time
    window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: updated }));
    return updated;
  } catch {
    return DEFAULT_EVENT_SETTINGS;
  }
}

export function resetEventSettings() {
  localStorage.setItem(EVENT_SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_EVENT_SETTINGS));
  window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: DEFAULT_EVENT_SETTINGS }));
  return DEFAULT_EVENT_SETTINGS;
}

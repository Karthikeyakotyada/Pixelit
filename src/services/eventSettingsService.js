import api from './api';

export const EVENT_SETTINGS_STORAGE_KEY = "pixelit_event_settings";

export const DEFAULT_EVENT_SETTINGS = {
  registrationsOpen: true,
  maxCapacity: 500,
  registrationFee: 299,
  updatedAt: new Date().toISOString()
};

export async function getEventSettings() {
  try {
    const res = await api.get(`/event/settings?t=${Date.now()}`);
    if (res?.success && res.data) {
      const merged = {
        ...DEFAULT_EVENT_SETTINGS,
        registrationsOpen: res.data.registrationOpen ?? true,
        maxCapacity: res.data.registrationLimit ?? 500,
        registrationFee: res.data.feePerMember ?? 299,
        qrCodeUrl: res.data.qrCodeUrl,
        upiId: res.data.upiId,
        whatsappGroups: res.data.whatsappGroups || [],
        updatedAt: res.data.updatedAt || new Date().toISOString()
      };
      
      const newStr = JSON.stringify(merged);
      const oldStr = localStorage.getItem(EVENT_SETTINGS_STORAGE_KEY);
      
      if (newStr !== oldStr) {
        localStorage.setItem(EVENT_SETTINGS_STORAGE_KEY, newStr);
      }
      
      return merged;
    }
  } catch (err) {
    console.warn('[Settings Service] Falling back to local event settings:', err.message);
  }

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

export async function saveEventSettings(settings) {
  try {
    const body = {
      registrationOpen: settings.registrationsOpen,
      registrationLimit: settings.maxCapacity,
      feePerMember: settings.registrationFee,
      upiId: settings.upiId
    };
    const res = await api.patch('/admin/settings', body);
    if (res?.success && res.data) {
      const updated = {
        ...DEFAULT_EVENT_SETTINGS,
        ...settings,
        registrationsOpen: res.data.registrationOpen,
        maxCapacity: res.data.registrationLimit,
        registrationFee: res.data.feePerMember,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(EVENT_SETTINGS_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: updated }));
      return updated;
    }
  } catch (err) {
    console.warn('[Settings Service] Failed to save settings to API, using local storage:', err.message);
  }

  try {
    const current = await getEventSettings();
    const updated = {
      ...current,
      ...settings,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(EVENT_SETTINGS_STORAGE_KEY, JSON.stringify(updated));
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

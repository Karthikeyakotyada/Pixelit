import api from './api';

export async function getOverviewStats() {
  try {
    const res = await api.get('/admin/overview');
    if (res?.success) return res.data;
  } catch (err) {
    console.error('[Settings Service] getOverviewStats error:', err.message);
  }
  return { totalEvents: 0, activeEvents: 0, draftEvents: 0, endedEvents: 0, recentRegistrations: [] };
}

export async function getAllEvents() {
  try {
    const res = await api.get('/admin/events');
    if (res?.success && Array.isArray(res.data)) {
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] getAllEvents error:', err.message);
  }
  return [];
}

export async function getEventHistory() {
  const events = await getAllEvents();
  return events.filter(e => e.status === 'ENDED');
}

export async function getEventSettings(eventId) {
  try {
    const url = eventId ? `/admin/settings?eventId=${eventId}&t=${Date.now()}` : `/admin/settings?t=${Date.now()}`;
    const res = await api.get(url);
    if (res?.success && res.data) {
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] getEventSettings error:', err.message);
  }
  return null;
}

export async function createEvent(eventData) {
  try {
    const res = await api.post('/admin/event/create', eventData);
    if (res?.success && res.data) {
      window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: res.data }));
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] createEvent error:', err.message);
    throw err;
  }
}

export async function saveEventSettings(settings, eventId) {
  try {
    const targetId = eventId || settings._id || settings.id;
    const body = { eventId: targetId, ...settings };
    const res = await api.patch('/admin/settings', body);
    if (res?.success && res.data) {
      window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: res.data }));
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] saveEventSettings error:', err.message);
    throw err;
  }
}

export async function activateEvent(eventId) {
  try {
    const res = await api.post(`/admin/event/${eventId}/activate`, {});
    if (res?.success && res.data) {
      window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: res.data }));
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] activateEvent error:', err.message);
    throw err;
  }
}

export async function closeRegistration(eventId) {
  try {
    const res = await api.post(`/admin/event/${eventId}/close-registration`, {});
    if (res?.success && res.data) {
      window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: res.data }));
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] closeRegistration error:', err.message);
    throw err;
  }
}

export async function reopenRegistration(eventId) {
  try {
    const res = await api.post(`/admin/event/${eventId}/reopen-registration`, {});
    if (res?.success && res.data) {
      window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: res.data }));
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] reopenRegistration error:', err.message);
    throw err;
  }
}

export async function endCurrentEvent(eventId) {
  try {
    const res = await api.post(`/admin/event/${eventId}/end`, {});
    if (res?.success && res.data) {
      window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: res.data }));
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] endCurrentEvent error:', err.message);
    throw err;
  }
}

// ── MEDIA & WHATSAPP SERVICES ──────────────────────────────────────────────
export async function addWhatsappGroup(eventId, groupData) {
  try {
    const res = await api.post(`/admin/settings/whatsapp?eventId=${eventId}`, groupData);
    if (res?.success) return res.data;
  } catch (err) {
    console.error('[Settings Service] addWhatsappGroup error:', err.message);
    throw err;
  }
}

export async function deleteWhatsappGroup(eventId, groupId) {
  try {
    const res = await api.delete(`/admin/settings/whatsapp/${groupId}?eventId=${eventId}`);
    if (res?.success) return res.data;
  } catch (err) {
    console.error('[Settings Service] deleteWhatsappGroup error:', err.message);
    throw err;
  }
}

export async function uploadQrCode(eventId, file) {
  try {
    const formData = new FormData();
    formData.append('qrCode', file);
    const res = await api.postForm(`/admin/settings/qr?eventId=${eventId}`, formData);
    if (res?.success) {
      window.dispatchEvent(new CustomEvent('pixelit_settings_updated', { detail: res.data }));
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] uploadQrCode error:', err.message);
    throw err;
  }
}

export async function deleteQrCode(eventId) {
  try {
    const res = await api.delete(`/admin/settings/qr?eventId=${eventId}`);
    if (res?.success) {
      window.dispatchEvent(new CustomEvent('pixelit_settings_updated'));
      return res.data;
    }
  } catch (err) {
    console.error('[Settings Service] deleteQrCode error:', err.message);
    throw err;
  }
}

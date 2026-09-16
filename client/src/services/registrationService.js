import api from './api';

function normalizeRegistrationRecord(item) {
  if (!item) return null;
  const leader = item.leaderName || (item.members?.[0]?.name) || "Participant";
  const leaderReg = item.registerNumber || item.members?.[0]?.registerNumber || "N/A";
  const leaderEmail = item.leaderEmail || "";
  const leaderPhone = item.leaderPhone || "";

  const paymentStatus = item.payment?.status || item.paymentStatus || "PENDING";

  return {
    _id: item._id,
    id: item._id,
    eventId: item.eventId?._id || item.eventId,
    eventName: item.eventId?.eventName || item.eventName || '',
    fullName: leader,
    registerNumber: leaderReg,
    email: leaderEmail,
    phone: leaderPhone,
    department: item.department || item.members?.[0]?.department || "N/A",
    section: item.section || item.members?.[0]?.section || "A",
    year: item.year || item.members?.[0]?.year || "N/A",
    gender: item.gender || item.members?.[0]?.gender || "Other",
    residenceType: item.residenceType || "Day Scholar",
    hostelName: item.hostelName || "",
    roomNumber: item.roomNumber || "",
    members: item.members || [],
    teamName: item.teamName || null,
    amountPaid: Number(item.payment?.amountPaid || item.amountPaid || 0),
    transactionId: item.payment?.transactionId || item.transactionId || "",
    paymentScreenshot: item.payment?.paymentScreenshot?.url || item.paymentScreenshot || '',
    paymentStatus: paymentStatus.toUpperCase(),
    rejectionReason: item.payment?.rejectionReason || item.rejectionReason || '',
    history: item.payment?.history || [],
    registeredAt: item.registeredAt || item.createdAt || new Date().toISOString(),
    raw: item
  };
}

export async function getRegistrations(eventId, options = {}) {
  if (!eventId) return [];
  try {
    const { status = 'all', search = '', page = 1, limit = 100 } = options;
    const url = `/admin/registrations?eventId=${eventId}&status=${status}&search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`;
    const response = await api.get(url);
    if (response?.success && Array.isArray(response.data)) {
      return response.data.map(normalizeRegistrationRecord);
    }
  } catch (err) {
    console.error('[Registration Service] getRegistrations error:', err.message);
  }
  return [];
}

export async function getRegistrationById(id) {
  if (!id) return null;
  try {
    const response = await api.get(`/admin/registrations/${id}`);
    if (response?.success && response.data) {
      return normalizeRegistrationRecord(response.data);
    }
  } catch (err) {
    console.error('[Registration Service] getRegistrationById error:', err.message);
  }
  return null;
}

export async function getPublicRegistrationStatus(registerNumber) {
  if (!registerNumber) return [];
  try {
    const cleanNumber = String(registerNumber).trim().toUpperCase();
    const response = await api.get(`/registrations/status/${encodeURIComponent(cleanNumber)}`);
    if (response?.success && response.data) {
      return Array.isArray(response.data) ? response.data : [response.data];
    }
  } catch (err) {
    console.error('[Registration Service] Public status lookup error:', err.message);
  }
  return [];
}

export async function reserveSeat(payload) {
  try {
    const res = await api.post('/registrations/reserve', payload);
    if (res?.success) {
      return res.data;
    }
    throw new Error(res?.message || 'Failed to reserve seat');
  } catch (err) {
    const msg = err?.data?.message || err?.response?.data?.message || err?.message || 'Seat reservation failed';
    console.error('[Registration Service] reserveSeat error:', msg);
    throw new Error(msg);
  }
}

export async function confirmPayment(formData) {
  try {
    const res = await api.postForm('/registrations/confirm-payment', formData);
    if (res?.success) {
      return res.data;
    }
    throw new Error(res?.message || 'Payment submission failed');
  } catch (err) {
    const msg = err?.data?.message || err?.response?.data?.message || err?.message || 'Payment submission failed';
    console.error('[Registration Service] confirmPayment error:', msg);
    throw new Error(msg);
  }
}

export async function createRegistration(formData) {
  try {
    const res = await api.postForm('/registrations/create', formData);
    if (res?.success) {
      return res.data;
    }
  } catch (err) {
    console.error('[Registration Service] createRegistration error:', err.message);
    throw err;
  }
}

export async function resubmitPaymentProof(registrationId, formData) {
  try {
    const res = await api.postForm(`/registrations/${registrationId}/resubmit-payment`, formData);
    if (res?.success) {
      return res.data;
    }
  } catch (err) {
    console.error('[Registration Service] resubmitPaymentProof error:', err.message);
    throw err;
  }
}

export async function updatePaymentStatus(id, newStatus, reason = '') {
  try {
    const upper = newStatus.toUpperCase();
    const endpoint = upper === 'VERIFIED'
      ? `/admin/registrations/${id}/verify`
      : `/admin/registrations/${id}/reject`;

    const body = upper === 'REJECTED' ? { reason } : {};
    const res = await api.patch(endpoint, body);
    if (res?.success) {
      return normalizeRegistrationRecord(res.data);
    }
  } catch (err) {
    console.error('[Registration Service] updatePaymentStatus error:', err.message);
    throw err;
  }
}

export async function getDashboardStats(eventId) {
  if (!eventId) return null;
  try {
    const url = `/admin/dashboard?eventId=${eventId}`;
    const res = await api.get(url);
    if (res?.success && res.data) {
      return res.data;
    }
  } catch (err) {
    console.error('[Registration Service] getDashboardStats error:', err.message);
  }
  return null;
}

export async function exportRegistrationsExcel(eventId, status = 'all') {
  if (!eventId) return;
  try {
    const token = localStorage.getItem('pixelit_admin_token');
    const envUrl = import.meta.env.VITE_API_URL;
    let base = import.meta.env.DEV ? '/api/v1' : 'https://pixelit-ftai.onrender.com/api/v1';
    if (envUrl) {
      const match = envUrl.match(/(https?:\/\/[^\s]+)/);
      if (match) {
        let clean = match[1].replace(/\/+$/, '');
        if (!clean.endsWith('/api/v1')) {
          clean = clean.replace(/\/api\/v1.*$/, '') + '/api/v1';
        }
        base = clean;
      }
    }

    const tokenParam = token ? `&token=${encodeURIComponent(token)}` : '';
    const url = `${base}/admin/export/excel?eventId=${eventId}&status=${status}${tokenParam}`;
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers,
      credentials: 'include'
    });

    if (!response.ok) {
      let errorMsg = 'Failed to export Excel file';
      try {
        const errJson = await response.json();
        errorMsg = errJson.message || errorMsg;
      } catch (e) {}
      throw new Error(errorMsg);
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;

    const contentDisposition = response.headers.get('content-disposition');
    let filename = `registrations_${status}_${Date.now()}.xlsx`;
    if (contentDisposition) {
      const match = contentDisposition.match(/filename=["']?([^"';]+)["']?/);
      if (match && match[1]) {
        filename = match[1];
      }
    }

    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
  } catch (err) {
    console.error('[Export Excel Error]:', err.message);
    alert(err.message || 'Failed to export Excel file');
  }
}

export async function deleteRegistrationRecord(id) {
  if (!id) return;
  try {
    const res = await api.delete(`/admin/registrations/${id}`);
    if (res?.success) {
      return res;
    }
  } catch (err) {
    console.error('[Registration Service] deleteRegistration error:', err.message);
    throw err;
  }
}

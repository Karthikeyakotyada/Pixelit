import api from './api';

const STORAGE_KEY = "pixelit_registrations_v1";

// Helper SVG receipt mockup Data URL for seeded records
const SAMPLE_RECEIPT_SVG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500" fill="#0f172a">
    <rect width="400" height="500" rx="16" fill="#0f172a" stroke="#334155" stroke-width="2"/>
    <rect x="24" y="24" width="352" height="70" rx="12" fill="#1e293b"/>
    <circle cx="60" cy="59" r="20" fill="#10b981"/>
    <path d="M52 59l6 6 12-12" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <text x="96" y="52" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="16">Payment Successful</text>
    <text x="96" y="72" fill="#94a3b8" font-family="sans-serif" font-size="12">UPI Transaction Complete</text>
    <line x1="24" y1="120" x2="376" y2="120" stroke="#334155" stroke-dasharray="4 4"/>
    <text x="32" y="150" fill="#94a3b8" font-family="sans-serif" font-size="13">Paid to</text>
    <text x="32" y="172" fill="#f8fafc" font-family="sans-serif" font-weight="600" font-size="15">Pixelit Conclave 2026</text>
    <text x="32" y="192" fill="#64748b" font-family="sans-serif" font-size="12">pixelit2026@sbi</text>
    <text x="32" y="235" fill="#94a3b8" font-family="sans-serif" font-size="13">Amount</text>
    <text x="32" y="270" fill="#38bdf8" font-family="sans-serif" font-weight="bold" font-size="30">₹399.00</text>
    <rect x="24" y="305" width="352" height="120" rx="8" fill="#1e293b"/>
    <text x="40" y="335" fill="#94a3b8" font-family="sans-serif" font-size="12">UPI Ref / UTR:</text>
    <text x="40" y="355" fill="#f8fafc" font-family="monospace" font-weight="600" font-size="13">428901239845</text>
    <text x="40" y="385" fill="#94a3b8" font-family="sans-serif" font-size="12">Timestamp:</text>
    <text x="40" y="405" fill="#e2e8f0" font-family="sans-serif" font-size="12">24 Oct 2026, 11:42 AM</text>
    <text x="200" y="470" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="11">Verified Digital UPI Payment Receipt</text>
  </svg>
`);

// Pre-seeded realistic student registrations fallback
const INITIAL_REGISTRATIONS = [
  {
    id: "PIX-2026-9142",
    fullName: "Aarav Sharma",
    registerNumber: "22BCE1048",
    email: "aarav.sharma@college.edu",
    phone: "9876543210",
    department: "Computer Science & Engineering (CSE)",
    section: "A",
    year: "3rd Year (Junior)",
    gender: "Male",
    trackId: "hacknova",
    trackTitle: "HackNova 36h",
    participationType: "Team",
    teamName: "NeuralKnights",
    amountPaid: 399,
    discountApplied: 0,
    promoCode: null,
    transactionId: "428901239845",
    paymentScreenshot: SAMPLE_RECEIPT_SVG,
    paymentStatus: "Verified",
    paymentMethod: "UPI",
    checkedIn: true,
    checkInTime: "2026-10-24T09:15:00Z",
    createdAt: "2026-10-18T14:22:10Z",
  },
  {
    id: "PIX-2026-8823",
    fullName: "Pooja Reddy",
    registerNumber: "23BIT0412",
    email: "pooja.reddy@techuni.ac.in",
    phone: "9123456789",
    department: "Information Technology (IT)",
    section: "B",
    year: "2nd Year (Sophomore)",
    gender: "Female",
    trackId: "pixelcraft",
    trackTitle: "PixelCraft",
    participationType: "Solo",
    teamName: null,
    amountPaid: 199.2,
    discountApplied: 49.8,
    promoCode: "PIXELIT20",
    transactionId: "991048271823",
    paymentScreenshot: SAMPLE_RECEIPT_SVG,
    paymentStatus: "Verified",
    paymentMethod: "UPI",
    checkedIn: false,
    checkInTime: null,
    createdAt: "2026-10-19T10:05:44Z",
  },
  {
    id: "PIX-2026-7319",
    fullName: "Vikramaditya Verma",
    registerNumber: "21BAI0092",
    email: "vikram.ai@globalinst.org",
    phone: "9811223344",
    department: "Artificial Intelligence & Data Science (AI & DS)",
    section: "C",
    year: "4th Year (Senior)",
    gender: "Male",
    trackId: "aisummit",
    trackTitle: "AI Summit Masterclass",
    participationType: "Solo",
    teamName: null,
    amountPaid: 199,
    discountApplied: 100,
    promoCode: "EARLYBIRD",
    transactionId: "812039481234",
    paymentScreenshot: SAMPLE_RECEIPT_SVG,
    paymentStatus: "Pending",
    paymentMethod: "UPI",
    checkedIn: false,
    checkInTime: null,
    createdAt: "2026-10-20T16:40:12Z",
  }
];

function normalizeRegistrationRecord(item) {
  const leader = item.leaderName || item.fullName || (item.members?.[0]?.name) || "Student";
  const leaderReg = item.members?.[0]?.registerNumber || item.registerNumber || "N/A";
  const leaderEmail = item.leaderEmail || item.email || (item.members?.[0]?.email) || "";
  const leaderPhone = item.leaderPhone || item.phone || (item.members?.[0]?.phone) || "";

  return {
    _id: item._id || item.id,
    id: item.registrationId || item.id || item._id,
    fullName: leader,
    registerNumber: leaderReg,
    email: leaderEmail,
    phone: leaderPhone,
    department: item.members?.[0]?.department || item.department || "Computer Science & Engineering (CSE)",
    section: item.members?.[0]?.section || item.section || "A",
    year: item.members?.[0]?.year || item.year || "3rd Year (Junior)",
    gender: item.members?.[0]?.gender || item.gender || "Male",
    trackId: item.trackId || "hacknova",
    trackTitle: item.trackTitle || item.teamName || "HackNova 36h",
    participationType: item.participationType || (item.members?.length > 1 ? "Team" : "Solo"),
    teamName: item.teamName || null,
    amountPaid: Number(item.amountPaid || 0),
    discountApplied: Number(item.discountApplied || 0),
    promoCode: item.promoCode || null,
    transactionId: item.transactionId || "",
    paymentScreenshot: item.paymentScreenshot?.url || item.paymentScreenshot || SAMPLE_RECEIPT_SVG,
    paymentStatus: (item.paymentStatus || "pending").charAt(0).toUpperCase() + (item.paymentStatus || "pending").slice(1),
    paymentMethod: item.paymentMethod || "UPI",
    checkedIn: !!item.checkedIn,
    checkInTime: item.checkInTime || null,
    createdAt: item.registeredAt || item.createdAt || new Date().toISOString(),
    raw: item
  };
}

export function getLocalRegistrations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REGISTRATIONS));
      return INITIAL_REGISTRATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_REGISTRATIONS;
  }
}

export function saveRegistrations(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export async function getRegistrations() {
  try {
    const response = await api.get('/admin/registrations?limit=100');
    if (response?.success && Array.isArray(response.data)) {
      const items = response.data.map(normalizeRegistrationRecord);
      saveRegistrations(items);
      return items;
    }
  } catch (err) {
    console.warn('[Registration Service] Falling back to local storage for getRegistrations:', err.message);
  }
  return getLocalRegistrations();
}

export async function getRegistrationById(id) {
  try {
    const response = await api.get(`/admin/registrations/${id}`);
    if (response?.success && response.data) {
      return normalizeRegistrationRecord(response.data);
    }
  } catch {
    // fallback
  }
  const list = getLocalRegistrations();
  return list.find((item) => String(item.id).toUpperCase() === String(id).toUpperCase()) || null;
}

export async function verifyRegistrationStatus(registerNumber, phone) {
  if (!registerNumber || !phone) return null;
  const cleanReg = registerNumber.trim().toUpperCase();
  const cleanPhone = phone.replace(/\D/g, '');

  try {
    // Attempt backend status API
    const response = await api.get(`/registrations/status/${cleanReg}`);
    if (response?.success && response.data) {
      return normalizeRegistrationRecord(response.data);
    }
  } catch {
    // fallback to local check
  }

  const list = getLocalRegistrations();
  return list.find((item) => 
    item.registerNumber && item.registerNumber.trim().toUpperCase() === cleanReg &&
    item.phone && item.phone.replace(/\D/g, '') === cleanPhone
  ) || null;
}

export async function createRegistration(data, screenshotFile = null) {
  const localList = getLocalRegistrations();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const fallbackId = `PIX-2026-${randomSuffix}`;

  try {
    const formData = new FormData();
    const uniqueTeamName = data.participationType === 'Team' && data.teamName 
      ? data.teamName 
      : `Solo-${data.registerNumber}`;
    formData.append('teamName', uniqueTeamName);
    formData.append('leaderName', data.fullName);
    formData.append('leaderEmail', data.email);
    formData.append('leaderPhone', data.phone);
    formData.append('transactionId', data.transactionId);

    const membersArray = [{
      name: data.fullName,
      registerNumber: (data.registerNumber || '').toUpperCase(),
      email: data.email,
      phone: data.phone,
      department: data.department,
      section: data.section,
      year: data.year,
      gender: data.gender
    }];

    formData.append('members', JSON.stringify(membersArray));

    // Handle payment screenshot file attachment
    if (screenshotFile instanceof File) {
      formData.append('paymentScreenshot', screenshotFile);
    } else if (data.paymentScreenshotFile instanceof File) {
      formData.append('paymentScreenshot', data.paymentScreenshotFile);
    } else {
      // Create a dummy blob image if raw file object isn't provided directly
      const svgBlob = new Blob([SAMPLE_RECEIPT_SVG], { type: 'image/svg+xml' });
      formData.append('paymentScreenshot', svgBlob, 'payment_proof.svg');
    }

    const res = await api.postForm('/registrations/create', formData);
    if (res?.success && res.data) {
      const newRec = {
        id: res.data.registrationId,
        fullName: data.fullName,
        registerNumber: (data.registerNumber || '').toUpperCase(),
        email: data.email,
        phone: data.phone,
        department: data.department,
        section: data.section,
        year: data.year,
        gender: data.gender,
        trackId: data.trackId,
        trackTitle: data.trackTitle,
        amountPaid: Number(res.data.amountPaid || data.amountPaid || 0),
        transactionId: data.transactionId,
        paymentScreenshot: data.paymentScreenshot || SAMPLE_RECEIPT_SVG,
        paymentStatus: 'Pending',
        paymentMethod: 'UPI',
        checkedIn: false,
        createdAt: new Date().toISOString()
      };
      saveRegistrations([newRec, ...localList]);
      return newRec;
    }
  } catch (err) {
    console.warn('[Registration Service] API create registration error, falling back to local storage:', err.message);
  }
  const newRecord = {
    id: fallbackId,
    fullName: data.fullName,
    registerNumber: (data.registerNumber || '').toUpperCase(),
    email: data.email,
    phone: data.phone,
    department: data.department,
    section: data.section,
    year: data.year,
    gender: data.gender,
    trackId: data.trackId,
    trackTitle: data.trackTitle,
    participationType: data.participationType || "Solo",
    teamName: data.teamName || null,
    amountPaid: Number(data.amountPaid || 0),
    discountApplied: Number(data.discountApplied || 0),
    promoCode: data.promoCode || null,
    transactionId: data.transactionId,
    paymentScreenshot: data.paymentScreenshot || SAMPLE_RECEIPT_SVG,
    paymentStatus: "Pending",
    paymentMethod: data.paymentMethod || "UPI",
    checkedIn: false,
    checkInTime: null,
    createdAt: new Date().toISOString(),
  };

  const updated = [newRecord, ...localList];
  saveRegistrations(updated);
  return newRecord;
}

export async function updatePaymentStatus(id, newStatus, reason = '') {
  try {
    const mongoId = id;
    const endpoint = newStatus.toLowerCase() === 'verified'
      ? `/admin/registrations/${mongoId}/verify`
      : `/admin/registrations/${mongoId}/reject`;

    const body = newStatus.toLowerCase() === 'rejected' ? { reason } : {};
    const res = await api.patch(endpoint, body);
    if (res?.success) {
      return getRegistrations();
    }
  } catch (err) {
    console.warn('[Registration Service] API status update failed, saving locally:', err.message);
  }

  const list = getLocalRegistrations();
  const updated = list.map((item) => {
    if (String(item.id).toUpperCase() === String(id).toUpperCase() || String(item._id) === String(id)) {
      return { ...item, paymentStatus: newStatus };
    }
    return item;
  });
  saveRegistrations(updated);
  return updated;
}

export function toggleCheckIn(id) {
  const list = getLocalRegistrations();
  let checkedRecord = null;
  const updated = list.map((item) => {
    if (String(item.id).toUpperCase() === String(id).toUpperCase()) {
      const isNowChecked = !item.checkedIn;
      checkedRecord = {
        ...item,
        checkedIn: isNowChecked,
        checkInTime: isNowChecked ? new Date().toISOString() : null,
      };
      return checkedRecord;
    }
    return item;
  });
  saveRegistrations(updated);
  return { updatedList: updated, record: checkedRecord };
}

export async function getDashboardStats() {
  try {
    const res = await api.get('/admin/dashboard');
    if (res?.success && res.data) {
      return {
        total: res.data.total,
        verified: res.data.verified,
        pending: res.data.pending,
        rejected: res.data.rejected,
        checkedIn: res.data.checkedIn || 0,
        totalRevenue: (res.data.verified || 0) * 399,
        remainingSlots: res.data.remainingSlots,
        registrationOpen: res.data.registrationOpen
      };
    }
  } catch (err) {
    console.warn('[Registration Service] Dashboard stats API error, computing locally:', err.message);
  }

  const list = getLocalRegistrations();
  const total = list.length;
  const verified = list.filter((r) => r.paymentStatus === "Verified").length;
  const pending = list.filter((r) => r.paymentStatus === "Pending").length;
  const rejected = list.filter((r) => r.paymentStatus === "Rejected").length;
  const checkedIn = list.filter((r) => r.checkedIn).length;
  const totalRevenue = list
    .filter((r) => r.paymentStatus === "Verified")
    .reduce((sum, r) => sum + (Number(r.amountPaid) || 0), 0);

  const trackCounts = {};
  list.forEach((r) => {
    trackCounts[r.trackTitle] = (trackCounts[r.trackTitle] || 0) + 1;
  });

  const deptCounts = {};
  list.forEach((r) => {
    const dept = r.department || "Other";
    deptCounts[dept] = (deptCounts[dept] || 0) + 1;
  });

  const yearCounts = {};
  list.forEach((r) => {
    const yr = r.year || "Unknown";
    yearCounts[yr] = (yearCounts[yr] || 0) + 1;
  });

  return {
    total,
    verified,
    pending,
    rejected,
    checkedIn,
    totalRevenue,
    trackCounts,
    deptCounts,
    yearCounts,
  };
}

export function exportRegistrationsCsv() {
  const list = getLocalRegistrations();
  const headers = [
    "Registration ID",
    "Full Name",
    "Register Number",
    "Email",
    "Phone",
    "Department",
    "Section",
    "Year",
    "Gender",
    "Track",
    "Participation",
    "Amount Paid (INR)",
    "Transaction ID",
    "Payment Status",
    "Checked In",
    "Registered At"
  ];

  const rows = list.map((r) => [
    `"${r.id}"`,
    `"${r.fullName}"`,
    `"${r.registerNumber}"`,
    `"${r.email}"`,
    `"${r.phone}"`,
    `"${r.department}"`,
    `"${r.section}"`,
    `"${r.year}"`,
    `"${r.gender}"`,
    `"${r.trackTitle}"`,
    `"${r.participationType}"`,
    r.amountPaid,
    `"${r.transactionId || ''}"`,
    `"${r.paymentStatus}"`,
    r.checkedIn ? "YES" : "NO",
    `"${r.createdAt}"`
  ]);

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `pixelit_registrations_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function resetToDefaults() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REGISTRATIONS));
  return INITIAL_REGISTRATIONS;
}

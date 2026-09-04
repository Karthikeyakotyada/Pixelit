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

// Pre-seeded realistic student registrations with all 8 PRD fields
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
  },
  {
    id: "PIX-2026-6204",
    fullName: "Ananya Iyer",
    registerNumber: "24BCE2110",
    email: "ananya.iyer@college.edu",
    phone: "9740112233",
    department: "Computer Science & Engineering (CSE)",
    section: "A",
    year: "1st Year (Fresher)",
    gender: "Female",
    trackId: "allaccess",
    trackTitle: "VIP All-Access Pass",
    participationType: "Solo",
    teamName: null,
    amountPaid: 699,
    discountApplied: 0,
    promoCode: null,
    transactionId: "551290384711",
    paymentScreenshot: SAMPLE_RECEIPT_SVG,
    paymentStatus: "Verified",
    paymentMethod: "Card",
    checkedIn: false,
    checkInTime: null,
    createdAt: "2026-10-21T11:18:29Z",
  },
  {
    id: "PIX-2026-5912",
    fullName: "Karthik Rajan",
    registerNumber: "22BEC0345",
    email: "karthik.rajan@ece.edu",
    phone: "9655443322",
    department: "Electronics & Communication Engineering (ECE)",
    section: "B",
    year: "3rd Year (Junior)",
    gender: "Male",
    trackId: "byterace",
    trackTitle: "ByteRace 2.0",
    participationType: "Solo",
    teamName: null,
    amountPaid: 199,
    discountApplied: 0,
    promoCode: null,
    transactionId: "338910283746",
    paymentScreenshot: SAMPLE_RECEIPT_SVG,
    paymentStatus: "Pending",
    paymentMethod: "UPI",
    checkedIn: false,
    checkInTime: null,
    createdAt: "2026-10-22T08:35:10Z",
  }
];

export function getRegistrations() {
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

export function getRegistrationById(id) {
  const list = getRegistrations();
  return list.find((item) => item.id.toUpperCase() === id.toUpperCase()) || null;
}

export function verifyRegistrationStatus(registerNumber, phone) {
  if (!registerNumber || !phone) return null;
  const list = getRegistrations();
  const cleanReg = registerNumber.trim().toUpperCase();
  const cleanPhone = phone.replace(/\D/g, '');
  return list.find((item) => 
    item.registerNumber && item.registerNumber.trim().toUpperCase() === cleanReg &&
    item.phone && item.phone.replace(/\D/g, '') === cleanPhone
  ) || null;
}

export function createRegistration(data) {
  const list = getRegistrations();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newId = `PIX-2026-${randomSuffix}`;

  const newRecord = {
    id: newId,
    fullName: data.fullName,
    registerNumber: data.registerNumber.toUpperCase(),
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
    paymentStatus: "Pending", // Set to pending for Admin verification
    paymentMethod: data.paymentMethod || "UPI",
    checkedIn: false,
    checkInTime: null,
    createdAt: new Date().toISOString(),
  };

  const updated = [newRecord, ...list];
  saveRegistrations(updated);
  return newRecord;
}

export function updatePaymentStatus(id, newStatus) {
  const list = getRegistrations();
  const updated = list.map((item) => {
    if (item.id.toUpperCase() === id.toUpperCase()) {
      return { ...item, paymentStatus: newStatus };
    }
    return item;
  });
  saveRegistrations(updated);
  return updated;
}

export function toggleCheckIn(id) {
  const list = getRegistrations();
  let checkedRecord = null;
  const updated = list.map((item) => {
    if (item.id.toUpperCase() === id.toUpperCase()) {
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

export function getDashboardStats() {
  const list = getRegistrations();
  const total = list.length;
  const verified = list.filter((r) => r.paymentStatus === "Verified").length;
  const pending = list.filter((r) => r.paymentStatus === "Pending").length;
  const rejected = list.filter((r) => r.paymentStatus === "Rejected").length;
  const checkedIn = list.filter((r) => r.checkedIn).length;
  const totalRevenue = list
    .filter((r) => r.paymentStatus === "Verified")
    .reduce((sum, r) => sum + (Number(r.amountPaid) || 0), 0);

  // Group by Track
  const trackCounts = {};
  list.forEach((r) => {
    trackCounts[r.trackTitle] = (trackCounts[r.trackTitle] || 0) + 1;
  });

  // Group by Department
  const deptCounts = {};
  list.forEach((r) => {
    const dept = r.department || "Other";
    deptCounts[dept] = (deptCounts[dept] || 0) + 1;
  });

  // Group by Year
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
  const list = getRegistrations();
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

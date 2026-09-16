const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

const {
  getAllRegistrations,
  getRegistrationById,
  verifyRegistration,
  rejectRegistration,
  deleteRegistration,
  getDashboardStats
} = require('../controllers/adminRegistrationController');

const {
  getOverviewStats,
  getAllEvents,
  getSettings,
  updateSettings,
  createEvent,
  activateEvent,
  closeRegistration,
  reopenRegistration,
  endEvent,
  uploadQrCode,
  deleteQrCode,
  addWhatsappGroup,
  updateWhatsappGroup,
  deleteWhatsappGroup
} = require('../controllers/adminSettingsController');

const { exportExcel } = require('../controllers/exportController');

// All admin routes protected server-side
router.use(protectAdmin);

// System Overview & Events Management
router.get('/overview', getOverviewStats);
router.get('/events', getAllEvents);
router.post('/event/create', createEvent);
router.get('/settings', getSettings);
router.patch('/settings', updateSettings);

// Event Operational Controls
router.post('/event/:id/activate', activateEvent);
router.post('/event/:id/close-registration', closeRegistration);
router.post('/event/:id/reopen-registration', reopenRegistration);
router.post('/event/:id/end', endEvent);

// QR Code & WhatsApp Config
router.post('/settings/qr', upload.single('qrCode'), uploadQrCode);
router.delete('/settings/qr', deleteQrCode);
router.post('/settings/whatsapp', addWhatsappGroup);
router.patch('/settings/whatsapp/:id', updateWhatsappGroup);
router.delete('/settings/whatsapp/:id', deleteWhatsappGroup);

// Registrations & Payments
router.get('/dashboard', getDashboardStats);
router.get('/registrations', getAllRegistrations);
router.get('/registrations/:id', getRegistrationById);
router.patch('/registrations/:id/verify', verifyRegistration);
router.patch('/registrations/:id/reject', rejectRegistration);
router.delete('/registrations/:id', deleteRegistration);

// Export
router.get('/export/excel', exportExcel);

module.exports = router;
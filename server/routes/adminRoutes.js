const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const {
  getAllRegistrations,
  getPendingRegistrations,
  getRegistrationById,
  verifyRegistration,
  rejectRegistration,
  getDashboardStats
} = require('../controllers/adminRegistrationController');
const {
  getSettings,
  updateSettings,
  uploadQrCode,
  deleteQrCode,
  addWhatsappGroup,
  updateWhatsappGroup,
  deleteWhatsappGroup
} = require('../controllers/adminSettingsController');
const { exportExcel } = require('../controllers/exportController');

router.use(protectAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/registrations', getAllRegistrations);
router.get('/registrations/pending', getPendingRegistrations);
router.get('/registrations/:id', getRegistrationById);
router.patch('/registrations/:id/verify', verifyRegistration);
router.patch('/registrations/:id/reject', rejectRegistration);

router.get('/settings', getSettings);
router.patch('/settings', updateSettings);
router.post('/settings/qr', upload.single('qrCode'), uploadQrCode);
router.delete('/settings/qr', deleteQrCode);
router.post('/settings/whatsapp', addWhatsappGroup);
router.patch('/settings/whatsapp/:id', updateWhatsappGroup);
router.delete('/settings/whatsapp/:id', deleteWhatsappGroup);

router.get('/export/excel', exportExcel);

module.exports = router;
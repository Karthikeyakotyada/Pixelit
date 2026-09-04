const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middleware/authMiddleware');
const {
  getAllRegistrations,
  getPendingRegistrations,
  getRegistrationById,
  verifyRegistration,
  rejectRegistration,
  getDashboardStats
} = require('../controllers/adminRegistrationController');

// Every single route below requires a valid admin login — this one
// line protects all of them at once.
router.use(protectAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/registrations', getAllRegistrations);
router.get('/registrations/pending', getPendingRegistrations);
router.get('/registrations/:id', getRegistrationById);
router.patch('/registrations/:id/verify', verifyRegistration);
router.patch('/registrations/:id/reject', rejectRegistration);

module.exports = router;
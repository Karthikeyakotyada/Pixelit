const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
  createRegistration,
  resubmitPayment,
  getRegistrationStatus,
  checkEligibility
} = require('../controllers/registrationController');
const { registrationLimiter } = require('../middleware/rateLimiter');

router.post('/check', registrationLimiter, checkEligibility);
router.post('/create', registrationLimiter, upload.single('paymentScreenshot'), createRegistration);
router.post('/:registrationId/resubmit-payment', registrationLimiter, upload.single('paymentScreenshot'), resubmitPayment);
router.get('/status/:registerNumber', getRegistrationStatus);

module.exports = router;
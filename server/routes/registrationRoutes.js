const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { createRegistration, getRegistrationStatus, checkEligibility } = require('../controllers/registrationController');
const { registrationLimiter } = require('../middleware/rateLimiter');

router.post('/check', registrationLimiter, checkEligibility);
router.post('/create', registrationLimiter, upload.single('paymentScreenshot'), createRegistration);
router.get('/status/:registrationId', getRegistrationStatus);

module.exports = router;
const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { createRegistration, getRegistrationStatus } = require('../controllers/registrationController');

router.post('/create', upload.single('paymentScreenshot'), createRegistration);
router.get('/status/:registrationId', getRegistrationStatus);

module.exports = router;
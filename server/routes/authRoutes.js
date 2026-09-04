const express = require('express');
const router = express.Router();
const { adminLogin, adminLogout } = require('../controllers/authController');
const { loginLimiter } = require('../middleware/rateLimiter');

router.post('/admin/login', loginLimiter, adminLogin);
router.post('/admin/logout', adminLogout);

module.exports = router;
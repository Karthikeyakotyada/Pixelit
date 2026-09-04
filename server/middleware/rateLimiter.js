const rateLimit = require('express-rate-limit');

// Admin login: 5 attempts per 15 minutes per IP — stops brute-forcing
// the admin password.
exports.loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

// Registration submission: 10 per 15 minutes per IP — generous enough
// for a real student retrying a typo, but stops spam/abuse.
exports.registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});
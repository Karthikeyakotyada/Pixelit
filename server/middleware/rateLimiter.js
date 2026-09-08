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

// Registration submission & eligibility checks:
// Redesigned for shared Wi-Fi / NAT scenarios (e.g., 300+ students on one campus Wi-Fi IP).
// Keys by IP + registerNumber/email so each student gets an isolated bucket (15 attempts / 15 min),
// while allowing up to 1000 total registration requests per 15 min for the shared IP pool.
exports.registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  keyGenerator: (req) => {
    const regNum = req.body?.registerNumber ? String(req.body.registerNumber).trim().toUpperCase() : '';
    const email = req.body?.leaderEmail ? String(req.body.leaderEmail).trim().toLowerCase() : '';
    const identifier = regNum || email;
    return identifier ? `${req.ip}_${identifier}` : req.ip;
  },
  message: { success: false, message: 'Too many registration attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});
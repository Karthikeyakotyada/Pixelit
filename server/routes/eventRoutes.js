const express = require('express');
const router = express.Router();
const { getPublicSettings } = require('../controllers/eventController');

router.get('/settings', getPublicSettings);

module.exports = router;
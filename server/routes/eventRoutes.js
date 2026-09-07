const express = require('express');
const router = express.Router();
const { getPublicEvents, getPublicEventById } = require('../controllers/eventController');

router.get('/', getPublicEvents);
router.get('/settings', getPublicEvents); // Alias for compatibility
router.get('/:id', getPublicEventById);

module.exports = router;
const express = require('express');
const { getPublicMessages, getPrivateMessages } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Require login for both
router.use(protect);

router.get('/public/:eventId', getPublicMessages);
router.get('/private/:eventId/:otherUserId', getPrivateMessages);

module.exports = router;

const express = require('express');
const { uploadProof, verifyProof, getPendingProofs } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Students upload their payment proof
router.post('/proof', protect, authorize('STUDENT'), uploadProof);

// Organizers fetch pending proofs for their event
router.get('/proof/event/:eventId', protect, authorize('ORGANIZER'), getPendingProofs);

// Organizers verify the uploaded proof
router.put('/proof/:id/verify', protect, authorize('ORGANIZER'), verifyProof);

module.exports = router;

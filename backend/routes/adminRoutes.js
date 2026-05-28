const express = require('express');
const { getUsers, getUserById, toggleBanUser, changeUserRole } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply protect and authorize('ADMIN') to ALL routes in this file
router.use(protect, authorize('ADMIN'));

router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/ban', toggleBanUser);
router.put('/users/:id/role', changeUserRole);

module.exports = router;

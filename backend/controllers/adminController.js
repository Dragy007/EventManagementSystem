const User = require('../models/User');

// @desc    Get all users (excluding passwords)
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get a single user by ID
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Ban or Unban a user
// @route   PUT /api/admin/users/:id/ban
// @access  Private/Admin
const toggleBanUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Prevent admin from banning themselves
    if (user.role === 'ADMIN') {
      return res.status(400).json({ message: 'Cannot ban an admin' });
    }

    user.isBanned = !user.isBanned; // Toggle the ban status
    const updatedUser = await user.save();
    
    res.json({
      message: `User has been ${updatedUser.isBanned ? 'banned' : 'unbanned'}`,
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        isBanned: updatedUser.isBanned
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Change user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
const changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    
    // Only allow switching between STUDENT and ORGANIZER
    if (!['STUDENT', 'ORGANIZER'].includes(role)) {
      return res.status(400).json({ message: 'Role can only be changed to STUDENT or ORGANIZER' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Prevent changing admin roles
    if (user.role === 'ADMIN') {
      return res.status(400).json({ message: 'Cannot modify admin role' });
    }

    user.role = role;
    const updatedUser = await user.save();

    res.json({
      message: `User role updated to ${role}`,
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        role: updatedUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getUsers,
  getUserById,
  toggleBanUser,
  changeUserRole
};

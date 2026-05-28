const express = require('express');
const { upload } = require('../config/cloudinary');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Upload an image and get the Cloudinary URL
// @route   POST /api/upload
// @access  Private
// The 'upload.single("image")' middleware intercepts the file attached to the "image" key
router.post('/', protect, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    // req.file.path contains the secure Cloudinary URL
    res.json({ imageUrl: req.file.path });
  } catch (error) {
    res.status(500).json({ message: 'Image upload failed', error: error.message });
  }
});

module.exports = router;

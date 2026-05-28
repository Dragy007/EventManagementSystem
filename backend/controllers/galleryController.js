const GalleryImage = require('../models/GalleryImage');
const Event = require('../models/Event');

// @desc    Upload an image request to the gallery
// @route   POST /api/gallery
// @access  Private
const uploadGalleryImage = async (req, res) => {
  try {
    const { eventId, imageUrl } = req.body;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // If the uploader is the organizer, we can auto-approve it
    const isOrganizer = event.organizerId.toString() === req.user._id.toString();

    const newImage = new GalleryImage({
      eventId,
      uploadedBy: req.user._id,
      imageUrl,
      approved: isOrganizer // Auto-approve if Organizer uploaded it
    });

    const savedImage = await newImage.save();
    res.status(201).json(savedImage);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all APPROVED images for an event (Public Gallery)
// @route   GET /api/gallery/:eventId
// @access  Private
const getEventGallery = async (req, res) => {
  try {
    const images = await GalleryImage.find({ 
      eventId: req.params.eventId, 
      approved: true 
    }).populate('uploadedBy', 'name');
    
    res.json(images);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all PENDING images for an event
// @route   GET /api/gallery/:eventId/pending
// @access  Private/Organizer
const getPendingGalleryImages = async (req, res) => {
  try {
    // Only fetch for events the logged-in organizer owns
    const event = await Event.findById(req.params.eventId);
    if (!event || event.organizerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const images = await GalleryImage.find({ 
      eventId: req.params.eventId, 
      approved: false 
    }).populate('uploadedBy', 'name');

    res.json(images);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Approve a gallery image
// @route   PUT /api/gallery/:id/approve
// @access  Private/Organizer
const approveGalleryImage = async (req, res) => {
  try {
    const image = await GalleryImage.findById(req.params.id);
    if (!image) return res.status(404).json({ message: 'Image not found' });

    const event = await Event.findById(image.eventId);
    if (!event || event.organizerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    image.approved = true;
    const updatedImage = await image.save();
    res.json(updatedImage);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a gallery image
// @route   DELETE /api/gallery/:id
// @access  Private/Organizer or Admin
const deleteGalleryImage = async (req, res) => {
  try {
    const image = await GalleryImage.findById(req.params.id);
    if (!image) return res.status(404).json({ message: 'Image not found' });

    // Allow Admin to delete ANY image, and Organizer to delete images for THEIR events
    const event = await Event.findById(image.eventId);
    
    if (req.user.role !== 'ADMIN' && (!event || event.organizerId.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized to delete this image' });
    }

    await GalleryImage.findByIdAndDelete(req.params.id);
    res.json({ message: 'Image removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  uploadGalleryImage,
  getEventGallery,
  getPendingGalleryImages,
  approveGalleryImage,
  deleteGalleryImage
};

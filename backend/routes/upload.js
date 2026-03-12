const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadVideo, uploadImage, uploadAvatar } = require('../config/cloudinary');
const { protect } = require('../middleware/auth');

// @desc    Upload a video file
// @route   POST /api/upload/video
router.post('/video', protect, uploadVideo.single('video'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No video file provided' });
    }
    res.json({
      url: req.file.path,
      publicId: req.file.filename,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Upload a thumbnail image
// @route   POST /api/upload/thumbnail
router.post('/thumbnail', protect, uploadImage.single('thumbnail'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }
    res.json({
      url: req.file.path,
      publicId: req.file.filename,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Upload an avatar image
// @route   POST /api/upload/avatar
router.post('/avatar', protect, uploadAvatar.single('avatar'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }
    res.json({
      url: req.file.path,
      publicId: req.file.filename,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

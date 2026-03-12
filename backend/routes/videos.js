const express = require('express');
const router = express.Router();
const {
  getVideos,
  getVideo,
  createVideo,
  updateVideo,
  deleteVideo,
  likeVideo,
  dislikeVideo,
  addView,
  getTrending,
  getRecommended,
  getUserVideos,
} = require('../controllers/videoController');
const { protect, optionalAuth } = require('../middleware/auth');

// Public routes
router.get('/trending', getTrending);
router.get('/recommended', getRecommended);
router.get('/user/:userId', getUserVideos);
router.get('/', getVideos);
router.get('/:id', getVideo);

// Protected routes
router.post('/', protect, createVideo);
router.put('/:id', protect, updateVideo);
router.delete('/:id', protect, deleteVideo);
router.post('/:id/like', protect, likeVideo);
router.post('/:id/dislike', protect, dislikeVideo);
router.post('/:id/view', addView);

module.exports = router;

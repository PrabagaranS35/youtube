const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  getComments,
  addComment,
  deleteComment,
  likeComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

// Routes for /api/videos/:videoId/comments
router.get('/', getComments);
router.post('/', protect, addComment);

// Routes for /api/comments/:id
router.delete('/:id', protect, deleteComment);
router.post('/:id/like', protect, likeComment);

module.exports = router;

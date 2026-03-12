const express = require('express');
const router = express.Router();
const { getUser, updateUser, subscribe, unsubscribe } = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/:id', optionalAuth, getUser);
router.put('/:id', protect, updateUser);
router.post('/:id/subscribe', protect, subscribe);
router.delete('/:id/subscribe', protect, unsubscribe);

module.exports = router;

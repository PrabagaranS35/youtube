const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Video = require('../models/Video');

// @desc    Get user profile (channel page)
// @route   GET /api/users/:id
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const videoCount = await Video.countDocuments({ userId: user._id, isPublic: true });

    let isSubscribed = false;
    if (req.user) {
      const sub = await Subscription.findOne({
        subscriberId: req.user._id,
        channelId: user._id,
      });
      isSubscribed = !!sub;
    }

    res.json({
      ...user.toObject(),
      videoCount,
      isSubscribed,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    if (req.params.id !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    const { username, description, avatar, banner } = req.body;
    const updateData = {};
    if (username) updateData.username = username;
    if (description !== undefined) updateData.description = description;
    if (avatar) updateData.avatar = avatar;
    if (banner) updateData.banner = banner;

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Subscribe to a channel
// @route   POST /api/users/:id/subscribe
exports.subscribe = async (req, res) => {
  try {
    const channelId = req.params.id;
    const subscriberId = req.user._id;

    if (channelId === subscriberId.toString()) {
      return res.status(400).json({ message: 'Cannot subscribe to yourself' });
    }

    const existingSub = await Subscription.findOne({ subscriberId, channelId });
    if (existingSub) {
      return res.status(400).json({ message: 'Already subscribed' });
    }

    await Subscription.create({ subscriberId, channelId });

    // Increment subscriber count
    await User.findByIdAndUpdate(channelId, { $inc: { subscribers: 1 } });

    // Add to user's subscribedTo
    await User.findByIdAndUpdate(subscriberId, {
      $addToSet: { subscribedTo: channelId },
    });

    const updatedChannel = await User.findById(channelId).select('subscribers');

    res.json({ subscribed: true, subscribers: updatedChannel.subscribers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Unsubscribe from a channel
// @route   DELETE /api/users/:id/subscribe
exports.unsubscribe = async (req, res) => {
  try {
    const channelId = req.params.id;
    const subscriberId = req.user._id;

    const sub = await Subscription.findOneAndDelete({ subscriberId, channelId });
    if (!sub) {
      return res.status(400).json({ message: 'Not subscribed' });
    }

    // Decrement subscriber count
    await User.findByIdAndUpdate(channelId, { $inc: { subscribers: -1 } });

    // Remove from user's subscribedTo
    await User.findByIdAndUpdate(subscriberId, {
      $pull: { subscribedTo: channelId },
    });

    const updatedChannel = await User.findById(channelId).select('subscribers');

    res.json({ subscribed: false, subscribers: updatedChannel.subscribers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

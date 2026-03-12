const Video = require('../models/Video');
const User = require('../models/User');

// @desc    Get all videos (with search & filter)
// @route   GET /api/videos
exports.getVideos = async (req, res) => {
  try {
    const { search, category, sort, limit = 20, page = 1 } = req.query;
    const query = { isPublic: true };

    if (search) {
      query.$text = { $search: search };
    }
    if (category && category !== 'All') {
      query.category = category;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'views') sortOption = { views: -1 };
    if (sort === 'likes') sortOption = { 'likes.length': -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Video.countDocuments(query);

    const videos = await Video.find(query)
      .populate('userId', 'username avatar subscribers')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      videos,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single video
// @route   GET /api/videos/:id
exports.getVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id).populate(
      'userId',
      'username avatar subscribers description'
    );

    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    res.json(video);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload video
// @route   POST /api/videos
exports.createVideo = async (req, res) => {
  try {
    const { title, description, category, tags, duration, videoUrl, thumbnailUrl } = req.body;

    const video = await Video.create({
      title,
      description,
      videoUrl: videoUrl || '',
      thumbnailUrl: thumbnailUrl || '',
      userId: req.user._id,
      category: category || 'Other',
      tags: tags ? (typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : tags) : [],
      duration: duration || '0:00',
    });

    const populatedVideo = await Video.findById(video._id).populate('userId', 'username avatar');
    res.status(201).json(populatedVideo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update video
// @route   PUT /api/videos/:id
exports.updateVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    if (video.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this video' });
    }

    const updatedVideo = await Video.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('userId', 'username avatar');

    res.json(updatedVideo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete video
// @route   DELETE /api/videos/:id
exports.deleteVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    if (video.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this video' });
    }

    await video.deleteOne();
    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Like a video
// @route   POST /api/videos/:id/like
exports.likeVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: 'Video not found' });

    const userId = req.user._id;

    // Remove from dislikes if present
    const dislikeIndex = video.dislikes.indexOf(userId);
    if (dislikeIndex > -1) video.dislikes.splice(dislikeIndex, 1);

    // Toggle like
    const likeIndex = video.likes.indexOf(userId);
    if (likeIndex > -1) {
      video.likes.splice(likeIndex, 1);
    } else {
      video.likes.push(userId);
    }

    await video.save();

    res.json({
      likes: video.likes.length,
      dislikes: video.dislikes.length,
      isLiked: video.likes.includes(userId),
      isDisliked: video.dislikes.includes(userId),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Dislike a video
// @route   POST /api/videos/:id/dislike
exports.dislikeVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: 'Video not found' });

    const userId = req.user._id;

    // Remove from likes if present
    const likeIndex = video.likes.indexOf(userId);
    if (likeIndex > -1) video.likes.splice(likeIndex, 1);

    // Toggle dislike
    const dislikeIndex = video.dislikes.indexOf(userId);
    if (dislikeIndex > -1) {
      video.dislikes.splice(dislikeIndex, 1);
    } else {
      video.dislikes.push(userId);
    }

    await video.save();

    res.json({
      likes: video.likes.length,
      dislikes: video.dislikes.length,
      isLiked: video.likes.includes(userId),
      isDisliked: video.dislikes.includes(userId),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Increment view count
// @route   POST /api/videos/:id/view
exports.addView = async (req, res) => {
  try {
    const video = await Video.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!video) return res.status(404).json({ message: 'Video not found' });

    res.json({ views: video.views });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get trending videos
// @route   GET /api/videos/trending
exports.getTrending = async (req, res) => {
  try {
    const videos = await Video.find({ isPublic: true })
      .populate('userId', 'username avatar')
      .sort({ views: -1, createdAt: -1 })
      .limit(20);

    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recommended videos (basic algorithm based on category + popularity)
// @route   GET /api/videos/recommended
exports.getRecommended = async (req, res) => {
  try {
    const { videoId, category } = req.query;
    const query = { isPublic: true };

    if (videoId) {
      query._id = { $ne: videoId };
    }
    if (category) {
      query.category = category;
    }

    let videos = await Video.find(query)
      .populate('userId', 'username avatar')
      .sort({ views: -1, 'likes.length': -1 })
      .limit(15);

    // If not enough same-category videos, fill with popular ones
    if (videos.length < 10) {
      const moreQuery = { isPublic: true };
      if (videoId) moreQuery._id = { $ne: videoId };
      const existingIds = videos.map((v) => v._id);
      moreQuery._id = { ...moreQuery._id, $nin: existingIds };

      const moreVideos = await Video.find(moreQuery)
        .populate('userId', 'username avatar')
        .sort({ views: -1 })
        .limit(15 - videos.length);

      videos = [...videos, ...moreVideos];
    }

    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get videos by user (channel)
// @route   GET /api/videos/user/:userId
exports.getUserVideos = async (req, res) => {
  try {
    const { sort = 'newest' } = req.query;
    let sortOption = { createdAt: -1 };
    if (sort === 'popular') sortOption = { views: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const videos = await Video.find({ userId: req.params.userId, isPublic: true })
      .populate('userId', 'username avatar')
      .sort(sortOption);

    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

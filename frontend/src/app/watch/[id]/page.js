'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { videoAPI, userAPI } from '@/lib/api';
import { formatViews, formatDate, formatSubscribers } from '@/lib/utils';
import Navbar from '@/components/Navbar/Navbar';
import VideoCard from '@/components/VideoCard/VideoCard';
import Comments from '@/components/Comments/Comments';
import { WatchSkeleton } from '@/components/SkeletonLoading/SkeletonLoading';
import styles from './Watch.module.css';

export default function WatchPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [video, setVideo] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [stats, setStats] = useState({ likes: 0, dislikes: 0, isLiked: false, isDisliked: false });
  const [showFullDesc, setShowFullDesc] = useState(false);

  useEffect(() => {
    fetchData();
    // Increment view
    videoAPI.addView(id).catch(console.error);
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const videoData = await videoAPI.getById(id);
      setVideo(videoData);
      setStats({
        likes: videoData.likes?.length || 0,
        dislikes: videoData.dislikes?.length || 0,
        isLiked: videoData.likes?.includes(user?._id),
        isDisliked: videoData.dislikes?.includes(user?._id),
      });

      // Fetch channel info for subscription status
      if (isAuthenticated && videoData.userId?._id) {
        const channelData = await userAPI.getById(videoData.userId._id);
        setIsSubscribed(channelData.isSubscribed);
      }

      // Fetch recommended
      const recommendedData = await videoAPI.getRecommended(`videoId=${id}&category=${videoData.category}`);
      setRecommended(recommendedData);
    } catch (error) {
      console.error('Error fetching video:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) return router.push('/auth');
    try {
      const data = await videoAPI.like(id);
      setStats(data);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDislike = async () => {
    if (!isAuthenticated) return router.push('/auth');
    try {
      const data = await videoAPI.dislike(id);
      setStats(data);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleSubscribe = async () => {
    if (!isAuthenticated) return router.push('/auth');
    try {
      if (isSubscribed) {
        await userAPI.unsubscribe(video.userId._id);
        setIsSubscribed(false);
        setVideo({ ...video, userId: { ...video.userId, subscribers: video.userId.subscribers - 1 } });
      } else {
        await userAPI.subscribe(video.userId._id);
        setIsSubscribed(true);
        setVideo({ ...video, userId: { ...video.userId, subscribers: video.userId.subscribers + 1 } });
      }
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) return (
    <>
      <Navbar />
      <div className="container page-content">
        <WatchSkeleton />
      </div>
    </>
  );

  if (!video) return <div className="container page-content">Video not found</div>;

  return (
    <>
      <Navbar />
      <div className={`${styles.container} container fade-in`}>
        <div className={styles.mainContent}>
          <div className={styles.playerWrapper}>
            <video
              src={video.videoUrl}
              controls
              autoPlay
              className={styles.player}
              poster={video.thumbnailUrl}
            />
          </div>

          <h1 className={styles.title}>{video.title}</h1>

          <div className={styles.actionsBar}>
            <div className={styles.channelInfo}>
              <button 
                className={styles.avatar} 
                onClick={() => router.push(`/channel/${video.userId?._id}`)}
              >
                {video.userId?.avatar ? (
                  <img src={video.userId.avatar} alt={video.userId.username} />
                ) : (
                  <span>{video.userId?.username?.[0]?.toUpperCase()}</span>
                )}
              </button>
              <div className={styles.channelMeta}>
                <h3 onClick={() => router.push(`/channel/${video.userId?._id}`)}>
                  {video.userId?.username}
                </h3>
                <span>{formatSubscribers(video.userId?.subscribers)}</span>
              </div>
              <button
                className={`btn ${isSubscribed ? 'btn-secondary' : 'btn-subscribe'}`}
                onClick={handleSubscribe}
                disabled={user?._id === video.userId?._id}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>

            <div className={styles.videoActions}>
              <div className={styles.likeDislikeGroup}>
                <button 
                  className={`${styles.actionBtn} ${stats.isLiked ? styles.active : ''}`}
                  onClick={handleLike}
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                    <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/>
                  </svg>
                  <span>{stats.likes}</span>
                </button>
                <div className={styles.separator} />
                <button 
                  className={`${styles.actionBtn} ${stats.isDisliked ? styles.active : ''}`}
                  onClick={handleDislike}
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                    <path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/>
                  </svg>
                </button>
              </div>
              
              <button className={styles.actionBtn}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M11.73 6.36L11 9.64l-.69-3.28C10.05 5.16 9.17 4 8 4c-1.65 0-3 1.35-3 3 0 1.54 1.13 2.8 2.59 2.97l.38.03c-.68.53-1.12 1.34-1.12 2.25 0 1.66 1.34 3 3 3 1.17 0 2.17-.67 2.65-1.65L12 14.35l.49.75c.48.98 1.48 1.65 2.65 1.65 1.66 0 3-1.34 3-3 0-.91-.44-1.72-1.12-2.25l.38-.03C19.87 9.8 21 8.54 21 7c0-1.65-1.35-3-3-3-1.17 0-2.05 1.16-2.31 2.36L15 9.64l-.73-3.28C14.01 5.16 13.13 4 12 4c-1.65 0-3 1.35-3 3 0 .17.02.34.05.5h-.1z" opacity=".3"/>
                  <path d="M14 9V5c0-1.1-.9-2-2-2s-2 .9-2 2v4H5v2h5v4l-3 4h2l2-3 2 3h2l-3-4v-4h5V9h-5z"/>
                </svg>
                <span>Share</span>
              </button>
            </div>
          </div>

          <div className={styles.descriptionCard}>
            <div className={styles.descMeta}>
              <span>{formatViews(video.views)}</span>
              <span>{formatDate(video.createdAt)}</span>
              <span className={styles.categoryBadge}>{video.category}</span>
            </div>
            <div className={`${styles.descText} ${showFullDesc ? styles.expanded : ''}`}>
              {video.description || 'No description provided.'}
            </div>
            {video.description?.length > 150 && (
              <button 
                className={styles.showMore} 
                onClick={() => setShowFullDesc(!showFullDesc)}
              >
                {showFullDesc ? 'Show less' : '...more'}
              </button>
            )}
          </div>

          <Comments videoId={id} />
        </div>

        <div className={styles.sidebar}>
          <h2 className={styles.sidebarTitle}>Recommended</h2>
          <div className={styles.recommendedList}>
            {recommended.map((v) => (
              <VideoCard key={v._id} video={v} horizontal />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

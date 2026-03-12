'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { userAPI, videoAPI } from '@/lib/api';
import { formatSubscribers } from '@/lib/utils';
import Navbar from '@/components/Navbar/Navbar';
import VideoCard from '@/components/VideoCard/VideoCard';
import styles from './Channel.module.css';

export default function ChannelPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [tab, setTab] = useState('videos');

  useEffect(() => {
    fetchChannelData();
  }, [id]);

  const fetchChannelData = async () => {
    setLoading(true);
    try {
      const channelData = await userAPI.getById(id);
      setChannel(channelData);
      setIsSubscribed(channelData.isSubscribed);

      const videosData = await videoAPI.getUserVideos(id);
      setVideos(videosData);
    } catch (error) {
      console.error('Error fetching channel:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    if (!isAuthenticated) return router.push('/auth');
    try {
      if (isSubscribed) {
        await userAPI.unsubscribe(id);
        setIsSubscribed(false);
        setChannel({ ...channel, subscribers: channel.subscribers - 1 });
      } else {
        await userAPI.subscribe(id);
        setIsSubscribed(true);
        setChannel({ ...channel, subscribers: channel.subscribers + 1 });
      }
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) return <Navbar />;

  if (!channel) return <div className="container page-content">Channel not found</div>;

  return (
    <>
      <Navbar />
      <div className={styles.channelWrapper}>
        <div className={styles.banner}>
          {channel.banner ? (
            <img src={channel.banner} alt="Banner" />
          ) : (
            <div className={styles.bannerPlaceholder} />
          )}
        </div>

        <div className="container">
          <div className={styles.header}>
            <div className={styles.profileInfo}>
              <div className={styles.avatar}>
                {channel.avatar ? (
                  <img src={channel.avatar} alt={channel.username} />
                ) : (
                  <span>{channel.username[0]?.toUpperCase()}</span>
                )}
              </div>
              <div className={styles.details}>
                <h1>{channel.username}</h1>
                <p className={styles.meta}>
                  <span>@{channel.username.toLowerCase()}</span>
                  <span>{formatSubscribers(channel.subscribers)}</span>
                  <span>{videos.length} videos</span>
                </p>
                <p className={styles.bio}>{channel.description || 'No description'}</p>
              </div>
            </div>

            <div className={styles.actions}>
              {user?._id === id ? (
                <button className="btn btn-secondary">Edit Profile</button>
              ) : (
                <button
                  className={`btn ${isSubscribed ? 'btn-secondary' : 'btn-subscribe'}`}
                  onClick={handleSubscribe}
                >
                  {isSubscribed ? 'Subscribed' : 'Subscribe'}
                </button>
              )}
            </div>
          </div>

          <div className={styles.tabs}>
            <button 
              className={`${styles.tab} ${tab === 'videos' ? styles.activeTab : ''}`}
              onClick={() => setTab('videos')}
            >
              Videos
            </button>
            <button 
              className={`${styles.tab} ${tab === 'about' ? styles.activeTab : ''}`}
              onClick={() => setTab('about')}
            >
              About
            </button>
          </div>

          <div className={styles.content}>
            {tab === 'videos' ? (
              videos.length > 0 ? (
                <div className="video-grid">
                  {videos.map((video) => (
                    <VideoCard key={video._id} video={video} />
                  ))}
                </div>
              ) : (
                <div className={styles.empty}>This channel has no videos yet.</div>
              )
            ) : (
              <div className={styles.aboutContent}>
                <h3>Description</h3>
                <p>{channel.description || 'No description provided.'}</p>
                <div className={styles.stats}>
                  <h3>Stats</h3>
                  <p>Joined {new Date(channel.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

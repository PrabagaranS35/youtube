'use client';

import { useRouter } from 'next/navigation';
import { formatViews, formatDate } from '@/lib/utils';
import styles from './VideoCard.module.css';

export default function VideoCard({ video, horizontal = false }) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/watch/${video._id}`);
  };

  const handleChannelClick = (e) => {
    e.stopPropagation();
    router.push(`/channel/${video.userId?._id}`);
  };

  const channelName = video.userId?.username || 'Unknown';
  const channelAvatar = video.userId?.avatar;

  return (
    <div
      className={`${styles.card} ${horizontal ? styles.horizontal : ''}`}
      onClick={handleClick}
      id={`video-card-${video._id}`}
    >
      <div className={styles.thumbnailWrapper}>
        <div className={styles.thumbnail}>
          {video.thumbnailUrl ? (
            <img src={video.thumbnailUrl} alt={video.title} loading="lazy" />
          ) : (
            <div className={styles.placeholderThumb}>
              <svg viewBox="0 0 24 24" width="48" height="48" fill="currentColor" opacity="0.3">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          )}
        </div>
        {video.duration && video.duration !== '0:00' && (
          <span className={styles.duration}>{video.duration}</span>
        )}
      </div>

      <div className={styles.info}>
        {!horizontal && (
          <div className={styles.channelAvatar} onClick={handleChannelClick}>
            {channelAvatar ? (
              <img src={channelAvatar} alt={channelName} />
            ) : (
              <span>{channelName[0]?.toUpperCase()}</span>
            )}
          </div>
        )}
        <div className={styles.details}>
          <h3 className={styles.title}>{video.title}</h3>
          <p className={styles.channelName} onClick={handleChannelClick}>
            {channelName}
          </p>
          <p className={styles.meta}>
            {formatViews(video.views)} • {formatDate(video.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
}

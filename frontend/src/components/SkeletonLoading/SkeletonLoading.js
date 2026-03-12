'use client';

import styles from './SkeletonLoading.module.css';

export function VideoCardSkeleton() {
  return (
    <div className={styles.videoCard}>
      <div className={`${styles.thumbnail} skeleton`}></div>
      <div className={styles.info}>
        <div className={`${styles.avatar} skeleton`}></div>
        <div className={styles.details}>
          <div className={`${styles.title} skeleton`}></div>
          <div className={`${styles.meta} skeleton`}></div>
        </div>
      </div>
    </div>
  );
}

export function WatchSkeleton() {
  return (
    <div className={styles.watchWrapper}>
      <div className={styles.main}>
        <div className={`${styles.player} skeleton`}></div>
        <div className={`${styles.watchTitle} skeleton`}></div>
        <div className={styles.watchInfo}>
          <div className={`${styles.watchAvatar} skeleton`}></div>
          <div className={`${styles.watchBtn} skeleton`}></div>
        </div>
      </div>
      <div className={styles.sidebar}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className={styles.sideCard}>
            <div className={`${styles.sideThumb} skeleton`}></div>
            <div className={styles.sideInfo}>
              <div className={`${styles.sideTitle} skeleton`}></div>
              <div className={`${styles.sideMeta} skeleton`}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

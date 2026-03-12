'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { videoAPI } from '@/lib/api';
import Navbar from '@/components/Navbar/Navbar';
import Sidebar from '@/components/Sidebar/Sidebar';
import VideoCard from '@/components/VideoCard/VideoCard';
import { VideoCardSkeleton } from '@/components/SkeletonLoading/SkeletonLoading';
import styles from './Home.module.css';

function HomeContent() {
  const searchParams = useSearchParams();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const search = searchParams.get('search');
  const category = searchParams.get('category');
  const sort = searchParams.get('sort');

  useEffect(() => {
    fetchVideos();
  }, [search, category, sort]);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      if (sort) params.append('sort', sort);

      const data = await videoAPI.getAll(params.toString());
      setVideos(data.videos);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.layout}>
      <Navbar />
      <Sidebar isOpen={sidebarOpen} />
      
      <main className={`${styles.main} ${!sidebarOpen ? styles.sidebarClosed : ''}`}>
        <div className={styles.categories}>
          {['All', 'Music', 'Gaming', 'News', 'Live', 'Watched', 'New to you'].map(cat => (
            <button 
              key={cat} 
              className={`chip ${category === cat || (!category && cat === 'All') ? 'active' : ''}`}
              onClick={() => {
                const url = new URL(window.location.href);
                if (cat === 'All') url.searchParams.delete('category');
                else url.searchParams.set('category', cat);
                window.history.pushState({}, '', url);
                fetchVideos();
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="video-grid">
          {loading ? (
            Array(12).fill(0).map((_, i) => <VideoCardSkeleton key={i} />)
          ) : videos.length > 0 ? (
            videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))
          ) : (
            <div className={styles.noResults}>
              <h2>No videos found</h2>
              <p>Try searching for something else or explore different categories.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomeContent />
    </Suspense>
  );
}

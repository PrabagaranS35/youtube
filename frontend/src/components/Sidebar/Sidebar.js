'use client';

import { useRouter, usePathname } from 'next/navigation';
import { CATEGORIES } from '@/lib/utils';
import styles from './Sidebar.module.css';

export default function Sidebar({ isOpen }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleCategoryClick = (category) => {
    if (category === 'All') {
      router.push('/');
    } else {
      router.push(`/?category=${category}`);
    }
  };

  if (!isOpen) return null;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.section}>
        <button
          className={`${styles.item} ${pathname === '/' ? styles.active : ''}`}
          onClick={() => router.push('/')}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
          </svg>
          <span>Home</span>
        </button>
        <button
          className={styles.item}
          onClick={() => router.push('/?sort=views')}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
            <path d="M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z" />
          </svg>
          <span>Trending</span>
        </button>
        <button
          className={styles.item}
          onClick={() => router.push('/subscriptions')}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
            <path d="M18.7 12.4H5.3c-.7 0-1.3-.6-1.3-1.3V4.7c0-.7.6-1.3 1.3-1.3h13.3c.7 0 1.3.6 1.3 1.3v6.4c.1.7-.5 1.3-1.2 1.3zM4 14.7h16c.7 0 1.3.6 1.3 1.3v1.3c0 .7-.6 1.3-1.3 1.3H4c-.7 0-1.3-.6-1.3-1.3V16c0-.7.6-1.3 1.3-1.3z" />
          </svg>
          <span>Subscriptions</span>
        </button>
      </div>

      <div className={styles.divider} />

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Categories</h3>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={styles.item}
            onClick={() => handleCategoryClick(cat)}
          >
            <span>{cat}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}

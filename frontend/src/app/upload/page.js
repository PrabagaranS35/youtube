'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { uploadAPI, videoAPI } from '@/lib/api';
import Navbar from '@/components/Navbar/Navbar';
import { CATEGORIES } from '@/lib/utils';
import styles from './Upload.module.css';

export default function UploadPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Other',
    tags: '',
  });

  if (!isAuthenticated) {
    if (typeof window !== 'undefined') router.push('/auth');
    return null;
  }

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
      if (!formData.title) {
        setFormData({ ...formData, title: file.name.split('.').slice(0, -1).join('.') });
      }
    }
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!videoFile) return alert('Please select a video file');
    
    setLoading(true);
    try {
      // 1. Upload video to Cloudinary
      const videoFormData = new FormData();
      videoFormData.append('video', videoFile);
      const videoRes = await uploadAPI.video(videoFormData);
      
      // 2. Upload thumbnail if exists
      let thumbnailUrl = '';
      if (thumbnailFile) {
        const thumbFormData = new FormData();
        thumbFormData.append('thumbnail', thumbnailFile);
        const thumbRes = await uploadAPI.thumbnail(thumbFormData);
        thumbnailUrl = thumbRes.url;
      }

      // 3. Create video entry in DB
      const videoData = {
        ...formData,
        videoUrl: videoRes.url,
        thumbnailUrl,
        tags: formData.tags.split(',').map(tag => tag.trim()),
      };
      
      const newVideo = await videoAPI.create(videoData);
      router.push(`/watch/${newVideo._id}`);
    } catch (error) {
      alert('Upload failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className={`${styles.container} container page-content fade-in`}>
        <div className={styles.header}>
          <h1>Upload Video</h1>
          <p>Share your stories with the world</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.uploadGrid}>
            <div className={styles.uploadSection}>
              <div className={`${styles.videoDropzone} ${videoPreview ? styles.hasPreview : ''}`}>
                {videoPreview ? (
                  <video src={videoPreview} className={styles.previewVid} muted />
                ) : (
                  <div className={styles.dropzonePlaceholder}>
                    <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor" opacity="0.3">
                      <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
                    </svg>
                    <p>Select video file to upload</p>
                    <span className="btn btn-primary">Select File</span>
                  </div>
                )}
                <input 
                  type="file" 
                  accept="video/*" 
                  onChange={handleVideoChange} 
                  className={styles.fileInput}
                  required={!videoPreview}
                />
              </div>

              <div className={styles.thumbnailSection}>
                <h3>Thumbnail</h3>
                <p>Select or upload a picture that shows what's in your video.</p>
                <div className={styles.thumbGrid}>
                  <div className={`${styles.thumbUpload} ${thumbnailPreview ? styles.hasThumb : ''}`}>
                    {thumbnailPreview ? (
                      <img src={thumbnailPreview} alt="Thumbnail preview" />
                    ) : (
                      <div className={styles.thumbPlaceholder}>
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                        </svg>
                        <span>Upload</span>
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={handleThumbnailChange} className={styles.fileInput} />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.detailsSection}>
              <div className="group" style={{ marginBottom: '20px' }}>
                <label className={styles.label}>Title (required)</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Add a title that describes your video"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="group" style={{ marginBottom: '20px' }}>
                <label className={styles.label}>Description</label>
                <textarea
                  className="input-field"
                  style={{ height: '150px', resize: 'none' }}
                  placeholder="Tell viewers about your video"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className={styles.row}>
                <div className="group" style={{ flex: 1 }}>
                  <label className={styles.label}>Category</label>
                  <select
                    className="input-field"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORIES.slice(1).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="group" style={{ marginTop: '20px' }}>
                <label className={styles.label}>Tags (comma separated)</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="gaming, tutorial, music..."
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                />
              </div>

              <div className={styles.footer}>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: '100%', padding: '16px' }}
                  disabled={loading}
                >
                  {loading ? 'Uploading & Processing...' : 'Upload Video'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}

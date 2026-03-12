'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { commentAPI } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import styles from './Comments.module.css';

export default function Comments({ videoId }) {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [videoId]);

  const fetchComments = async () => {
    try {
      const data = await commentAPI.getByVideo(videoId);
      setComments(data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      const comment = await commentAPI.create(videoId, { text: newComment });
      setComments([comment, ...comments]);
      setNewComment('');
    } catch (error) {
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await commentAPI.delete(id);
      setComments(comments.filter((c) => c._id !== id));
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.count}>{comments.length} Comments</h3>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className={styles.commentForm}>
          <div className={styles.userAvatar}>
            {user?.avatar ? (
              <img src={user.avatar} alt={user.username} />
            ) : (
              <span>{user?.username?.[0]?.toUpperCase()}</span>
            )}
          </div>
          <div className={styles.inputWrapper}>
            <input
              type="text"
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className={styles.input}
            />
            <div className={styles.formActions}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setNewComment('')}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!newComment.trim() || submitting}
              >
                {submitting ? 'Posting...' : 'Comment'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className={styles.loginPrompt}>
          Please sign in to join the conversation.
        </div>
      )}

      <div className={styles.list}>
        {loading ? (
          <div className="skeleton" style={{ height: '100px', width: '100%' }}></div>
        ) : comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment._id} className={styles.comment}>
              <div className={styles.commentAvatar}>
                {comment.userId?.avatar ? (
                  <img src={comment.userId.avatar} alt={comment.userId.username} />
                ) : (
                  <span>{comment.userId?.username?.[0]?.toUpperCase() || '?'}</span>
                )}
              </div>
              <div className={styles.commentContent}>
                <div className={styles.commentHeader}>
                  <span className={styles.username}>@{comment.userId?.username}</span>
                  <span className={styles.date}>{formatDate(comment.createdAt)}</span>
                </div>
                <p className={styles.text}>{comment.text}</p>
                <div className={styles.commentActions}>
                  {user?._id === comment.userId?._id && (
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(comment._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className={styles.empty}>No comments yet.</p>
        )}
      </div>
    </div>
  );
}

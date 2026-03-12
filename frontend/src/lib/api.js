const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  constructor() {
    this.baseURL = API_URL;
  }

  getToken() {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('vidflow_token');
    }
    return null;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getToken();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    // Don't set Content-Type for FormData
    if (options.body instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  post(endpoint, body) {
    if (body instanceof FormData) {
      return this.request(endpoint, { method: 'POST', body });
    }
    return this.request(endpoint, { method: 'POST', body: JSON.stringify(body) });
  }

  put(endpoint, body) {
    return this.request(endpoint, { method: 'PUT', body: JSON.stringify(body) });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

const api = new ApiClient();

// Auth API
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Video API
export const videoAPI = {
  getAll: (params = '') => api.get(`/videos${params ? `?${params}` : ''}`),
  getById: (id) => api.get(`/videos/${id}`),
  create: (data) => api.post('/videos', data),
  update: (id, data) => api.put(`/videos/${id}`, data),
  delete: (id) => api.delete(`/videos/${id}`),
  like: (id) => api.post(`/videos/${id}/like`),
  dislike: (id) => api.post(`/videos/${id}/dislike`),
  addView: (id) => api.post(`/videos/${id}/view`),
  getTrending: () => api.get('/videos/trending'),
  getRecommended: (params = '') => api.get(`/videos/recommended${params ? `?${params}` : ''}`),
  getUserVideos: (userId, sort = 'newest') => api.get(`/videos/user/${userId}?sort=${sort}`),
};

// Comment API
export const commentAPI = {
  getByVideo: (videoId) => api.get(`/videos/${videoId}/comments`),
  create: (videoId, data) => api.post(`/videos/${videoId}/comments`, data),
  delete: (id) => api.delete(`/comments/${id}`),
  like: (id) => api.post(`/comments/${id}/like`),
};

// User API
export const userAPI = {
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  subscribe: (id) => api.post(`/users/${id}/subscribe`),
  unsubscribe: (id) => api.delete(`/users/${id}/subscribe`),
};

// Upload API
export const uploadAPI = {
  video: (formData) => api.post('/upload/video', formData),
  thumbnail: (formData) => api.post('/upload/thumbnail', formData),
  avatar: (formData) => api.post('/upload/avatar', formData),
};

export default api;

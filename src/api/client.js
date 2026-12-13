import axios from 'axios'

// The backend origin. Empty means same origin: nginx (production) and the Vite dev server both
// proxy /api to the backend, so the app never hardcodes a Cloud Run URL into its bundle.
const BACKEND_ORIGIN = (import.meta.env.VITE_BACKEND_ORIGIN || '').replace(/\/$/, '')
export const API_BASE_URL = `${BACKEND_ORIGIN}/api/v1`

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for Bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('medrecall_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear token if invalid
      localStorage.removeItem('medrecall_token')
      localStorage.removeItem('medrecall_user')
    }
    return Promise.reject(error)
  }
)

// Auth helper: returns stored token if session exists
export async function ensureAuth() {
  return localStorage.getItem('medrecall_token') || null
}

// API Methods
export const apiService = {
  // Subjects & Live Progress
  getSubjects: () => api.get('/subjects').then((r) => r.data),
  getSubjectTopics: (slug) => api.get(`/subjects/${slug}/topics`).then((r) => r.data),
  getLiveProgress: () => axios.get(`${BACKEND_ORIGIN}/live-progress/data`).then((r) => r.data),

  // Search
  search: (query) => api.get('/search', { params: { q: query } }).then((r) => r.data),
  getTrending: () => api.get('/search/trending').then((r) => r.data),
  // searchLogId comes from the search response; without it there is nothing to attach the click to
  recordSearchClick: (searchLogId, topicId) =>
    searchLogId ? api.post('/search/click', { searchLogId, topicId }).then((r) => r.data) : Promise.resolve(null),

  // Topic & 3-Layer Revision
  getTopic: (slug) => api.get(`/topics/${slug}`).then((r) => r.data),
  getTopicQuestions: (slug, params = {}) => api.get(`/topics/${slug}/questions`, { params }).then((r) => r.data),

  // Practice & Mistakes Deck
  getPracticeDrill: (params = {}) => api.get('/practice/drill', { params }).then((r) => r.data),
  recordAttempt: (payload) => api.post('/progress/attempt', payload).then((r) => r.data),
  recordBatchAttempt: (attempts) => api.post('/progress/batch-attempt', { attempts }).then((r) => r.data),
  getWrongDeck: (topicSlug) => api.get('/progress/wrong-deck', { params: { topicSlug } }).then((r) => r.data),
  getProgressSummary: () => api.get('/progress/summary').then((r) => r.data),

  // Topic photos: the user's own notes and diagrams, saved against a topic
  listPhotos: (params = {}) => api.get('/photos', { params }).then((r) => r.data),
  uploadPhoto: (payload) => api.post('/photos', payload, { timeout: 60000 }).then((r) => r.data),
  getPhotoBlob: (id) => api.get(`/photos/${id}/image`, { responseType: 'blob', timeout: 60000 }).then((r) => r.data),
  updatePhotoCaption: (id, caption) => api.patch(`/photos/${id}`, { caption }).then((r) => r.data),
  deletePhoto: (id) => api.delete(`/photos/${id}`).then((r) => r.data),

  // 20th Notebook
  getNotebook: (subjectCode) => api.get('/notebook', { params: { subjectCode } }).then((r) => r.data),
  toggleNotebook: (topicId, personalNote = '') => api.post('/notebook/toggle', { topicId, personalNote }).then((r) => r.data),
  updateNotebookNote: (topicId, personalNote) => api.patch(`/notebook/${topicId}/note`, { personalNote }).then((r) => r.data),

  // Clinical Review & Audit
  flagError: (payload) => api.post('/review/flag', payload).then((r) => r.data),

  // Analytics & Client Telemetry
  trackEvents: (events, anonymousId) =>
    api.post('/analytics/track', { events, anonymousId }).then((r) => r.data),

  // Auth
  login: (userData) => api.post('/auth/login', userData).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (profileData) => api.patch('/auth/profile', profileData).then((r) => r.data),
}

export default api

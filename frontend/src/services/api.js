import axios from 'axios'

// Instance Axios configurée pour l'API Race Apple
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercepteur pour injecter automatiquement le jeton JWT si présent
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('race_apple_token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Intercepteur pour gérer les erreurs globales (ex: session expirée 401/403)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Si le jeton est expiré ou invalide lors d'une requête protégée
      if (localStorage.getItem('race_apple_token')) {
        console.warn('Session expirée ou non autorisée.')
      }
    }
    return Promise.reject(error)
  }
)

// Helper pour formater l'URL d'une image (gère les images locales et les uploads backend)
export function getImageUrl(image, type = 'produits') {
  if (!image) return ''
  if (image.startsWith('http://') || image.startsWith('https://')) return image
  if (image.startsWith('/uploads/')) return `http://localhost:5000${image}`
  return `/images/${type}/${image}`
}

export default api

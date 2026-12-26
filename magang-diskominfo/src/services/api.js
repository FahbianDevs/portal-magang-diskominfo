import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',

  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },

  timeout: 30000,
})

const publicRoutes = [
  '/',
  '/masuk',
  '/daftar',
  '/verify-otp',
  '/lupa-kata-sandi',
  '/verifikasi-reset-otp',
  '/reset-password',
]

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')

    if (token) {
      config.headers = config.headers || {}

      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },

  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => {
    return response
  },

  (error) => {
    const status = error.response?.status

    if (status === 401) {
      const currentPath = window.location.pathname

      const isPublicRoute = publicRoutes.some((route) => {
        if (route === '/') {
          return currentPath === '/'
        }

        return (
          currentPath === route ||
          currentPath.startsWith(`${route}/`)
        )
      })

      // Hapus session hanya jika ada token login
      const token = localStorage.getItem('token')

      if (token) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }

      // Jangan redirect halaman auth publik
      if (!isPublicRoute) {
        window.location.href = '/masuk'
      }
    }

    return Promise.reject(error)
  }
)

export default api
import axios from 'axios'

/**
 * Shared Axios instance for future WAYGO API requests.
 *
 * The base URL comes from VITE_API_BASE_URL and falls back to the local Django
 * development server. No authentication request is made in this phase.
 */
const configuredBaseUrl =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/'

const client = axios.create({
  baseURL: configuredBaseUrl.endsWith('/')
    ? configuredBaseUrl
    : `${configuredBaseUrl}/`,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

client.interceptors.request.use(
  (config) => {
    const accessToken = sessionStorage.getItem('access_token')

    const isPublicEndpoint = [
      'login/',
      'register/',
      'health/',
    ].some((endpoint) => config.url?.includes(endpoint))

    if (accessToken && !isPublicEndpoint) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

export default client

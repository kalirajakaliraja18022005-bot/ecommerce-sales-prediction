import axios from 'axios'

const API = import.meta.env.VITE_API_URL
const LOCAL = 'http://127.0.0.1:8000'

// Production la VITE_API_URL set pannina, ella axios calls-um andha URL-ku pogum
if (API) {
  axios.interceptors.request.use((config) => {
    if (config.url && config.url.startsWith(LOCAL)) {
      config.url = config.url.replace(LOCAL, API)
    }
    return config
  })
}
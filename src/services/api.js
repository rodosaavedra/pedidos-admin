import axios from 'axios'

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? 'http://localhost:8000/api'
    : 'https://kndigitalsystem.com/pedidos-api/public/api')

const BASE_URL = API_URL.replace(/\/api$/, '')

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  withXSRFToken: true,
  headers: { Accept: 'application/json' },
})

export async function pedirCookieCsrf() {
  await axios.get(`${BASE_URL}/sanctum/csrf-cookie`, {
    withCredentials: true,
    withXSRFToken: true,
  })
}

export default api
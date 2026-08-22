import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const BASE_URL = API_URL.replace(/\/api$/, '')
//baseURL: 'https://kndigitalsystem.com/api_pedidos/public/api',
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

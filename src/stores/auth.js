import { defineStore } from 'pinia'
import api, { pedirCookieCsrf } from '@/services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    usuario: null,
    cargandoSesion: true,
    error: '',
  }),

  getters: {
    autenticado: (state) => !!state.usuario,
  },

  actions: {
    async iniciarSesion(email, password) {
      this.error = ''
      try {
        await pedirCookieCsrf()
        const { data } = await api.post('/admin/login', { email, password })
        this.usuario = data.data ?? data
        return true
      } catch (e) {
        this.error = e.response?.data?.message || 'Credenciales incorrectas.'
        return false
      }
    },

    async cerrarSesion() {
      try {
        await api.post('/admin/logout')
      } finally {
        this.usuario = null
      }
    },

    async verificarSesion() {
      this.cargandoSesion = true
      try {
        const { data } = await api.get('/admin/me')
        this.usuario = data.data ?? data
      } catch (e) {
        this.usuario = null
      } finally {
        this.cargandoSesion = false
      }
    },
  },
})

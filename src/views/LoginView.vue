<template>
  <div class="login-pantalla">
    <form @submit.prevent="entrar" class="tarjeta form-login">
      <h1>Panel de administración</h1>

      <label class="campo">
        Email
        <input v-model="email" type="email" required autocomplete="username" />
      </label>

      <label class="campo">
        Contraseña
        <input v-model="password" type="password" required autocomplete="current-password" />
      </label>

      <p v-if="auth.error" class="mensaje-error">{{ auth.error }}</p>

      <button type="submit" class="btn btn-primary" :disabled="entrando">
        {{ entrando ? 'Ingresando...' : 'Ingresar' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const entrando = ref(false)

async function entrar() {
  entrando.value = true
  const ok = await auth.iniciarSesion(email.value, password.value)
  entrando.value = false
  if (ok) router.push({ name: 'dashboard' })
}
</script>

<style scoped>
.login-pantalla {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.form-login {
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.form-login h1 {
  font-size: 1.3rem;
  text-align: center;
  margin-bottom: 12px;
}
</style>

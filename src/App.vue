<template>
  <header v-if="auth.autenticado" class="barra">
    <router-link to="/" class="marca">📦 Admin Pedidos</router-link>
    <button class="btn btn-outline btn-salir" @click="salir">Cerrar sesión</button>
  </header>

  <main class="pagina">
    <p v-if="auth.cargandoSesion" class="mensaje-vacio">Cargando...</p>
    <router-view v-else />
  </main>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

async function salir() {
  await auth.cerrarSesion()
  router.push({ name: 'login' })
}
</script>

<style scoped>
.barra {
  background: var(--color-primary);
  color: #fff;
  padding: 14px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: var(--shadow);
}
.marca {
  font-family: 'Poppins', sans-serif;
  font-weight: 700;
  color: #fff;
}
.marca:hover { text-decoration: none; opacity: 0.9; }
.btn-salir {
  background: transparent;
  border-color: #fff;
  color: #fff;
}
.btn-salir:hover { background: rgba(255, 255, 255, 0.15); }
</style>
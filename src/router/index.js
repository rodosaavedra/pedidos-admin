import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import LoginView from '@/views/LoginView.vue'
import DashboardView from '@/views/DashboardView.vue'
import ProductosView from '@/views/ProductosView.vue'
import InventarioView from '@/views/InventarioView.vue'
import AlmacenesView from '@/views/AlmacenesView.vue'
import LocalesView from '@/views/LocalesView.vue'
import PedidosView from '@/views/PedidosView.vue'
import InventarioMovimientoView from '@/views/InventarioMovimientoView.vue'
import SincronizacionView from '@/views/SincronizacionView.vue'
import CotizacionesView from '@/views/CotizacionesView.vue'
import VentasView from '@/views/CotizacionesView.vue'

const routes = [
  { path: '/login', name: 'login', component: LoginView, meta: { publica: true } },
  { path: '/', name: 'dashboard', component: DashboardView },
  { path: '/productos', name: 'productos', component: ProductosView },
  { path: '/inventario', name: 'inventario', component: InventarioView },
  { path: '/almacenes', name: 'almacenes', component: AlmacenesView },
  { path: '/locales', name: 'locales', component: LocalesView },
  { path: '/pedidos', name: 'pedidos', component: PedidosView },
  {
    path: '/inventarios/movimiento',
    name: 'inventario-movimiento',
    component: InventarioMovimientoView,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/sincronizacion',
    name: 'sincronizacion',
    component: SincronizacionView,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/cotizaciones',
    name: 'cotizaciones',
    component: CotizacionesView,
    meta: {
      requiresAuth: true
    }
  }, 
  {
    path: '/ventas',
    name: 'ventas',
    component: VentasView,
    meta: {
      requiresAuth: true
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (auth.cargandoSesion) {
    await auth.verificarSesion()
  }

  if (!to.meta.publica && !auth.autenticado) {
    return { name: 'login' }
  }

  if (to.name === 'login' && auth.autenticado) {
    return { name: 'dashboard' }
  }
})

export default router

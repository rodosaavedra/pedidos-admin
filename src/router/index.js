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
import VentasView from '@/views/VentasView.vue' 
import ComprasView from '@/views/ComprasView.vue'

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
  },
  {
    path: '/sincronizacion',
    name: 'sincronizacion',
    component: SincronizacionView,
  },
  {
    path: '/cotizaciones',
    name: 'cotizaciones',
    component: CotizacionesView,
  },
  {
    path: '/ventas',
    name: 'ventas',
    component: VentasView,
  },
  {
    path: '/compras',
    name: 'compras',
    component: ComprasView,
  },
  {
    path: '/administracion',
    name: 'administracion',
    component: () => import('@/views/AdministracionDashboard.vue'),
  },
  {
    path: '/administracion/categorias',
    name: 'admin-categorias',
    component: () => import('@/views/CategoriasView.vue'),
  },
  {
    path: '/administracion/marcas',
    name: 'admin-marcas',
    component: () => import('@/views/MarcasView.vue'),
  },
  {
    path: '/administracion/proveedores',
    name: 'admin-proveedores',
    component: () => import('@/views/ProveedoresView.vue'),
  },
  {
    path: '/administracion/clientes',
    name: 'admin-clientes',
    component: () => import('@/views/ClientesView.vue'),
  },
  {
    path: '/administracion/almacenes',
    name: 'admin-almacenes',
    component: AlmacenesView,
  },
  {
    path: '/administracion/locales',
    name: 'admin-locales',
    component: LocalesView,
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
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
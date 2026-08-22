<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1>Pedidos</h1>
        <p class="subtitle">Control y seguimiento de pedidos de clientes.</p>
      </div>
      <button class="btn btn-secondary" @click="cargar">↻ Actualizar</button>
    </div>

    <div class="cards">
      <div class="card metric">
        <div><div class="metric-label">Total</div><div class="metric-value">{{ items.length }}</div></div>
        <span>🧾</span>
      </div>
      <div class="card metric">
        <div><div class="metric-label">Pendientes</div><div class="metric-value">{{ porEstado('pendiente') }}</div></div>
      </div>
      <div class="card metric">
        <div><div class="metric-label">En proceso</div><div class="metric-value">{{ porEstado('confirmado') + porEstado('preparando') + porEstado('listo') }}</div></div>
      </div>
      <div class="card metric">
        <div><div class="metric-label">Entregados</div><div class="metric-value">{{ porEstado('entregado') }}</div></div>
      </div>
    </div>

    <div class="filters">
      <input class="input" v-model="q" placeholder="Buscar por cliente o número..." @input="cargar" />
      <select class="select" v-model="estado" @change="cargar">
        <option value="">Todos los estados</option>
        <option value="pendiente">Pendiente</option>
        <option value="confirmado">Confirmado</option>
        <option value="preparando">Preparando</option>
        <option value="listo">Listo</option>
        <option value="entregado">Entregado</option>
        <option value="cancelado">Cancelado</option>
      </select>
    </div>

    <div v-if="error" class="error">{{ error }}</div>

    <div class="table-card" v-if="!loading">
      <table>
        <thead>
          <tr>
            <th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in items" :key="p.id">
            <td><strong>#{{ p.id }}</strong></td>
            <td>{{ p.nombre_cliente || '—' }}<br /><small>{{ p.celular_whatsapp || '' }}</small></td>
            <td>{{ fecha(p.fecha_pedido || p.created_at) }}</td>
            <td>Bs {{ money(p.total) }}</td>
            <td><span :class="['badge', estadoClass(p.estado)]">{{ p.estado || '—' }}</span></td>
            <td><button class="btn btn-secondary btn-sm" @click="ver(p)">Ver</button></td>
          </tr>
          <tr v-if="!items.length"><td colspan="6" class="empty">No hay pedidos.</td></tr>
        </tbody>
      </table>
    </div>
    <div v-else class="loading">Cargando pedidos...</div>

    <!-- MODAL -->
    <div v-if="detalle" class="modal-bg">
      <div class="modal">
        <h2>Pedido #{{ detalle.id }}</h2>
        <p><strong>Cliente:</strong> {{ detalle.nombre_cliente }}</p>
        <p><strong>Entrega:</strong> {{ detalle.direccion_entrega || 'Retiro en local' }}</p>
        <p>
          <strong>Estado:</strong>
          <span :class="['badge', estadoClass(detalle.estado)]">{{ detalle.estado }}</span>
        </p>

        <!-- ============ PENDIENTE: armar la reserva producto por producto ============ -->
        <template v-if="detalle.estado === 'pendiente'">

          <p v-if="cargandoDisponibilidad" class="mensaje-vacio">Cargando disponibilidad...</p>

          <div v-else class="bloque-reserva" v-for="prod in disponibilidad" :key="prod.detalle_id">
            <div class="linea-header">
              <strong>{{ prod.nombre }}</strong>
              <span class="resumen-cantidad">
                Pedido: {{ prod.cantidad_pedido }} —
                Reservado: {{ totalReservadoLocal(prod) }} —
                <span :class="{ 'texto-ok': faltante(prod) === 0, 'texto-danger': faltante(prod) > 0 }">
                  Falta: {{ faltante(prod) }}
                </span>
              </span>
            </div>

            <table class="tabla-almacenes">
              <thead>
                <tr><th>Almacén</th><th>Disponible</th><th>Cantidad a usar</th><th></th></tr>
              </thead>
              <tbody>
                <tr v-for="alm in prod.almacenes" :key="alm.inventario_id">
                  <td>{{ alm.almacen }}</td>
                  <td>{{ alm.disponible }}</td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      :max="Math.min(alm.disponible, faltanteRestante(prod, alm))"
                      v-model.number="cantidadesInput[alm.inventario_id]"
                      class="input-cantidad-sm"
                    />
                  </td>
                  <td>
                    <button
                      class="btn btn-secondary btn-sm"
                      :disabled="!cantidadesInput[alm.inventario_id]"
                      @click="usarAlmacen(prod, alm)"
                    >
                      Usar
                    </button>
                  </td>
                </tr>
                <tr v-if="!prod.almacenes.length">
                  <td colspan="4" class="empty">Sin stock en ningún almacén para este producto.</td>
                </tr>
              </tbody>
            </table>

            <!-- Reservas ya armadas localmente para esta línea -->
            <ul v-if="reservasArmadas[prod.detalle_id]?.length" class="lista-reservas-armadas">
              <li v-for="(r, idx) in reservasArmadas[prod.detalle_id]" :key="idx">
                {{ r.almacenNombre }}: {{ r.cantidad }}
                <button class="btn-quitar" @click="quitarReserva(prod.detalle_id, idx)">✕</button>
              </li>
            </ul>
          </div>
       

          <p v-if="errorConfirmacion" class="mensaje-error">{{ errorConfirmacion }}</p>

          <div class="modal-footer">
             <select v-model="vendedorSeleccionado" class="select select-vendedor">
              <option value="">Seleccione un vendedor</option>
              <option v-for="vendedor in vendedores" :key="vendedor.id" :value="vendedor.id">
                {{ vendedor.nombre }}
              </option>
            </select>
            <button class="btn btn-secondary" @click="cancelarPedido" :disabled="procesando">Cancelar pedido</button>
            <button class="btn btn-primary" :disabled="!puedeConfirmar || procesando" @click="confirmarPedido">
              {{ procesando ? 'Confirmando...' : 'Confirmar pedido' }}
            </button>
            <button class="btn btn-secondary" @click="cerrarModal">Cerrar</button>
          </div>
        </template>

        <!-- ============ YA CONFIRMADO O MÁS ADELANTE: solo mostrar y avanzar estado ============ -->
        <template v-else>
          <div class="table-card">
            <table>
              <thead><tr><th>Producto</th><th>Cant.</th><th>Almacén(es)</th></tr></thead>
              <tbody>
                <tr v-for="d in detalle.detalles" :key="d.id">
                  <td>{{ d.descripcion_producto }}</td>
                  <td>{{ d.cantidad }}</td>
                  <td>
                    <span v-for="r in reservasDeDetalle(d.id)" :key="r.id" class="badge badge-info">
                      {{ r.almacen?.nombre }}: {{ r.cantidad }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p v-if="errorConfirmacion" class="mensaje-error">{{ errorConfirmacion }}</p>
          <div class="modal-footer">
            <button
              v-if="detalle.estado === 'confirmado'"
              class="btn btn-secondary"
              :disabled="procesando"
              @click="avanzarEstado('preparando')"
            >
              Marcar como preparando
            </button>
            <button
              v-if="detalle.estado === 'preparando'"
              class="btn btn-secondary"
              :disabled="procesando"
              @click="avanzarEstado('listo')"
            >
              Marcar como listo
            </button>
            <button
              v-if="detalle.estado === 'listo'"
              class="btn btn-primary"
              :disabled="procesando"
              @click="entregarPedido"
            >
              {{ procesando ? 'Entregando...' : 'Entregar (descuenta stock)' }}
            </button>
            <button
              v-if="!['entregado', 'cancelado'].includes(detalle.estado)"
              class="btn btn-secondary"
              :disabled="procesando"
              @click="cancelarPedido"
            >
              Cancelar pedido
            </button>
            <button class="btn btn-secondary" @click="cerrarModal">Cerrar</button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import api from '@/services/api'

const items = ref([])
const loading = ref(false)
const error = ref('')
const q = ref('')
const estado = ref('')

const detalle = ref(null)
const disponibilidad = ref([])
const cargandoDisponibilidad = ref(false)
const procesando = ref(false)
const errorConfirmacion = ref('')

const cantidadesInput = reactive({}) // { inventario_id: cantidad }
const reservasArmadas = reactive({}) // { detalle_id: [{ inventario_id, cantidad, almacenNombre }] }

const vendedorSeleccionado = ref(null)
const vendedores = ref([])

function money(v) { return Number(v || 0).toFixed(2) }
function fecha(v) { return v ? new Date(v).toLocaleString('es-BO') : '—' }
function porEstado(e) { return items.value.filter((p) => p.estado === e).length }
function estadoClass(e) {
  return e === 'entregado' || e === 'confirmado' ? 'ok'
    : e === 'cancelado' ? 'danger'
    : e === 'preparando' || e === 'listo' ? 'info'
    : 'warn'
}

async function cargar() {
  loading.value = true
  error.value = ''
  try {
    const r = await api.get('/admin/pedidos', { params: { q: q.value, estado: estado.value } })
    items.value = r.data.data?.data ?? r.data.data ?? []
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudieron cargar los pedidos.'
  } finally {
    loading.value = false
  }
}

async function ver(p) {
  errorConfirmacion.value = ''
  disponibilidad.value = []
  Object.keys(reservasArmadas).forEach((k) => delete reservasArmadas[k])
  Object.keys(cantidadesInput).forEach((k) => delete cantidadesInput[k])

  try {
    const r = await api.get(`/admin/pedidos/${p.id}`)
    detalle.value = r.data.data ?? r.data

    if (detalle.value.estado === 'pendiente') {
      await cargarDisponibilidad()
    }
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo cargar el pedido.'
  }
}

async function cargarDisponibilidad() {
  cargandoDisponibilidad.value = true
  try {
    const r = await api.get(`/admin/pedidos/${detalle.value.id}/disponibilidad`)
    disponibilidad.value = (r.data.data ?? r.data).productos
  } catch (e) {
    errorConfirmacion.value = 'No se pudo cargar la disponibilidad.'
  } finally {
    cargandoDisponibilidad.value = false
  }
}

async function cargarVendedores() {
  try {
    const response = await api.get('/admin/vendedores')

    vendedores.value = response.data.data ?? response.data
  } catch (error) {
    console.error('Error cargando vendedores:', error)
  }
}

function totalReservadoLocal(prod) {
  const local = (reservasArmadas[prod.detalle_id] || []).reduce((s, r) => s + r.cantidad, 0)
  return prod.cantidad_reservada + local
}

function faltante(prod) {
  return Math.max(0, prod.cantidad_pedido - totalReservadoLocal(prod))
}

function faltanteRestante(prod, alm) {
  // Cuánto le falta a la línea, sin contar lo que ya se armó de ESTE almacén
  // (para no bloquear el input si el usuario quiere ajustar la cantidad de éste)
  const yaDeEsteAlmacen = (reservasArmadas[prod.detalle_id] || [])
    .filter((r) => r.inventario_id === alm.inventario_id)
    .reduce((s, r) => s + r.cantidad, 0)
  return faltante(prod) + yaDeEsteAlmacen
}

function usarAlmacen(prod, alm) {
  const cantidad = Number(cantidadesInput[alm.inventario_id])
  if (!cantidad || cantidad <= 0) return

  if (!reservasArmadas[prod.detalle_id]) reservasArmadas[prod.detalle_id] = []

  const existente = reservasArmadas[prod.detalle_id].find((r) => r.inventario_id === alm.inventario_id)
  if (existente) {
    existente.cantidad += cantidad
  } else {
    reservasArmadas[prod.detalle_id].push({
      inventario_id: alm.inventario_id,
      cantidad,
      almacenNombre: alm.almacen,
    })
  }

  cantidadesInput[alm.inventario_id] = null
}

function quitarReserva(detalleId, idx) {
  reservasArmadas[detalleId].splice(idx, 1)
}

const puedeConfirmar = computed(() => {
  if (!disponibilidad.value.length) return false
  return disponibilidad.value.every((prod) => faltante(prod) === 0)
})

async function confirmarPedido() {
  errorConfirmacion.value = ''

 if (!vendedorSeleccionado.value) {
    alert('Debe seleccionar un vendedor.')
    return
  }

  const reservas = []
  Object.entries(reservasArmadas).forEach(([detalleId, lista]) => {
    lista.forEach((r) => {
      reservas.push({
        detalle_id: Number(detalleId),
        inventario_id: r.inventario_id,
        cantidad: r.cantidad,        
      })
    })
  })

  procesando.value = true
  try {
    await api.post(`/admin/pedidos/${detalle.value.id}/confirmar`, { vendedor_id: Number(vendedorSeleccionado.value),reservas })
    cerrarModal()
    await cargar()
  } catch (e) {
    const errores = e.response?.data?.errors
    errorConfirmacion.value = errores
      ? Object.values(errores).flat()[0]
      : e.response?.data?.message || 'No se pudo confirmar el pedido.'
  } finally {
    procesando.value = false
  }
}

async function cancelarPedido() {
  procesando.value = true
  errorConfirmacion.value = ''
  try {
    await api.post(`/admin/pedidos/${detalle.value.id}/cancelar`, {})
    cerrarModal()
    await cargar()
  } catch (e) {
    errorConfirmacion.value = e.response?.data?.message || 'No se pudo cancelar el pedido.'
  } finally {
    procesando.value = false
  }
}

async function entregarPedido() {
  procesando.value = true
  errorConfirmacion.value = ''
  try {
    await api.post(`/admin/pedidos/${detalle.value.id}/entregar`, {})
    cerrarModal()
    await cargar()
  } catch (e) {
    errorConfirmacion.value = e.response?.data?.message || 'No se pudo entregar el pedido.'
  } finally {
    procesando.value = false
  }
}

// Estados intermedios (preparando/listo) que tu backend actual no tiene
// como endpoint propio — si ya tienes uno, cambia esta llamada por el
// endpoint real (ej. PATCH /pedidos/{id}/estado con solo esos 2 valores)
async function avanzarEstado(nuevoEstado) {
  procesando.value = true
  errorConfirmacion.value = ''
  try {
    await api.patch(`/admin/pedidos/${detalle.value.id}/estado`, { estado: nuevoEstado })
    cerrarModal()
    await cargar()
  } catch (e) {
    errorConfirmacion.value = e.response?.data?.message || 'No se pudo actualizar el estado.'
  } finally {
    procesando.value = false
  }
}

function reservasDeDetalle(detalleId) {
  if (!detalle.value?.reservas) return []
  return detalle.value.reservas.filter((r) => r.inventario?.producto_id === detalleId || r.detalle_id === detalleId)
}

function cerrarModal() {
  detalle.value = null
  disponibilidad.value = []
}

onMounted(cargar(), cargarVendedores())
</script>

<style scoped>
.page { padding: 24px; background: #f5f7fb; min-height: calc(100vh - 60px); color: #1f2937; }
.page-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 20px; }
.page-head h1 { margin: 0; font-size: 24px; font-weight: 700; }
.subtitle { margin: 5px 0 0; color: #6b7280; font-size: 14px; }
.btn { border: 0; border-radius: 8px; padding: 10px 15px; font-weight: 600; cursor: pointer; }
.btn-primary { background: #0b5fbf; color: #fff; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-secondary { background: #fff; color: #374151; border: 1px solid #d1d5db; }
.btn-secondary:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-sm { padding: 6px 10px; font-size: 12px; }
.cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 20px; }
.card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 18px; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04); }
.metric { display: flex; justify-content: space-between; align-items: center; }
.metric-label { font-size: 13px; color: #6b7280; }
.metric-value { font-size: 25px; font-weight: 800; margin-top: 5px; }
.filters { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 15px; margin-bottom: 16px; display: flex; gap: 10px; flex-wrap: wrap; }
.input, .select { height: 40px; border: 1px solid #d1d5db; border-radius: 8px; padding: 0 11px; background: #fff; min-width: 180px; outline: none; }
.table-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: auto; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 10px 12px; border-bottom: 1px solid #eef0f3; text-align: left; font-size: 13px; }
th { background: #f8fafc; color: #4b5563; font-weight: 700; }
.badge { display: inline-flex; padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; margin: 2px; }
.ok { background: #dcfce7; color: #166534; }
.warn { background: #fef3c7; color: #92400e; }
.danger { background: #fee2e2; color: #991b1b; }
.info { background: #dbeafe; color: #1e40af; }
.badge-info { background: #dbeafe; color: #1e40af; }
.empty { text-align: center; padding: 30px; color: #6b7280; }
.loading { text-align: center; padding: 45px; color: #0b5fbf; }
.error, .mensaje-error { background: #fee2e2; color: #991b1b; padding: 10px 12px; border-radius: 8px; margin: 10px 0; font-size: 13px; }
.mensaje-vacio { color: #6b7280; padding: 20px 0; }
.modal-bg { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.5); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 1000; }
.modal { width: min(720px, 100%); max-height: 90vh; overflow: auto; background: #fff; border-radius: 14px; padding: 22px; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2); }
.modal h2 { margin: 0 0 10px; }
.bloque-reserva { border: 1px solid #e5e7eb; border-radius: 10px; padding: 14px; margin-top: 14px; }
.linea-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
.resumen-cantidad { font-size: 12px; color: #6b7280; }
.texto-ok { color: #166534; font-weight: 700; }
.texto-danger { color: #991b1b; font-weight: 700; }
.tabla-almacenes { width: 100%; border-collapse: collapse; }
.tabla-almacenes th, .tabla-almacenes td { padding: 8px 10px; font-size: 13px; border-bottom: 1px solid #f0f0f0; }
.input-cantidad-sm { width: 70px; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 6px; }
.lista-reservas-armadas { margin: 10px 0 0; padding-left: 18px; font-size: 13px; }
.lista-reservas-armadas li { margin-bottom: 4px; }
.btn-quitar { border: none; background: transparent; color: #dc2626; cursor: pointer; margin-left: 6px; }
.modal-footer { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; flex-wrap: wrap; }
@media (max-width: 600px) {
  .page { padding: 14px; }
  .cards { grid-template-columns: 1fr; }
}
.select-vendedor {
  margin-right: auto; /* empuja los botones hacia la derecha, el select queda a la izquierda */
  min-width: 200px;
}
</style>
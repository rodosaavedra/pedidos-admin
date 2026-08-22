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
        <div>
          <div class="metric-label">Total</div>
          <div class="metric-value">{{ items.length }}</div>
        </div>
        <span>🧾</span>
      </div>

      <div class="card metric">
        <div>
          <div class="metric-label">Pendientes</div>
          <div class="metric-value">{{ porEstado('pendiente') }}</div>
        </div>
      </div>

      <div class="card metric">
        <div>
          <div class="metric-label">En proceso</div>
          <div class="metric-value">{{ porEstado('listo') + porEstado('confirmado') }}</div>
        </div>
      </div>

      <div class="card metric">
        <div>
          <div class="metric-label">Entregados</div>
          <div class="metric-value">{{ porEstado('entregado') }}</div>
        </div>
      </div>
    </div>

    <div class="filters">
      <input
        class="input"
        v-model="q"
        placeholder="Buscar por cliente o número..."
        @input="cargar"
      />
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
            <th>Pedido</th>
            <th>Cliente</th>
            <th>Fecha</th>
            <th>Total</th>
            <th>Entrega</th>
            <th>Pago</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in items" :key="p.id">
            <td><strong>#{{ p.id }}</strong></td>
            <td>
              {{ p.nombre_cliente || p.cliente?.nombre || '—' }}
              <br />
              <small>{{ p.celular_whatsapp || p.cliente?.telefono || '' }}</small>
            </td>
            <td>{{ fecha(p.fecha_pedido || p.created_at) }}</td>
            <td>Bs {{ money(p.total) }}</td>
            <td>{{ p.tipo_entrega || '—' }}</td>
            <td>{{ p.tipo_pago || '—' }}</td>
            <td>
              <span :class="['badge', estadoClass(p.estado)]">{{ p.estado || '—' }}</span>
            </td>
            <td>
              <button class="btn btn-secondary btn-sm" @click="ver(p)">Ver</button>
            </td>
          </tr>
          <tr v-if="!items.length">
            <td colspan="8" class="empty">No hay pedidos.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else class="loading">Cargando pedidos...</div>

    <div v-if="detalle" class="modal-bg">
      <div class="modal">
        <h2>Pedido #{{ detalle.id }}</h2>
        <p><strong>Cliente:</strong> {{ detalle.nombre_cliente }}</p>
        <p>
          <strong>Entrega:</strong>
          {{ detalle.tipo_entrega }} — {{ detalle.direccion_entrega || 'Retiro en local' }}
        </p>
        <p><strong>Pago:</strong> {{ detalle.tipo_pago }}</p>

        <div class="table-card">
          <table>
            <thead>
              <tr>
                <th>Codigo</th>
                <th>Producto</th>
                <th>Cant.</th>
                <th>Precio</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in (detalle.detalles || detalle.detalle || [])" :key="d.id">
                <td>{{ d.codigo_producto }}</td>
                <td>{{ d.nombre_producto || d.descripcion_producto || d.producto?.nombre || 'Producto' }}</td>
                <td>{{ d.cantidad }}</td>
                <td>Bs {{ money(d.precio_unitario) }}</td>
                <td>Bs {{ money(d.subtotal) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="modal-footer">
          <select class="select" v-model="nuevoEstado">
            <option value="pendiente">Pendiente</option>
            <option value="confirmado">Confirmado</option>
            <option value="preparando">Preparando</option>
            <option value="listo">Listo</option>
            <option value="entregado">Entregado</option>
            <option value="cancelado">Cancelado</option>
          </select>
          <button class="btn btn-primary" @click="actualizarEstado">Actualizar estado</button>
          <button class="btn btn-secondary" @click="detalle = null">Cerrar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'

const items = ref([])
const loading = ref(false)
const error = ref('')
const q = ref('')
const estado = ref('')
const detalle = ref(null)
const nuevoEstado = ref('pendiente')

function money(v) {
  return Number(v || 0).toFixed(2)
}

function fecha(v) {
  return v ? new Date(v).toLocaleString('es-BO') : '—'
}

function porEstado(e) {
  return items.value.filter((p) => p.estado === e).length
}

function estadoClass(e) {
  return e === 'entregado' || e === 'confirmado'
    ? 'ok'
    : e === 'cancelado'
      ? 'danger'
      : e === 'preparando' || e === 'listo'
        ? 'info'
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
  try {
    const r = await api.get(`/admin/pedidos/${p.id}`)
    detalle.value = r.data.data ?? r.data
    nuevoEstado.value = detalle.value.estado || 'pendiente'
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo cargar el pedido.'
  }
}

async function actualizarEstado() {
  try {
    await api.patch(`/admin/pedidos/${detalle.value.id}/estado`, { estado: nuevoEstado.value })
    detalle.value = null
    await cargar()
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo actualizar el estado.'
  }
}

onMounted(cargar)
</script>

<style scoped>
.page {
  padding: 24px;
  background: #f5f7fb;
  min-height: calc(100vh - 60px);
  color: #1f2937;
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.page-head h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
}

.subtitle {
  margin: 5px 0 0;
  color: #6b7280;
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn {
  border: 0;
  border-radius: 8px;
  padding: 10px 15px;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary {
  background: #0b5fbf;
  color: #fff;
}

.btn-secondary {
  background: #fff;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-danger {
  background: #dc2626;
  color: #fff;
}

.btn-sm {
  padding: 7px 10px;
  font-size: 12px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

.card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 18px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.metric {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-label {
  font-size: 13px;
  color: #6b7280;
}

.metric-value {
  font-size: 25px;
  font-weight: 800;
  margin-top: 5px;
}

.filters {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 16px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.input,
.select {
  height: 40px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 0 11px;
  background: #fff;
  min-width: 180px;
  outline: none;
}

.input:focus,
.select:focus {
  border-color: #0b5fbf;
}

.table-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
}

th,
td {
  padding: 12px 14px;
  border-bottom: 1px solid #eef0f3;
  text-align: left;
  font-size: 13px;
}

th {
  background: #f8fafc;
  color: #4b5563;
  font-weight: 700;
}

tr:hover td {
  background: #fafcff;
}

.badge {
  display: inline-flex;
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.ok {
  background: #dcfce7;
  color: #166534;
}

.warn {
  background: #fef3c7;
  color: #92400e;
}

.danger {
  background: #fee2e2;
  color: #991b1b;
}

.info {
  background: #dbeafe;
  color: #1e40af;
}

.muted {
  background: #e5e7eb;
  color: #4b5563;
}

.empty {
  text-align: center;
  padding: 45px;
  color: #6b7280;
}

.loading {
  text-align: center;
  padding: 45px;
  color: #0b5fbf;
}

.modal-bg {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1000;
}

.modal {
  width: min(680px, 100%);
  max-height: 90vh;
  overflow: auto;
  background: #fff;
  border-radius: 14px;
  padding: 22px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
}

.modal h2 {
  margin: 0 0 18px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field.full {
  grid-column: 1 / -1;
}

.field label {
  font-size: 12px;
  font-weight: 700;
  color: #374151;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.error {
  background: #fee2e2;
  color: #991b1b;
  padding: 10px 12px;
  border-radius: 8px;
  margin-bottom: 12px;
  font-size: 13px;
}

@media (max-width: 900px) {
  .cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .page {
    padding: 14px;
  }
  .cards {
    grid-template-columns: 1fr;
  }
  .form-grid {
    grid-template-columns: 1fr;
  }
  .field.full {
    grid-column: auto;
  }
}
</style>
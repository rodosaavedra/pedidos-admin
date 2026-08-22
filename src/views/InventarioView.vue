<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1>Inventario</h1>
        <p class="subtitle">Control de existencias por almacén y movimientos.</p>
      </div>
      <button class="btn btn-secondary" @click="cargar">↻ Actualizar</button>
      <button
		  class="btn-ingreso"
		  @click="$router.push('/inventarios/movimiento?tipo=ingreso')"
		>
		  + Ingreso
		</button>

		<button
		  class="btn-egreso"
		  @click="$router.push('/inventarios/movimiento?tipo=egreso')"
		>
		  - Egreso
		</button>
    </div>

    <div class="cards">
      <div class="card metric">
        <div>
          <div class="metric-label">Productos</div>
          <div class="metric-value">{{ items.length }}</div>
        </div>
        <span>📦</span>
      </div>

      <div class="card metric">
        <div>
          <div class="metric-label">Stock normal</div>
          <div class="metric-value">{{ normales }}</div>
        </div>
      </div>

      <div class="card metric">
        <div>
          <div class="metric-label">Stock bajo</div>
          <div class="metric-value">{{ bajos }}</div>
        </div>
        <span>⚠</span>
      </div>

      <div class="card metric">
        <div>
          <div class="metric-label">Agotados</div>
          <div class="metric-value">{{ agotados }}</div>
        </div>
        <span>⛔</span>
      </div>
    </div>

    <div class="filters">
      <input
        class="input"
        v-model="q"
        placeholder="Buscar producto o código..."
        @input="cargar"
      />
      <select class="select" v-model="almacen" @change="cargar">
        <option value="">Todos los almacenes</option>
        <option v-for="a in almacenes" :key="a.id" :value="a.id">{{ a.nombre }}</option>
      </select>
    </div>

    <div v-if="error" class="error">{{ error }}</div>

    <div class="table-card" v-if="!loading">
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Producto</th>
            <th>Almacén</th>
            <th>Stock</th>
            <th>En Reserva</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="i in items" :key="i.id">
            <td>{{ i.codigo || i.cod_producto || '—' }}</td>
            <td><strong>{{ i.nombre || i.descripcion }}</strong></td>
            <td>{{ i.almacen?.nombre || i.nombre_almacen || '—' }}</td>
            <td>{{ i.stock_disponible ?? i.stock ?? 0 }}</td>
            <td>{{ i.stock_minimo ?? 0 }}</td>
            <td>
              <span :class="['badge', cls(i)]">{{ label(i) }}</span>
            </td>
          </tr>
          <tr v-if="!items.length">
            <td colspan="6" class="empty">No hay existencias para mostrar.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else class="loading">Cargando inventario...</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/services/api'
//const router = useRouter()
const route = useRoute()
const items = ref([])
const almacenes = ref([])
const loading = ref(false)
const error = ref('')
const q = ref('')
const almacen = ref('')

const stock = (i) => Number(i.stock_disponible ?? i.stock ?? 0)
const min = (i) => Number(i.stock_minimo ?? 0)

const agotados = computed(() => items.value.filter((i) => stock(i) <= 0).length)
const bajos = computed(() => items.value.filter((i) => stock(i) > 0 && stock(i) < min(i)).length)
const normales = computed(() => items.value.length - bajos.value - agotados.value)

const cls = (i) => (stock(i) <= 0 ? 'danger' : stock(i) < min(i) ? 'warn' : 'ok')
const label = (i) => (stock(i) <= 0 ? 'Agotado' : stock(i) < min(i) ? 'Stock bajo' : 'Normal')

async function cargar() {
  loading.value = true
  error.value = ''
  try {
    const r = await api.get('/admin/inventarios', {
      params: { q: q.value, almacen_id: almacen.value },
    })

    const filas = r.data.data?.data ?? r.data.data ?? []

    // El backend devuelve objetos Inventario con relaciones anidadas
    // (producto.codigo, producto.descripcion, cantidad, cantidad_reservada).
    // Se aplanan aquí para que la tabla los pueda leer directo.
    items.value = filas.map((i) => ({
      id: i.id,
      codigo: i.producto?.codigo ?? '—',
      nombre: i.producto?.descripcion ?? '—',
      almacen: i.almacen ? { nombre: i.almacen.nombre } : null,
      stock_disponible: Number(i.cantidad ?? 0) - Number(i.cantidad_reservada ?? 0),
      stock_minimo: Number(i.cantidad_reservada ?? 0),
    }))
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo cargar el inventario.'
  } finally {
    loading.value = false
  }
}

async function cargarAlmacenes() {
  try {
    const r = await api.get('/admin/almacenes')
    almacenes.value = r.data.data ?? r.data
  } catch (e) {
    // No bloquea la pantalla si esto falla; solo no se podrá filtrar por almacén
  }
}

onMounted(() => {
  const tipo = route.query.tipo

  if (
    tipo === 'ingreso' ||
    tipo === 'egreso'
  ) {
    form.value.tipo_transaccion = tipo
  }
  cargar()
  cargarAlmacenes()
})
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
}
</style>
<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1>Productos</h1>
        <p class="subtitle">Administración de productos, precios y disponibilidad.</p>
      </div>
      <div class="actions">
        <button class="btn btn-secondary" @click="cargar">↻ Actualizar</button>
        <button class="btn btn-primary" @click="nuevo">＋ Nuevo producto</button>
      </div>
    </div>

    <div class="cards">
      <div class="card metric">
        <div>
          <div class="metric-label">Total productos</div>
          <div class="metric-value">{{ productos.length }}</div>
        </div>
        <span>📦</span>
      </div>
      <div class="card metric">
        <div>
          <div class="metric-label">Activos</div>
          <div class="metric-value">{{ activos }}</div>
        </div>
        <span>✓</span>
      </div>
      <div class="card metric">
        <div>
          <div class="metric-label">Inactivos</div>
          <div class="metric-value">{{ productos.length - activos }}</div>
        </div>
        <span>⏸</span>
      </div>
      <div class="card metric">
        <div>
          <div class="metric-label">Stock bajo</div>
          <div class="metric-value">{{ stockBajo }}</div>
        </div>
        <span>⚠</span>
      </div>
    </div>

    <div class="filters">
      <input
        class="input"
        v-model="busqueda"
        placeholder="Buscar código o descripción..."
        @input="cargar"
      />
      <select class="select" v-model="estado">
        <option value="">Todos los estados</option>
        <option :value="1">Activos</option>
        <option :value="0">Inactivos</option>
      </select>
      <select class="select" v-model="almacen">
        <option value="">Todos los almacenes</option>
        <option v-for="a in almacenes" :key="a.id" :value="a.id">{{ a.nombre }}</option>
      </select>
      <!-- Filtros nuevos: categoría y marca -->
      <select class="select" v-model="categoriaFiltro">
        <option value="">Todas las categorías</option>
        <option v-for="c in categorias" :key="c.id" :value="c.id">{{ c.nombre }}</option>
      </select>
      <select class="select" v-model="marcaFiltro">
        <option value="">Todas las marcas</option>
        <option v-for="m in marcas" :key="m.id" :value="m.id">{{ m.nombre }}</option>
      </select>
    </div>

    <div v-if="error" class="error">{{ error }}</div>

    <div class="table-card" v-if="!loading">
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Marca</th>
            <th>Precio venta</th>
            <th>Stock</th>
            <th>Unidad</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in productos" :key="p.id">
            <td>{{ p.codigo || p.cod_producto || '—' }}</td>
            <td><strong>{{ p.nombre || p.descripcion }}</strong></td>
            <td>{{ p.categoria?.nombre || '—' }}</td>
            <td>{{ p.marca?.nombre || '—' }}</td>
            <td>Bs {{ money(p.precio_venta ?? p.precio) }}</td>
            <td>
              <span :class="['badge', stockClass(p)]">{{ p.stock_disponible ?? p.stock ?? 0 }}</span>
            </td>
            <td>{{ p.unidad || 'Unidad' }}</td>
            <td>
              <span :class="['badge', p.activo ? 'ok' : 'muted']">
                {{ p.activo ? 'Activo' : 'Inactivo' }}
              </span>
            </td>
            <td>
              <button class="btn btn-secondary btn-sm" @click="editar(p)">Editar</button>
            </td>
          </tr>
          <tr v-if="!productos.length">
            <td colspan="9" class="empty">No hay productos registrados.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else class="loading">Cargando productos...</div>

    <div v-if="modal" class="modal-bg">
      <div class="modal">
        <h2>{{ editando ? 'Editar' : 'Nuevo' }} producto</h2>
        <div v-if="formError" class="error">{{ formError }}</div>

        <div class="form-grid">
          <div class="field">
            <label>Código</label>
            <input class="input" v-model="form.codigo" />
          </div>

          <div class="field">
            <label>Nombre / descripción *</label>
            <input class="input" v-model="form.nombre" required />
          </div>

          <!-- Categoría y Marca en el formulario -->
          <div class="field">
            <label>Categoría</label>
            <select class="select" v-model="form.categoria_id">
              <option :value="null">Sin categoría</option>
              <option v-for="c in categorias" :key="c.id" :value="c.id">{{ c.nombre }}</option>
            </select>
          </div>

          <div class="field">
            <label>Marca</label>
            <select class="select" v-model="form.marca_id">
              <option :value="null">Sin marca</option>
              <option v-for="m in marcas" :key="m.id" :value="m.id">{{ m.nombre }}</option>
            </select>
          </div>

          <div class="field">
            <label>Precio de venta *</label>
            <input class="input" type="number" step="0.01" v-model.number="form.precio_venta" />
          </div>

          <div class="field">
            <label>Stock mínimo</label>
            <input class="input" type="number" v-model.number="form.stock_minimo" />
          </div>

          <div class="field">
            <label>Unidad</label>
            <input class="input" v-model="form.unidad" />
          </div>

          <div class="field">
            <label>Activo</label>
            <select class="select" v-model="form.activo">
              <option :value="true">Sí</option>
              <option :value="false">No</option>
            </select>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="modal = false">Cancelar</button>
          <button class="btn btn-primary" @click="guardar" :disabled="guardando">
            {{ guardando ? 'Guardando...' : 'Guardar' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'

const productos = ref([])
const almacenes = ref([])
const categorias = ref([])
const marcas = ref([])

const loading = ref(false)
const error = ref('')

const busqueda = ref('')
const estado = ref('')
const almacen = ref('')
const categoriaFiltro = ref('')
const marcaFiltro = ref('')

const modal = ref(false)
const editando = ref(null)
const guardando = ref(false)
const formError = ref('')

const form = ref({
  codigo: '',
  nombre: '',
  categoria_id: null,
  marca_id: null,
  precio_venta: 0,
  stock_minimo: 0,
  unidad: 'Unidad',
  activo: true,
})

const activos = computed(() => productos.value.filter((p) => p.activo).length)
const stockBajo = computed(() =>
  productos.value.filter((p) => (p.stock_disponible ?? p.stock ?? 0) < (p.stock_minimo ?? 0)).length
)

function money(v) {
  return Number(v || 0).toFixed(2)
}

function stockClass(p) {
  const s = p.stock_disponible ?? p.stock ?? 0
  return s <= 0 ? 'danger' : s < (p.stock_minimo ?? 0) ? 'warn' : 'ok'
}

async function cargar() {
  loading.value = true
  error.value = ''
  try {
    const r = await api.get('/admin/productos', {
      params: {
        q: busqueda.value,
        estado: estado.value,
        almacen_id: almacen.value,
        categoria_id: categoriaFiltro.value,
        marca_id: marcaFiltro.value,
      },
    })
    productos.value = r.data.data?.data ?? r.data.data ?? []
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudieron cargar los productos.'
  } finally {
    loading.value = false
  }
}

async function cargarCategoriasYMarcas() {
  try {
    const [{ data: dataCat }, { data: dataMarcas }] = await Promise.all([
      api.get('/categorias'),
      api.get('/marcas'),
    ])
    categorias.value = dataCat.data ?? dataCat
    marcas.value = dataMarcas.data ?? dataMarcas
  } catch (e) {
    // No bloquea la pantalla si esto falla; solo no se podrán filtrar/asignar
  }
}

function nuevo() {
  editando.value = null
  formError.value = ''
  form.value = {
    codigo: '',
    nombre: '',
    categoria_id: null,
    marca_id: null,
    precio_venta: 0,
    stock_minimo: 0,
    unidad: 'Unidad',
    activo: true,
  }
  modal.value = true
}

function editar(p) {
  editando.value = p
  formError.value = ''
  form.value = {
    codigo: p.codigo || p.cod_producto || '',
    nombre: p.nombre || p.descripcion || '',
    categoria_id: p.categoria_id ?? p.categoria?.id ?? null,
    marca_id: p.marca_id ?? p.marca?.id ?? null,
    precio_venta: Number(p.precio_venta ?? p.precio ?? 0),
    stock_minimo: Number(p.stock_minimo ?? 0),
    unidad: p.unidad || 'Unidad',
    activo: Boolean(p.activo),
  }
  modal.value = true
}

async function guardar() {
  guardando.value = true
  formError.value = ''
  try {
    const payload = {
      codigo: form.value.codigo,
      descripcion: form.value.nombre,      // nombre -> descripcion
      categoria_id: form.value.categoria_id,
      marca_id: form.value.marca_id,
      precio: form.value.precio_venta,     // precio_venta -> precio
      stock: form.value.stock_minimo,      // stock_minimo -> stock
      activo: form.value.activo,
    }

    if (editando.value) {
      await api.put(`/admin/productos/${editando.value.id}`, payload)   // <- payload, no form.value
    } else {
      await api.post('/admin/productos', payload)                       // <- payload, no form.value
    }

    modal.value = false
    await cargar()
  } catch (e) {
    formError.value = e.response?.data?.message || 'No se pudo guardar el producto.'
    if (e.response?.data?.errors) {
      console.log(e.response.data.errors)
    }
  } finally {
    guardando.value = false
  }
}

onMounted(() => {
  cargar()
  cargarCategoriasYMarcas()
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
  min-width: 860px;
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
<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1>Locales</h1>
        <p class="subtitle">Gestiona sucursales y puntos de venta.</p>
      </div>
      <button class="btn btn-primary" @click="nuevo">＋ Nuevo local</button>
    </div>

    <div class="cards">
      <div class="card metric">
        <div>
          <div class="metric-label">Locales</div>
          <div class="metric-value">{{ items.length }}</div>
        </div>
        <span>📍</span>
      </div>
      <div class="card metric">
        <div>
          <div class="metric-label">Activos</div>
          <div class="metric-value">{{ items.filter(x => x.activo !== false).length }}</div>
        </div>
        <span>✓</span>
      </div>
    </div>

    <div v-if="error" class="error">{{ error }}</div>

    <div class="table-card">
      <table>
        <thead>
          <tr>
            <th>Local</th>
            <th>Código</th>
            <th>Dirección</th>
            <th>Teléfono</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="l in items" :key="l.id">
            <td><strong>{{ l.nombre }}</strong></td>
            <td>{{ l.codigo || '—' }}</td>
            <td>{{ l.direccion || '—' }}</td>
            <td>{{ l.telefono || '—' }}</td>
            <td>
              <span :class="['badge', l.activo === false ? 'muted' : 'ok']">
                {{ l.activo === false ? 'Inactivo' : 'Activo' }}
              </span>
            </td>
            <td>
              <button class="btn btn-secondary btn-sm" @click="editar(l)">Editar</button>
            </td>
          </tr>
          <tr v-if="!items.length">
            <td colspan="6" class="empty">No hay locales registrados.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="modal" class="modal-bg">
      <div class="modal">
        <h2>{{ editando ? 'Editar' : 'Nuevo' }} local</h2>

        <div v-if="formError" class="error">{{ formError }}</div>

        <div class="form-grid">
          <div class="field">
            <label>Nombre *</label>
            <input class="input" v-model="form.nombre">
          </div>

          <div class="field">
            <label>Código</label>
            <input class="input" v-model="form.codigo">
          </div>

          <div class="field full">
            <label>Dirección</label>
            <input class="input" v-model="form.direccion">
          </div>

          <div class="field">
            <label>Teléfono</label>
            <input class="input" v-model="form.telefono">
          </div>

          <div class="field">
            <label>Estado</label>
            <select class="select" v-model="form.activo">
              <option :value="true">Activo</option>
              <option :value="false">Inactivo</option>
            </select>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-secondary" @click="modal = false">Cancelar</button>
          <button class="btn btn-primary" @click="guardar">Guardar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'

const items = ref([])
const error = ref('')
const modal = ref(false)
const editando = ref(null)
const formError = ref('')
const form = ref({
  nombre: '',
  codigo: '',
  direccion: '',
  telefono: '',
  activo: true
})

async function cargar() {
  try {
    const r = await api.get('/admin/locales')
    items.value = r.data.data?.data ?? r.data.data ?? []
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudieron cargar los locales.'
  }
}

function nuevo() {
  editando.value = null
  formError.value = ''
  form.value = { nombre: '', codigo: '', direccion: '', telefono: '', activo: true }
  modal.value = true
}

function editar(l) {
  editando.value = l
  form.value = {
    nombre: l.nombre || '',
    codigo: l.codigo || '',
    direccion: l.direccion || '',
    telefono: l.telefono || '',
    activo: l.activo !== false
  }
  modal.value = true
}

async function guardar() {
  try {
    if (editando.value) {
      await api.put(`/admin/locales/${editando.value.id}`, form.value)
    } else {
      await api.post('/admin/locales', form.value)
    }
    modal.value = false
    await cargar()
  } catch (e) {
    formError.value = e.response?.data?.message || 'No se pudo guardar.'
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
  box-shadow: 0 2px 8px rgba(15, 23, 42, .04);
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
  background: rgba(15, 23, 42, .5);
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
  box-shadow: 0 20px 50px rgba(0, 0, 0, .2);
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
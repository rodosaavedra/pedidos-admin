<template>
  <div class="compra-page">

    <!-- =========================================================
         ENCABEZADO
    ========================================================== -->
    <div class="page-header">
      <div>
        <h1>Registrar compra</h1>
        <p>Ingreso de mercadería de un proveedor a un almacén.</p>
      </div>
      <button type="button" class="btn-secondary" @click="volver">
        ← Volver
      </button>
    </div>


    <div class="layout">

      <!-- =========================================================
           COLUMNA IZQUIERDA — DATOS GENERALES + BUSCADOR
      ========================================================== -->
      <div class="card panel-datos">

        <div class="section-header">
          <span class="section-icon">📋</span>
          <span>1. Datos de la compra</span>
        </div>

        <div class="form-grid">

          <div class="form-group full">
            <label>Proveedor *</label>
            <div class="input-with-action">
              <select v-model="form.id_proveedor" class="form-control">
                <option value="">Seleccione un proveedor</option>
                <option v-for="p in proveedores" :key="p.id" :value="p.id">
                  {{ p.nombre }}
                </option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Local *</label>
            <select v-model="form.id_local" class="form-control">
              <option value="">Seleccione un local</option>
              <option v-for="l in locales" :key="l.id" :value="l.id">
                {{ l.nombre }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Almacén destino *</label>
            <select v-model="form.id_almacen" class="form-control" @change="alCambiarAlmacen">
              <option value="">Seleccione un almacén</option>
              <option v-for="a in almacenes" :key="a.id" :value="a.id">
                {{ a.nombre }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Fecha</label>
            <input v-model="form.fecha" type="date" class="form-control" />
          </div>

          <div class="form-group">
            <label>Fecha de remisión</label>
            <input v-model="form.fecharemi" type="date" class="form-control" />
          </div>

          <div class="form-group full">
            <label>Nota de remisión</label>
            <input
              v-model="form.notaremi"
              type="text"
              class="form-control"
              placeholder="Número de nota de remisión (opcional)"
            />
          </div>

        </div>


        <!-- =======================================================
             BUSCADOR DE PRODUCTOS
        ======================================================== -->
        <div class="section-header section-search">
          <span class="section-icon">🔍</span>
          <span>2. Buscar productos</span>
        </div>

        <div class="search-box">
          <div class="search-input-wrapper">
            <span class="search-icon">🔍</span>
            <input
              v-model="busqueda"
              type="text"
              class="search-input"
              :disabled="!form.id_almacen"
              placeholder="Código o descripción del producto..."
              @keyup.enter="buscarProductos"
            />
            <button
              type="button"
              class="btn-search"
              :disabled="!form.id_almacen || buscando"
              @click="buscarProductos"
            >
              {{ buscando ? 'Buscando...' : 'Buscar' }}
            </button>
          </div>

          <small v-if="!form.id_almacen" class="help-text">
            Primero seleccione un almacén.
          </small>
          <small v-else class="help-text">
            Ingrese al menos 2 caracteres y presione "Buscar" o Enter.
          </small>
        </div>

        <!-- RESULTADOS DE BÚSQUEDA -->
        <div v-if="form.id_almacen" class="resultados">

          <div v-if="buscando" class="search-status">
            Buscando productos...
          </div>

          <div v-else-if="busquedaRealizada && resultadosBusqueda.length === 0" class="search-status search-status-muted">
            No se encontraron productos con ese criterio.
          </div>

          <ul v-else-if="resultadosBusqueda.length" class="resultado-lista">
            <li
              v-for="producto in resultadosBusqueda"
              :key="producto.id"
              class="resultado-item"
              :class="{ 'resultado-item-activo': productoSeleccionado?.id === producto.id }"
              @click="seleccionarProducto(producto)"
            >
              <div class="resultado-info">
                <strong>{{ producto.codigo }}</strong>
                <span>{{ producto.descripcion }}</span>
              </div>
              <span class="resultado-stock">Stock: {{ formatoNumero(producto.stock) }}</span>
            </li>
          </ul>

        </div>

        <!-- FORMULARIO DE LÍNEA (aparece al elegir un producto) -->
        <div v-if="productoSeleccionado" class="linea-form">

          <div class="linea-form-header">
            <strong>{{ productoSeleccionado.codigo }}</strong>
            <span>{{ productoSeleccionado.descripcion }}</span>
          </div>

          <div class="linea-grid">
            <div class="form-group">
              <label>Cantidad *</label>
              <input v-model.number="linea.cantidad" type="number" min="1" step="1" class="form-control" />
            </div>

            <div class="form-group">
              <label>Precio compra *</label>
              <input v-model.number="linea.precio_compra" type="number" min="0" step="0.01" class="form-control" />
            </div>

            <div class="form-group">
              <label>Precio venta</label>
              <input v-model.number="linea.precio_venta" type="number" min="0" step="0.01" class="form-control" />
            </div>

            <div class="form-group">
              <label>Desc. %</label>
              <input v-model.number="linea.descuentoPorc" type="number" min="0" max="100" step="0.01" class="form-control" />
            </div>
          </div>

          <div class="linea-resumen">
            <span>Importe: <strong>Bs {{ formatoPrecio(lineaImporte) }}</strong></span>
            <span>Descuento: <strong>Bs {{ formatoPrecio(lineaDescuentoMonto) }}</strong></span>
            <span>Total línea: <strong>Bs {{ formatoPrecio(lineaTotal) }}</strong></span>
          </div>

          <div class="linea-acciones">
            <button type="button" class="btn-secondary" @click="cancelarSeleccion">
              Cancelar
            </button>
            <button type="button" class="btn-primary" :disabled="!lineaValida" @click="agregarLinea">
              + Agregar al detalle
            </button>
          </div>

        </div>

      </div>


      <!-- =========================================================
           COLUMNA DERECHA — DETALLE + PAGO
      ========================================================== -->
      <div class="card panel-detalle">

        <div class="section-header section-cart">
          <span class="section-icon">🧾</span>
          <span>3. Detalle de la compra ({{ items.length }})</span>
        </div>

        <!-- VACÍO -->
        <div v-if="items.length === 0" class="empty-cart">
          <div class="empty-cart-icon">🧾</div>
          <strong>Sin productos en la compra</strong>
          <span>Busque un producto a la izquierda y agréguelo al detalle.</span>
        </div>

        <!-- TABLA — ESCRITORIO -->
        <div v-else class="detalle-tabla-container">
          <table class="detalle-tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th class="text-center">Cant.</th>
                <th class="text-right">P. compra</th>
                <th class="text-right">Desc.</th>
                <th class="text-right">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in items" :key="item.id_producto">
                <td><strong class="codigo">{{ item.codigo }}</strong></td>
                <td>{{ item.descripcion }}</td>
                <td class="text-center">{{ formatoNumero(item.cantidad) }}</td>
                <td class="text-right">Bs {{ formatoPrecio(item.precio_compra) }}</td>
                <td class="text-right">Bs {{ formatoPrecio(item.totalDesc) }}</td>
                <td class="text-right"><strong>Bs {{ formatoPrecio(item.total) }}</strong></td>
                <td class="text-right">
                  <button type="button" class="btn-remove" title="Quitar" @click="eliminarItem(index)">🗑</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- TARJETAS — MÓVIL -->
        <div v-if="items.length" class="detalle-cards">
          <div v-for="(item, index) in items" :key="'m-' + item.id_producto" class="detalle-card">
            <div class="detalle-card-top">
              <div>
                <strong class="codigo">{{ item.codigo }}</strong>
                <p>{{ item.descripcion }}</p>
              </div>
              <button type="button" class="btn-remove" @click="eliminarItem(index)">🗑</button>
            </div>
            <div class="detalle-card-datos">
              <span>Cant.: <strong>{{ formatoNumero(item.cantidad) }}</strong></span>
              <span>P. compra: <strong>Bs {{ formatoPrecio(item.precio_compra) }}</strong></span>
              <span>Desc.: <strong>Bs {{ formatoPrecio(item.totalDesc) }}</strong></span>
              <span class="detalle-card-total">Total: <strong>Bs {{ formatoPrecio(item.total) }}</strong></span>
            </div>
          </div>
        </div>


        <!-- =======================================================
             TOTALES
        ======================================================== -->
        <div class="totales">
          <div class="totales-fila">
            <span>Importe total</span>
            <strong>Bs {{ formatoPrecio(importeTotal) }}</strong>
          </div>
          <div class="totales-fila">
            <span>Descuento</span>
            <strong>Bs {{ formatoPrecio(descuentoTotal) }}</strong>
          </div>
          <div class="totales-fila">
            <label class="totales-label-input">
              Cargos / impuesto
              <input v-model.number="form.impuesto" type="number" min="0" step="0.01" class="form-control form-control-sm" />
            </label>
          </div>
          <div class="totales-fila totales-final">
            <span>Total a pagar</span>
            <strong>Bs {{ formatoPrecio(totalCompra) }}</strong>
          </div>
        </div>


        <!-- =======================================================
             FORMA DE PAGO
        ======================================================== -->
        <div class="section-header section-pago">
          <span class="section-icon">💳</span>
          <span>4. Forma de pago</span>
        </div>

        <div class="pago-tipo">
          <button
            type="button"
            class="pago-btn"
            :class="{ activo: form.metodo_pago === 'Efectivo' }"
            @click="seleccionarMetodo('Efectivo')"
          >
            💵 Efectivo
          </button>
          <button
            type="button"
            class="pago-btn"
            :class="{ activo: form.metodo_pago === 'Credito' }"
            @click="seleccionarMetodo('Credito')"
          >
            📄 Crédito
          </button>
          <button
            type="button"
            class="pago-btn"
            :class="{ activo: form.metodo_pago === 'Mixto' }"
            @click="seleccionarMetodo('Mixto')"
          >
            🔀 Efectivo + Crédito
          </button>
        </div>

        <div class="form-grid pago-grid">

          <div class="form-group" v-if="form.metodo_pago === 'Efectivo' || form.metodo_pago === 'Mixto'">
            <label>Monto en efectivo</label>
            <input
              v-model.number="form.monto_efectivo"
              type="number"
              min="0"
              step="0.01"
              class="form-control"
              :disabled="form.metodo_pago === 'Efectivo'"
            />
            <small v-if="form.metodo_pago === 'Efectivo'" class="help-text">
              Se paga el total: Bs {{ formatoPrecio(totalCompra) }}
            </small>
          </div>

          <div class="form-group" v-if="form.metodo_pago === 'Credito' || form.metodo_pago === 'Mixto'">
            <label>Monto a crédito</label>
            <input
              v-model.number="form.monto_credito"
              type="number"
              min="0"
              step="0.01"
              class="form-control"
              :disabled="form.metodo_pago === 'Credito'"
            />
            <small v-if="form.metodo_pago === 'Credito'" class="help-text">
              Se financia el total: Bs {{ formatoPrecio(totalCompra) }}
            </small>
          </div>

          <div class="form-group" v-if="form.metodo_pago === 'Credito' || form.metodo_pago === 'Mixto'">
            <label>Días de crédito</label>
            <input v-model.number="form.tiempo_credito" type="number" min="1" class="form-control" />
          </div>

        </div>

        <div
          v-if="form.metodo_pago === 'Mixto' && !montosCuadran"
          class="alert error"
        >
          El efectivo (Bs {{ formatoPrecio(form.monto_efectivo) }}) más el crédito
          (Bs {{ formatoPrecio(form.monto_credito) }}) debe ser igual al total
          (Bs {{ formatoPrecio(totalCompra) }}).
        </div>


        <!-- =======================================================
             GLOSA
        ======================================================== -->
        <div class="observacion">
          <label>Glosa / observación</label>
          <textarea
            v-model="form.glosa"
            class="form-control"
            rows="2"
            maxlength="255"
            placeholder="Ej.: Compra de mercadería para reposición de stock..."
          ></textarea>
        </div>


        <!-- MENSAJE -->
        <div v-if="mensaje" class="alert" :class="mensajeTipo">
          {{ mensaje }}
        </div>


        <!-- ACCIONES -->
        <div class="actions">
          <button type="button" class="btn-secondary" :disabled="guardando" @click="limpiar">
            Cancelar
          </button>
          <button
            type="button"
            class="btn-primary"
            :disabled="!puedeGuardar || guardando"
            @click="guardarCompra"
          >
            <span v-if="guardando">Guardando...</span>
            <span v-else>Guardar compra</span>
          </button>
        </div>

      </div>

    </div>
  </div>
</template>


<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const router = useRouter()
const auth = useAuthStore()

/*
|--------------------------------------------------------------------------
| ESTADO GENERAL
|--------------------------------------------------------------------------
*/

const proveedores = ref([])
const locales = ref([])
const almacenes = ref([])

const busqueda = ref('')
const buscando = ref(false)
const busquedaRealizada = ref(false)
const resultadosBusqueda = ref([])

const productoSeleccionado = ref(null)
const linea = ref({
  cantidad: 1,
  precio_compra: 0,
  precio_venta: 0,
  descuentoPorc: 0,
})

const items = ref([])

const guardando = ref(false)
const mensaje = ref('')
const mensajeTipo = ref('success')

const hoy = new Date().toISOString().slice(0, 10)

const form = ref({
  id_proveedor: '',
  id_local: '',
  id_almacen: '',
  fecha: hoy,
  fecharemi: hoy,
  notaremi: '',
  impuesto: 0,
  glosa: '',
  metodo_pago: 'Efectivo',
  monto_efectivo: 0,
  monto_credito: 0,
  tiempo_credito: 30,
})

/*
|--------------------------------------------------------------------------
| CARGA INICIAL
|--------------------------------------------------------------------------
*/

async function cargarProveedores() {
  try {
    const { data } = await api.get('/admin/proveedores', { params: { activo: 1, per_page: 200 } })
    proveedores.value = data.data?.data ?? data.data ?? []
  } catch (error) {
    console.error('Error cargando proveedores:', error)
  }
}

async function cargarLocales() {
  try {
    const { data } = await api.get('/admin/locales', { params: { per_page: 200 } })
    locales.value = data.data?.data ?? data.data ?? []
  } catch (error) {
    console.error('Error cargando locales:', error)
  }
}

async function cargarAlmacenes() {
  try {
    const { data } = await api.get('/admin/almacenes', { params: { per_page: 200 } })
    almacenes.value = data.data?.data ?? data.data ?? []
  } catch (error) {
    console.error('Error cargando almacenes:', error)
  }
}

function alCambiarAlmacen() {
  busqueda.value = ''
  resultadosBusqueda.value = []
  busquedaRealizada.value = false
  productoSeleccionado.value = null
  limpiarMensaje()
}

/*
|--------------------------------------------------------------------------
| BUSCAR PRODUCTOS
|--------------------------------------------------------------------------
| Una compra puede traer productos nuevos a un almacén, así que la
| búsqueda es sobre el catálogo completo de productos, no sobre el
| inventario de este almacén en particular.
*/

async function buscarProductos() {
  limpiarMensaje()

  if (!form.value.id_almacen) {
    mostrarError('Primero seleccione un almacén.')
    return
  }

  const texto = busqueda.value.trim()
  if (texto.length < 2) {
    mostrarError('Ingrese al menos 2 caracteres para buscar.')
    return
  }

  buscando.value = true

  try {
    const { data } = await api.get('/admin/productos/buscar', {
      params: { buscar: texto },
    })
    const productos = data.data ?? []

    resultadosBusqueda.value = productos.map((p) => ({
      id: p.id,
      codigo: p.codigo,
      descripcion: p.descripcion,
      stock: Number(p.stock ?? 0),
      precio_compra: Number(p.precio_compra ?? 0),
      precio_venta: Number(p.precio ?? p.precio_venta ?? 0),
    }))
    busquedaRealizada.value = true
  } catch (error) {
    console.error('Error buscando productos:', error)
    resultadosBusqueda.value = []
    busquedaRealizada.value = true
    mostrarError('No se pudo completar la búsqueda de productos.')
  } finally {
    buscando.value = false
  }
}

function seleccionarProducto(producto) {
  if (items.value.some((i) => i.id_producto === producto.id)) {
    mostrarError(`"${producto.descripcion}" ya está en el detalle. Quítelo antes de volver a agregarlo.`)
    return
  }

  productoSeleccionado.value = producto
  linea.value = {
    cantidad: 1,
    precio_compra: producto.precio_compra || 0,
    precio_venta: producto.precio_venta || 0,
    descuentoPorc: 0,
  }
}

function cancelarSeleccion() {
  productoSeleccionado.value = null
}

/*
|--------------------------------------------------------------------------
| CÁLCULOS DE LA LÍNEA EN EDICIÓN
|--------------------------------------------------------------------------
*/

const lineaImporte = computed(() =>
  Number(linea.value.cantidad || 0) * Number(linea.value.precio_compra || 0)
)

const lineaDescuentoMonto = computed(() =>
  lineaImporte.value * (Number(linea.value.descuentoPorc || 0) / 100)
)

const lineaTotal = computed(() => lineaImporte.value - lineaDescuentoMonto.value)

const lineaValida = computed(() =>
  Number(linea.value.cantidad) > 0 && Number(linea.value.precio_compra) >= 0
)

function agregarLinea() {
  if (!lineaValida.value || !productoSeleccionado.value) return

  items.value.push({
    id_producto: productoSeleccionado.value.id,
    codigo: productoSeleccionado.value.codigo,
    descripcion: productoSeleccionado.value.descripcion,
    cantidad: Number(linea.value.cantidad),
    precio_compra: Number(linea.value.precio_compra),
    precio_venta: Number(linea.value.precio_venta) || null,
    descuento: lineaDescuentoMonto.value,
    importe: lineaImporte.value,
    total: lineaTotal.value,
    totalDesc: lineaDescuentoMonto.value,
  })

  productoSeleccionado.value = null
  busqueda.value = ''
  resultadosBusqueda.value = []
  busquedaRealizada.value = false
  limpiarMensaje()
}

function eliminarItem(index) {
  items.value.splice(index, 1)
}

/*
|--------------------------------------------------------------------------
| TOTALES GENERALES
|--------------------------------------------------------------------------
*/

const importeTotal = computed(() =>
  items.value.reduce((acc, item) => acc + item.importe, 0)
)

const descuentoTotal = computed(() =>
  items.value.reduce((acc, item) => acc + item.totalDesc, 0)
)

const totalCompra = computed(() =>
  importeTotal.value - descuentoTotal.value + Number(form.value.impuesto || 0)
)

const descPorcGlobal = computed(() => {
  if (importeTotal.value <= 0) return 0
  return (descuentoTotal.value / importeTotal.value) * 100
})

/*
|--------------------------------------------------------------------------
| FORMA DE PAGO
|--------------------------------------------------------------------------
*/

function seleccionarMetodo(metodo) {
  form.value.metodo_pago = metodo

  if (metodo === 'Efectivo') {
    form.value.monto_efectivo = totalCompra.value
    form.value.monto_credito = 0
  } else if (metodo === 'Credito') {
    form.value.monto_efectivo = 0
    form.value.monto_credito = totalCompra.value
  } else {
    // Mixto: se deja que el usuario reparta el monto entre ambos
    form.value.monto_efectivo = 0
    form.value.monto_credito = 0
  }
}

const montosCuadran = computed(() => {
  const suma = Number(form.value.monto_efectivo || 0) + Number(form.value.monto_credito || 0)
  return Math.abs(suma - totalCompra.value) < 0.01
})

/*
|--------------------------------------------------------------------------
| VALIDACIÓN GENERAL
|--------------------------------------------------------------------------
*/

const puedeGuardar = computed(() => {
  if (!form.value.id_proveedor || !form.value.id_local || !form.value.id_almacen) return false
  if (items.value.length === 0) return false
  if (form.value.metodo_pago === 'Mixto' && !montosCuadran.value) return false
  if ((form.value.metodo_pago === 'Credito' || form.value.metodo_pago === 'Mixto') && !form.value.tiempo_credito) return false
  return true
})

/*
|--------------------------------------------------------------------------
| GUARDAR
|--------------------------------------------------------------------------
*/

async function guardarCompra() {
  if (!puedeGuardar.value) {
    mostrarError('Complete correctamente los datos de la compra.')
    return
  }

  guardando.value = true
  limpiarMensaje()

  try {
    const payload = {
      id_proveedor: Number(form.value.id_proveedor),
      id_responsable: auth.usuario?.id,
      usuario: auth.usuario?.nombre,
      id_local: Number(form.value.id_local),
      id_almacen: Number(form.value.id_almacen),
      metodo_pago: form.value.metodo_pago === 'Mixto' ? 'Credito' : form.value.metodo_pago,
      // Nota: mientras el backend no soporte pago mixto de forma nativa,
      // un pago "Mixto" se envía como Crédito con anticipo en efectivo.
      // Ver comentario al final de la respuesta sobre el ajuste pendiente
      // en CompraService para manejar monto_efectivo / monto_credito reales.
      monto_efectivo: Number(form.value.monto_efectivo || 0),
      monto_credito: Number(form.value.monto_credito || 0),
      tiempo_credito: form.value.metodo_pago === 'Efectivo' ? null : Number(form.value.tiempo_credito),
      neto: importeTotal.value,
      total: totalCompra.value,
      impuesto: Number(form.value.impuesto || 0),
      descuento: descuentoTotal.value,
      desc_porc: descPorcGlobal.value,
      glosa: form.value.glosa || null,
      fecharemi: form.value.fecharemi || null,
      notaremi: form.value.notaremi || null,
      productos_detalle: items.value.map((item) => ({
        id: item.id_producto,
        codigo: item.codigo,
        descripcion: item.descripcion,
        cantidad: item.cantidad,
        precio_compra: item.precio_compra,
        precio_venta: item.precio_venta,
        precio: item.precio_compra,
        descuento: item.descuento,
        importe: item.importe,
        total: item.total,
        totalDesc: item.totalDesc,
      })),
    }

    const { data } = await api.post('/admin/compras', payload)

    mensajeTipo.value = 'success'
    mensaje.value = data.message || 'Compra guardada correctamente.'

    limpiar()
  } catch (error) {
    console.error('Error guardando compra:', error)
    const errores = error.response?.data?.errors
    if (errores) {
      const primerError = Object.values(errores)[0]
      mostrarError(Array.isArray(primerError) ? primerError[0] : primerError)
    } else {
      mostrarError(error.response?.data?.message || 'No se pudo registrar la compra.')
    }
  } finally {
    guardando.value = false
  }
}

/*
|--------------------------------------------------------------------------
| UTILIDADES
|--------------------------------------------------------------------------
*/

function limpiar() {
  form.value = {
    id_proveedor: '',
    id_local: '',
    id_almacen: '',
    fecha: hoy,
    fecharemi: hoy,
    notaremi: '',
    impuesto: 0,
    glosa: '',
    metodo_pago: 'Efectivo',
    monto_efectivo: 0,
    monto_credito: 0,
    tiempo_credito: 30,
  }
  items.value = []
  busqueda.value = ''
  resultadosBusqueda.value = []
  busquedaRealizada.value = false
  productoSeleccionado.value = null
}

function volver() {
  router.push('/compras')
}

function mostrarError(texto) {
  mensajeTipo.value = 'error'
  mensaje.value = texto
}

function limpiarMensaje() {
  mensaje.value = ''
}

function formatoNumero(valor) {
  return Number(valor || 0).toLocaleString('es-BO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

function formatoPrecio(valor) {
  return Number(valor || 0).toLocaleString('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

onMounted(() => {
  cargarProveedores()
  cargarLocales()
  cargarAlmacenes()
  seleccionarMetodo('Efectivo')
})
</script>


<style scoped>
.compra-page {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  color: #1f2937;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 12px;
}

.page-header h1 {
  margin: 0 0 5px;
  font-size: 26px;
  font-weight: 700;
}

.page-header p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

/* ================================================================
   LAYOUT — dos columnas en escritorio, una sola en móvil
================================================================ */

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  gap: 18px;
  align-items: start;
}

.card {
  background: #ffffff;
  border-radius: 14px;
  padding: 22px;
  box-shadow: 0 3px 12px rgba(0, 0, 0, .07);
}

.panel-datos {
  position: sticky;
  top: 16px;
}

/* ================================================================
   SECCIONES
================================================================ */

.section-header {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #5b6ee1;
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 16px;
}

.section-icon {
  font-size: 19px;
}

.section-search,
.section-cart,
.section-pago {
  margin-top: 26px;
}

/* ================================================================
   FORM
================================================================ */

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group.full {
  grid-column: 1 / -1;
}

.form-group label,
.observacion label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.form-control {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 7px;
  background: #fff;
  font-size: 14px;
  outline: none;
}

.form-control-sm {
  max-width: 140px;
}

.form-control:focus {
  border-color: #6374e8;
  box-shadow: 0 0 0 3px rgba(99, 116, 232, .12);
}

.form-control:disabled {
  background: #f3f4f6;
  color: #6b7280;
}

/* ================================================================
   BUSCADOR
================================================================ */

.search-box {
  margin-bottom: 12px;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 13px;
  font-size: 15px;
  z-index: 2;
}

.search-input {
  flex: 1;
  height: 44px;
  padding: 0 13px 0 38px;
  border: 1px solid #d1d5db;
  border-radius: 7px 0 0 7px;
  font-size: 14px;
  outline: none;
}

.search-input:focus {
  border-color: #6374e8;
}

.btn-search {
  height: 44px;
  padding: 0 18px;
  border: none;
  border-radius: 0 7px 7px 0;
  background: linear-gradient(135deg, #6176e8, #7545a6);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.btn-search:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.help-text {
  display: block;
  margin-top: 5px;
  color: #9ca3af;
  font-size: 12px;
}

.search-status {
  padding: 18px;
  text-align: center;
  color: #6b7280;
  font-size: 13px;
  border: 1px dashed #d1d5db;
  border-radius: 8px;
}

.search-status-muted {
  color: #9ca3af;
}

/* ================================================================
   RESULTADOS DE BÚSQUEDA
================================================================ */

.resultado-lista {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 260px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.resultado-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 11px 13px;
  border-bottom: 1px solid #f0f1f5;
  cursor: pointer;
}

.resultado-item:last-child {
  border-bottom: none;
}

.resultado-item:hover {
  background: #f7f8ff;
}

.resultado-item-activo {
  background: #eef0fe;
}

.resultado-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.resultado-info strong {
  font-size: 13px;
  color: #111827;
}

.resultado-info span {
  font-size: 12px;
  color: #6b7280;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.resultado-stock {
  font-size: 12px;
  color: #16a34a;
  white-space: nowrap;
}

/* ================================================================
   FORMULARIO DE LÍNEA
================================================================ */

.linea-form {
  margin-top: 14px;
  padding: 14px;
  border: 1px solid #d9dcf5;
  border-radius: 10px;
  background: #f8f9ff;
}

.linea-form-header {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 12px;
}

.linea-form-header strong {
  font-size: 14px;
  color: #111827;
}

.linea-form-header span {
  font-size: 12px;
  color: #6b7280;
}

.linea-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.linea-resumen {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 12px;
  font-size: 13px;
  color: #374151;
}

.linea-acciones {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 14px;
}

/* ================================================================
   DETALLE — TABLA (escritorio)
================================================================ */

.detalle-tabla-container {
  overflow-x: auto;
}

.detalle-tabla {
  width: 100%;
  border-collapse: collapse;
  min-width: 640px;
}

.detalle-tabla thead th {
  background: linear-gradient(90deg, #6176e8, #7545a6);
  color: #fff;
  padding: 12px 13px;
  text-align: left;
  font-size: 13px;
  font-weight: 700;
}

.detalle-tabla tbody td {
  padding: 11px 13px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 13px;
}

.codigo {
  color: #111827;
  font-weight: 700;
}

.btn-remove {
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 15px;
  padding: 4px 6px;
}

/* Ocultar tarjetas en escritorio, tabla en móvil */
.detalle-cards {
  display: none;
}

/* ================================================================
   VACÍO
================================================================ */

.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 36px 16px;
  border: 1px dashed #d1d5db;
  border-radius: 8px;
  color: #6b7280;
}

.empty-cart-icon {
  font-size: 34px;
  margin-bottom: 8px;
}

.empty-cart span {
  margin-top: 4px;
  font-size: 12px;
  color: #9ca3af;
}

/* ================================================================
   TOTALES
================================================================ */

.totales {
  margin-top: 18px;
  padding: 14px 16px;
  background: #f8f9fc;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.totales-fila {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #374151;
}

.totales-label-input {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  font-size: 13px;
  font-weight: 600;
  gap: 10px;
}

.totales-final {
  padding-top: 9px;
  border-top: 1px dashed #d1d5db;
  font-size: 17px;
  color: #5b6ee1;
}

/* ================================================================
   FORMA DE PAGO
================================================================ */

.pago-tipo {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.pago-btn {
  flex: 1;
  min-width: 140px;
  padding: 12px 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #fff;
  color: #374151;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}

.pago-btn.activo {
  border-color: #6374e8;
  background: linear-gradient(135deg, #6176e8, #7545a6);
  color: #fff;
}

.pago-grid {
  margin-bottom: 6px;
}

/* ================================================================
   OBSERVACIÓN
================================================================ */

.observacion {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.observacion textarea {
  resize: vertical;
}

/* ================================================================
   ALERTA
================================================================ */

.alert {
  margin-top: 16px;
  padding: 11px 14px;
  border-radius: 7px;
  font-size: 13px;
}

.alert.success {
  background: #dcfce7;
  color: #166534;
}

.alert.error {
  background: #fee2e2;
  color: #991b1b;
}

/* ================================================================
   ACCIONES
================================================================ */

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid #e5e7eb;
}

.btn-primary,
.btn-secondary {
  border: none;
  border-radius: 7px;
  padding: 11px 20px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.btn-primary {
  background: linear-gradient(135deg, #6176e8, #7545a6);
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  opacity: .9;
}

.btn-primary:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.text-center {
  text-align: center !important;
}

.text-right {
  text-align: right !important;
}

/* ================================================================
   RESPONSIVE — MÓVIL
================================================================ */

@media (max-width: 960px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .panel-datos {
    position: static;
  }
}

@media (max-width: 640px) {
  .compra-page {
    padding: 12px;
  }

  .card {
    padding: 16px;
    border-radius: 12px;
  }

  .page-header h1 {
    font-size: 20px;
  }

  .form-grid,
  .linea-grid {
    grid-template-columns: 1fr;
  }

  .search-input-wrapper {
    flex-direction: column;
  }

  .search-input {
    width: 100%;
    border-radius: 7px;
  }

  .btn-search {
    width: 100%;
    border-radius: 7px;
    margin-top: 6px;
  }

  /* En móvil se oculta la tabla y se muestran tarjetas apiladas */
  .detalle-tabla-container {
    display: none;
  }

  .detalle-cards {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .detalle-card {
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    padding: 12px 14px;
  }

  .detalle-card-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
  }

  .detalle-card-top p {
    margin: 3px 0 0;
    font-size: 12px;
    color: #6b7280;
  }

  .detalle-card-datos {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin-top: 10px;
    font-size: 12px;
    color: #4b5563;
  }

  .detalle-card-total {
    grid-column: 1 / -1;
    font-size: 13px;
    color: #111827;
  }

  .pago-tipo {
    flex-direction: column;
  }

  .totales-label-input {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .form-control-sm {
    max-width: 100%;
  }

  .actions {
    flex-direction: column;
  }

  .actions button {
    width: 100%;
  }
}
</style>
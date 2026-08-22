<template>
  <div class="inventario-movimiento">

    <!-- ENCABEZADO -->
    <div class="page-header">

      <div>
        <h1>Movimiento de Inventario</h1>
        <p>
          Registra ingresos y egresos de productos por almacén.
        </p>
      </div>

      <button
        class="btn-secondary"
        @click="volverInventario"
      >
        ← Volver a inventario
      </button>

    </div>


    <!-- TIPO DE MOVIMIENTO -->
    <div class="tipo-movimiento">

      <button
        :class="[
          'tipo-btn',
          tipoMovimiento === 'entrada' ? 'activo entrada' : ''
        ]"
        @click="cambiarTipo('entrada')"
      >
        <span class="icono">＋</span>

        <div>
          <strong>Ingreso</strong>
          <small>Entrada de productos al almacén</small>
        </div>
      </button>


      <button
        :class="[
          'tipo-btn',
          tipoMovimiento === 'salida' ? 'activo salida' : ''
        ]"
        @click="cambiarTipo('salida')"
      >
        <span class="icono">−</span>

        <div>
          <strong>Egreso</strong>
          <small>Salida de productos del almacén</small>
        </div>
      </button>

    </div>


    <!-- DATOS DEL MOVIMIENTO -->
    <div class="card">

      <div class="card-title">
        <h2>
          {{ tipoMovimiento === 'entrada'
            ? 'Ingreso de productos'
            : 'Egreso de productos'
          }}
        </h2>

        <span
          :class="[
            'badge',
            tipoMovimiento === 'entrada'
              ? 'badge-entrada'
              : 'badge-salida'
          ]"
        >
          {{ tipoMovimiento === 'entrada' ? 'INGRESO' : 'EGRESO' }}
        </span>
      </div>


      <!-- ALMACÉN -->
      <div class="form-group">

        <label>
          Almacén <span>*</span>
        </label>

        <select
          v-model="almacenSeleccionado"
          class="form-control"
          @change="cargarProductosInventario"
        >

          <option value="">
            Seleccione un almacén
          </option>

          <option
            v-for="almacen in almacenes"
            :key="almacen.id"
            :value="almacen.id"
          >
            {{ almacen.nombre }}
          </option>

        </select>

      </div>


      <!-- PRODUCTO -->
      <div class="producto-form">

        <div class="form-group producto">

          <label>
            Producto <span>*</span>
          </label>

          <select
            v-model="productoSeleccionado"
            class="form-control"
            :disabled="!almacenSeleccionado"
          >

            <option value="">
              Seleccione un producto
            </option>

            <option
              v-for="producto in productos"
              :key="producto.id"
              :value="producto.id"
            >
              {{ producto.codigo }} -
              {{ producto.descripcion }}
            </option>

          </select>

        </div>


        <div class="form-group cantidad">

          <label>
            Cantidad <span>*</span>
          </label>

          <input
            v-model.number="cantidad"
            type="number"
            min="1"
            step="1"
            class="form-control"
            :disabled="!productoSeleccionado"
            @keyup.enter="agregarProducto"
          />

        </div>


        <button
          class="btn-agregar"
          :disabled="
            !almacenSeleccionado ||
            !productoSeleccionado ||
            !cantidad ||
            cantidad <= 0
          "
          @click="agregarProducto"
        >
          ＋ Agregar
        </button>

      </div>


      <!-- STOCK ACTUAL -->
      <div
        v-if="productoSeleccionado"
        class="stock-info"
      >

        <span>Stock actual:</span>

        <strong>
          {{ stockActual }}
        </strong>

        <span v-if="tipoMovimiento === 'salida'">
          · Disponible para egreso
        </span>

      </div>


      <!-- TABLA -->
      <div class="tabla-container">

        <div class="tabla-header">

          <h3>
            Productos del movimiento
          </h3>

          <span>
            {{ productosMovimiento.length }} producto(s)
          </span>

        </div>


        <div
          v-if="productosMovimiento.length === 0"
          class="empty"
        >
          <div class="empty-icon">📦</div>

          <p>
            Todavía no agregaste productos.
          </p>

          <small>
            Selecciona un producto y una cantidad para comenzar.
          </small>
        </div>


        <table
          v-else
          class="tabla"
        >

          <thead>

            <tr>
              <th>#</th>
              <th>Código</th>
              <th>Producto</th>
              <th>Stock actual</th>
              <th>Cantidad</th>
              <th>Stock resultante</th>
              <th></th>
            </tr>

          </thead>


          <tbody>

            <tr
              v-for="(item, index) in productosMovimiento"
              :key="item.producto_id"
            >

              <td>
                {{ index + 1 }}
              </td>

              <td>
                <strong>
                  {{ item.codigo }}
                </strong>
              </td>

              <td>
                {{ item.descripcion }}
              </td>

              <td>
                {{ item.stockActual }}
              </td>

              <td>

                <input
                  v-model.number="item.cantidad"
                  type="number"
                  min="1"
                  class="cantidad-tabla"
                  @change="validarCantidad(item)"
                />

              </td>

              <td>

                <strong
                  :class="{
                    'stock-negativo':
                      stockResultante(item) < 0
                  }"
                >
                  {{ stockResultante(item) }}
                </strong>

              </td>

              <td>

                <button
                  class="btn-eliminar"
                  title="Eliminar"
                  @click="eliminarProducto(index)"
                >
                  🗑
                </button>

              </td>

            </tr>

          </tbody>

        </table>

      </div>


      <!-- MOTIVO -->
      <div class="form-group">

        <label>
          Motivo
        </label>

        <input
          v-model="motivo"
          type="text"
          class="form-control"
          maxlength="255"
          :placeholder="
            tipoMovimiento === 'entrada'
              ? 'Ej.: Compra de mercadería'
              : 'Ej.: Venta / salida de mercadería'
          "
        />

      </div>


      <!-- RESUMEN -->
      <div
        v-if="productosMovimiento.length"
        class="resumen"
      >

        <div>
          <span>Almacén</span>
          <strong>{{ nombreAlmacen }}</strong>
        </div>

        <div>
          <span>Productos</span>
          <strong>{{ productosMovimiento.length }}</strong>
        </div>

        <div>
          <span>Total unidades</span>
          <strong>{{ totalUnidades }}</strong>
        </div>

      </div>


      <!-- ACCIONES -->
      <div class="acciones">

        <button
          class="btn-secondary"
          :disabled="guardando"
          @click="cancelar"
        >
          Cancelar
        </button>


        <button
          :class="[
            'btn-guardar',
            tipoMovimiento === 'entrada'
              ? 'btn-entrada'
              : 'btn-salida'
          ]"
          :disabled="
            guardando ||
            !almacenSeleccionado ||
            productosMovimiento.length === 0
          "
          @click="guardarMovimiento"
        >

          <span v-if="guardando">
            Guardando...
          </span>

          <span v-else>
            {{
              tipoMovimiento === 'entrada'
                ? 'Guardar ingreso'
                : 'Guardar egreso'
            }}
          </span>

        </button>

      </div>

    </div>

  </div>
</template>


<script setup>

import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

const router = useRouter()


/*
|--------------------------------------------------------------------------
| Estado
|--------------------------------------------------------------------------
*/

const tipoMovimiento = ref('entrada')

const almacenes = ref([])
const productos = ref([])

const almacenSeleccionado = ref('')
const productoSeleccionado = ref('')
const cantidad = ref(1)

const productosMovimiento = ref([])

const motivo = ref('')

const guardando = ref(false)


/*
|--------------------------------------------------------------------------
| Computed
|--------------------------------------------------------------------------
*/

const nombreAlmacen = computed(() => {

  const almacen = almacenes.value.find(
    a => Number(a.id) === Number(almacenSeleccionado.value)
  )

  return almacen?.nombre || '-'
})


const productoActual = computed(() => {

  return productos.value.find(
    p => Number(p.id) === Number(productoSeleccionado.value)
  )

})


const stockActual = computed(() => {

  return productoActual.value?.stock_disponible ?? 0

})


const totalUnidades = computed(() => {

  return productosMovimiento.value.reduce(
    (total, item) => total + Number(item.cantidad || 0),
    0
  )

})


/*
|--------------------------------------------------------------------------
| Cambiar tipo
|--------------------------------------------------------------------------
*/

function cambiarTipo(tipo) {

  if (productosMovimiento.value.length > 0) {

    const confirmar = window.confirm(
      'Cambiar el tipo de movimiento eliminará los productos agregados. ¿Deseas continuar?'
    )

    if (!confirmar) {
      return
    }

  }

  tipoMovimiento.value = tipo

  productosMovimiento.value = []

}


/*
|--------------------------------------------------------------------------
| Cargar almacenes
|--------------------------------------------------------------------------
*/

async function cargarAlmacenes() {

  try {

    const response = await api.get('/admin/almacenes')

    almacenes.value =
      response.data.data ??
      response.data

  } catch (error) {

    console.error(
      'Error cargando almacenes:',
      error
    )

    alert(
      'No se pudieron cargar los almacenes.'
    )

  }

}


/*
|--------------------------------------------------------------------------
| Cargar productos del almacén
|--------------------------------------------------------------------------
*/

async function cargarProductosInventario() {

  productoSeleccionado.value = ''
  cantidad.value = 1
  productos.value = []

  if (!almacenSeleccionado.value) {
    return
  }

  try {

    const response = await api.get(
      '/admin/inventarios',
      {
        params: {
          almacen_id:
            almacenSeleccionado.value
        }
      }
    )

    const inventarios =
      response.data.data ??
      response.data

    /*
     * Convertimos el inventario
     * al formato utilizado por el selector.
     */

    productos.value = inventarios.map(
      item => ({

        id: item.producto_id,

        codigo: item.codigo,

        descripcion: item.nombre,

        stock_disponible:
          Number(item.stock_disponible ?? 0)

      })
    )

  } catch (error) {

    console.error(
      'Error cargando inventario:',
      error
    )

    alert(
      'No se pudo cargar el inventario del almacén.'
    )

  }

}


/*
|--------------------------------------------------------------------------
| Agregar producto
|--------------------------------------------------------------------------
*/

function agregarProducto() {

  if (
    !almacenSeleccionado.value ||
    !productoSeleccionado.value ||
    !cantidad.value ||
    cantidad.value <= 0
  ) {

    alert(
      'Selecciona un producto e ingresa una cantidad válida.'
    )

    return
  }


  const producto = productoActual.value

  if (!producto) {
    return
  }


  /*
   * Evitar duplicados.
   */

  const existente =
    productosMovimiento.value.find(
      item =>
        Number(item.producto_id) ===
        Number(producto.id)
    )


  if (existente) {

    existente.cantidad =
      Number(existente.cantidad) +
      Number(cantidad.value)

    return

  }


  /*
   * Validación inmediata para egresos.
   */

  if (
    tipoMovimiento.value === 'salida' &&
    Number(cantidad.value) >
      Number(producto.stock_disponible)
  ) {

    alert(
      `Stock insuficiente. Disponible: ${producto.stock_disponible}`
    )

    return

  }


  productosMovimiento.value.push({

    producto_id: producto.id,

    codigo: producto.codigo,

    descripcion: producto.descripcion,

    stockActual:
      Number(producto.stock_disponible),

    cantidad:
      Number(cantidad.value)

  })


  productoSeleccionado.value = ''
  cantidad.value = 1

}


/*
|--------------------------------------------------------------------------
| Stock resultante
|--------------------------------------------------------------------------
*/

function stockResultante(item) {

  if (tipoMovimiento.value === 'entrada') {

    return (
      Number(item.stockActual) +
      Number(item.cantidad)
    )

  }

  return (
    Number(item.stockActual) -
    Number(item.cantidad)
  )

}


/*
|--------------------------------------------------------------------------
| Validar cantidad
|--------------------------------------------------------------------------
*/

function validarCantidad(item) {

  if (Number(item.cantidad) <= 0) {

    item.cantidad = 1

  }


  if (
    tipoMovimiento.value === 'salida' &&
    Number(item.cantidad) >
      Number(item.stockActual)
  ) {

    alert(
      `Stock insuficiente para ${item.descripcion}. Disponible: ${item.stockActual}`
    )

    item.cantidad = item.stockActual

  }

}


/*
|--------------------------------------------------------------------------
| Eliminar producto
|--------------------------------------------------------------------------
*/

function eliminarProducto(index) {

  productosMovimiento.value.splice(
    index,
    1
  )

}


/*
|--------------------------------------------------------------------------
| Guardar
|--------------------------------------------------------------------------
*/

async function guardarMovimiento() {

  if (
    !almacenSeleccionado.value ||
    productosMovimiento.value.length === 0
  ) {

    alert(
      'Selecciona un almacén y agrega al menos un producto.'
    )

    return

  }


  /*
   * Validar egresos antes de enviar.
   */

  if (tipoMovimiento.value === 'salida') {

    for (
      const item of productosMovimiento.value
    ) {

      if (
        Number(item.cantidad) >
        Number(item.stockActual)
      ) {

        alert(
          `El producto ${item.descripcion} no tiene stock suficiente.`
        )

        return

      }

    }

  }


  guardando.value = true


  try {

    /*
     * El backend actual recibe un producto
     * por movimiento.
     *
     * Por eso enviamos cada producto
     * individualmente.
     */

    for (
      const item of productosMovimiento.value
    ) {

      await api.post(
        '/admin/inventarios/movimiento',
        {

          producto_id:
            item.producto_id,

          almacen_id:
            almacenSeleccionado.value,

          tipo:
            tipoMovimiento.value,

          cantidad:
            Number(item.cantidad),

          motivo:
            motivo.value || null

        }
      )

    }


    alert(
      tipoMovimiento.value === 'entrada'
        ? 'Ingreso de productos registrado correctamente.'
        : 'Egreso de productos registrado correctamente.'
    )


    cancelar()

  } catch (error) {

    console.error(
      'Error guardando movimiento:',
      error
    )


    const mensaje =
      error.response?.data?.message ||
      'No se pudo registrar el movimiento.'


    alert(mensaje)

  } finally {

    guardando.value = false

  }

}


/*
|--------------------------------------------------------------------------
| Cancelar
|--------------------------------------------------------------------------
*/

function cancelar() {

  almacenSeleccionado.value = ''
  productoSeleccionado.value = ''
  cantidad.value = 1

  productosMovimiento.value = []

  motivo.value = ''

  productos.value = []

}


/*
|--------------------------------------------------------------------------
| Volver
|--------------------------------------------------------------------------
*/

function volverInventario() {

  router.push('/inventarios')

}


/*
|--------------------------------------------------------------------------
| Inicialización
|--------------------------------------------------------------------------
*/

onMounted(() => {

  cargarAlmacenes()

})

</script>


<style scoped>

.inventario-movimiento {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0 0 5px;
  font-size: 26px;
}

.page-header p {
  margin: 0;
  color: #6b7280;
}


/* TIPO */

.tipo-movimiento {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}

.tipo-btn {
  border: 2px solid #e5e7eb;
  background: white;
  border-radius: 12px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 15px;
  cursor: pointer;
  text-align: left;
  transition: .2s;
}

.tipo-btn:hover {
  border-color: #9ca3af;
}

.tipo-btn.activo.entrada {
  border-color: #16a34a;
  background: #f0fdf4;
}

.tipo-btn.activo.salida {
  border-color: #dc2626;
  background: #fef2f2;
}

.tipo-btn .icono {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  background: #f3f4f6;
}

.tipo-btn strong {
  display: block;
  font-size: 16px;
}

.tipo-btn small {
  display: block;
  color: #6b7280;
  margin-top: 4px;
}


/* CARD */

.card {
  background: white;
  border-radius: 14px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0,0,0,.06);
}

.card-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.card-title h2 {
  margin: 0;
}


/* FORM */

.form-group {
  margin-bottom: 18px;
}

.form-group label {
  display: block;
  margin-bottom: 7px;
  font-weight: 600;
}

.form-group label span {
  color: #dc2626;
}

.form-control {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 11px 12px;
  font-size: 14px;
  background: white;
}

.form-control:focus {
  outline: none;
  border-color: #2563eb;
}


/* PRODUCTO */

.producto-form {
  display: grid;
  grid-template-columns: 1fr 180px 130px;
  gap: 15px;
  align-items: end;
}

.producto {
  margin: 0;
}

.cantidad {
  margin: 0;
}

.btn-agregar {
  height: 42px;
  border: 0;
  border-radius: 8px;
  background: #2563eb;
  color: white;
  cursor: pointer;
  font-weight: 600;
}

.btn-agregar:disabled {
  opacity: .5;
  cursor: not-allowed;
}


/* STOCK */

.stock-info {
  margin: 15px 0;
  padding: 12px;
  background: #f3f4f6;
  border-radius: 8px;
}

.stock-info strong {
  margin: 0 6px;
}


/* TABLA */

.tabla-container {
  margin-top: 25px;
  margin-bottom: 25px;
}

.tabla-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.tabla-header h3 {
  margin: 0;
}

.tabla-header span {
  color: #6b7280;
  font-size: 14px;
}

.tabla {
  width: 100%;
  border-collapse: collapse;
}

.tabla th,
.tabla td {
  padding: 12px;
  border-bottom: 1px solid #e5e7eb;
  text-align: left;
}

.tabla th {
  background: #f9fafb;
  font-size: 13px;
}

.cantidad-tabla {
  width: 90px;
  padding: 7px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
}

.btn-eliminar {
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 17px;
}

.stock-negativo {
  color: #dc2626;
}


/* EMPTY */

.empty {
  padding: 45px;
  text-align: center;
  border: 1px dashed #d1d5db;
  border-radius: 10px;
}

.empty-icon {
  font-size: 35px;
  margin-bottom: 10px;
}

.empty p {
  margin: 0 0 5px;
}

.empty small {
  color: #6b7280;
}


/* BADGES */

.badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
}

.badge-entrada {
  background: #dcfce7;
  color: #166534;
}

.badge-salida {
  background: #fee2e2;
  color: #991b1b;
}


/* RESUMEN */

.resumen {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  background: #f9fafb;
  padding: 18px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.resumen span {
  display: block;
  font-size: 12px;
  color: #6b7280;
}

.resumen strong {
  display: block;
  margin-top: 5px;
}


/* ACCIONES */

.acciones {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  border-top: 1px solid #e5e7eb;
  padding-top: 20px;
}

.btn-secondary {
  border: 1px solid #d1d5db;
  background: white;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
}

.btn-guardar {
  border: 0;
  color: white;
  padding: 11px 22px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.btn-entrada {
  background: #16a34a;
}

.btn-salida {
  background: #dc2626;
}

.btn-guardar:disabled {
  opacity: .5;
  cursor: not-allowed;
}


/* RESPONSIVE */

@media (max-width: 800px) {

  .tipo-movimiento {
    grid-template-columns: 1fr;
  }

  .producto-form {
    grid-template-columns: 1fr;
  }

  .resumen {
    grid-template-columns: 1fr;
  }

  .tabla-container {
    overflow-x: auto;
  }

  .tabla {
    min-width: 850px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }

}

</style>
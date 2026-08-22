```vue
<template>
  <div class="movimiento-page">

    <!-- =========================================================
         ENCABEZADO
    ========================================================== -->
    <div class="page-header">

      <div>
        <h1>
          Movimiento de Inventario
        </h1>

        <p>
          Registra ingresos y egresos de productos por almacén.
        </p>
      </div>

      <button
        type="button"
        class="btn-secondary"
        @click="volver"
      >
        ← Volver
      </button>

    </div>


    <!-- =========================================================
         FORMULARIO
    ========================================================== -->
    <div class="card">

      <!-- =======================================================
           1. DATOS DEL MOVIMIENTO
      ======================================================== -->
      <div class="section-header">
        <span class="section-icon">📋</span>
        <span>1. Datos del movimiento</span>
      </div>

      <div class="form-grid">

        <!-- TIPO -->
        <div class="form-group">

          <label>
            Tipo de movimiento *
          </label>

          <select
            v-model="form.tipo_transaccion"
            class="form-control"
            @change="cambiarTipo"
          >

            <option value="ingreso">
              Ingreso de productos
            </option>

            <option value="egreso">
              Egreso de productos
            </option>

          </select>

        </div>


        <!-- ALMACÉN -->
        <div class="form-group">

          <label>
            Almacén *
          </label>

          <select
            v-model="form.id_almacen"
            class="form-control"
            @change="cargarInventario"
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

      </div>


      <!-- =======================================================
           2. BUSCAR PRODUCTOS
      ======================================================== -->
      <div class="section-header section-search">

        <span class="section-icon">
          🔍
        </span>

        <span>
          2. Buscar Productos
        </span>

      </div>


      <!-- BUSCADOR -->
      <div class="search-container">

        <div class="search-box">

          <label>
            Producto
          </label>

          <div class="search-input-wrapper">

            <span class="search-icon">
              🔍
            </span>

            <input
              v-model="busqueda"
              type="text"
              class="search-input"
              :disabled="!form.id_almacen"
              placeholder="Ingrese código, nombre o descripción del producto..."
              @keyup.enter="buscarProductos"
            />

            <button
              type="button"
              class="btn-search"
              :disabled="!form.id_almacen"
              @click="buscarProductos"
            >
              🔍 Buscar
            </button>

          </div>

          <small
            v-if="!form.id_almacen"
            class="help-text"
          >
            Primero seleccione un almacén.
          </small>

        </div>

      </div>


      <!-- =======================================================
           PRIMERA GRILLA
           PRODUCTOS ENCONTRADOS
      ======================================================== -->
      <div
        v-if="form.id_almacen"
        class="products-table-container"
      >

        <table class="products-table">

          <thead>

            <tr>

              <th>
                Código
              </th>

              <th>
                Producto
              </th>

              <th class="text-center">
                Stock
              </th>

              <th class="text-right">
                Precio
              </th>

              <th class="text-center">
                Cantidad
              </th>

              <th class="text-center">
                Acción
              </th>

            </tr>

          </thead>


          <tbody>

            <!-- SIN RESULTADOS -->
            <tr
              v-if="productosFiltrados.length === 0"
            >

              <td
                colspan="6"
                class="no-results"
              >

                <div class="no-results-icon">
                  🔎
                </div>

                <strong>
                  No se encontraron productos
                </strong>

                <span>
                  Busque por código, nombre o descripción.
                </span>

              </td>

            </tr>


            <!-- PRODUCTOS -->
            <tr
              v-for="producto in productosFiltrados"
              :key="producto.id"
            >

              <!-- CÓDIGO -->
              <td>

                <strong class="codigo">
                  {{ producto.codigo }}
                </strong>

              </td>


              <!-- PRODUCTO -->
              <td>

                <div class="producto-info">

                  <strong>
                    {{ producto.nombre }}
                  </strong>

                  <small
                    v-if="producto.descripcion &&
                          producto.descripcion !== producto.nombre"
                  >
                    {{ producto.descripcion }}
                  </small>

                </div>

              </td>


              <!-- STOCK -->
              <td class="text-center">

                <span
                  class="stock"
                  :class="{
                    'stock-zero':
                      Number(producto.stock) <= 0
                  }"
                >
                  {{ formatoNumero(producto.stock) }}
                </span>

              </td>


              <!-- PRECIO -->
              <td class="text-right">

                <span class="precio">
                  Bs {{ formatoPrecio(producto.precio) }}
                </span>

              </td>


              <!-- CANTIDAD -->
              <td class="text-center">

                <input
                  v-model.number="producto.cantidadAgregar"
                  type="number"
                  min="0.01"
                  step="0.01"
                  class="cantidad-input"
                  :disabled="producto.bloqueado"
                  @keyup.enter="
                    agregarProducto(producto)
                  "
                />

              </td>


              <!-- AGREGAR -->
              <td class="text-center">

                <button
                  type="button"
                  class="btn-add"
                  :disabled="
                    producto.bloqueado ||
                    !producto.cantidadAgregar ||
                    Number(producto.cantidadAgregar) <= 0 ||
                    (
                      form.tipo_transaccion === 'egreso' &&
                      Number(producto.cantidadAgregar) >
                      Number(producto.stock)
                    )
                  "
                  @click="
                    agregarProducto(producto)
                  "
                >

                  <span>
                    +
                  </span>

                  Agregar

                </button>

              </td>

            </tr>

          </tbody>

        </table>

      </div>


      <!-- =======================================================
           3. PRODUCTOS AGREGADOS
      ======================================================== -->
      <div class="section-header section-cart">

        <span class="section-icon">
          🛒
        </span>

        <span>
          3. Productos en el movimiento
          ({{ items.length }})
        </span>

      </div>


      <!-- CARRITO VACÍO -->
      <div
        v-if="items.length === 0"
        class="empty-cart"
      >

        <div class="empty-cart-icon">
          🛒
        </div>

        <strong>
          No hay productos agregados
        </strong>

        <span>
          Busque un producto y presione "Agregar".
        </span>

      </div>


      <!-- CARRITO -->
      <div
        v-else
        class="products-table-container"
      >

        <table class="cart-table">

          <thead>

            <tr>

              <th>
                Código
              </th>

              <th>
                Producto
              </th>

              <th class="text-center">
                Stock actual
              </th>

              <th class="text-center">
                Cantidad
              </th>

              <th class="text-center">
                Stock final
              </th>

              <th class="text-right">
                Acción
              </th>

            </tr>

          </thead>


          <tbody>

            <tr
              v-for="(item, index) in items"
              :key="item.id_producto"
            >

              <!-- CÓDIGO -->
              <td>

                <strong class="codigo">
                  {{ item.codigo }}
                </strong>

              </td>


              <!-- PRODUCTO -->
              <td>

                <div class="producto-info">

                  <strong>
                    {{ item.nombre }}
                  </strong>

                  <small
                    v-if="item.descripcion &&
                          item.descripcion !== item.nombre"
                  >
                    {{ item.descripcion }}
                  </small>

                </div>

              </td>


              <!-- STOCK ACTUAL -->
              <td class="text-center">

                {{ formatoNumero(item.stock) }}

              </td>


              <!-- CANTIDAD -->
              <td class="text-center">

                <input
                  v-model.number="item.cantidad"
                  type="number"
                  min="0.01"
                  step="0.01"
                  class="cantidad-input cart-quantity"
                  @change="
                    validarCantidadItem(item)
                  "
                />

              </td>


              <!-- STOCK FINAL -->
              <td class="text-center">

                <strong
                  :class="{
                    'stock-danger':
                      stockFinal(item) < 0,

                    'stock-success':
                      stockFinal(item) >= 0
                  }"
                >
                  {{ formatoNumero(stockFinal(item)) }}
                </strong>

              </td>


              <!-- QUITAR -->
              <td class="text-right">

                <button
                  type="button"
                  class="btn-remove"
                  title="Quitar producto"
                  @click="
                    eliminarItem(index)
                  "
                >

                  🗑

                  <span>
                    Quitar
                  </span>

                </button>

              </td>

            </tr>

          </tbody>


          <!-- TOTAL -->
          <tfoot>

            <tr>

              <td
                colspan="2"
                class="total-label"
              >
                TOTAL
              </td>

              <td
                colspan="2"
                class="total-value"
              >
                {{ formatoNumero(totalCantidad) }}
              </td>

              <td colspan="2"></td>

            </tr>

          </tfoot>

        </table>

      </div>


      <!-- =======================================================
           OBSERVACIÓN
      ======================================================== -->
      <div class="observacion">

        <label>
          Observación
        </label>

        <textarea
          v-model="form.observacion"
          class="form-control"
          rows="3"
          maxlength="255"
          placeholder="Ej.: Compra de mercadería, devolución, ajuste de inventario..."
        ></textarea>

      </div>


      <!-- =======================================================
           MENSAJE
      ======================================================== -->
      <div
        v-if="mensaje"
        class="alert"
        :class="mensajeTipo"
      >
        {{ mensaje }}
      </div>


      <!-- =======================================================
           ACCIONES
      ======================================================== -->
      <div class="actions">

        <button
          type="button"
          class="btn-secondary"
          :disabled="guardando"
          @click="limpiar"
        >
          Cancelar
        </button>


        <button
          type="button"
          class="btn-primary"
          :disabled="
            !puedeGuardar ||
            guardando
          "
          @click="guardarMovimiento"
        >

          <span v-if="guardando">
            Guardando...
          </span>

          <span v-else>

            {{
              form.tipo_transaccion === 'ingreso'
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

import {
  ref,
  computed,
  onMounted
} from 'vue'

import {
  useRouter
} from 'vue-router'

import api from '@/services/api'


const router = useRouter()


/*
|--------------------------------------------------------------------------
| ESTADO
|--------------------------------------------------------------------------
*/

const almacenes = ref([])

const inventario = ref([])

const busqueda = ref('')

const items = ref([])

const guardando = ref(false)

const mensaje = ref('')

const mensajeTipo = ref('success')


const form = ref({

  id_almacen: '',

  tipo_transaccion: 'ingreso',

  observacion: ''

})


/*
|--------------------------------------------------------------------------
| CARGAR ALMACENES
|--------------------------------------------------------------------------
*/

async function cargarAlmacenes() {

  try {

    const response =
      await api.get('/admin/almacenes')

    almacenes.value =
      response.data.data ??
      response.data

  } catch (error) {

    console.error(
      'Error cargando almacenes:',
      error
    )

    mostrarError(
      'No se pudieron cargar los almacenes.'
    )

  }

}


/*
|--------------------------------------------------------------------------
| CARGAR INVENTARIO
|--------------------------------------------------------------------------
*/

async function cargarInventario() {

  busqueda.value = ''

  items.value = []

  inventario.value = []

  if (!form.value.id_almacen) {

    return

  }


  try {

    const response =
      await api.get(
        '/admin/inventarios',
        {
          params: {
            almacen_id:
              form.value.id_almacen
          }
        }
      )


    const data =
      response.data.data ??
      response.data


    inventario.value =
      data.map(item => ({

        id:
          Number(item.producto_id),

        codigo:
          item.codigo ?? '',

        nombre:
          item.nombre ??
          item.producto?.nombre ??
          '',

        descripcion:
          item.descripcion ??
          item.producto?.descripcion ??
          item.nombre ??
          '',

        stock:
          Number(
            item.stock_disponible ??
            item.stock ??
            0
          ),

        precio:
          Number(
            item.precio ??
            item.precio_venta ??
            item.producto?.precio_venta ??
            0
          ),

        cantidadAgregar: 1,

        bloqueado: false

      }))


  } catch (error) {

    console.error(
      'Error cargando inventario:',
      error
    )

    mostrarError(
      'No se pudo cargar el inventario del almacén.'
    )

  }

}


/*
|--------------------------------------------------------------------------
| PRODUCTOS FILTRADOS
|--------------------------------------------------------------------------
|
| El buscador trabaja sobre:
|
| código
| nombre
| descripción
|
*/

const productosFiltrados =
  computed(() => {

    const texto =
      busqueda.value
        .trim()
        .toLowerCase()


    /*
    |--------------------------------------------------------------
    | Si no escribió nada, no mostramos todos los productos.
    | Esto evita cargar una tabla enorme.
    |--------------------------------------------------------------
    */

    if (!texto) {

      return []

    }


    return inventario.value
      .filter(producto => {

        const codigo =
          String(
            producto.codigo ?? ''
          ).toLowerCase()

        const nombre =
          String(
            producto.nombre ?? ''
          ).toLowerCase()

        const descripcion =
          String(
            producto.descripcion ?? ''
          ).toLowerCase()


        return (
          codigo.includes(texto) ||
          nombre.includes(texto) ||
          descripcion.includes(texto)
        )

      })
      .slice(0, 30)

  })


/*
|--------------------------------------------------------------------------
| BUSCAR PRODUCTOS
|--------------------------------------------------------------------------
*/

function buscarProductos() {

  limpiarMensaje()

}


/*
|--------------------------------------------------------------------------
| AGREGAR PRODUCTO
|--------------------------------------------------------------------------
*/

function agregarProducto(producto) {

  const cantidadAgregar =
    Number(
      producto.cantidadAgregar
    )


  if (
    !cantidadAgregar ||
    cantidadAgregar <= 0
  ) {

    mostrarError(
      'Ingrese una cantidad válida.'
    )

    return

  }


  /*
  |--------------------------------------------------------------------
  | Validar egreso contra stock
  |--------------------------------------------------------------------
  */

  if (
    form.value.tipo_transaccion ===
    'egreso'
  ) {

    if (
      cantidadAgregar >
      Number(producto.stock)
    ) {

      mostrarError(
        `El producto ${producto.codigo} no tiene suficiente stock.`
      )

      return

    }

  }


  /*
  |--------------------------------------------------------------------
  | Verificar si ya existe
  |--------------------------------------------------------------------
  */

  const existente =
    items.value.find(
      item =>
        Number(item.id_producto) ===
        Number(producto.id)
    )


  if (existente) {

    const nuevaCantidad =
      Number(existente.cantidad) +
      cantidadAgregar


    if (
      form.value.tipo_transaccion ===
      'egreso' &&
      nuevaCantidad >
      Number(existente.stock)
    ) {

      mostrarError(
        `La cantidad total supera el stock disponible de ${producto.codigo}.`
      )

      return

    }


    existente.cantidad =
      nuevaCantidad

  } else {

    items.value.push({

      id_producto:
        Number(producto.id),

      codigo:
        producto.codigo,

      nombre:
        producto.nombre,

      descripcion:
        producto.descripcion,

      stock:
        Number(producto.stock),

      precio:
        Number(producto.precio),

      cantidad:
        cantidadAgregar

    })

  }


  /*
  |--------------------------------------------------------------------
  | Marcar como agregado
  |--------------------------------------------------------------------
  */

  actualizarProductosBloqueados()

  /*
  |--------------------------------------------------------------------
  | Limpiar cantidad del buscador
  |--------------------------------------------------------------------
  */

  producto.cantidadAgregar = 1

  limpiarMensaje()

}


/*
|--------------------------------------------------------------------------
| ACTUALIZAR ESTADO DE PRODUCTOS
|--------------------------------------------------------------------------
*/

function actualizarProductosBloqueados() {

  inventario.value.forEach(
    producto => {

      producto.bloqueado =
        items.value.some(
          item =>
            Number(item.id_producto) ===
            Number(producto.id)
        )

    }
  )

}


/*
|--------------------------------------------------------------------------
| VALIDAR CANTIDAD
|--------------------------------------------------------------------------
*/

function validarCantidadItem(item) {

  let cantidad =
    Number(item.cantidad)


  if (
    !cantidad ||
    cantidad <= 0
  ) {

    item.cantidad = 1

    cantidad = 1

  }


  /*
  |--------------------------------------------------------------------
  | EGRESO
  |--------------------------------------------------------------------
  */

  if (
    form.value.tipo_transaccion ===
    'egreso'
  ) {

    if (
      cantidad >
      Number(item.stock)
    ) {

      item.cantidad =
        Number(item.stock)

      mostrarError(
        `El producto ${item.codigo} no tiene suficiente stock.`
      )

    }

  }


}


/*
|--------------------------------------------------------------------------
| STOCK FINAL
|--------------------------------------------------------------------------
*/

function stockFinal(item) {

  const stock =
    Number(item.stock || 0)

  const cantidad =
    Number(item.cantidad || 0)


  if (
    form.value.tipo_transaccion ===
    'ingreso'
  ) {

    return stock + cantidad

  }


  return stock - cantidad

}


/*
|--------------------------------------------------------------------------
| ELIMINAR
|--------------------------------------------------------------------------
*/

function eliminarItem(index) {

  items.value.splice(
    index,
    1
  )

  actualizarProductosBloqueados()

}


/*
|--------------------------------------------------------------------------
| TOTAL CANTIDAD
|--------------------------------------------------------------------------
*/

const totalCantidad =
  computed(() => {

    return items.value.reduce(
      (total, item) => {

        return (
          total +
          Number(
            item.cantidad || 0
          )
        )

      },
      0
    )

  })


/*
|--------------------------------------------------------------------------
| PUEDE GUARDAR
|--------------------------------------------------------------------------
*/

const puedeGuardar =
  computed(() => {

    if (
      !form.value.id_almacen
    ) {

      return false

    }


    if (
      items.value.length === 0
    ) {

      return false

    }


    return items.value.every(
      item => {

        const cantidad =
          Number(
            item.cantidad
          )


        if (
          !cantidad ||
          cantidad <= 0
        ) {

          return false

        }


        /*
        |--------------------------------------------------------------
        | En egreso no puede superar stock
        |--------------------------------------------------------------
        */

        if (
          form.value.tipo_transaccion ===
          'egreso'
        ) {

          return (
            cantidad <=
            Number(item.stock)
          )

        }


        return true

      }
    )

  })


/*
|--------------------------------------------------------------------------
| CAMBIAR TIPO
|--------------------------------------------------------------------------
*/

function cambiarTipo() {

  items.value = []

  busqueda.value = ''

  actualizarProductosBloqueados()

  limpiarMensaje()

}


/*
|--------------------------------------------------------------------------
| GUARDAR MOVIMIENTO
|--------------------------------------------------------------------------
|
| El backend deberá realizar:
|
| 1. Validación
| 2. Actualización inventario
| 3. cab_kardex
| 4. detalle_kardex
| 5. commit
|
| Todo dentro de DB::transaction().
|
*/

async function guardarMovimiento() {

  if (!puedeGuardar.value) {

    mostrarError(
      'Complete correctamente el movimiento.'
    )

    return

  }


  guardando.value = true

  limpiarMensaje()


  try {

    const payload = {

      id_almacen:
        Number(
          form.value.id_almacen
        ),

      tipo_transaccion:
        form.value.tipo_transaccion,

      observacion:
        form.value.observacion ||
        null,

      productos:
        items.value.map(
          item => ({

            id_producto:
              Number(
                item.id_producto
              ),

            cantidad:
              Number(
                item.cantidad
              ),

            precio:
              Number(
                item.precio || 0
              )

          })
        )

    }


    const response =
      await api.post(
        '/admin/inventarios/movimiento',
        payload
      )


    console.log(
      'Movimiento registrado:',
      response.data
    )


    mensajeTipo.value =
      'success'


    mensaje.value =
      form.value.tipo_transaccion ===
      'ingreso'
        ? 'Ingreso registrado correctamente. Inventario y kardex actualizados.'
        : 'Egreso registrado correctamente. Inventario y kardex actualizados.'


    /*
    |--------------------------------------------------------------------
    | Recargar inventario
    |--------------------------------------------------------------------
    */

    await cargarInventario()


    /*
    |--------------------------------------------------------------------
    | Limpiar
    |--------------------------------------------------------------------
    */

    form.value.observacion = ''

    items.value = []

    busqueda.value = ''

    actualizarProductosBloqueados()


  } catch (error) {

    console.error(
      'Error guardando movimiento:',
      error
    )


    const errores =
      error.response?.data?.errors


    if (errores) {

      const primerError =
        Object.values(
          errores
        )[0]


      mostrarError(
        Array.isArray(primerError)
          ? primerError[0]
          : primerError
      )

    } else {

      mostrarError(
        error.response?.data?.message ||
        'No se pudo registrar el movimiento.'
      )

    }

  } finally {

    guardando.value = false

  }

}


/*
|--------------------------------------------------------------------------
| LIMPIAR
|--------------------------------------------------------------------------
*/

function limpiar() {

  form.value = {

    id_almacen: '',

    tipo_transaccion:
      'ingreso',

    observacion: ''

  }

  inventario.value = []

  items.value = []

  busqueda.value = ''

  limpiarMensaje()

}


/*
|--------------------------------------------------------------------------
| VOLVER
|--------------------------------------------------------------------------
*/

function volver() {

  router.push(
    '/inventarios'
  )

}


/*
|--------------------------------------------------------------------------
| MENSAJES
|--------------------------------------------------------------------------
*/

function mostrarError(texto) {

  mensajeTipo.value =
    'error'

  mensaje.value =
    texto

}


function limpiarMensaje() {

  mensaje.value = ''

}


/*
|--------------------------------------------------------------------------
| FORMATO
|--------------------------------------------------------------------------
*/

function formatoNumero(valor) {

  return Number(
    valor || 0
  ).toLocaleString(
    'es-BO',
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }
  )

}


function formatoPrecio(valor) {

  return Number(
    valor || 0
  ).toLocaleString(
    'es-BO',
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }
  )

}


/*
|--------------------------------------------------------------------------
| INICIALIZACIÓN
|--------------------------------------------------------------------------
*/

onMounted(() => {

  cargarAlmacenes()

})

</script>


<style scoped>

/* ================================================================
   GENERAL
================================================================ */

.movimiento-page {

  padding: 20px;

  max-width: 1400px;

  margin: 0 auto;

  color: #1f2937;

}


/* ================================================================
   HEADER
================================================================ */

.page-header {

  display: flex;

  justify-content: space-between;

  align-items: center;

  margin-bottom: 20px;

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
   CARD
================================================================ */

.card {

  background: #ffffff;

  border-radius: 14px;

  padding: 24px;

  box-shadow:
    0 3px 12px
    rgba(0, 0, 0, .07);

}


/* ================================================================
   SECTION HEADER
================================================================ */

.section-header {

  display: flex;

  align-items: center;

  gap: 9px;

  color: #5b6ee1;

  font-size: 18px;

  font-weight: 700;

  margin-bottom: 18px;

}

.section-icon {

  font-size: 21px;

}

.section-search {

  margin-top: 30px;

  margin-bottom: 15px;

}

.section-cart {

  margin-top: 30px;

}


/* ================================================================
   FORM
================================================================ */

.form-grid {

  display: grid;

  grid-template-columns:
    1fr 1fr;

  gap: 20px;

}

.form-group {

  display: flex;

  flex-direction: column;

  gap: 7px;

}

.form-group label,
.search-box label,
.observacion label {

  font-size: 14px;

  font-weight: 600;

  color: #374151;

}

.form-control {

  width: 100%;

  box-sizing: border-box;

  padding: 11px 13px;

  border: 1px solid #d1d5db;

  border-radius: 7px;

  background: #fff;

  font-size: 14px;

  outline: none;

}

.form-control:focus {

  border-color: #6374e8;

  box-shadow:
    0 0 0 3px
    rgba(99, 116, 232, .12);

}


/* ================================================================
   BUSCADOR
================================================================ */

.search-container {

  margin-bottom: 15px;

}

.search-input-wrapper {

  display: flex;

  align-items: center;

  position: relative;

  margin-top: 7px;

}

.search-icon {

  position: absolute;

  left: 14px;

  font-size: 17px;

  z-index: 2;

}

.search-input {

  flex: 1;

  height: 48px;

  padding:
    0 15px 0 42px;

  border:
    1px solid #d1d5db;

  border-radius:
    7px 0 0 7px;

  font-size: 15px;

  outline: none;

}

.search-input:focus {

  border-color: #6374e8;

}

.btn-search {

  height: 48px;

  padding:
    0 22px;

  border: none;

  border-radius:
    0 7px 7px 0;

  background:
    linear-gradient(
      135deg,
      #6176e8,
      #7545a6
    );

  color: #ffffff;

  font-weight: 700;

  cursor: pointer;

}

.btn-search:disabled {

  opacity: .5;

  cursor: not-allowed;

}

.help-text {

  display: block;

  margin-top: 6px;

  color: #9ca3af;

  font-size: 12px;

}


/* ================================================================
   TABLAS
================================================================ */

.products-table-container {

  overflow-x: auto;

}

.products-table,
.cart-table {

  width: 100%;

  border-collapse: collapse;

  min-width: 850px;

}


/* CABECERA */

.products-table thead th,
.cart-table thead th {

  background:
    linear-gradient(
      90deg,
      #6176e8,
      #7545a6
    );

  color: white;

  padding: 14px 15px;

  text-align: left;

  font-size: 14px;

  font-weight: 700;

}

.products-table thead th:first-child,
.cart-table thead th:first-child {

  border-radius: 0;

}


/* CELDAS */

.products-table tbody td,
.cart-table tbody td {

  padding: 12px 15px;

  border-bottom:
    1px solid #e5e7eb;

  font-size: 14px;

  vertical-align: middle;

}

.products-table tbody tr:hover,
.cart-table tbody tr:hover {

  background: #fafbff;

}


/* ================================================================
   PRODUCTO
================================================================ */

.codigo {

  color: #111827;

  font-weight: 700;

}

.producto-info {

  display: flex;

  flex-direction: column;

  gap: 3px;

}

.producto-info strong {

  font-weight: 600;

  color: #111827;

}

.producto-info small {

  color: #9ca3af;

  font-size: 12px;

}


/* ================================================================
   STOCK
================================================================ */

.stock {

  color: #16a34a;

  font-weight: 600;

}

.stock-zero {

  color: #dc2626;

}

.stock-danger {

  color: #dc2626;

  font-weight: 700;

}

.stock-success {

  color: #16a34a;

  font-weight: 700;

}


/* ================================================================
   PRECIO
================================================================ */

.precio {

  font-weight: 600;

  white-space: nowrap;

}


/* ================================================================
   CANTIDAD
================================================================ */

.cantidad-input {

  width: 80px;

  height: 36px;

  box-sizing: border-box;

  padding: 5px 8px;

  text-align: center;

  border:
    1px solid #d1d5db;

  border-radius: 6px;

  font-size: 14px;

}

.cantidad-input:focus {

  outline: none;

  border-color: #6374e8;

  box-shadow:
    0 0 0 2px
    rgba(99, 116, 232, .12);

}


/* ================================================================
   BOTÓN AGREGAR
================================================================ */

.btn-add {

  border: none;

  border-radius: 6px;

  padding:
    9px 15px;

  background:
    linear-gradient(
      135deg,
      #6176e8,
      #7545a6
    );

  color: #fff;

  font-weight: 700;

  cursor: pointer;

  white-space: nowrap;

}

.btn-add:hover:not(:disabled) {

  transform: translateY(-1px);

  box-shadow:
    0 3px 8px
    rgba(99, 116, 232, .25);

}

.btn-add:disabled {

  background: #c7c7c7;

  cursor: not-allowed;

  transform: none;

}


/* ================================================================
   CARRITO
================================================================ */

.cart-table tfoot td {

  background:
    #f0f1f9;

  padding: 15px;

  border-top:
    1px solid #ddd;

}

.total-label {

  text-align: right;

  color: #6176e8;

  font-weight: 800;

  font-size: 16px;

}

.total-value {

  color: #6176e8;

  font-weight: 800;

  font-size: 16px;

}


/* ================================================================
   QUITAR
================================================================ */

.btn-remove {

  border: none;

  border-radius: 6px;

  padding:
    8px 12px;

  background: #dc3545;

  color: white;

  font-weight: 600;

  cursor: pointer;

}

.btn-remove:hover {

  background: #bb2d3b;

}


/* ================================================================
   SIN RESULTADOS
================================================================ */

.no-results {

  text-align: center;

  padding: 40px !important;

  color: #6b7280;

}

.no-results-icon {

  font-size: 30px;

  margin-bottom: 8px;

}

.no-results strong,
.no-results span {

  display: block;

}

.no-results span {

  margin-top: 5px;

  color: #9ca3af;

  font-size: 13px;

}


/* ================================================================
   CARRITO VACÍO
================================================================ */

.empty-cart {

  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  padding: 45px 20px;

  border:
    1px dashed #d1d5db;

  border-radius: 8px;

  color: #6b7280;

}

.empty-cart-icon {

  font-size: 42px;

  margin-bottom: 10px;

}

.empty-cart strong {

  color: #4b5563;

}

.empty-cart span {

  margin-top: 5px;

  font-size: 13px;

  color: #9ca3af;

}


/* ================================================================
   OBSERVACIÓN
================================================================ */

.observacion {

  margin-top: 25px;

  display: flex;

  flex-direction: column;

  gap: 7px;

}

.observacion textarea {

  resize: vertical;

}


/* ================================================================
   ALERTA
================================================================ */

.alert {

  margin-top: 20px;

  padding: 12px 15px;

  border-radius: 7px;

  font-size: 14px;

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
   BOTONES
================================================================ */

.actions {

  display: flex;

  justify-content: flex-end;

  gap: 10px;

  margin-top: 25px;

  padding-top: 20px;

  border-top:
    1px solid #e5e7eb;

}

.btn-primary,
.btn-secondary {

  border: none;

  border-radius: 7px;

  padding:
    11px 20px;

  font-size: 14px;

  font-weight: 700;

  cursor: pointer;

}

.btn-primary {

  background:
    linear-gradient(
      135deg,
      #6176e8,
      #7545a6
    );

  color: white;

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


/* ================================================================
   UTILIDADES
================================================================ */

.text-center {

  text-align: center !important;

}

.text-right {

  text-align: right !important;

}


/* ================================================================
   RESPONSIVE
================================================================ */

@media (max-width: 900px) {

  .form-grid {

    grid-template-columns: 1fr;

  }

  .movimiento-page {

    padding: 12px;

  }

  .card {

    padding: 15px;

  }

}


@media (max-width: 650px) {

  .page-header {

    align-items: flex-start;

    gap: 12px;

  }

  .page-header h1 {

    font-size: 21px;

  }

  .search-input-wrapper {

    flex-direction: column;

    gap: 8px;

  }

  .search-input {

    width: 100%;

    border-radius: 7px;

  }

  .btn-search {

    width: 100%;

    border-radius: 7px;

  }

  .actions {

    flex-direction: column;

  }

  .actions button {

    width: 100%;

  }

}

</style>
```

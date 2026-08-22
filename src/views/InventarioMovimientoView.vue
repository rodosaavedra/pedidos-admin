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
            @change="alCambiarAlmacen"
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
              :disabled="!form.id_almacen || buscando"
              @click="buscarProductos"
            >
              {{ buscando ? 'Buscando...' : '🔍 Buscar' }}
            </button>

          </div>

          <small
            v-if="!form.id_almacen"
            class="help-text"
          >
            Primero seleccione un almacén.
          </small>

          <small
            v-else
            class="help-text"
          >
            Ingrese al menos 2 caracteres y presione "Buscar" o Enter.
          </small>

        </div>

      </div>


      <!-- =======================================================
           PRIMERA GRILLA
           RESULTADOS DE LA BÚSQUEDA (consulta al backend con LIKE)
      ======================================================== -->
      <div
        v-if="form.id_almacen"
        class="products-table-container"
      >

        <!-- CARGANDO -->
        <div
          v-if="buscando"
          class="search-status"
        >
          Buscando productos...
        </div>


        <!-- TODAVÍA NO SE BUSCÓ NADA -->
        <div
          v-else-if="!busquedaRealizada"
          class="search-status search-status-muted"
        >
          Escriba un código, nombre o descripción y presione "Buscar".
        </div>


        <!-- RESULTADOS -->
        <table
          v-else
          class="products-table"
        >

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
              v-if="resultadosBusqueda.length === 0"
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
                  Intente con otro código, nombre o descripción.
                </span>

              </td>

            </tr>


            <!-- PRODUCTOS -->
            <tr
              v-for="producto in resultadosBusqueda"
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
                  :disabled="estaEnCarrito(producto)"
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
                    estaEnCarrito(producto) ||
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

                  {{ estaEnCarrito(producto) ? 'Agregado' : 'Agregar' }}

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

// Resultado de la última búsqueda hecha en el backend (LIKE por código,
// nombre y descripción, filtrado por almacén). Ya NO se precarga todo
// el inventario del almacén: solo se trae lo que el usuario busca.
const resultadosBusqueda = ref([])

const busqueda = ref('')

const buscando = ref(false)

// Indica si ya se ejecutó al menos una búsqueda, para diferenciar
// "todavía no buscó nada" de "buscó y no hay resultados".
const busquedaRealizada = ref(false)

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
| AL CAMBIAR DE ALMACÉN
|--------------------------------------------------------------------------
|
| Ya no se precarga el inventario completo. Solo se limpia el estado
| de búsqueda y el carrito, porque el stock y el almacén cambiaron.
|
*/

function alCambiarAlmacen() {

  busqueda.value = ''

  resultadosBusqueda.value = []

  busquedaRealizada.value = false

  items.value = []

  limpiarMensaje()

}


/*
|--------------------------------------------------------------------------
| BUSCAR PRODUCTOS (backend, con LIKE)
|--------------------------------------------------------------------------
|
| Se dispara al hacer click en "Buscar" o al presionar Enter.
| Llama a GET /admin/inventarios/buscar enviando almacen_id y el
| texto ingresado. El backend es quien aplica el LIKE sobre
| código, nombre y descripción, y devuelve solo las coincidencias
| de ese almacén.
|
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
    let data

    if (form.value.tipo_transaccion === 'ingreso') {
      // Ingreso: busca en TODO el catálogo de productos (no requiere que
      // ya exista inventario en este almacén — puede ser la primera vez
      // que este producto entra aquí)
      const response = await api.get('/admin/inventarios/buscar-productos', {
        params: { buscar: texto },
      })
      const productos = response.data.data ?? response.data

      data = productos.map((p) => ({
        id: p.id,
        codigo: p.codigo,
        nombre: p.descripcion,
        descripcion: p.descripcion,
        // No hay inventario todavía en este almacén para este producto
        // (o puede que sí, pero no lo sabemos desde este endpoint) —
        // se muestra 0 como stock de referencia; el ingreso lo va a crear/sumar
        stock: 0,
        precio: Number(p.precio ?? 0),
      }))
    } else {
      // Egreso: solo tiene sentido buscar dentro del inventario que
      // YA EXISTE en este almacén (no puedes sacar lo que no está ahí)
      const response = await api.get('/admin/inventarios/buscar', {
        params: { almacen_id: form.value.id_almacen, buscar: texto },
      })
      const inventarios = response.data.data ?? response.data

      data = inventarios.map((inv) => ({
        id: Number(inv.producto?.id ?? inv.producto_id),
        codigo: inv.producto?.codigo ?? inv.codigo ?? '',
        nombre: inv.producto?.descripcion ?? inv.nombre ?? '',
        descripcion: inv.producto?.descripcion ?? inv.descripcion ?? '',
        stock: Number(inv.saldo_disponible ?? (inv.cantidad - inv.cantidad_reservada) ?? 0),
        precio: Number(inv.producto?.precio ?? inv.precio ?? 0),
      }))
    }

    resultadosBusqueda.value = data.map((p) => ({ ...p, cantidadAgregar: 1 }))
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

/*
|--------------------------------------------------------------------------
| ESTÁ EN EL CARRITO
|--------------------------------------------------------------------------
|
| Reemplaza el antiguo campo "producto.bloqueado". Se calcula al vuelo
| contra los productos ya agregados al movimiento, así siempre está
| sincronizado sin necesidad de mutar los resultados de búsqueda.
|
*/

function estaEnCarrito(producto) {

  return items.value.some(
    item =>
      Number(item.id_producto) ===
      Number(producto.id)
  )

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
  | Limpiar cantidad del buscador
  |--------------------------------------------------------------------
  */

  producto.cantidadAgregar = 1

  limpiarMensaje()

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

  resultadosBusqueda.value = []

  busquedaRealizada.value = false

  limpiarMensaje()

}


/*
|--------------------------------------------------------------------------
| GUARDAR MOVIMIENTO
|--------------------------------------------------------------------------
|
| El backend deberá realizar, dentro de una transacción:
|
| 1. Validación (almacén, productos, stock disponible en egresos)
| 2. Registro de cab_kardex (cabecera del movimiento)
| 3. Registro de detalle_kardex (una fila por producto)
| 4. Actualización del stock en inventario (por almacén)
| 5. Commit
|
| NOTA: no se incluye aquí el controlador de este endpoint porque
| no fue compartido. Ver comentario al final de la respuesta.
|
*/

async function guardarMovimiento() {

  if (!puedeGuardar.value) {
    mostrarError('Complete correctamente el movimiento.')
    return
  }

  guardando.value = true
  limpiarMensaje()

  try {
    // Shape exacto que valida InventarioAdminController@ingreso / @egreso:
    // id_almacen, id_local?, id_vendedor?, fecha?, observacion?, detalles[]
    const payload = {
      id_almacen: Number(form.value.id_almacen),
      observacion: form.value.observacion || null,
      detalles: items.value.map((item) => ({
        id_producto: Number(item.id_producto),
        cantidad: Number(item.cantidad),
        precio_unitario: Number(item.precio || 0),
      })),
    }

    // Endpoint distinto según el tipo — no existe un endpoint "movimiento" único
    const endpoint =
      form.value.tipo_transaccion === 'ingreso'
        ? '/admin/inventarios/ingreso'
        : '/admin/inventarios/egreso'

    const response = await api.post(endpoint, payload)

    console.log('Movimiento registrado:', response.data)

    mensajeTipo.value = 'success'
    mensaje.value =
      form.value.tipo_transaccion === 'ingreso'
        ? 'Ingreso registrado correctamente. Inventario y kardex actualizados.'
        : 'Egreso registrado correctamente. Inventario y kardex actualizados.'

    form.value.observacion = ''
    items.value = []
    busqueda.value = ''
    resultadosBusqueda.value = []
    busquedaRealizada.value = false
  } catch (error) {
    console.error('Error guardando movimiento:', error)

    const errores = error.response?.data?.errors

    if (errores) {
      const primerError = Object.values(errores)[0]
      mostrarError(Array.isArray(primerError) ? primerError[0] : primerError)
    } else {
      mostrarError(error.response?.data?.message || 'No se pudo registrar el movimiento.')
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

  resultadosBusqueda.value = []

  busquedaRealizada.value = false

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
   ESTADO DE BÚSQUEDA
================================================================ */

.search-status {

  padding: 30px;

  text-align: center;

  color: #6b7280;

  font-size: 14px;

  border:
    1px dashed #d1d5db;

  border-radius: 8px;

}

.search-status-muted {

  color: #9ca3af;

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
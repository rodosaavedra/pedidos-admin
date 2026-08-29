<template>
  <div class="page">

    <!-- ENCABEZADO -->
    <div class="page-head">

      <div>
        <h1>Pedido Reserva → Cotización</h1>

        <p class="subtitle">
          Convertir pedidos reservados en cotizaciones del POS.
        </p>
      </div>

      <button
        class="btn btn-secondary"
        @click="cargarReservas"
        :disabled="cargando"
      >
        ↻ Actualizar
      </button>

    </div>


    <!-- FILTROS -->
    <div class="filtros">

      <input
        v-model="busqueda"
        type="text"
        placeholder="Buscar pedido o cliente..."
        @keyup.enter="cargarReservas"
      >

      <button
        class="btn btn-primary"
        @click="cargarReservas"
      >
        Buscar
      </button>

    </div>


    <!-- MENSAJE -->
    <div
      v-if="mensaje"
      class="mensaje"
      :class="tipoMensaje"
    >
      {{ mensaje }}
    </div>


    <!-- TABLA DE PEDIDOS -->
    <div class="tabla-container">

      <table>

        <thead>
        <tr>
          <th>Pedido</th>
          <th>Cliente</th>
          <th>Almacén</th>
          <th>Vendedor</th>
          <th>Productos</th>
          <th>Unidades</th>
          <th>Acción</th>
        </tr>
      </thead>

      <tbody>

        <tr
          v-for="grupo in gruposCotizacion"
          :key="`${grupo.pedido_id}-${grupo.almacen_id}`"
        >

          <td>
            #{{ grupo.pedido_id }}
          </td>

          <td>
            {{ nombreClienteGrupo(grupo) }}
          </td>

          <td>
            {{ grupo.almacen?.nombre || 'Sin almacén' }}
          </td>

          <td>
            {{ grupo.vendedor?.nombre || 'Sin vendedor' }}
          </td>

          <td>
            {{ grupo.reservas.length }}
          </td>

          <td>
            {{ unidadesGrupo(grupo) }}
          </td>

          <td>

            <button
              class="btn btn-small btn-primary"
              @click="seleccionarGrupo(grupo)"
            >
              Ver
            </button>

          </td>

        </tr>

      </tbody>

      </table>

    </div>


    <!-- DETALLE -->
    <div
      v-if="pedidoSeleccionado"
      class="detalle"
    >

      <div class="detalle-head">

        <div>

          <h2>
             Pedido #{{ pedidoSeleccionado?.id ?? '-' }}
          </h2>

          <p>
            Cliente:
            <strong>
              {{ nombreCliente(pedidoSeleccionado) }}
            </strong>
          </p>

        </div>

        <button
          class="btn btn-secondary"
          @click="cerrarDetalle"
        >
          Cerrar
        </button>

      </div>


      <!-- DATOS COMERCIALES -->

      <div class="datos">

        <div>
          <span>Almacén</span>

          <strong>
            {{ nombreAlmacen(pedidoSeleccionado) }}
          </strong>
        </div>

        <div>
          <span>Vendedor</span>

          <strong>
            {{ nombreVendedor(pedidoSeleccionado) }}
          </strong>
        </div>

        <div>
          <span>Estado</span>

          <strong>
            {{ textoEstado(pedidoSeleccionado) }}
          </strong>
        </div>

      </div>


      <!-- PRODUCTOS -->

      <h3>Productos reservados</h3>

      <div class="tabla-container">

        <table>

          <thead>

            <tr>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Precio</th>
              <th>Total</th>
            </tr>

          </thead>

          <tbody>

            <tr
              v-for="reserva in reservas"
              :key="reserva.id"
            >

              <td>
                {{ nombreProducto(reserva) }}
              </td>

              <td>
                {{ reserva.cantidad }}
              </td>

              <td>
                {{ dinero(precioReserva(reserva)) }}
              </td>

              <td>
                {{
                  dinero(
                    reserva.cantidad *
                    precioReserva(reserva)
                  )
                }}
              </td>

            </tr>

          </tbody>

        </table>

      </div>


      <!-- TOTALES -->

      <div class="totales">

        <div>
          <span>Total productos</span>

          <strong>
            {{ reservas.length }}
          </strong>
        </div>

        <div>
          <span>Total unidades</span>

          <strong>
            {{ totalUnidades }}
          </strong>
        </div>

        <div class="total-final">

          <span>Total</span>

          <strong>
            {{ dinero(totalReservas) }}
          </strong>

        </div>

      </div>


      <!-- ACCIÓN -->

      <div
        v-if="!pedidoGenerado"
        class="acciones"
      >

        <button
          class="btn btn-primary btn-generar"
          @click="generarCotizacion"
          :disabled="generando"
        >

          {{
            generando
              ? 'Generando...'
              : '📋 Generar Cotización'
          }}

        </button>

      </div>


      <div
        v-else
        class="generada"
      >

        ✓ Cotización generada correctamente.

      </div>

    </div>

  </div>
</template>


<script setup>

import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'


// =====================================================
// ESTADO
// =====================================================

const reservasTodas = ref([])

const pedidoSeleccionado = ref(null)

const reservas = ref([])

const busqueda = ref('')

const cargando = ref(false)

const generando = ref(false)

const mensaje = ref('')

const tipoMensaje = ref('')

const grupoSeleccionado = ref(null)

function seleccionarGrupo(grupo) {

  if (!grupo) {
    return
  }

  grupoSeleccionado.value = grupo

  pedidoSeleccionado.value = {
    ...(grupo.pedido || {}),
    id: grupo.pedido_id,
    almacen: grupo.almacen,
    vendedor: grupo.vendedor
  }

  reservas.value = [
    ...grupo.reservas
  ]
}
// =====================================================
// CARGAR PEDIDOS
// =====================================================

async function cargarReservas() {

  cargando.value = true

  try {

    const response = await api.get(
      '/admin/pedidos/reservas',
      {
        params: {
          q: busqueda.value
        }
      }
    )

    console.log(
      'RESPUESTA RESERVAS:',
      response.data
    )

    const data =
      response.data?.data?.data ??
      response.data?.data ??
      []

    reservasTodas.value =
      Array.isArray(data)
        ? data.filter(reserva =>
            reserva &&
            reserva.id &&
            reserva.pedido_id &&
            reserva.almacen_id
          )
        : []

    console.log(
      'RESERVAS:',
      reservasTodas.value
    )

  } catch (error) {

    console.error(
      'Error cargando reservas:',
      error
    )

    reservasTodas.value = []

    mostrarError(
      error.response?.data?.mensaje ||
      error.response?.data?.message ||
      'No se pudieron cargar las reservas.'
    )

  } finally {

    cargando.value = false

  }
}


// =====================================================
// CERRAR
// =====================================================

function cerrarDetalle() {

  pedidoSeleccionado.value = null

  grupoSeleccionado.value = null

  reservas.value = []

}


// =====================================================
// GENERAR COTIZACIÓN
// =====================================================

async function generarCotizacion() {

  const pedido = pedidoSeleccionado.value

  if (!pedido || !pedido.id) {
    mostrarError('No hay un pedido seleccionado.')
    return
  }

  if (!reservas.value.length) {
    mostrarError('El pedido no tiene reservas.')
    return
  }

  if (
    !confirm(
      `¿Generar cotización para el pedido #${pedido.id}?`
    )
  ) {
    return
  }

  generando.value = true
  mensaje.value = ''

  try {

    const response = await api.post(
          '/admin/cotizaciones/generar',
          {
            pedido_id: grupoSeleccionado.value.pedido_id,
            almacen_id: grupoSeleccionado.value.almacen_id,
            vendedor_id: grupoSeleccionado.value.vendedor_id
          }
        )

    console.log(
      'Cotización generada:',
      response.data
    )

    mostrarExito(
      'Cotización generada correctamente.'
    )

    /*
     * Actualizamos el pedido seleccionado
     * sin depender de que el objeto siga existiendo
     */
    if (pedidoSeleccionado.value) {
      pedidoSeleccionado.value = {
        ...pedidoSeleccionado.value,
        cotizacion: response.data.cotizacion ?? true,
        generado: 1
      }
    }

    await cargarReservas()

  } catch (error) {

    console.error(error)

    mostrarError(
      error.response?.data?.mensaje ||
      error.response?.data?.message ||
      'No se pudo generar la cotización.'
    )

  } finally {

    generando.value = false

  }
}

// =====================================================
// COMPUTADOS
// =====================================================

const totalUnidades = computed(() => {

  return reservas.value.reduce(
    (total, reserva) =>
      total +
      Number(reserva.cantidad || 0),
    0
  )

})


const totalReservas = computed(() => {

  return reservas.value.reduce(
    (total, reserva) => {

      const cantidad =
        Number(reserva.cantidad || 0)

      const precio =
        precioReserva(reserva)

      return total +
        (cantidad * precio)

    },
    0
  )

})


const pedidoGenerado = computed(() => {

  const pedido = pedidoSeleccionado.value

  if (!pedido) {
    return false
  }

  return Boolean(
    pedido.cotizacion ||
    Number(pedido.generado) === 1
  )
})

// =====================================================
// DATOS
// =====================================================

function agruparReservas() {

  const grupos = {}

  for (const reserva of reservasTodas.value) {

    if (!reserva.pedido_id || !reserva.almacen_id) {
      continue
    }

    const clave =
      `${reserva.pedido_id}_${reserva.almacen_id}`

    if (!grupos[clave]) {

      grupos[clave] = {

        pedido_id: reserva.pedido_id,

        pedido: reserva.pedido,

        almacen_id: reserva.almacen_id,

        almacen: reserva.almacen,

        vendedor_id: reserva.vendedor_id,

        vendedor: reserva.vendedor,

        reservas: []

      }

    }

    grupos[clave].reservas.push(reserva)
  }

  return Object.values(grupos)
}

function nombreClienteGrupo(grupo) {

  return (
    grupo.pedido?.nombre_cliente ||
    grupo.pedido?.cliente?.nombre ||
    grupo.pedido?.cliente?.razon_social ||
    'Sin cliente'
  )

}

function nombreCliente(pedido) {

  if (!pedido) {
    return 'Sin cliente'
  }

  if (pedido.cliente) {
    return (
      pedido.cliente.nombre ||
      pedido.cliente.razon_social ||
      pedido.cliente.nombre_completo ||
      'Sin nombre'
    )
  }

  return (
    pedido.nombre_cliente ||
    'Sin cliente'
  )
}

function unidadesGrupo(grupo) {

  return (grupo.reservas || []).reduce(
    (total, reserva) =>
      total + Number(reserva.cantidad || 0),
    0
  )

}

function nombreAlmacen(pedido) {

  return (
    pedido.almacen?.nombre ||
    pedido.almacen_nombre ||
    'Sin almacén'
  )

}


function nombreVendedor(pedido) {

  return (
    pedido.vendedor?.nombre ||
    pedido.vendedor_nombre ||
    'Sin vendedor'
  )

}


function nombreProducto(reserva) {

  return (
    reserva.producto?.descripcion ||
    reserva.producto?.nombre ||
    reserva.producto_nombre ||
    `Producto #${reserva.producto_id}`
  )

}


function precioReserva(reserva) {

  return Number(
    reserva.precio ??
    reserva.producto?.precio ??
    0
  )

}


function pedidoTotal(pedido) {

  if (pedido.total !== undefined) {

    return Number(pedido.total)

  }

  return (
    pedido.detalles ||
    []
  ).reduce(
    (total, detalle) =>
      total +
      (
        Number(detalle.cantidad || 0) *
        Number(detalle.precio || 0)
      ),
    0
  )

}


// =====================================================
// ESTADO
// =====================================================

function textoEstado(pedido) {

  if (
    pedido.cotizacion ||
    pedido.generado
  ) {
    return 'Cotización generada'
  }

  return 'Pendiente'

}


function estadoClase(pedido) {

  return (
    pedido.cotizacion ||
    pedido.generado
  )
    ? 'generada'
    : 'pendiente'

}


// =====================================================
// FORMATO
// =====================================================

function dinero(valor) {

  return Number(valor || 0)
    .toLocaleString(
      'es-BO',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
    ) + ' Bs.'

}


// =====================================================
// MENSAJES
// =====================================================

function mostrarExito(texto) {

  mensaje.value = texto

  tipoMensaje.value = 'exito'

}


function mostrarError(texto) {

  mensaje.value = texto

  tipoMensaje.value = 'error'

}


// =====================================================
// INICIO
// =====================================================

onMounted(() => {

  cargarReservas()

})

const gruposCotizacion = computed(() => {
  return agruparReservas()
})

</script>


<style scoped>

.page {
  padding: 20px;
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.subtitle {
  color: var(--color-text-muted);
}

.filtros {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.filtros input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
}

.tabla-container {
  overflow-x: auto;
  background: var(--color-surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 12px;
  border-bottom: 1px solid #eee;
  text-align: left;
}

th {
  font-weight: 700;
}

.sin-datos {
  text-align: center;
  padding: 30px;
  color: var(--color-text-muted);
}

.detalle {
  margin-top: 25px;
  background: var(--color-surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 20px;
}

.detalle-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.datos {
  display: grid;
  grid-template-columns:
    repeat(auto-fit, minmax(180px, 1fr));
  gap: 15px;
  margin-bottom: 25px;
}

.datos div {
  background: #f7f7f7;
  padding: 12px;
  border-radius: 6px;
}

.datos span {
  display: block;
  font-size: 12px;
  color: var(--color-text-muted);
  margin-bottom: 5px;
}

.totales {
  display: flex;
  justify-content: flex-end;
  gap: 30px;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #ddd;
}

.totales span {
  display: block;
  font-size: 12px;
  color: var(--color-text-muted);
}

.total-final strong {
  font-size: 1.4rem;
}

.acciones {
  display: flex;
  justify-content: flex-end;
  margin-top: 25px;
}

.btn-generar {
  font-size: 1rem;
  padding: 12px 25px;
}

.estado {
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 12px;
}

.estado.pendiente {
  background: #fff3cd;
}

.estado.generada {
  background: #d1e7dd;
}

.mensaje {
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 15px;
}

.mensaje.exito {
  background: #d1e7dd;
}

.mensaje.error {
  background: #f8d7da;
}

.generada {
  margin-top: 20px;
  padding: 15px;
  background: #d1e7dd;
  border-radius: 6px;
  text-align: center;
}

.btn {
  cursor: pointer;
  border: none;
  border-radius: 6px;
  padding: 9px 15px;
}

.btn-primary {
  background: var(--color-primary);
  color: white;
}

.btn-secondary {
  background: #eee;
}

.btn-small {
  padding: 6px 12px;
}

</style>
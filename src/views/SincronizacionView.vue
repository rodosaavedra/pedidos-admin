<template>
  <div class="page">

    <div class="page-head">
      <div>
        <h1>Sincronización POS</h1>
        <p class="subtitle">
          Actualización de productos e inventarios desde el sistema POS.
        </p>
      </div>

      <button
        class="btn btn-primary"
        :disabled="procesando"
        @click="sincronizarTodo"
      >
        {{ procesando ? 'Sincronizando...' : '↻ Sincronizar todo' }}
      </button>
    </div>


    <div class="cards">

      <div class="card">
        <h3>Última sincronización</h3>

        <div class="value">
          {{ ultimaFecha }}
        </div>
      </div>


      <div class="card">
        <h3>Productos</h3>

        <div class="value">
          {{ productos }}
        </div>

        <small>
          registros sincronizados
        </small>
      </div>


      <div class="card">
        <h3>Inventarios</h3>

        <div class="value">
          {{ inventarios }}
        </div>

        <small>
          registros sincronizados
        </small>
      </div>


      <div class="card">
        <h3>Errores</h3>

        <div class="value">
          {{ errores }}
        </div>
      </div>

    </div>


    <div class="card">

      <h2>Operaciones</h2>

      <div class="actions">

        <button
          class="btn btn-secondary"
          :disabled="procesando"
          @click="sincronizarProductos"
        >
          Sincronizar productos
        </button>

        <button
          class="btn btn-secondary"
          :disabled="procesando"
          @click="sincronizarInventario"
        >
          Sincronizar inventario
        </button>

        <button
          class="btn btn-secondary"
          :disabled="procesando"
          @click="sincronizarCategoria"
        >
          Sincronizar categoria
        </button>

        <button
          class="btn btn-secondary"
          :disabled="procesando"
          @click="sincronizarProveedor"
        >
          Sincronizar proveedor
        </button>

      </div>

    </div>


    <div
      v-if="mensaje"
      class="alert"
      :class="error ? 'alert-error' : 'alert-success'"
    >
      {{ mensaje }}
    </div>

  </div>
</template>


<script setup>

import { ref, onMounted } from 'vue'
import api from '@/services/api'

const procesando = ref(false)

const productos = ref(0)
const inventarios = ref(0)
const errores = ref(0)

const ultimaFecha = ref('Nunca')

const mensaje = ref('')
const error = ref(false)


function mostrarFecha(fecha) {

  if (!fecha) {
    return 'Nunca'
  }

  return new Date(fecha).toLocaleString()
}


async function cargarEstado() {

  try {

    const response =
      await api.get('/admin/pos/sync/estado')

    const data = response.data.data

    if (!data) {
      return
    }

    productos.value =
      data.creados + data.actualizados

    errores.value =
      data.errores

    ultimaFecha.value =
      mostrarFecha(data.fecha_fin)

  } catch (e) {

    console.error(e)
  }
}


async function sincronizarTodo() {

  procesando.value = true
  mensaje.value = ''
  error.value = false

  try {

    const response =
      await api.post('/admin/pos/sync')

    const data = response.data

    productos.value =
      (data.productos?.creados ?? 0)
      +
      (data.productos?.actualizados ?? 0)

    inventarios.value =
      (data.inventario?.creados ?? 0)
      +
      (data.inventario?.actualizados ?? 0)

    ultimaFecha.value =
      mostrarFecha(data.fecha)

    mensaje.value =
      data.mensaje

  } catch (e) {

    error.value = true

    mensaje.value =
      e.response?.data?.mensaje ??
      'Error durante la sincronización.'

  } finally {

    procesando.value = false
  }
}


async function sincronizarProductos() {

  procesando.value = true

  try {

    const response =
      await api.post('/admin/pos/sync/productos')

    mensaje.value =
      response.data.mensaje

    error.value = false

    await cargarEstado()

  } catch (e) {

    error.value = true

    mensaje.value =
      e.response?.data?.mensaje ??
      'Error al sincronizar productos.'

  } finally {

    procesando.value = false
  }
}


async function sincronizarInventario() {

  procesando.value = true

  try {

    const response =
      await api.post('/admin/pos/sync/inventario')

    mensaje.value =
      response.data.mensaje

    error.value = false

    await cargarEstado()

  } catch (e) {

    error.value = true

    mensaje.value =
      e.response?.data?.mensaje ??
      'Error al sincronizar inventario.'

  } finally {

    procesando.value = false
  }
}

async function sincronizarCategoria() {

  procesando.value = true

  try {

    const response =
      await api.post('/admin/pos/sync/categorias')

    mensaje.value =
      response.data.mensaje

    error.value = false

    await cargarEstado()

  } catch (e) {

    error.value = true

    mensaje.value =
      e.response?.data?.mensaje ??
      'Error al sincronizar categoria.'

  } finally {

    procesando.value = false
  }
}

async function sincronizarProveedor() {

  procesando.value = true

  try {

    const response =
      await api.post('/admin/pos/sync/proveedores')

    mensaje.value =
      response.data.mensaje

    error.value = false

    await cargarEstado()

  } catch (e) {

    error.value = true

    mensaje.value =
      e.response?.data?.mensaje ??
      'Error al sincronizar categoria.'

  } finally {

    procesando.value = false
  }
}

onMounted(() => {
  cargarEstado()
})

</script>
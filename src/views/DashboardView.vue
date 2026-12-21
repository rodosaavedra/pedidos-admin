<template>
  <div class="dashboard">
    <h1>Panel de administración</h1>
    <p class="subtitulo">¿Qué quieres gestionar hoy?</p>

    <div class="grilla-menu">

      <!-- =========================
           PRODUCTOS
      ========================== -->
      <router-link to="/productos" class="tarjeta-menu">
        <span class="icono">📦</span>
        <span class="titulo">Productos</span>
        <span class="descripcion">
          Crear/editar catálogo
        </span>
      </router-link>


      <!-- =========================
           INVENTARIO
      ========================== -->
      <router-link to="/inventario" class="tarjeta-menu">
        <span class="icono">🏬</span>
        <span class="titulo">Inventario</span>
        <span class="descripcion">
          Agregar/quitar stock por almacén
        </span>
      </router-link>

      <router-link to="/administracion" class="tarjeta-menu tarjeta-administracion">
        <span class="icono">⚙️</span>
        <span class="titulo">Administración</span>
        <span class="descripcion">
          Locales, almacenes, proveedores, clientes, categorías y marcas
        </span>
      </router-link>
  

      <!-- =========================
           PEDIDOS
      ========================== -->
      <router-link to="/pedidos" class="tarjeta-menu">
        <span class="icono">🧾</span>
        <span class="titulo">Pedidos</span>
        <span class="descripcion">
          Confirmar, reservar y entregar
        </span>
      </router-link>


      <!-- =========================
           SINCRONIZACIÓN
      ========================== -->
      <router-link to="/sincronizacion" class="tarjeta-menu tarjeta-sincronizacion">
        <span class="icono">🔄</span>
        <span class="titulo">Sincronización</span>
        <span class="descripcion">
          Productos, inventario y datos POS
        </span>
      </router-link>


      <!-- =========================
           COTIZACIONES
      ========================== -->
      <router-link to="/cotizaciones" class="tarjeta-menu tarjeta-cotizaciones">
        <span class="icono">📋</span>
        <span class="titulo">Cotizaciones</span>
        <span class="descripcion">
          Convertir reservas en cotizaciones POS
        </span>
      </router-link>


      <!-- =========================
           VENTAS
           FASE 6 - OPCIONAL
      ========================== -->
      <router-link
        to="/ventas"
        class="tarjeta-menu tarjeta-ventas"
      >
        <span class="icono">💰</span>
        <span class="titulo">Ventas</span>
        <span class="descripcion">
          Convertir cotizaciones en ventas
        </span>
      </router-link>

      <!-- =========================
     COMPRAS
      ========================== -->
      <router-link to="/compras" class="tarjeta-menu tarjeta-compras">
        <span class="icono">🛒</span>
        <span class="titulo">Compras</span>
        <span class="descripcion">
          Registrar ingresos de mercadería
        </span>
      </router-link>

    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.subtitulo {
  color: var(--color-text-muted);
  margin-bottom: 20px;
}

.grilla-menu {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 14px;
}

.tarjeta-menu {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;

  background: var(--color-surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);

  padding: 20px 14px;

  color: var(--color-text);

  transition:
    box-shadow 0.15s ease,
    transform 0.1s ease;
}

.tarjeta-menu:hover {
  text-decoration: none;
  box-shadow: var(--shadow-hover);
  transform: translateY(-2px);
}

.icono {
  font-size: 2rem;
}

.titulo {
  font-family: 'Poppins', sans-serif;
  font-weight: 700;
  color: var(--color-primary-dark);
}

.descripcion {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}


/* ===================================
   SINCRONIZACIÓN
=================================== */

.tarjeta-sincronizacion {
  border-top: 4px solid var(--color-primary);
}


/* ===================================
   COTIZACIONES
=================================== */

.tarjeta-cotizaciones {
  border-top: 4px solid var(--color-primary-dark);
}


/* ===================================
   VENTAS
=================================== */

.tarjeta-ventas {
  border-top: 4px solid var(--color-primary);
}

/* ===================================
   ADMINISTRACIÓN
=================================== */

.tarjeta-administracion {
  border-top: 4px solid var(--color-primary-dark);
}
/* ===================================
   COMPRAS
=================================== */

.tarjeta-compras {
  border-top: 4px solid var(--color-primary);
}
</style>
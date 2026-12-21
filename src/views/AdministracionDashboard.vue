<template>
  <div class="dashboard">
    <h1>Administración</h1>
    <p class="subtitulo">¿Qué quieres gestionar?</p>

    <div class="grilla-menu">

      <!-- =========================
           CATEGORÍAS
      ========================== -->
      <router-link to="/administracion/categorias" class="tarjeta-menu">
        <span class="icono">🏷️</span>
        <span class="titulo">Categorías</span>
        <span class="descripcion">
          Líneas de productos
        </span>
      </router-link>


      <!-- =========================
           MARCAS
      ========================== -->
      <router-link to="/administracion/marcas" class="tarjeta-menu">
        <span class="icono">🔖</span>
        <span class="titulo">Marcas</span>
        <span class="descripcion">
          Marcas por proveedor
        </span>
      </router-link>


      <!-- =========================
           PROVEEDORES
      ========================== -->
      <router-link to="/administracion/proveedores" class="tarjeta-menu">
        <span class="icono">🚚</span>
        <span class="titulo">Proveedores</span>
        <span class="descripcion">
          Datos de contacto y proveedores
        </span>
      </router-link>


      <!-- =========================
           CLIENTES
      ========================== -->
      <router-link to="/administracion/clientes" class="tarjeta-menu">
        <span class="icono">👤</span>
        <span class="titulo">Clientes</span>
        <span class="descripcion">
          Datos de clientes
        </span>
      </router-link>


      <!-- =========================
           LOCALES
      ========================== -->
      <router-link to="/administracion/locales" class="tarjeta-menu">
        <span class="icono">🏪</span>
        <span class="titulo">Locales</span>
        <span class="descripcion">
          Puntos de venta
        </span>
      </router-link>


      <!-- =========================
           ALMACENES
      ========================== -->
      <router-link to="/administracion/almacenes" class="tarjeta-menu">
        <span class="icono">🏭</span>
        <span class="titulo">Almacenes</span>
        <span class="descripcion">
          Ubicaciones de stock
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
</style>
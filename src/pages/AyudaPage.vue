<template>
  <q-page class="ayuda-page" :style-fn="estiloPagina">
    <div class="ayuda-contenido">
      <header class="ayuda-cabecera">
        <p class="ayuda-seccion">Ayuda</p>
        <h1>Cómo usar Mapa del Delito</h1>
        <p class="ayuda-descripcion">
          Recorridos guiados sobre la pantalla real y guías escritas de las funciones principales.
        </p>
      </header>

      <!-- Recorridos -->
      <section class="ayuda-card" aria-labelledby="ayuda-recorridos">
        <div class="ayuda-card__titulo">
          <h2 id="ayuda-recorridos">Recorridos guiados</h2>
          <q-btn flat dense no-caps color="primary" icon="restart_alt" label="Volver a mostrar los automáticos"
            @click="reiniciar" />
        </div>
        <div class="ayuda-recorridos">
          <article v-for="t in tutoriales" :key="t.id" class="ayuda-recorrido">
            <q-icon :name="t.icono" size="26px" color="primary" aria-hidden="true" />
            <div class="ayuda-recorrido__texto">
              <h3>{{ t.titulo }}</h3>
              <p>{{ t.descripcion }}</p>
              <p v-if="t.id === 'ficha'" class="ayuda-nota">
                Abrí un hecho en el mapa y tocá el botón <b>?</b> de la ficha.
              </p>
            </div>
            <q-btn v-if="t.id !== 'ficha'" unelevated no-caps color="primary" icon="play_arrow" label="Ver"
              @click="ver(t)" />
          </article>
        </div>
      </section>

      <!-- Guías -->
      <section class="ayuda-card" aria-labelledby="ayuda-guias">
        <div class="ayuda-card__titulo">
          <h2 id="ayuda-guias">Guías paso a paso</h2>
        </div>
        <q-list separator class="ayuda-lista">
          <q-expansion-item v-for="g in guias" :key="g.titulo" :icon="g.icono" :label="g.titulo" :caption="g.resumen"
            header-class="ayuda-item">
            <div class="ayuda-guia">
              <ol v-if="g.pasos">
                <li v-for="p in g.pasos" :key="p" v-html="p" />
              </ol>
              <template v-if="g.notas">
                <h4>Tené en cuenta</h4>
                <ul>
                  <li v-for="n in g.notas" :key="n" v-html="n" />
                </ul>
              </template>
            </div>
          </q-expansion-item>
        </q-list>
      </section>

      <!-- Roles -->
      <section class="ayuda-card" aria-labelledby="ayuda-roles">
        <div class="ayuda-card__titulo">
          <h2 id="ayuda-roles">Qué puede hacer cada rol</h2>
        </div>
        <div class="ayuda-tabla-scroll">
          <table class="ayuda-tabla">
            <thead>
              <tr>
                <th scope="col">Acción</th>
                <th v-for="r in roles" :key="r.id" scope="col" :class="{ 'es-tu-rol': r.id === miRol }">
                  {{ r.nombre }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="fila in permisos" :key="fila.accion">
                <th scope="row">{{ fila.accion }}</th>
                <td v-for="r in roles" :key="r.id" :class="{ 'es-tu-rol': r.id === miRol }">
                  <q-icon v-if="fila.roles.includes(r.id)" name="check_circle" color="positive" size="20px"
                    aria-label="Sí" />
                  <q-icon v-else name="remove" color="grey-5" size="20px" aria-label="No" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="ayuda-nota">Tu rol actual: <b>{{ nombreMiRol }}</b>. Si necesitás otro, pedíselo a un administrador.</p>
      </section>

      <!-- Problemas frecuentes -->
      <section class="ayuda-card" aria-labelledby="ayuda-faq">
        <div class="ayuda-card__titulo">
          <h2 id="ayuda-faq">Problemas frecuentes</h2>
        </div>
        <q-list separator class="ayuda-lista">
          <q-expansion-item v-for="p in problemas" :key="p.pregunta" :label="p.pregunta" header-class="ayuda-item">
            <div class="ayuda-guia">
              <p v-html="p.respuesta" />
            </div>
          </q-expansion-item>
        </q-list>
      </section>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { useAuthStore } from 'src/stores/authStore';
import {
  TUTORIALES,
  iniciarTutorial,
  reiniciarTutoriales,
  type TutorialInfo,
} from 'src/utils/tutoriales';

const router = useRouter();
const $q = useQuasar();
const authStore = useAuthStore();

const estiloPagina = (offset: number) => ({ '--ayuda-offset': offset + 'px' });

const tutoriales = TUTORIALES;

function ver(t: TutorialInfo) {
  // Los recorridos de pantalla se ven en esa pantalla; los demás, acá mismo
  if (t.ruta) {
    void router.push(t.ruta).then(() => setTimeout(() => iniciarTutorial(t.id), 1200));
  } else {
    iniciarTutorial(t.id);
  }
}

function reiniciar() {
  reiniciarTutoriales();
  $q.notify({
    type: 'positive',
    message: 'Los recorridos automáticos se van a mostrar de nuevo la próxima vez que entres a cada pantalla',
  });
}

// ---------- Roles ----------
const roles = [
  { id: 'visor', nombre: 'Visor' },
  { id: 'user', nombre: 'Usuario' },
  { id: 'editor', nombre: 'Editor' },
  { id: 'admin', nombre: 'Admin' },
  { id: 'superadmin', nombre: 'Superadmin' },
];
const miRol = String(authStore.user?.rol ?? '').toLowerCase();
const nombreMiRol = computed(() => roles.find((r) => r.id === miRol)?.nombre ?? 'Visor');

const permisos = [
  { accion: 'Ver el mapa, los datos y los gráficos', roles: ['visor', 'user', 'editor', 'admin', 'superadmin'] },
  { accion: 'Imprimir fichas, listados y el mapa', roles: ['visor', 'user', 'editor', 'admin', 'superadmin'] },
  { accion: 'Registrar hechos nuevos', roles: ['user', 'editor', 'admin', 'superadmin'] },
  { accion: 'Editar hechos', roles: ['editor', 'admin', 'superadmin'] },
  { accion: 'Eliminar hechos', roles: ['admin', 'superadmin'] },
];

// ---------- Guías ----------
const guias = [
  {
    titulo: 'Mapa y filtros',
    icono: 'map',
    resumen: 'Moverte, elegir el año, filtrar y registrar un hecho.',
    pasos: [
      'Entrá a <b>Mapa</b> desde el menú. Cada marcador es un hecho registrado.',
      'Arrastrá el mapa para moverte y usá la rueda del mouse (o pellizcá en el celular) para acercar o alejar.',
      'Elegí el <b>año</b> en la barra de arriba. «Todos» muestra todos los años juntos.',
      'Abrí la pestaña <b>Filtros</b> del borde derecho para acotar por rango de fechas, imputados, tipo de delito, barrio y estado de la causa, y tocá <b>Aplicar filtros</b>.',
      'Hacé clic en un marcador para abrir su <b>ficha</b>.',
      'Para registrar un hecho nuevo, hacé clic en un lugar vacío del mapa, completá el formulario y tocá <b>Guardar</b>.',
    ],
    notas: [
      'Registrar hechos nuevos solo está disponible para los roles que pueden crear (ver la tabla de permisos).',
      'Con <b>Limpiar todo</b> sacás todos los filtros, y con <b>Imprimir mapa</b> imprimís lo que estás viendo.',
    ],
  },
  {
    titulo: 'Ficha del hecho',
    icono: 'badge',
    resumen: 'Qué muestra una ficha y qué podés hacer con ella.',
    pasos: [
      'Abrí una ficha haciendo clic en un marcador del mapa.',
      'Arriba ves el nombre y el DNI de la persona denunciante, y el estado de la causa si está cargado.',
      'Más abajo están la fecha, la dirección, el barrio, el teléfono, el número de IPP y el fiscal, y después los <b>delitos</b>, los <b>imputados</b> y las <b>notas</b>.',
      'Con los botones de abajo podés <b>imprimir</b> y, según tu rol, <b>editar</b> o <b>eliminar</b>.',
      'Tocá el botón <b>?</b> de la ficha para ver el recorrido guiado.',
    ],
    notas: [
      '<b>Eliminar</b> borra el registro y no se puede deshacer.',
      'Un hecho puede tener varios delitos y varios imputados; se cargan desde el formulario de edición.',
    ],
  },
  {
    titulo: 'Datos cargados',
    icono: 'table_rows',
    resumen: 'Buscar, filtrar, editar e imprimir.',
    pasos: [
      'Entrá a <b>Datos</b> desde el menú.',
      'Escribí en el buscador para filtrar por nombre, DNI, dirección, barrio, IPP o fiscal.',
      'Filtrá por <b>fechas</b>, <b>tipo de delito</b> o <b>imputado</b> y tocá <b>Aplicar</b>. <b>Limpiar</b> vuelve a mostrar todo.',
      'Tocá el título de una columna para ordenar.',
      'El lápiz de cada fila abre la edición y el tacho elimina el registro (según tu rol).',
      '<b>Imprimir</b> genera un listado con lo que tengas filtrado.',
    ],
    notas: ['El contador de arriba indica cuántos registros coinciden con los filtros.'],
  },
  {
    titulo: 'Gráficos',
    icono: 'insights',
    resumen: 'Estadísticas y descarga de imágenes.',
    pasos: [
      'Entrá a <b>Gráficos</b> desde el menú.',
      'Ves los hechos por mes, por barrio, por tipo de delito y por fecha, y los acumulados.',
      'Pasá el mouse sobre un gráfico para ver el valor exacto.',
      'El botón de descarga de cada tarjeta guarda el gráfico como imagen PNG.',
    ],
  },
  {
    titulo: 'Tu cuenta',
    icono: 'account_circle',
    resumen: 'Contraseña, modo oscuro y cierre de sesión.',
    pasos: [
      'Tu nombre y rol están arriba a la derecha. Tocalos para abrir el menú de usuario.',
      '<b>Cambiar contraseña</b>: ingresá la actual y la nueva.',
      '<b>Cerrar sesión</b> sale de la app. Usalo siempre en equipos compartidos.',
      'El botón de la luna o el sol cambia entre modo claro y oscuro.',
    ],
    notas: ['Por seguridad, la sesión se cierra sola al cumplirse un día y hay que volver a ingresar.'],
  },
];

const problemas = [
  {
    pregunta: 'No puedo registrar un hecho nuevo',
    respuesta:
      'Solo pueden hacerlo los roles usuario, editor, admin y superadmin. Si tenés rol de visor, pedile a un administrador que te lo cambie.',
  },
  {
    pregunta: 'No puedo editar o eliminar un hecho',
    respuesta:
      'Editar está disponible para editor, admin y superadmin, y eliminar solo para admin y superadmin. Revisá tu rol en el menú de usuario.',
  },
  {
    pregunta: 'El mapa no muestra marcadores',
    respuesta:
      'Revisá el año elegido arriba y los filtros aplicados (el número de la pestaña <b>Filtros</b> indica cuántos hay activos). Probá con «Todos» y <b>Limpiar todo</b>.',
  },
  {
    pregunta: 'Me pide iniciar sesión otra vez',
    respuesta:
      'La sesión dura un día. Volvé a ingresar con tu usuario y contraseña.',
  },
  {
    pregunta: 'Me dice que hubo demasiados intentos',
    respuesta:
      'Después de varios intentos fallidos el ingreso se bloquea unos minutos. Esperá 15 minutos y probá de nuevo con la contraseña correcta.',
  },
];
</script>

<style scoped>
.ayuda-page {
  height: calc(100vh - var(--ayuda-offset)) !important;
  height: calc(100dvh - var(--ayuda-offset)) !important;
  min-height: 0 !important;
  overflow-y: auto !important;
  background: var(--app-page);
  color: var(--app-text);
}

.ayuda-contenido {
  display: grid;
  gap: 20px;
  max-width: 960px;
  margin: 0 auto;
  padding: clamp(14px, 2.4vw, 34px);
}

.ayuda-seccion {
  margin: 0 0 4px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--q-primary);
}

.ayuda-cabecera h1 {
  margin: 0;
  font-weight: 700;
  font-size: clamp(1.4rem, 3vw, 1.9rem);
  line-height: 1.2;
}

.ayuda-descripcion {
  margin: 6px 0 0;
  opacity: 0.75;
}

.ayuda-card {
  border: 1px solid var(--app-border);
  border-radius: 12px;
  background: var(--app-surface);
  padding: 16px 18px;
}

.ayuda-card__titulo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.ayuda-card__titulo h2 {
  margin: 0;
  font-weight: 700;
  font-size: 1.1rem;
}

.ayuda-recorridos {
  display: grid;
  gap: 10px;
}

.ayuda-recorrido {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 0;
}

.ayuda-recorrido + .ayuda-recorrido {
  border-top: 1px solid var(--app-border);
}

.ayuda-recorrido__texto {
  flex: 1;
  min-width: 0;
}

.ayuda-recorrido h3 {
  margin: 0;
  font-weight: 600;
  font-size: 1rem;
}

.ayuda-recorrido p {
  margin: 2px 0 0;
  font-size: 0.9rem;
  opacity: 0.8;
}

.ayuda-nota {
  margin: 8px 0 0;
  font-size: 0.85rem;
  opacity: 0.8;
}

.ayuda-guia {
  padding: 4px 16px 16px 20px;
  font-size: 0.92rem;
  line-height: 1.55;
}

.ayuda-guia ol,
.ayuda-guia ul {
  margin: 0;
  padding-left: 20px;
}

.ayuda-guia li + li {
  margin-top: 4px;
}

.ayuda-guia h4 {
  margin: 14px 0 6px;
  font-size: 0.9rem;
}

.ayuda-guia p {
  margin: 0;
}

.ayuda-tabla-scroll {
  overflow-x: auto;
}

.ayuda-tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.ayuda-tabla th,
.ayuda-tabla td {
  padding: 8px 10px;
  border-bottom: 1px solid var(--app-border);
  text-align: center;
}

.ayuda-tabla thead th {
  font-weight: 700;
}

.ayuda-tabla tbody th {
  text-align: left;
  font-weight: 500;
}

.ayuda-tabla .es-tu-rol {
  background: rgba(25, 118, 210, 0.1);
}

@media (max-width: 599px) {
  .ayuda-recorrido {
    flex-wrap: wrap;
  }
}
</style>

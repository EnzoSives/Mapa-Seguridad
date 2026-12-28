                              <template>
                                <q-layout view="lHh Lpr lFf">
                                  <q-header bordered class="app-header"
                                    :class="$q.dark.isActive ? 'bg-dark text-white' : 'bg-white text-grey-9'">
                                    <q-toolbar class="q-px-md" style="min-height: 56px">
                                      <q-btn flat dense round icon="menu" aria-label="Menú" data-tour="menu"
                                        @click="toggleLeftDrawer" />
                                      <q-toolbar-title class="row items-center no-wrap">
                                        <q-icon name="map" color="primary" size="24px" class="q-mr-sm" />
                                        <span class="text-weight-bold">Mapa del Delito</span>
                                      </q-toolbar-title>

                                      <!-- Ayuda y tutoriales -->
                                      <q-btn flat round dense icon="help_outline" aria-label="Ayuda" data-tour="ayuda">
                                        <q-tooltip>Ayuda</q-tooltip>
                                        <q-menu auto-close>
                                          <q-list style="min-width: 240px">
                                            <q-item v-if="tutorialPantalla" clickable
                                              @click="iniciarTutorial(tutorialPantalla.id)">
                                              <q-item-section avatar><q-icon name="play_circle_outline" /></q-item-section>
                                              <q-item-section>
                                                <q-item-label>Recorrido de esta pantalla</q-item-label>
                                                <q-item-label caption>{{ tutorialPantalla.titulo }}</q-item-label>
                                              </q-item-section>
                                            </q-item>
                                            <q-item clickable @click="iniciarTutorial('cuenta')">
                                              <q-item-section avatar><q-icon name="account_circle" /></q-item-section>
                                              <q-item-section>
                                                <q-item-label>Cómo usar tu cuenta</q-item-label>
                                              </q-item-section>
                                            </q-item>
                                            <q-separator />
                                            <q-item clickable @click="router.push('/ayuda')">
                                              <q-item-section avatar><q-icon name="menu_book" /></q-item-section>
                                              <q-item-section>
                                                <q-item-label>Centro de ayuda</q-item-label>
                                              </q-item-section>
                                            </q-item>
                                          </q-list>
                                        </q-menu>
                                      </q-btn>

                                      <!-- Modo claro/oscuro -->
                                      <q-btn flat round dense data-tour="tema"
                                        :icon="$q.dark.isActive ? 'light_mode' : 'dark_mode'"
                                        @click="$q.dark.toggle()">
                                        <q-tooltip>{{ $q.dark.isActive ? 'Modo claro' : 'Modo oscuro' }}</q-tooltip>
                                      </q-btn>

                                      <!-- Menú de usuario -->
                                      <q-btn-dropdown v-if="authStore.isLoggedIn" flat no-caps dense
                                        class="q-ml-sm user-menu" data-tour="usuario">
                                        <template #label>
                                          <q-avatar color="primary" text-color="white" size="30px" class="q-mr-sm">
                                            {{ userInitial }}
                                          </q-avatar>
                                          <div class="column items-start gt-xs">
                                            <span class="text-body2 text-weight-medium lh-tight">{{ authStore.user?.name }}</span>
                                            <span class="text-caption text-grey-6 lh-tight">{{ userRol }}</span>
                                          </div>
                                        </template>
                                        <q-list style="min-width: 210px">
                                          <q-item clickable v-close-popup @click="dialogoPassword = true">
                                            <q-item-section avatar>
                                              <q-icon name="lock_reset" />
                                            </q-item-section>
                                            <q-item-section>
                                              <q-item-label>Cambiar contraseña</q-item-label>
                                            </q-item-section>
                                          </q-item>
                                          <q-separator />
                                          <q-item clickable v-close-popup @click="handleLogout">
                                            <q-item-section avatar>
                                              <q-icon name="logout" color="negative" />
                                            </q-item-section>
                                            <q-item-section>
                                              <q-item-label>Cerrar sesión</q-item-label>
                                            </q-item-section>
                                          </q-item>
                                        </q-list>
                                      </q-btn-dropdown>
                                    </q-toolbar>
                                  </q-header>

                                  <q-drawer v-model="leftDrawerOpen" bordered :width="264">
                                    <div class="drawer-brand row items-center no-wrap q-pa-md">
                                      <q-avatar color="primary" text-color="white" icon="map" size="40px" class="q-mr-md" />
                                      <div class="text-subtitle1 text-weight-bold lh-tight">Mapa del Delito</div>
                                    </div>

                                    <q-separator />

                                    <q-list padding class="nav-list">
                                      <q-item-label header class="nav-label">Navegación</q-item-label>
                                      <q-item v-for="item in navItems" :key="item.path" clickable v-ripple
                                        :active="route.path === item.path" active-class="nav-active" class="nav-item"
                                        @click="router.push(item.path)">
                                        <q-item-section avatar>
                                          <q-icon :name="item.icon" />
                                        </q-item-section>
                                        <q-item-section>
                                          <q-item-label>{{ item.label }}</q-item-label>
                                          <q-item-label caption>{{ item.caption }}</q-item-label>
                                        </q-item-section>
                                      </q-item>
                                    </q-list>
                                  </q-drawer>

                                  <!-- Drawer de filtros: flota sobre el mapa sin achicarlo -->
                                  <q-drawer v-if="route.path === '/'" v-model="drawerFiltros" side="right" overlay
                                    :width="340" class="filtros-drawer">
                                    <div class="column full-height">
                                      <div class="filtros-topbar row items-center">
                                        <div class="filtros-titulo">Filtros</div>
                                        <q-space />
                                        <q-btn flat dense round size="sm" icon="close" color="grey-7"
                                          aria-label="Cerrar filtros" @click="drawerFiltros = false" />
                                      </div>

                                      <q-scroll-area class="col">
                                        <div class="filtros-body">
                                          <!-- Filtros aplicados -->
                                          <section v-if="chipsFiltroActivo.length" class="filtros-seccion">
                                            <div class="filtros-label">Aplicados</div>
                                            <div class="filter-chips">
                                              <q-chip v-for="chip in chipsFiltroActivo" :key="chip.key" removable dense
                                                size="sm" outline color="primary" @remove="quitarChip(chip.key)">
                                                {{ chip.label }}
                                              </q-chip>
                                            </div>
                                          </section>

                                          <!-- Año -->
                                          <section class="filtros-seccion">
                                            <div class="filtros-label">Año</div>
                                            <div class="opcion-grid">
                                              <button v-for="opcion in opcionesAñoConTodos" :key="String(opcion.value)"
                                                class="opcion-btn"
                                                :class="{ 'is-active': añoFiltro === opcion.value }"
                                                @click="seleccionarAño(opcion.value)">
                                                {{ opcion.label }}
                                              </button>
                                            </div>
                                          </section>

                                          <!-- Rango de fechas -->
                                          <section class="filtros-seccion">
                                            <div class="filtros-label">Rango de fechas</div>
                                            <DatePicker v-model="fechaInicio" mode="date" is24hr>
                                              <template v-slot="{ togglePopover }">
                                                <q-input outlined dense clearable v-model="fechaInicioInput"
                                                  @update:model-value="onFechaInicioInput" label="Desde"
                                                  class="campo q-mb-sm" mask="##/##/####" placeholder="DD/MM/AAAA">
                                                  <template v-slot:append>
                                                    <q-icon name="event" size="18px" class="cursor-pointer"
                                                      color="grey-6" @click="togglePopover" />
                                                  </template>
                                                </q-input>
                                              </template>
                                            </DatePicker>
                                            <DatePicker v-model="fechaFin" mode="date" is24hr>
                                              <template v-slot="{ togglePopover }">
                                                <q-input outlined dense clearable v-model="fechaFinInput"
                                                  @update:model-value="onFechaFinInput" label="Hasta" class="campo"
                                                  mask="##/##/####" placeholder="DD/MM/AAAA">
                                                  <template v-slot:append>
                                                    <q-icon name="event" size="18px" class="cursor-pointer"
                                                      color="grey-6" @click="togglePopover" />
                                                  </template>
                                                </q-input>
                                              </template>
                                            </DatePicker>
                                          </section>

                                          <!-- Imputados -->
                                          <section class="filtros-seccion">
                                            <div class="filtros-label">Imputados</div>
                                            <q-select v-model="imputadosSeleccionados"
                                              :options="opcionesImputadosFiltradas" option-label="nombre"
                                              option-value="nombre" multiple outlined dense use-chips class="campo"
                                              placeholder="Buscar…" use-input input-debounce="0"
                                              @filter="filtrarImputados">
                                              <template v-slot:option="{ itemProps, opt, selected, toggleOption }">
                                                <q-item v-bind="itemProps" dense>
                                                  <q-item-section side>
                                                    <q-checkbox :model-value="selected"
                                                      @update:model-value="toggleOption(opt)" size="xs" />
                                                  </q-item-section>
                                                  <q-item-section>
                                                    <q-item-label class="text-caption">{{ opt.nombre }}</q-item-label>
                                                    <q-item-label caption v-if="opt.dnis && opt.dnis.length"
                                                      class="text-caption">{{ opt.dnis.join(', ') }}</q-item-label>
                                                  </q-item-section>
                                                </q-item>
                                              </template>
                                              <template v-slot:selected-item="scope">
                                                <q-chip removable dense size="sm" outline color="primary"
                                                  @remove="scope.removeAtIndex(scope.index)" :tabindex="scope.tabindex">
                                                  {{ scope.opt.nombre }}
                                                </q-chip>
                                              </template>
                                              <template v-slot:no-option>
                                                <q-item>
                                                  <q-item-section class="text-grey text-caption">
                                                    Sin resultados
                                                  </q-item-section>
                                                </q-item>
                                              </template>
                                            </q-select>
                                          </section>

                                          <!-- Tipo de delito -->
                                          <section class="filtros-seccion">
                                            <div class="filtros-label">Tipo de delito</div>
                                            <q-select v-model="delitosSeleccionados" :options="opcionesDelito" multiple
                                              outlined dense use-chips class="campo">
                                              <template v-slot:selected-item="scope">
                                                <q-chip removable dense size="sm" outline color="primary"
                                                  @remove="scope.removeAtIndex(scope.index)" :tabindex="scope.tabindex">
                                                  {{ scope.opt }}
                                                </q-chip>
                                              </template>
                                              <template v-slot:no-option>
                                                <q-item>
                                                  <q-item-section class="text-grey text-caption">
                                                    Sin delitos cargados
                                                  </q-item-section>
                                                </q-item>
                                              </template>
                                            </q-select>
                                          </section>

                                          <!-- Barrio -->
                                          <section class="filtros-seccion">
                                            <div class="filtros-label">Barrio</div>
                                            <q-select v-model="barriosSeleccionados" :options="opcionesBarrio" multiple
                                              outlined dense use-chips class="campo">
                                              <template v-slot:selected-item="scope">
                                                <q-chip removable dense size="sm" outline color="primary"
                                                  @remove="scope.removeAtIndex(scope.index)" :tabindex="scope.tabindex">
                                                  {{ scope.opt }}
                                                </q-chip>
                                              </template>
                                              <template v-slot:no-option>
                                                <q-item>
                                                  <q-item-section class="text-grey text-caption">
                                                    Sin barrios cargados
                                                  </q-item-section>
                                                </q-item>
                                              </template>
                                            </q-select>
                                          </section>

                                          <!-- Estado de causa -->
                                          <section class="filtros-seccion">
                                            <div class="filtros-label">Estado de causa</div>
                                            <div class="opcion-grid">
                                              <button v-for="opcion in opcionesEstadoCausa" :key="String(opcion.value)"
                                                class="opcion-btn"
                                                :class="{ 'is-active': estadoCausaFiltro === opcion.value }"
                                                @click="estadoCausaFiltro = opcion.value">
                                                {{ opcion.label }}
                                              </button>
                                            </div>
                                          </section>
                                        </div>
                                      </q-scroll-area>

                                      <div class="filtros-footer">
                                        <q-btn class="full-width" unelevated no-caps color="primary"
                                          label="Aplicar filtros" @click="aplicarFiltros()" />
                                        <div class="row items-center justify-between q-mt-sm">
                                          <q-btn flat dense no-caps size="sm" color="grey-7" label="Limpiar todo"
                                            @click="limpiarFiltro()" />
                                          <q-btn flat dense no-caps size="sm" color="grey-7" icon="print"
                                            label="Imprimir mapa" @click="imprimirMapa" />
                                        </div>
                                      </div>
                                    </div>
                                  </q-drawer>

                                  <ChangePasswordDialog v-model="dialogoPassword" />

                                  <q-page-container>
                                    <router-view />

                                    <!-- Selector de año y cantidad de hechos sobre el mapa -->
                                    <div v-if="route.path === '/'" class="year-filter-control">
                                      <SelectorAnio :model-value="añoFiltro" :opciones="opcionesAñoConTodos"
                                        :cantidad="gisStore.marcadores.length" :cargando="cargandoAnio"
                                        @update:model-value="cambiarAñoDesdeBarra" />
                                    </div>

                                    <!-- Pestaña anclada al borde: acceso permanente a los filtros -->
                                    <button v-if="route.path === '/'" class="filtros-handle"
                                      :class="{ 'is-hidden': drawerFiltros }" aria-label="Abrir filtros"
                                      @click="drawerFiltros = true">
                                      <q-icon name="tune" size="19px" />
                                      <span class="filtros-handle__text">Filtros</span>
                                      <span v-if="cantidadFiltrosActivos" class="filtros-handle__badge">
                                        {{ cantidadFiltrosActivos }}
                                      </span>
                                    </button>

                                  </q-page-container>
                                </q-layout>
                              </template>

<script setup lang="ts">
import { ref, watch, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from 'src/stores/authStore';
import { useGisStore, EstadoCausa } from 'src/stores/gisStore';
import { useQuasar } from 'quasar';
import { DatePicker } from 'v-calendar';
import ChangePasswordDialog from 'components/ChangePasswordDialog.vue';
import SelectorAnio from 'components/SelectorAnio.vue';
import { iniciarAutomatico, iniciarTutorial, tutorialDeRuta } from 'src/utils/tutoriales';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const gisStore = useGisStore();
const $q = useQuasar();

const leftDrawerOpen = ref(false);

const navItems = [
  { path: '/', label: 'Mapa', caption: 'Mapa de delitos y filtros', icon: 'map' },
  { path: '/datos', label: 'Datos', caption: 'Registros y búsqueda', icon: 'table_rows' },
  { path: '/charts', label: 'Gráficos', caption: 'Métricas y estadísticas', icon: 'insights' },
  { path: '/ayuda', label: 'Ayuda', caption: 'Tutoriales y guías', icon: 'help_outline' },
];

const userInitial = computed(() => String(authStore.user?.name ?? '?').charAt(0).toUpperCase());
const userRol = computed(() => {
  const rol = String(authStore.user?.rol ?? '');
  return rol ? rol.charAt(0).toUpperCase() + rol.slice(1) : '';
});
const dialogoPassword = ref(false);
const fechaInicio = ref<Date | null>(null);
const fechaFin = ref<Date | null>(null);
const fechaInicioInput = ref('');
const fechaFinInput = ref('');
const añoFiltro = ref<number | null>(null);

// Drawer de filtros (derecha). Arranca cerrado: el mapa se ve completo.
const drawerFiltros = ref(false);

type Imputado = { id: number; nombre: string; dni: string | null };
type ImputadoGrupo = { nombre: string; ids: number[]; dnis: string[] };

const imputadosSeleccionados = ref<Array<ImputadoGrupo>>([]);
const opcionesImputadosFiltradas = ref<Array<ImputadoGrupo>>([]);
const delitosSeleccionados = ref<string[]>([]);
const barriosSeleccionados = ref<string[]>([]);
const estadoCausaFiltro = ref<EstadoCausa | null>(null);

// Filtros efectivamente aplicados al mapa (distinto de lo que hay tipeado en el
// formulario). Es la fuente de verdad de los chips y del contador del header.
type FiltrosAplicados = {
  rango: { inicio: Date; fin: Date } | null;
  anio: number | null;
  imputados: ImputadoGrupo[];
  delitos: string[];
  barrios: string[];
  estado: EstadoCausa | null;
};
const SIN_FILTROS: FiltrosAplicados = {
  rango: null,
  anio: null,
  imputados: [],
  delitos: [],
  barrios: [],
  estado: null,
};
const filtrosAplicados = ref<FiltrosAplicados>({ ...SIN_FILTROS });

// Computed para obtener la lista de imputados únicos
const listaImputados = computed<Imputado[]>(() => gisStore.obtenerImputadosUnicos());

// Agrupar imputados por nombre para que aparezcan como una sola opción
const opcionesImputadosAgrupadas = computed<ImputadoGrupo[]>(() => {
  const map = new Map<string, { ids: number[]; dnis: string[] }>();
  for (const imp of listaImputados.value) {
    const key = (imp.nombre || '').trim();
    if (!map.has(key)) {
      map.set(key, { ids: [], dnis: [] });
    }
    const entry = map.get(key)!;
    entry.ids.push(imp.id);
    if (imp.dni) entry.dnis.push(imp.dni);
  }
  return Array.from(map.entries()).map(([nombre, { ids, dnis }]) => ({ nombre, ids, dnis }));
});

// Inicializar opciones filtradas con la lista agrupada
opcionesImputadosFiltradas.value = opcionesImputadosAgrupadas.value;

// Mantener sincronizadas las opciones filtradas cuando cambie la fuente
watch(opcionesImputadosAgrupadas, (nuevas) => {
  opcionesImputadosFiltradas.value = nuevas;
});

// Función para filtrar imputados mientras se escribe (sobre la lista agrupada)
const filtrarImputados = (val: string, update: (callback: () => void) => void) => {
  update(() => {
    if (val === '') {
      opcionesImputadosFiltradas.value = opcionesImputadosAgrupadas.value;
    } else {
      const needle = val.toLowerCase();
      opcionesImputadosFiltradas.value = opcionesImputadosAgrupadas.value.filter((v) =>
        v.nombre.toLowerCase().includes(needle) || v.dnis.some((dni) => dni.toLowerCase().includes(needle))
      );
    }
  });
};

// Barrios presentes en los datos cargados
const opcionesBarrio = computed(() => {
  const set = new Set<string>();
  gisStore.allMarcadores.forEach((marcador) => {
    const barrio = marcador.barrio?.trim();
    if (barrio) set.add(barrio);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
});

// Tipos de delito presentes en los datos cargados
const opcionesDelito = computed(() => {
  const set = new Set<string>();
  gisStore.allMarcadores.forEach((marcador) => {
    marcador.delitos?.forEach((delito) => {
      const tipo = delito.tipoDelito?.trim();
      if (tipo) set.add(tipo);
    });
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
});

const opcionesEstadoCausa = [
  { label: 'Todos', value: null },
  { label: 'Esclarecido', value: EstadoCausa.ESCLARECIDO },
  { label: 'No esclarecido', value: EstadoCausa.NO_ESCLARECIDO },
];

const etiquetaEstadoCausa = (estado: EstadoCausa) =>
  estado === EstadoCausa.ESCLARECIDO ? 'Esclarecido' : 'No esclarecido';

// Definir años manualmente (puedes editar este array según necesites)
const añosDisponibles = [2026, 2025, 2024];

// Año que queda aplicado al entrar al mapa
const AÑO_POR_DEFECTO = 2026;

const opcionesAñoConTodos = computed(() => [
  { label: 'Todos', value: null },
  ...añosDisponibles.map((year) => ({ label: year.toString(), value: year }))
]);

const formatearFecha = (fecha: Date) => {
  const day = String(fecha.getDate()).padStart(2, '0');
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${fecha.getFullYear()}`;
};

// Sincronizar el input cuando cambia la fecha del picker
watch(fechaInicio, (newDate) => {
  fechaInicioInput.value = newDate ? formatearFecha(newDate) : '';
});

watch(fechaFin, (newDate) => {
  fechaFinInput.value = newDate ? formatearFecha(newDate) : '';
});

// Chips de los filtros aplicados, con la clave que usa quitarChip() para sacarlos
const chipsFiltroActivo = computed(() => {
  const chips: Array<{ key: string; label: string; icon: string }> = [];
  const { rango, anio, imputados, delitos, barrios, estado } = filtrosAplicados.value;

  if (rango) {
    chips.push({
      key: 'rango',
      label: `${formatearFecha(rango.inicio)} → ${formatearFecha(rango.fin)}`,
      icon: 'date_range',
    });
  }
  if (anio !== null) {
    chips.push({ key: 'anio', label: `Año ${anio}`, icon: 'event' });
  }
  imputados.forEach((imp) => {
    chips.push({ key: `imputado:${imp.nombre}`, label: imp.nombre, icon: 'person' });
  });
  delitos.forEach((delito) => {
    chips.push({ key: `delito:${delito}`, label: delito, icon: 'gavel' });
  });
  barrios.forEach((barrio) => {
    chips.push({ key: `barrio:${barrio}`, label: barrio, icon: 'place' });
  });
  if (estado !== null) {
    chips.push({ key: 'estado', label: etiquetaEstadoCausa(estado), icon: 'fact_check' });
  }

  return chips;
});

// Alimenta el badge del botón "Filtros" del header
const cantidadFiltrosActivos = computed(() => chipsFiltroActivo.value.length);

const parseFechaManual = (fechaStr: string): Date | null => {
  if (!fechaStr || fechaStr.length < 8) return null;
  if (fechaStr.includes('-')) {
    const [year, month, day] = fechaStr.split('-');
    if (!day || !month || !year) return null;
    const fecha = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return isNaN(fecha.getTime()) ? null : fecha;
  }
  const [day, month, year] = fechaStr.split('/');
  if (!day || !month || !year) return null;
  const fecha = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  return isNaN(fecha.getTime()) ? null : fecha;
};

const onFechaInicioInput = (val: string | number | null) => {
  // El botón de limpiar del q-input emite null
  if (val === null || val === '') {
    fechaInicioInput.value = '';
    fechaInicio.value = null;
    return;
  }
  if (typeof val !== 'string') return;
  fechaInicioInput.value = val;
  const fecha = parseFechaManual(val);
  if (fecha) {
    fechaInicio.value = fecha;
  }
};

const onFechaFinInput = (val: string | number | null) => {
  if (val === null || val === '') {
    fechaFinInput.value = '';
    fechaFin.value = null;
    return;
  }
  if (typeof val !== 'string') return;
  fechaFinInput.value = val;
  const fecha = parseFechaManual(val);
  if (fecha) {
    fechaFin.value = fecha;
  }
};

onMounted(async () => {
  await gisStore.cargarDatosBase();

  // Arrancar con el año por defecto ya aplicado (sin aviso: no es una acción del usuario)
  añoFiltro.value = AÑO_POR_DEFECTO;
  gisStore.añoSeleccionado = AÑO_POR_DEFECTO;
  await gisStore.filtrarMarcadoresPorAño(AÑO_POR_DEFECTO);
  filtrosAplicados.value = { ...SIN_FILTROS, anio: AÑO_POR_DEFECTO };
});

// Recorrido de la pantalla actual: se ofrece desde el botón de ayuda y,
// la primera vez que la persona entra, se muestra solo.
const tutorialPantalla = computed(() => tutorialDeRuta(route.path));
let temporizadorTutorial: ReturnType<typeof setTimeout> | undefined;
watch(
  () => route.path,
  (path) => {
    clearTimeout(temporizadorTutorial);
    // Esperar a que la pantalla termine de dibujarse
    temporizadorTutorial = setTimeout(() => {
      if (route.path === path) iniciarAutomatico(path);
    }, 1200);
  },
  { immediate: true }
);
onBeforeUnmount(() => clearTimeout(temporizadorTutorial));

const cargandoAnio = ref(false);
const cambiarAñoDesdeBarra = async (valor: number | null) => {
  cargandoAnio.value = true;
  try {
    await seleccionarAño(valor);
  } finally {
    cargandoAnio.value = false;
  }
};

const toggleLeftDrawer = () => {
  leftDrawerOpen.value = !leftDrawerOpen.value;
};

const handleLogout = () => {
  authStore.logout();
  void router.push('/login');
};

// Aplica en una sola pasada todos los criterios activos (rango de fechas, año e
// imputados). Antes había dos botones "Aplicar" separados que se pisaban entre sí.
const aplicarFiltros = async (cerrarPanel = true) => {
  if (!fechaInicio.value && fechaInicioInput.value) {
    fechaInicio.value = parseFechaManual(fechaInicioInput.value);
  }
  if (!fechaFin.value && fechaFinInput.value) {
    fechaFin.value = parseFechaManual(fechaFinInput.value);
  }

  const inicio = fechaInicio.value;
  const fin = fechaFin.value;
  const imputados = imputadosSeleccionados.value;
  const anio = añoFiltro.value;
  const delitos = delitosSeleccionados.value;
  const barrios = barriosSeleccionados.value;
  const estado = estadoCausaFiltro.value;

  if ((inicio && !fin) || (!inicio && fin)) {
    $q.notify({ type: 'warning', message: 'Completá la fecha de inicio y la de fin.' });
    return;
  }
  if (inicio && fin && inicio > fin) {
    $q.notify({
      type: 'negative',
      message: 'La fecha de inicio no puede ser posterior a la fecha de fin.',
    });
    return;
  }

  const hayCriterios =
    (!!inicio && !!fin) ||
    anio !== null ||
    imputados.length > 0 ||
    delitos.length > 0 ||
    barrios.length > 0 ||
    estado !== null;

  if (!hayCriterios) {
    $q.notify({ type: 'warning', message: 'Elegí al menos un filtro antes de aplicar.' });
    return;
  }

  await gisStore.cargarDatosBase();

  const desde = inicio ? new Date(inicio) : null;
  const hasta = fin ? new Date(fin) : null;
  desde?.setHours(0, 0, 0, 0);
  hasta?.setHours(23, 59, 59, 999); // incluir el día completo de la fecha de fin

  const ids = new Set(imputados.flatMap((imp) => imp.ids));
  const setDelitos = new Set(delitos);
  const setBarrios = new Set(barrios);

  gisStore.marcadores = gisStore.allMarcadores.filter((marcador) => {
    const fecha = marcador.fecha_inicio ? new Date(marcador.fecha_inicio) : null;

    if (desde && hasta) {
      if (!fecha || fecha < desde || fecha > hasta) return false;
    }
    if (anio !== null) {
      if (!fecha || fecha.getFullYear() !== anio) return false;
    }
    if (ids.size > 0) {
      if (!marcador.delincuentes || marcador.delincuentes.length === 0) return false;
      if (!marcador.delincuentes.some((d) => d.id && ids.has(d.id))) return false;
    }
    if (setDelitos.size > 0) {
      if (!marcador.delitos || marcador.delitos.length === 0) return false;
      const coincide = marcador.delitos.some((d) => {
        const tipo = d.tipoDelito?.trim();
        return !!tipo && setDelitos.has(tipo);
      });
      if (!coincide) return false;
    }
    if (setBarrios.size > 0) {
      const barrio = marcador.barrio?.trim();
      if (!barrio || !setBarrios.has(barrio)) return false;
    }
    if (estado !== null) {
      if (marcador.estado_causa !== estado) return false;
    }
    return true;
  });
  gisStore.cerrarInfo();

  if (anio !== null) {
    gisStore.añoSeleccionado = anio;
  }

  filtrosAplicados.value = {
    rango: desde && hasta ? { inicio: new Date(desde), fin: new Date(hasta) } : null,
    anio,
    imputados: [...imputados],
    delitos: [...delitos],
    barrios: [...barrios],
    estado,
  };

  if (cerrarPanel) {
    drawerFiltros.value = false;
  }

  const total = gisStore.marcadores.length;
  $q.notify({
    type: total > 0 ? 'positive' : 'warning',
    message: total > 0
      ? `Filtro aplicado · ${total} marcador${total === 1 ? '' : 'es'}.`
      : 'Ningún marcador coincide con el filtro.',
  });
};

// El año se aplica al instante, sin cerrar el drawer: así se ve el cambio en el
// mapa y se puede seguir afinando el resto de los filtros.
const seleccionarAño = async (valor: number | null) => {
  añoFiltro.value = valor;

  const hayOtrosCriterios =
    (!!fechaInicio.value && !!fechaFin.value) ||
    imputadosSeleccionados.value.length > 0 ||
    delitosSeleccionados.value.length > 0 ||
    barriosSeleccionados.value.length > 0 ||
    estadoCausaFiltro.value !== null;

  // "Todos" sin ningún otro criterio: mostrar el total, sin restringir por año
  if (valor === null && !hayOtrosCriterios) {
    await gisStore.cargarDatosBase();
    gisStore.marcadores = [...gisStore.allMarcadores];
    gisStore.cerrarInfo();
    filtrosAplicados.value = { ...SIN_FILTROS };
    $q.notify({
      type: 'positive',
      message: `Mostrando los ${gisStore.marcadores.length} marcadores de todos los años.`,
    });
    return;
  }

  await aplicarFiltros(false);
};

// Quita un criterio desde su chip y vuelve a aplicar lo que quede
const quitarChip = async (key: string) => {
  if (key === 'rango') {
    fechaInicio.value = null;
    fechaFin.value = null;
  } else if (key === 'anio') {
    añoFiltro.value = null;
  } else if (key === 'estado') {
    estadoCausaFiltro.value = null;
  } else if (key.startsWith('imputado:')) {
    const nombre = key.slice('imputado:'.length);
    imputadosSeleccionados.value = imputadosSeleccionados.value.filter(
      (imp) => imp.nombre !== nombre
    );
  } else if (key.startsWith('delito:')) {
    const tipo = key.slice('delito:'.length);
    delitosSeleccionados.value = delitosSeleccionados.value.filter((d) => d !== tipo);
  } else if (key.startsWith('barrio:')) {
    const barrio = key.slice('barrio:'.length);
    barriosSeleccionados.value = barriosSeleccionados.value.filter((b) => b !== barrio);
  }

  const quedanFiltros =
    (!!fechaInicio.value && !!fechaFin.value) ||
    añoFiltro.value !== null ||
    imputadosSeleccionados.value.length > 0 ||
    delitosSeleccionados.value.length > 0 ||
    barriosSeleccionados.value.length > 0 ||
    estadoCausaFiltro.value !== null;

  if (quedanFiltros) {
    await aplicarFiltros();
    return;
  }
  await limpiarFiltro(false);
};

const limpiarFormulario = () => {
  fechaInicio.value = null;
  fechaFin.value = null;
  fechaInicioInput.value = '';
  fechaFinInput.value = '';
  imputadosSeleccionados.value = [];
  delitosSeleccionados.value = [];
  barriosSeleccionados.value = [];
  estadoCausaFiltro.value = null;
  añoFiltro.value = null;
};

// Limpiar vuelve al estado inicial: sin criterios y con el año por defecto aplicado
const limpiarFiltro = async (notificar = true) => {
  limpiarFormulario();
  añoFiltro.value = AÑO_POR_DEFECTO;
  gisStore.añoSeleccionado = AÑO_POR_DEFECTO;
  gisStore.cerrarInfo();
  await gisStore.filtrarMarcadoresPorAño(AÑO_POR_DEFECTO);
  filtrosAplicados.value = { ...SIN_FILTROS, anio: AÑO_POR_DEFECTO };
  if (notificar) {
    $q.notify({ type: 'info', message: 'Filtros limpiados.' });
  }
};

const imprimirMapa = () => {
  // Cerrar el drawer para que no quede tapando al preparar la impresión
  drawerFiltros.value = false;
  // Emitir evento para que el componente del mapa prepare la vista completa
  window.dispatchEvent(new CustomEvent('print-full-map'));
};

</script>

<style scoped>
/* ── Pestaña de acceso, anclada al borde derecho del mapa ── */
.filtros-handle {
  position: absolute;
  top: 50%;
  right: 0;
  transform: translateY(-50%);
  z-index: 500;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 9px;
  background: var(--app-surface);
  color: var(--app-muted);
  border: 1px solid var(--app-border);
  border-right: none;
  border-radius: 10px 0 0 10px;
  box-shadow: -2px 0 14px rgba(15, 23, 42, 0.1);
  cursor: pointer;
  transition: color 0.2s ease, padding 0.2s ease, opacity 0.2s ease, transform 0.2s ease;
}

.filtros-handle:hover {
  color: var(--q-primary);
  padding-right: 13px;
}

.filtros-handle.is-hidden {
  opacity: 0;
  pointer-events: none;
  transform: translateY(-50%) translateX(100%);
}

.filtros-handle__text {
  writing-mode: vertical-rl;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.filtros-handle__badge {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--q-primary);
  color: #fff;
  font-size: 0.65rem;
  font-weight: 700;
  line-height: 1;
}

/* ── Drawer ── */
.filtros-drawer {
  box-shadow: -4px 0 24px rgba(15, 23, 42, 0.1);
}

.filtros-topbar {
  padding: 14px 16px;
  border-bottom: 1px solid var(--app-border);
}

.filtros-titulo {
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--app-text);
}

.filtros-body {
  padding: 4px 16px 16px;
}

.filtros-seccion {
  padding: 16px 0;
  border-bottom: 1px solid var(--app-border);
}

.filtros-seccion:last-child {
  border-bottom: none;
}

.filtros-label {
  margin-bottom: 10px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: #94a3b8;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

/* ── Botones de opción (año y estado de causa) ── */
.opcion-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.opcion-btn {
  padding: 7px 4px;
  background: var(--app-head);
  color: var(--app-muted);
  border: none;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  font-family: inherit;
  text-align: center;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.opcion-btn:hover {
  background: var(--app-hover);
  color: var(--app-text);
}

.opcion-btn.is-active {
  background: var(--q-primary);
  color: #fff;
}

.opcion-btn.is-active:hover {
  background: #1565c0;
}

/* ── Campos ── */
.campo :deep(.q-field__control) {
  border-radius: 8px;
}

.campo :deep(.q-field__control):hover {
  border-color: var(--q-primary);
}

/* ── Pie fijo ── */
.filtros-footer {
  padding: 12px 16px;
  border-top: 1px solid var(--app-border);
  background: var(--app-surface);
}

@media (max-width: 599px) {
  .filtros-handle {
    padding: 12px 7px;
  }

  .filtros-handle__text {
    display: none;
  }
}
</style>

<style>
.year-filter-control {
  position: fixed;
  top: 68px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 500;
}

/* El panel de filtros flotante sobresale unos píxeles: sin barra de scroll horizontal */
html {
  overflow-x: hidden;
}

.lh-tight {
  line-height: 1.2;
}

.app-header {
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
}

.nav-label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nav-item {
  border-radius: 10px;
  margin: 2px 8px;
  min-height: 52px;
}

.nav-item.nav-active {
  background: var(--q-primary);
  color: #fff;
}

.nav-item.nav-active .q-item__label--caption {
  color: rgba(255, 255, 255, 0.8);
}

/* Estilos de impresión para ocultar todo excepto el mapa */
@media print {

  /* Configuración de página */
  @page {
    size: landscape;
    margin: 0;
  }

  /* Ocultar header y drawers (menú y filtros) */
  .q-header,
  .q-drawer,
  .q-drawer__backdrop {
    display: none !important;
  }

  /* Hacer que el layout ocupe toda la página */
  .q-layout,
  .q-page-container {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    width: 100% !important;
    height: 100% !important;
    padding: 0 !important;
    margin: 0 !important;
  }

  /* Asegurar que el contenido del mapa ocupe toda la página */
  body,
  html {
    width: 100% !important;
    height: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
  }
}
</style>

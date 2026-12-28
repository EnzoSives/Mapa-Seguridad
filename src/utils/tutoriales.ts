import { driver, type DriveStep, type Driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import { useAuthStore } from 'src/stores/authStore';
import { useGisStore } from 'src/stores/gisStore';

/**
 * Recorridos guiados de la app.
 * Cada recorrido resalta elementos reales de la pantalla; los pasos cuyo elemento
 * no existe se saltean.
 */

export type TutorialId = 'mapa' | 'ficha' | 'datos' | 'graficos' | 'cuenta';

export interface TutorialInfo {
  id: TutorialId;
  titulo: string;
  descripcion: string;
  icono: string;
  /** Pantalla donde se muestra; null si funciona en cualquiera */
  ruta: string | null;
  /** Se muestra solo la primera vez que la persona entra a la pantalla */
  automatico: boolean;
}

export const TUTORIALES: TutorialInfo[] = [
  {
    id: 'mapa',
    titulo: 'Mapa y filtros',
    descripcion: 'Moverte por el mapa, elegir el año, filtrar hechos y registrar uno nuevo.',
    icono: 'map',
    ruta: '/',
    automatico: true,
  },
  {
    id: 'ficha',
    titulo: 'Ficha del hecho',
    descripcion: 'Qué muestra una ficha y qué podés hacer con ella.',
    icono: 'badge',
    ruta: null,
    automatico: false,
  },
  {
    id: 'datos',
    titulo: 'Datos cargados',
    descripcion: 'Buscar, filtrar, editar e imprimir los registros.',
    icono: 'table_rows',
    ruta: '/datos',
    automatico: true,
  },
  {
    id: 'graficos',
    titulo: 'Gráficos',
    descripcion: 'Leer las estadísticas y descargar los gráficos.',
    icono: 'insights',
    ruta: '/charts',
    automatico: true,
  },
  {
    id: 'cuenta',
    titulo: 'Tu cuenta',
    descripcion: 'Menú, modo oscuro, cambio de contraseña y cierre de sesión.',
    icono: 'account_circle',
    ruta: null,
    automatico: false,
  },
];

// ---------- Permisos (los mismos que usa el resto de la app) ----------
const permisos = () => {
  const auth = useAuthStore();
  return { crear: auth.canCreate, editar: auth.canEdit, eliminar: auth.canDelete };
};

// ---------- Definición de los pasos ----------
function pasos(id: TutorialId): DriveStep[] {
  const { crear, editar, eliminar } = permisos();

  switch (id) {
    case 'mapa':
      return [
        {
          popover: {
            title: 'Bienvenido al mapa',
            description:
              'Cada punto del mapa es un hecho registrado. En este recorrido de un minuto ves lo principal.',
          },
        },
        {
          element: '.ol-viewport',
          popover: {
            title: 'El mapa',
            description:
              'Arrastrá para moverte y usá la rueda del mouse (o pellizcá en el celular) para acercar o alejar. ' +
              '<b>Hacé clic en un marcador</b> para abrir su ficha.' +
              (crear ? ' Si hacés clic en un lugar vacío, se abre el formulario para <b>registrar un hecho nuevo</b> en ese punto.' : ''),
            side: 'top',
            align: 'center',
          },
        },
        {
          element: '.year-filter-control',
          popover: {
            title: 'Año y cantidad de hechos',
            description:
              'Elegí qué año ver. «Todos» junta todos los años. Debajo se muestra cuántos marcadores hay en pantalla.',
            side: 'bottom',
          },
        },
        {
          element: '.filtros-handle',
          popover: {
            title: 'Filtros',
            description:
              'Abrí el panel de filtros para acotar el mapa por <b>rango de fechas</b>, <b>imputados</b>, <b>tipo de delito</b>, <b>barrio</b> y <b>estado de la causa</b>. ' +
              'Los filtros se combinan: tocá <b>Aplicar filtros</b> para verlos en el mapa. Con <b>Limpiar todo</b> volvés a empezar y con <b>Imprimir mapa</b> sacás lo que ves en pantalla.',
            side: 'left',
          },
        },
        {
          popover: {
            title: 'Siguiente paso',
            description:
              'Hacé clic en cualquier marcador y, en la ficha, tocá el botón <b>?</b> de arriba: ahí hay otro recorrido que explica la ficha.',
          },
        },
      ];

    case 'ficha':
      return [
        {
          element: '.info-panel .ficha-header',
          popover: {
            title: 'La ficha',
            description:
              'Arriba ves el nombre y el DNI de la persona denunciante. La <b>X</b> cierra la ficha.',
            side: 'right',
          },
        },
        {
          element: '.info-panel .ficha-body',
          popover: {
            title: 'Datos del hecho',
            description:
              'Fecha, dirección, barrio, teléfono, número de IPP y fiscal. Más abajo van los <b>delitos</b>, los <b>imputados</b> y las <b>notas</b>. ' +
              'Si el hecho tiene estado de causa, se muestra arriba como «Esclarecido» o «No esclarecido».',
            side: 'right',
          },
        },
        {
          element: '.info-panel .ficha-footer',
          popover: {
            title: 'Acciones',
            description:
              '<b>Imprimir</b> genera la ficha para papel o PDF.' +
              (editar ? ' <b>Editar</b> abre el formulario del hecho.' : ' Con tu rol podés consultar, pero no modificar.') +
              (eliminar ? ' <b>Eliminar</b> borra el registro: <b>no se puede deshacer</b>.' : ''),
            side: 'top',
          },
        },
      ];

    case 'datos':
      return [
        {
          element: '.page-header',
          popover: {
            title: 'Registros cargados',
            description:
              'Acá están los hechos en formato de tabla. El contador muestra cuántos coinciden con lo que filtraste.' +
              ' <b>Imprimir</b> genera un listado con ese resultado.',
            side: 'bottom',
          },
        },
        {
          element: '.filters-card',
          popover: {
            title: 'Búsqueda y filtros',
            description:
              'Buscá por nombre, DNI, dirección, barrio, IPP o fiscal, o filtrá por <b>fechas</b>, <b>tipo de delito</b> e <b>imputado</b>. ' +
              'Tocá <b>Aplicar</b> para filtrar y <b>Limpiar</b> para volver a ver todo.',
            side: 'bottom',
          },
        },
        {
          element: '.datos-tabla',
          popover: {
            title: 'La tabla',
            description:
              'Tocá el título de una columna para ordenar.' +
              (editar ? ' El lápiz de cada fila abre la edición.' : '') +
              (eliminar ? ' El tacho elimina el registro: <b>no se puede deshacer</b>.' : '') +
              (!editar && !eliminar ? ' Con tu rol podés consultar e imprimir.' : ''),
            side: 'top',
            align: 'center',
          },
        },
      ];

    case 'graficos':
      return [
        {
          element: '.page-header',
          popover: {
            title: 'Gráficos',
            description: 'Estadísticas de los registros cargados: por mes, por barrio, por tipo de delito y por fecha.',
            side: 'bottom',
          },
        },
        {
          element: '.chart-card',
          popover: {
            title: 'Cada gráfico',
            description:
              'Pasá el mouse sobre las barras, líneas o porciones para ver el valor exacto. ' +
              'El botón de descarga de la esquina guarda el gráfico como <b>imagen PNG</b>.',
            side: 'bottom',
          },
        },
      ];

    case 'cuenta':
      return [
        {
          element: '[data-tour="menu"]',
          popover: {
            title: 'Menú',
            description: 'Abre el menú lateral para ir al mapa, a los datos, a los gráficos o a la ayuda.',
            side: 'bottom',
          },
        },
        {
          element: '[data-tour="ayuda"]',
          popover: {
            title: 'Ayuda',
            description: 'Desde acá repetís el recorrido de la pantalla en la que estás o abrís el centro de ayuda.',
            side: 'bottom',
            align: 'end',
          },
        },
        {
          element: '[data-tour="tema"]',
          popover: {
            title: 'Modo claro u oscuro',
            description: 'Cambiá el aspecto de la app. Se recuerda en este equipo.',
            side: 'bottom',
            align: 'end',
          },
        },
        {
          element: '[data-tour="usuario"]',
          popover: {
            title: 'Tu usuario',
            description:
              'Acá ves tu nombre y tu rol. Desde este menú podés <b>cambiar tu contraseña</b> y <b>cerrar sesión</b>. ' +
              'Por seguridad, la sesión se cierra sola al cumplirse un día.',
            side: 'bottom',
            align: 'end',
          },
        },
      ];
  }
}

// ---------- Estado "ya lo vio" (por persona y por equipo) ----------
function clave(id: TutorialId): string {
  return `tutorial-visto:${useAuthStore().user?.name || ''}:${id}`;
}
export const tutorialVisto = (id: TutorialId): boolean => localStorage.getItem(clave(id)) === '1';
const marcarVisto = (id: TutorialId) => localStorage.setItem(clave(id), '1');

/** Hace que los recorridos automáticos vuelvan a mostrarse. */
export function reiniciarTutoriales(): void {
  TUTORIALES.forEach(({ id }) => localStorage.removeItem(clave(id)));
}

// ---------- Ejecución ----------
let activo: Driver | undefined;

/** Pantalla → recorrido que le corresponde */
export function tutorialDeRuta(path: string): TutorialInfo | undefined {
  return TUTORIALES.find((t) => t.ruta === path);
}

/**
 * Para mostrar cada elemento, driver.js hace scroll y puede dejar corrido el contenedor raíz
 * de la app (que no tiene barra para volver), recortando la ficha y el mapa.
 * Solo se endereza ese contenedor: las pantallas con scroll propio no se tocan.
 */
function enderezarRaiz(): void {
  const raiz = document.getElementById('q-app');
  if (raiz && (raiz.scrollTop || raiz.scrollLeft)) {
    raiz.scrollTop = 0;
    raiz.scrollLeft = 0;
  }
}

// El scroll no burbuja, pero sí se captura en el documento
function alHacerScroll(e: Event): void {
  if (e.target === document.getElementById('q-app')) enderezarRaiz();
}

export function iniciarTutorial(id: TutorialId): void {
  activo?.destroy();
  // El recorrido del mapa necesita verlo despejado: se cierra la ficha que haya abierta
  if (id === 'mapa') useGisStore().cerrarInfo();
  const dark = document.body.classList.contains('body--dark');
  document.addEventListener('scroll', alHacerScroll, true);
  activo = driver({
    steps: pasos(id),
    showProgress: true,
    progressText: '{{current}} de {{total}}',
    nextBtnText: 'Siguiente',
    prevBtnText: 'Anterior',
    doneBtnText: 'Listo',
    closeBtnLabel: 'Cerrar',
    skipMissingElement: true,
    allowClose: true,
    smoothScroll: true,
    // Sin animación de desplazamiento del resaltado: en el primer paso quedaba trabado en el centro
    animate: false,
    stagePadding: 6,
    stageRadius: 8,
    overlayOpacity: dark ? 0.75 : 0.6,
    popoverClass: 'tutorial-popover',
    onDestroyed: () => {
      document.removeEventListener('scroll', alHacerScroll, true);
      enderezarRaiz();
      marcarVisto(id);
      activo = undefined;
    },
  });
  activo.drive();
}

/** Muestra el recorrido de la pantalla solo si es automático y la persona nunca lo vio. */
export function iniciarAutomatico(path: string): void {
  const info = tutorialDeRuta(path);
  if (!info?.automatico || tutorialVisto(info.id)) return;
  iniciarTutorial(info.id);
}

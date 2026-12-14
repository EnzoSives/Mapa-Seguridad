import { defineStore } from 'pinia';
import { api } from 'boot/axios';

export enum UserRole {
  SuperAdmin = 'superadmin',
  Admin = 'admin',
  User = 'user',
  Editor = 'editor',
  Visor = 'visor',
}

// Lee el vencimiento (claim "exp", en segundos) del JWT. null si no se puede leer.
function tokenExpMs(token: string | null): number | null {
  if (!token) return null;
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    const { exp } = JSON.parse(json) as { exp?: number };
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

function tokenVigente(token: string | null): boolean {
  const exp = tokenExpMs(token);
  return !!token && exp !== null && exp > Date.now();
}

// Si el token guardado ya venció (la sesión dura 1 día), se descarta al arrancar
const tokenInicial = localStorage.getItem('token');
if (tokenInicial && !tokenVigente(tokenInicial)) {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    error: null as string | null, // <-- NUEVO: para guardar el mensaje de error
  }),

  getters: {
    // Se re-evalúa en cada navegación; si el token venció, cuenta como sin sesión
    isLoggedIn: (state) => tokenVigente(state.token),

    userRole: (state): UserRole | null => {
      return state.user?.rol || null;
    },

    // Permisos según rol
    canCreate: (state): boolean => {
      const rol = state.user?.rol;
      return (
        rol === UserRole.SuperAdmin ||
        rol === UserRole.Admin ||
        rol === UserRole.User ||
        rol === UserRole.Editor
      );
    },

    canEdit: (state): boolean => {
      const rol = state.user?.rol;
      return rol === UserRole.SuperAdmin || rol === UserRole.Admin || rol === UserRole.Editor;
    },

    canDelete: (state): boolean => {
      const rol = state.user?.rol;
      return rol === UserRole.SuperAdmin || rol === UserRole.Admin;
    },

    canView: (state): boolean => {
      return !!state.user?.rol; // Todos los roles autenticados pueden ver
    },

    canPrint: (state): boolean => {
      return !!state.user?.rol; // Todos los roles autenticados pueden imprimir
    },
  },

  actions: {
    async login(name: string, password: string) {
      this.error = null; // <-- LIMPIAR: resetea el error al intentar iniciar sesión
      try {
        const response = await api.post('/auth/login', {
          name,
          password,
        });

        const { access_token, username, rol } = response.data;

        // Guarda el token y los datos del usuario
        this.token = access_token;
        this.user = { name: username, rol };

        localStorage.setItem('token', access_token);
        localStorage.setItem('user', JSON.stringify({ name: username, rol }));

        // Configura Axios para enviar el token en futuras peticiones
        api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;


      } catch (error) {
        console.error('Error en el login:', error);
        // <-- AÑADIR: Establece un mensaje de error amigable
        this.error =
          (error as { response?: { status?: number } }).response?.status === 429
            ? 'Demasiados intentos fallidos. Esperá 15 minutos y volvé a probar.'
            : 'Usuario o contraseña incorrectos. Por favor, inténtalo de nuevo.';
      }
    },

    // Devuelve null si salió bien, o el mensaje de error
    async changePassword(currentPassword: string, newPassword: string): Promise<string | null> {
      try {
        await api.patch('/auth/change-password', { currentPassword, newPassword });
        return null;
      } catch (error) {
        const data = (error as { response?: { data?: { message?: string | string[] } } }).response
          ?.data;
        const msg = Array.isArray(data?.message) ? data?.message[0] : data?.message;
        return msg || 'No se pudo cambiar la contraseña. Inténtalo de nuevo.';
      }
    },

    logout() {
      // Limpia el estado y el almacenamiento local
      this.token = null;
      this.user = null;
      this.error = null; // <-- LIMPIAR: también limpia el error al cerrar sesión
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      delete api.defaults.headers.common['Authorization'];
    },
  },
});

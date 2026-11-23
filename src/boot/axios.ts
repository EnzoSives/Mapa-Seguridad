import { defineBoot } from '#q-app/wrappers';
import axios, { type AxiosInstance } from 'axios';

declare module 'vue' {
  interface ComponentCustomProperties {
    $axios: AxiosInstance;
    $api: AxiosInstance;
  }
}

// Be careful when using SSR for cross-request state pollution
// due to creating a Singleton instance here;
// If any client changes this (global) instance, it might be a
// good idea to move this instance creation inside of the
// "export default () => {}" function below (which runs individually
// for each client)
// Use Vite env var for API base URL; fallback to localhost
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3007',
});

// Siempre envía el token guardado (también después de recargar la página)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default defineBoot(({ app, router }) => {
  // Si el backend rechaza el token (vencido a las 24 hs o inválido), se cierra la sesión.
  // El 401 del propio login (credenciales incorrectas) no cuenta.
  api.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 401 &&
        !error.config?.url?.includes('/auth/login') &&
        localStorage.getItem('token')
      ) {
        const { useAuthStore } = await import('src/stores/authStore');
        useAuthStore().logout();
        await router.push('/login');
      }
      // Se re-lanza el mismo error (los catch de los stores leen error.response)
      throw error instanceof Error ? error : new Error(String(error));
    },
  );

  // for use inside Vue files (Options API) through this.$axios and this.$api

  app.config.globalProperties.$axios = axios;
  // ^ ^ ^ this will allow you to use this.$axios (for Vue Options API form)
  //       so you won't necessarily have to import axios in each vue file

  app.config.globalProperties.$api = api;
  // ^ ^ ^ this will allow you to use this.$api (for Vue Options API form)
  //       so you can easily perform requests against your app's API
});

export { api };

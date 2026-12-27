<template>
  <div class="login-page">
    <!-- Panel de marca (solo escritorio) -->
    <aside class="brand-panel gt-sm">
      <div class="brand-content">
        <q-icon name="map" size="64px" />
        <h1 class="brand-title">Mapa del Delito</h1>
        <p class="brand-text">
          Registro y análisis de hechos delictivos de la Secretaría de Seguridad.
        </p>
        <ul class="brand-list">
          <li><q-icon name="place" size="18px" /> Ubicación de hechos en el mapa</li>
          <li><q-icon name="filter_alt" size="18px" /> Filtros por año, fecha, barrio y delito</li>
          <li><q-icon name="insights" size="18px" /> Estadísticas y gráficos</li>
        </ul>
      </div>
      <div class="brand-footer">Desarrollado por <strong>Informática Madariaga</strong></div>
    </aside>

    <!-- Formulario -->
    <main class="form-panel">
      <q-btn flat round dense class="theme-toggle" :icon="$q.dark.isActive ? 'light_mode' : 'dark_mode'"
        @click="$q.dark.toggle()">
        <q-tooltip>{{ $q.dark.isActive ? 'Modo claro' : 'Modo oscuro' }}</q-tooltip>
      </q-btn>
      <q-card flat class="login-card">
        <q-card-section class="q-pb-none">
          <q-avatar color="primary" text-color="white" icon="lock" size="48px" class="q-mb-md lt-md" />
          <div class="text-h5 text-weight-bold">Iniciar sesión</div>
          <div class="text-body2 text-grey-7 q-mt-xs">
            Ingresá tus credenciales para continuar
          </div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="handleLogin" class="login-form">
            <q-input v-model="name" label="Usuario" outlined autocomplete="username"
              :rules="[(val: string) => !!val || 'El nombre de usuario es requerido']" hide-bottom-space>
              <template #prepend>
                <q-icon name="person" />
              </template>
            </q-input>

            <q-input v-model="password" label="Contraseña" :type="showPassword ? 'text' : 'password'" outlined
              autocomplete="current-password"
              :rules="[(val: string) => !!val || 'La contraseña es requerida']" hide-bottom-space>
              <template #prepend>
                <q-icon name="lock" />
              </template>
              <template #append>
                <q-icon :name="showPassword ? 'visibility_off' : 'visibility'" class="cursor-pointer"
                  @click="showPassword = !showPassword" />
              </template>
            </q-input>

            <q-banner v-if="authStore.error" dense rounded class="bg-red-1 text-negative">
              <template #avatar>
                <q-icon name="error_outline" color="negative" />
              </template>
              {{ authStore.error }}
            </q-banner>

            <q-btn :loading="loading" label="Ingresar al sistema" color="primary" class="full-width q-mt-lg"
              size="lg" type="submit" unelevated :disable="!name || !password">
              <template #loading>
                <q-spinner class="on-left" />
                Validando...
              </template>
            </q-btn>
          </q-form>
        </q-card-section>

        <q-card-section class="text-center text-caption text-grey-6 lt-md">
          Desarrollado por <strong>Informática Madariaga</strong>
        </q-card-section>
      </q-card>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from 'src/stores/authStore';
import { useRouter } from 'vue-router';

const name = ref('');
const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const authStore = useAuthStore();
const router = useRouter();

const handleLogin = async () => {
  // La validación del formulario de Quasar ya se encargó de verificar que los campos tienen valor,
  // pero mantenemos esta comprobación para mayor seguridad.
  if (!name.value || !password.value) {
    return;
  }
  loading.value = true;
  await authStore.login(name.value, password.value);
  loading.value = false;

  if (authStore.isLoggedIn) {
    void router.push('/');
  }
};
</script>

<style scoped>
.login-page {
  height: 100dvh;
  display: flex;
  background: var(--app-surface);
}

/* Panel de marca */
.brand-panel {
  flex: 1 1 52%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 48px 56px;
  color: #fff;
  background:
    radial-gradient(circle at 20% 15%, rgba(255, 255, 255, 0.14), transparent 45%),
    linear-gradient(145deg, #0d47a1 0%, #1565c0 55%, #0288d1 100%);
}

.brand-content {
  margin: auto 0;
  max-width: 460px;
}

.brand-title {
  font-size: 2.6rem;
  line-height: 1.1;
  font-weight: 700;
  margin: 16px 0 12px;
}

.brand-text {
  font-size: 1.05rem;
  line-height: 1.55;
  opacity: 0.88;
  margin: 0 0 28px;
}

.brand-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
  font-size: 0.95rem;
}

.brand-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  opacity: 0.95;
}

.brand-footer {
  font-size: 0.85rem;
  opacity: 0.75;
}

/* Formulario */
.form-panel {
  flex: 1 1 48%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow-y: auto;
}

.form-panel {
  position: relative;
}

.theme-toggle {
  position: absolute;
  top: 16px;
  right: 16px;
}

.login-form {
  display: grid;
  gap: 16px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: transparent;
  animation: fadeInUp 0.5s ease;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1023px) {
  .login-page {
    background: linear-gradient(135deg, #f3f6fb 0%, #e3f2fd 100%);
  }

  .form-panel .login-card {
    background: var(--app-surface);
    padding: 16px 8px;
    box-shadow: var(--app-shadow);
  }
}
</style>

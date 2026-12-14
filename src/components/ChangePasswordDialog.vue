<template>
  <q-dialog :model-value="modelValue" @update:model-value="emit('update:modelValue', $event)"
    @hide="reset" persistent>
    <q-card style="width: 380px; max-width: 90vw; border-radius: 8px;">
      <q-card-section class="text-h6">Cambiar contraseña</q-card-section>

      <q-form @submit.prevent="submit">
        <q-card-section class="q-pt-none">
          <q-banner v-if="error" dense class="bg-red text-white rounded-borders q-mb-md">
            {{ error }}
          </q-banner>

          <q-input v-model="actual" dense outlined :type="verActual ? 'text' : 'password'"
            label="Contraseña actual" autocomplete="current-password" class="q-mb-sm"
            :rules="[(v: string) => !!v || 'Ingresá tu contraseña actual']">
            <template v-slot:append>
              <q-icon :name="verActual ? 'visibility_off' : 'visibility'" class="cursor-pointer"
                @click="verActual = !verActual" />
            </template>
          </q-input>

          <q-input v-model="nueva" dense outlined :type="verNueva ? 'text' : 'password'"
            label="Nueva contraseña" autocomplete="new-password" class="q-mb-sm"
            :rules="[
              (v: string) => !!v || 'Ingresá la nueva contraseña',
              (v: string) => v.length >= 6 || 'Mínimo 6 caracteres',
              (v: string) => v !== actual || 'Debe ser distinta de la actual',
            ]">
            <template v-slot:append>
              <q-icon :name="verNueva ? 'visibility_off' : 'visibility'" class="cursor-pointer"
                @click="verNueva = !verNueva" />
            </template>
          </q-input>

          <q-input v-model="confirmacion" dense outlined :type="verNueva ? 'text' : 'password'"
            label="Repetir nueva contraseña" autocomplete="new-password"
            :rules="[(v: string) => v === nueva || 'Las contraseñas no coinciden']" />
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps label="Cancelar" :disable="loading" @click="emit('update:modelValue', false)" />
          <q-btn unelevated no-caps color="primary" label="Guardar" type="submit" :loading="loading" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import { useAuthStore } from 'src/stores/authStore';

defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>();

const $q = useQuasar();
const authStore = useAuthStore();

const actual = ref('');
const nueva = ref('');
const confirmacion = ref('');
const verActual = ref(false);
const verNueva = ref(false);
const loading = ref(false);
const error = ref<string | null>(null);

const reset = () => {
  actual.value = '';
  nueva.value = '';
  confirmacion.value = '';
  verActual.value = false;
  verNueva.value = false;
  error.value = null;
};

const submit = async () => {
  loading.value = true;
  error.value = null;
  const resultado = await authStore.changePassword(actual.value, nueva.value);
  loading.value = false;

  if (resultado) {
    error.value = resultado;
    return;
  }
  $q.notify({ type: 'positive', message: 'Contraseña actualizada correctamente.' });
  emit('update:modelValue', false);
};
</script>

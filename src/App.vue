<template>
  <router-view />
</template>

<script setup lang="ts">
import { watch } from 'vue';
import { useQuasar } from 'quasar';

const $q = useQuasar();

// Recordar la preferencia de modo oscuro
try {
  if (localStorage.getItem('darkMode') === '1') $q.dark.set(true);
} catch {
  /* sin acceso a localStorage */
}

watch(
  () => $q.dark.isActive,
  (active) => {
    try {
      localStorage.setItem('darkMode', active ? '1' : '0');
    } catch {
      /* sin acceso a localStorage */
    }
  }
);
</script>

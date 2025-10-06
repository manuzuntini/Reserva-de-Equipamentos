<template>
  <v-app>
    <v-app-bar color="surface" flat class="px-3 border-soft">
      <div class="d-flex align-center ga-3">
        <!-- Ícone: mdi-warehouse -->
        <v-avatar size="32" color="primary">
          <v-icon>mdi-warehouse</v-icon>
        </v-avatar>
        <v-toolbar-title class="text-subtitle-1 font-weight-bold">
          Reserva de Equipamentos
        </v-toolbar-title>
      </div>

      <v-spacer />

      <v-btn variant="text" :to="{ name: 'listagem' }">Listagem</v-btn>
      <v-btn variant="text" :to="{ name: 'crud' }">Controle</v-btn>
      <v-btn variant="text" :to="{ name: 'sobre' }">Sobre</v-btn>

      <v-divider vertical inset class="mx-3" />
      <v-btn icon @click="toggleTheme" :title="isDark ? 'Tema claro' : 'Tema escuro'">
        <v-icon>{{ isDark ? 'mdi-white-balance-sunny' : 'mdi-weather-night' }}</v-icon>
      </v-btn>
    </v-app-bar>

    <v-main>
      <v-container class="py-8">
        <router-view />
      </v-container>
    </v-main>

    <v-footer app color="transparent" class="px-6">
      <div class="text-caption text-medium-emphasis">
        © Laboratório 2025
      </div>
    </v-footer>
  </v-app>
</template>

<script setup>
import { computed } from 'vue'
import { useTheme } from 'vuetify'

const theme = useTheme()
const isDark = computed(() => theme.global.current.value.dark)
function toggleTheme () {
  theme.global.name.value = isDark.value ? 'lightCustom' : 'darkCustom'
}
</script>

<style scoped>
.border-soft { border-bottom: 1px solid rgba(255,255,255,.06); }
</style>

<script setup>
import { onMounted } from 'vue'
import AppNavbar from './components/AppNavbar.vue'
import AppFooter from './components/AppFooter.vue'
import { useAuthStore } from './stores/auth'
import { useCatalogStore } from './stores/catalog'

const auth = useAuthStore()
const catalog = useCatalogStore()

onMounted(() => {
  auth.verifierSession()
  catalog.chargerCatalogue()
})
</script>

<template>
  <div class="app">
    <AppNavbar />
    <!-- la page courante s'affiche ici -->
    <main class="contenu">
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
/* le pied de page reste en bas même si la page est courte */
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.contenu {
  flex: 1;
}
</style>

<script setup>
import { ref } from 'vue'
import { getImageUrl } from '../services/api'

defineProps({
  categorie: { type: Object, required: true },
})

// passe à true si la photo est introuvable : on affiche alors un cadre gris
const imageManquante = ref(false)
</script>

<template>
  <div class="carte">
    <div class="photo">
      <img
        v-if="!imageManquante"
        :src="getImageUrl(categorie.image, 'categories')"
        :alt="categorie.nom"
        @error="imageManquante = true"
      />
    </div>
    <span class="nom">{{ categorie.nom }}</span>
  </div>
</template>

<style scoped>
.carte {
  background: var(--gris-clair);
  border-radius: var(--rayon);
  padding: 20px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

.carte:hover {
  background: var(--bleu-clair);
  transform: translateY(-2px);
}

.photo {
  width: 100%;
  height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.photo img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 6px;
  transition: transform 0.25s ease;
}

.carte:hover .photo img {
  transform: scale(1.08);
}

.nom {
  font-weight: 600;
  font-size: 14px;
}
</style>

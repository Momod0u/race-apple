<script setup>
import { ref } from 'vue'
import BadgeEtat from './BadgeEtat.vue'
import { formatPrix } from '../utils/format'
import { getImageUrl } from '../services/api'

defineProps({
  produit: { type: Object, required: true },
})

// prévient la page parent quand on clique sur "Ajouter"
defineEmits(['ajouter'])

// passe à true si la photo est introuvable
const imageManquante = ref(false)
</script>

<template>
  <article class="carte">
    <RouterLink :to="`/produit/${produit.id}`" class="image">
      <img
        v-if="produit.image && !imageManquante"
        :src="getImageUrl(produit.image, 'produits')"
        :alt="produit.nom"
        @error="imageManquante = true"
      />
      <span v-else class="a-venir">Photo à venir</span>
      <BadgeEtat :etat="produit.etat" class="badge-position" />
    </RouterLink>

    <div class="infos">
      <p class="categorie">{{ produit.categorie }}</p>
      <RouterLink :to="`/produit/${produit.id}`">
        <h3 class="nom">{{ produit.nom }}</h3>
      </RouterLink>
      <p class="prix">
        <span v-if="produit.capacites && produit.capacites.length > 1" class="a-partir">
          À partir de
        </span>
        {{ formatPrix(produit.prix) }}
      </p>
      <RouterLink :to="`/produit/${produit.id}`" class="btn btn-primary">
        Voir le produit
      </RouterLink>
    </div>
  </article>
</template>

<style scoped>
.carte {
  background: var(--blanc);
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.25s ease, transform 0.25s ease;
}

.carte:hover {
  box-shadow: 0 10px 24px rgba(11, 31, 58, 0.08);
  transform: translateY(-3px);
}

.image {
  position: relative;
  height: 210px;
  background: #f8fafc;
  border-bottom: 1px solid var(--gris-bordure);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow: hidden;
}

/* la photo s'adapte harmonieusement sans déformation */
.image img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 6px;
  transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.carte:hover .image img {
  transform: scale(1.05);
}

.a-venir {
  color: var(--gris-texte);
  font-size: 14px;
}

.badge-position {
  position: absolute;
  top: 12px;
  left: 12px;
}

.infos {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.categorie {
  font-size: 12px;
  color: var(--gris-texte);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.nom {
  font-size: 16px;
  font-weight: 600;
}

.nom:hover {
  color: var(--bleu);
}

.prix {
  font-size: 18px;
  font-weight: 700;
  color: var(--bleu);
  margin-bottom: 8px;
}

.a-partir {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: var(--gris-texte);
}

/* le bouton reste en bas de la carte */
.infos .btn {
  margin-top: auto;
  padding: 10px 16px;
  font-size: 14px;
  text-align: center;
}
</style>

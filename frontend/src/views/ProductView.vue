<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import BadgeEtat from '../components/BadgeEtat.vue'
import ProductCard from '../components/ProductCard.vue'
import { formatPrix } from '../utils/format'
import { getImageUrl } from '../services/api'
import { useCartStore } from '../stores/cart'
import { useCatalogStore } from '../stores/catalog'

const route = useRoute()
const cartStore = useCartStore()
const catalog = useCatalogStore()

// le produit est retrouvé grâce à l'identifiant dans l'adresse
const produit = computed(() => catalog.getProduitParId(route.params.id))

const couleur = ref(null)
const capacite = ref(null)
const quantite = ref(1)
const imageManquante = ref(false)
const message = ref('')

// à chaque changement de produit (ex : un produit similaire), on repart de zéro
watch(
  produit,
  (p) => {
    couleur.value = p?.couleurs?.[0] || null
    capacite.value = p?.capacites?.[0] || null
    quantite.value = 1
    imageManquante.value = false
    message.value = ''
  },
  { immediate: true }
)

// le prix dépend de la capacité choisie, sinon c'est le prix de base
const prixUnitaire = computed(() => capacite.value?.prix ?? produit.value?.prix ?? 0)
const total = computed(() => prixUnitaire.value * quantite.value)

const similaires = computed(() => {
  if (!produit.value) return []
  return catalog.produits
    .filter((p) => p.categorie === produit.value.categorie && p.id !== produit.value.id)
    .slice(0, 4)
})

const texteStock = computed(() => {
  const s = produit.value?.stock ?? 0
  if (s === 0) return 'Rupture de stock'
  if (s <= 5) return `Plus que ${s} en stock`
  return 'En stock'
})

function moins() {
  if (quantite.value > 1) quantite.value--
}

function plus() {
  if (quantite.value < produit.value.stock) quantite.value++
}

// ajout de l'article avec options au store Pinia
function ajouterAuPanier() {
  if (!produit.value || produit.value.stock === 0) return

  cartStore.ajouterArticle({
    produit: produit.value,
    couleur: couleur.value,
    capacite: capacite.value,
    quantite: quantite.value,
    prix: prixUnitaire.value,
  })

  message.value = 'Article ajouté au panier !'
  setTimeout(() => {
    message.value = ''
  }, 3000)
}
</script>

<template>
  <section v-if="produit" class="container page">
    <!-- fil d'Ariane -->
    <nav class="ariane">
      <RouterLink to="/">Accueil</RouterLink>
      <span>/</span>
      <RouterLink :to="{ path: '/boutique', query: { categorie: produit.categorie } }">
        {{ produit.categorie }}
      </RouterLink>
      <span>/</span>
      <span class="courant">{{ produit.nom }}</span>
    </nav>

    <div class="fiche">
      <!-- photo -->
      <div class="photo">
        <img
          v-if="produit.image && !imageManquante"
          :src="getImageUrl(produit.image, 'produits')"
          :alt="produit.nom"
          @error="imageManquante = true"
        />
        <span v-else class="a-venir">Photo à venir</span>
      </div>

      <!-- infos et choix -->
      <div class="infos">
        <BadgeEtat :etat="produit.etat" />
        <h1>{{ produit.nom }}</h1>
        <p class="prix">{{ formatPrix(prixUnitaire) }}</p>
        <p class="stock" :class="{ rupture: produit.stock === 0 }">{{ texteStock }}</p>
        <p class="description">{{ produit.description }}</p>

        <!-- couleur -->
        <div v-if="produit.couleurs.length" class="choix">
          <p class="titre-choix">
            Couleur : <strong>{{ couleur?.nom }}</strong>
          </p>
          <div class="pastilles">
            <button
              v-for="c in produit.couleurs"
              :key="c.nom"
              class="pastille"
              :class="{ actif: couleur?.nom === c.nom }"
              :style="{ background: c.code }"
              :title="c.nom"
              :aria-label="c.nom"
              @click="couleur = c"
            ></button>
          </div>
        </div>

        <!-- capacité -->
        <div v-if="produit.capacites.length" class="choix">
          <p class="titre-choix">
            Capacité : <strong>{{ capacite?.label }}</strong>
          </p>
          <div class="capacites">
            <button
              v-for="c in produit.capacites"
              :key="c.label"
              class="capacite"
              :class="{ actif: capacite?.label === c.label }"
              @click="capacite = c"
            >
              {{ c.label }}
            </button>
          </div>
        </div>

        <!-- quantité -->
        <div class="choix">
          <p class="titre-choix">Quantité</p>
          <div class="quantite">
            <button :disabled="quantite <= 1" @click="moins">−</button>
            <span>{{ quantite }}</span>
            <button :disabled="quantite >= produit.stock" @click="plus">+</button>
          </div>
        </div>

        <p class="total">Total : <strong>{{ formatPrix(total) }}</strong></p>

        <button
          class="btn btn-primary ajouter"
          :disabled="produit.stock === 0"
          @click="ajouterAuPanier"
        >
          Ajouter au panier
        </button>
        <p v-if="message" class="message">{{ message }}</p>
      </div>
    </div>

    <!-- produits similaires -->
    <div v-if="similaires.length" class="similaires">
      <h2>Produits similaires</h2>
      <div class="grille">
        <ProductCard v-for="p in similaires" :key="p.id" :produit="p" />
      </div>
    </div>
  </section>

  <!-- adresse invalide -->
  <section v-else class="container page introuvable">
    <h1>Produit introuvable</h1>
    <p>Ce produit n'existe pas ou n'est plus disponible.</p>
    <RouterLink to="/boutique" class="btn btn-primary">Retour à la boutique</RouterLink>
  </section>
</template>

<style scoped>
.page {
  padding-top: 32px;
  padding-bottom: 60px;
}

.ariane {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 14px;
  color: var(--gris-texte);
  margin-bottom: 24px;
}

.ariane a:hover {
  color: var(--bleu);
}

.ariane .courant {
  color: var(--bleu-nuit);
  font-weight: 500;
}

.fiche {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  align-items: start;
}

/* ----- photo ----- */
.photo {
  background: #f8fafc;
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  min-height: 440px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  overflow: hidden;
}

.photo img {
  max-width: 100%;
  max-height: 400px;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
}

.a-venir {
  color: var(--gris-texte);
}

/* ----- infos ----- */
.infos {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.infos h1 {
  font-size: 32px;
  line-height: 1.2;
}

.prix {
  font-size: 28px;
  font-weight: 800;
  color: var(--bleu);
}

.stock {
  font-size: 14px;
  font-weight: 600;
  color: #1c8a4a;
}

.stock.rupture {
  color: #c0392b;
}

.description {
  color: var(--gris-texte);
  line-height: 1.6;
}

.choix {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.titre-choix {
  font-size: 14px;
  color: var(--gris-texte);
}

.titre-choix strong {
  color: var(--bleu-nuit);
}

.pastilles {
  display: flex;
  gap: 10px;
}

.pastille {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid var(--gris-bordure);
  cursor: pointer;
  outline: 3px solid transparent;
  outline-offset: 2px;
  transition: outline-color 0.2s;
}

.pastille.actif {
  outline-color: var(--bleu);
}

.capacites {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.capacite {
  padding: 10px 18px;
  border: 2px solid var(--gris-bordure);
  border-radius: var(--rayon);
  background: var(--blanc);
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.capacite:hover {
  border-color: var(--bleu);
}

.capacite.actif {
  border-color: var(--bleu);
  background: var(--bleu-clair);
  color: var(--bleu);
}

.quantite {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  width: fit-content;
}

.quantite button {
  width: 42px;
  height: 42px;
  border: none;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
}

.quantite button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.quantite span {
  min-width: 40px;
  text-align: center;
  font-weight: 600;
}

.total {
  font-size: 16px;
}

.ajouter {
  padding: 14px 24px;
  font-size: 16px;
}

.ajouter:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.message {
  background: var(--bleu-clair);
  color: var(--bleu);
  padding: 10px 14px;
  border-radius: var(--rayon);
  font-size: 14px;
}

/* ----- similaires ----- */
.similaires {
  margin-top: 64px;
}

.similaires h2 {
  font-size: 24px;
  margin-bottom: 20px;
}

.grille {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

/* ----- produit introuvable ----- */
.introuvable {
  text-align: center;
  padding-top: 80px;
}

.introuvable p {
  margin: 12px 0 24px;
  color: var(--gris-texte);
}

/* ----- téléphone : photo au-dessus des infos ----- */
@media (max-width: 800px) {
  .fiche {
    grid-template-columns: 1fr;
    gap: 24px;
  }
  .photo {
    min-height: 300px;
  }
}
</style>

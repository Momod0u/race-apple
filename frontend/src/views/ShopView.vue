<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import ProductCard from '../components/ProductCard.vue'
import { useCatalogStore } from '../stores/catalog'

const route = useRoute()
const catalog = useCatalogStore()
const categories = computed(() => catalog.categories)

// filtres : on part des valeurs présentes dans l'adresse (?q=...&categorie=...)
const recherche = ref(route.query.q || '')
const categorie = ref(route.query.categorie || 'Toutes')
const etat = ref('tous')
const tri = ref('defaut')

// quand on arrive depuis la navbar ou l'accueil, on met les filtres à jour
watch(
  () => route.query,
  (q) => {
    recherche.value = q.q || ''
    categorie.value = q.categorie || 'Toutes'
  }
)

// enlève les accents et les majuscules pour que "ipad" trouve "iPad"
function normaliser(texte) {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

const resultats = computed(() => {
  let liste = catalog.produits.filter((p) => {
    const motCle = normaliser(recherche.value.trim())
    const okRecherche =
      !motCle ||
      normaliser(p.nom).includes(motCle) ||
      normaliser(p.categorie).includes(motCle)
    const okCategorie = categorie.value === 'Toutes' || p.categorie === categorie.value
    const okEtat = etat.value === 'tous' || p.etat === etat.value
    return okRecherche && okCategorie && okEtat
  })

  // tri par prix si demandé (on copie la liste pour ne pas modifier l'original)
  if (tri.value === 'croissant') liste = [...liste].sort((a, b) => a.prix - b.prix)
  if (tri.value === 'decroissant') liste = [...liste].sort((a, b) => b.prix - a.prix)

  return liste
})

function reinitialiser() {
  recherche.value = ''
  categorie.value = 'Toutes'
  etat.value = 'tous'
  tri.value = 'defaut'
}
</script>

<template>
  <section class="container page">
    <h1>Boutique</h1>

    <div class="disposition">
      <!-- filtres -->
      <aside class="filtres">
        <div class="bloc">
          <label for="recherche">Recherche</label>
          <input
            id="recherche"
            v-model="recherche"
            type="search"
            placeholder="Ex : iPhone, MacBook..."
          />
        </div>

        <div class="bloc">
          <label>Catégorie</label>
          <ul>
            <li>
              <button :class="{ actif: categorie === 'Toutes' }" @click="categorie = 'Toutes'">
                Toutes
              </button>
            </li>
            <li v-for="c in categories" :key="c.id">
              <button :class="{ actif: categorie === c.nom }" @click="categorie = c.nom">
                {{ c.nom }}
              </button>
            </li>
          </ul>
        </div>

        <div class="bloc">
          <label>État</label>
          <ul>
            <li>
              <button :class="{ actif: etat === 'tous' }" @click="etat = 'tous'">Tous</button>
            </li>
            <li>
              <button :class="{ actif: etat === 'neuf' }" @click="etat = 'neuf'">Neuf</button>
            </li>
            <li>
              <button :class="{ actif: etat === 'occasion' }" @click="etat = 'occasion'">
                Occasion
              </button>
            </li>
          </ul>
        </div>

        <button class="btn btn-outline reinit" @click="reinitialiser">
          Réinitialiser
        </button>
      </aside>

      <!-- résultats -->
      <div class="contenu">
        <div class="entete">
          <p class="compteur">
            {{ resultats.length }} produit{{ resultats.length > 1 ? 's' : '' }}
          </p>
          <select v-model="tri" aria-label="Trier par">
            <option value="defaut">Trier par : pertinence</option>
            <option value="croissant">Prix croissant</option>
            <option value="decroissant">Prix décroissant</option>
          </select>
        </div>

        <div v-if="resultats.length" class="grille">
          <ProductCard v-for="p in resultats" :key="p.id" :produit="p" />
        </div>

        <div v-else class="vide">
          <p>Aucun produit ne correspond à votre recherche.</p>
          <button class="btn btn-primary" @click="reinitialiser">Voir tous les produits</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.page {
  padding-top: 40px;
  padding-bottom: 60px;
}

h1 {
  font-size: 32px;
  margin-bottom: 24px;
}

.disposition {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 32px;
  align-items: start;
}

/* ----- filtres ----- */
.filtres {
  background: var(--gris-clair);
  border-radius: var(--rayon);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  position: sticky;
  top: 90px;
}

.bloc label {
  display: block;
  font-weight: 700;
  font-size: 14px;
  margin-bottom: 10px;
}

.bloc input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  background: var(--blanc);
  outline: none;
}

.bloc input:focus {
  border-color: var(--bleu);
}

.bloc ul {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bloc li button {
  width: 100%;
  text-align: left;
  background: transparent;
  border: none;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  color: var(--bleu-nuit);
}

.bloc li button:hover {
  background: var(--bleu-clair);
}

.bloc li button.actif {
  background: var(--bleu);
  color: var(--blanc);
  font-weight: 600;
}

.reinit {
  padding: 10px 16px;
  font-size: 14px;
}

/* ----- résultats ----- */
.entete {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.compteur {
  color: var(--gris-texte);
  font-weight: 500;
}

.entete select {
  padding: 10px 12px;
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  background: var(--blanc);
  cursor: pointer;
}

.grille {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

.vide {
  text-align: center;
  padding: 60px 20px;
  background: var(--gris-clair);
  border-radius: var(--rayon);
}

.vide p {
  margin-bottom: 16px;
  color: var(--gris-texte);
}

/* ----- téléphone : filtres au-dessus des produits ----- */
@media (max-width: 800px) {
  .disposition {
    grid-template-columns: 1fr;
  }
  .filtres {
    position: static;
  }
}
</style>

<script setup>
import { ref, computed } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import CategoryCard from '../components/CategoryCard.vue'
import { useCatalogStore } from '../stores/catalog'

const catalog = useCatalogStore()
const categories = computed(() => catalog.categories)
const meilleuresVentes = computed(() => catalog.produits.slice(0, 4))

// si hero.png est absent, on masque simplement l'image
const heroManquant = ref(false)

// chemin placé dans une variable pour que Vite ne le charge pas au démarrage
const heroSrc = '/images/hero.jpg'

const avantages = [
  { emoji: '✅', titre: 'Produits authentiques', texte: 'Apple neuf et d\'occasion vérifié' },
  { emoji: '🚚', titre: 'Livraison au Sénégal', texte: 'Partout dans le pays' },
  { emoji: '💳', titre: 'Paiement flexible', texte: 'Wave ou à la livraison' },
  { emoji: '🔄', titre: 'Neuf et occasion', texte: 'Le bon choix selon votre budget' },
]
</script>

<template>
  <div>
    <!-- bannière principale -->
    <section class="hero">
      <div class="container hero-contenu">
        <div class="hero-texte">
          <h1>
            L'univers Apple,<br />
            <span>livré chez vous</span>
          </h1>
          <p>
            iPhone, MacBook, AirPods, Apple Watch et iPad, neufs ou d'occasion,
            aux meilleurs prix, avec livraison partout au Sénégal.
          </p>
          <RouterLink to="/boutique" class="btn btn-primary">Voir la boutique</RouterLink>
        </div>

        <div class="hero-image">
          <img v-if="!heroManquant" :src="heroSrc" alt="Produits Apple" @error="heroManquant = true" />
        </div>
      </div>
    </section>

    <!-- catégories -->
    <section class="container section">
      <div class="section-entete">
        <h2>Catégories populaires</h2>
        <RouterLink to="/boutique" class="voir-tout">Voir tout</RouterLink>
      </div>
      <div class="grille-categories">
        <RouterLink v-for="c in categories" :key="c.id" :to="{ path: '/boutique', query: { categorie: c.nom } }">
          <CategoryCard :categorie="c" />
        </RouterLink>
      </div>
    </section>

    <!-- meilleures ventes -->
    <section class="container section">
      <div class="section-entete">
        <h2>Meilleures ventes</h2>
        <RouterLink to="/boutique" class="voir-tout">Voir tout</RouterLink>
      </div>
      <div class="grille-produits">
        <ProductCard v-for="p in meilleuresVentes" :key="p.id" :produit="p" />
      </div>
    </section>

    <!-- bandeau de réassurance, juste avant le pied de page -->
    <section class="reassurance">
      <div class="container avantages">
        <div v-for="a in avantages" :key="a.titre" class="avantage">
          <span class="avantage-emoji">{{ a.emoji }}</span>
          <div>
            <p class="avantage-titre">{{ a.titre }}</p>
            <p class="avantage-texte">{{ a.texte }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ----- bannière ----- */
.hero {
  background: var(--degrade-doux);
}

.hero-contenu {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 32px;
  min-height: 420px;
  padding-top: 40px;
  padding-bottom: 40px;
}

.hero-texte h1 {
  font-size: 48px;
  line-height: 1.15;
  font-weight: 800;
}

.hero-texte h1 span {
  color: var(--bleu);
}

.hero-texte p {
  margin: 16px 0 28px;
  color: var(--gris-texte);
  font-size: 17px;
  max-width: 480px;
}

.hero-image img {
  width: 100%;
  max-height: 380px;
  object-fit: contain;
  mix-blend-mode: multiply;
}

/* ----- sections ----- */
.section {
  padding-top: 32px;
  padding-bottom: 32px;
}

.section-entete {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 20px;
}

.section-entete h2 {
  font-size: 24px;
}

.voir-tout {
  color: var(--bleu);
  font-weight: 600;
  font-size: 14px;
}

.grille-categories {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 16px;
}

.grille-produits {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}

/* ----- réassurance ----- */
.reassurance {
  background: var(--gris-clair);
  margin-top: 24px;
}

.avantages {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  padding-top: 32px;
  padding-bottom: 32px;
}

.avantage {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avantage-emoji {
  font-size: 28px;
}

.avantage-titre {
  font-weight: 600;
  font-size: 14px;
}

.avantage-texte {
  font-size: 13px;
  color: var(--gris-texte);
}

/* ----- téléphone : bannière sur une seule colonne ----- */
@media (max-width: 800px) {
  .hero-contenu {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .hero-texte h1 {
    font-size: 34px;
  }

  .hero-texte p {
    margin-left: auto;
    margin-right: auto;
  }
}
</style>

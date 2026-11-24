<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const auth = useAuthStore()
const recherche = ref('')

// "nom" = nom exact de la catégorie dans les données, "label" = texte affiché
const liens = [
  { label: 'iPhone', nom: 'iPhone' },
  { label: 'MacBook', nom: 'MacBook' },
  { label: 'AirPods', nom: 'AirPods' },
  { label: 'Watch', nom: 'Apple Watch' },
  { label: 'iPad', nom: 'iPad' },
  { label: 'Accessoires', nom: 'Accessoires' },
]

// le lien est actif si on est sur la boutique avec cette catégorie
function estActif(nom) {
  return route.path === '/boutique' && route.query.categorie === nom
}

// envoie vers la boutique avec le mot recherché
function lancerRecherche() {
  router.push({
    path: '/boutique',
    query: recherche.value.trim() ? { q: recherche.value.trim() } : {},
  })
}
</script>

<template>
  <header>
    <!-- bandeau d'annonce -->
    <div class="annonce">Livraison partout au Sénégal</div>

    <nav class="navbar">
      <div class="container barre">
        <RouterLink to="/" class="logo">Race&nbsp;<span>Apple</span></RouterLink>

        <ul class="liens">
          <li v-for="l in liens" :key="l.nom">
            <RouterLink
              :to="{ path: '/boutique', query: { categorie: l.nom } }"
              :class="{ actif: estActif(l.nom) }"
            >
              {{ l.label }}
            </RouterLink>
          </li>
        </ul>

        <input
          v-model="recherche"
          class="recherche"
          type="search"
          placeholder="Rechercher..."
          @keyup.enter="lancerRecherche"
        />

        <div class="actions">
          <div v-if="auth.estConnecte" class="compte-utilisateur">
            <span class="nom-utilisateur">
              <span class="icone-user">👤</span> {{ auth.nomAffiche }}
            </span>
            <RouterLink v-if="auth.estAdmin" to="/admin" class="lien-admin">
              Admin
            </RouterLink>
            <RouterLink to="/mes-commandes" class="lien-commandes">
              Commandes
            </RouterLink>
            <button
              type="button"
              class="btn-deconnexion"
              title="Se déconnecter"
              @click="auth.deconnexion"
            >
              Déconnexion
            </button>
          </div>
          <RouterLink v-else to="/connexion">Connexion</RouterLink>

          <RouterLink to="/panier" class="panier">
            Panier ({{ cartStore.nombreArticles }})
          </RouterLink>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.annonce {
  background: var(--degrade);
  color: var(--bleu-nuit);
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  padding: 8px 12px;
}

.navbar {
  background: var(--blanc);
  border-bottom: 1px solid var(--gris-bordure);
  position: sticky;
  top: 0;
  z-index: 10;
}

.barre {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 68px;
}

.logo {
  font-size: 22px;
  font-weight: 800;
  white-space: nowrap;
}

.logo span {
  color: var(--bleu);
}

.liens {
  display: flex;
  gap: 20px;
  font-weight: 500;
}

.liens a:hover,
.actions a:hover {
  color: var(--bleu);
}

/* catégorie en cours en bleu */
.liens a.actif {
  color: var(--bleu);
  font-weight: 600;
}

/* champ de recherche compact qui s'agrandit au clic */
.recherche {
  width: 150px;
  padding: 9px 14px;
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  background: var(--gris-clair);
  outline: none;
  transition: width 0.2s, border-color 0.2s, background 0.2s;
}

.recherche:focus {
  width: 230px;
  border-color: var(--bleu);
  background: var(--blanc);
}

.actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 18px;
  font-weight: 500;
  white-space: nowrap;
}

.compte-utilisateur {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nom-utilisateur {
  font-size: 14px;
  font-weight: 600;
  color: var(--bleu-nuit);
}

.icone-user {
  font-size: 14px;
}

.lien-admin {
  font-size: 13px;
  font-weight: 700;
  color: #512da8;
  background: #ede7f6;
  padding: 4px 10px;
  border-radius: 6px;
  transition: background 0.2s;
}

.lien-admin:hover {
  background: #d1c4e9;
}

.lien-commandes {
  font-size: 13px;
  font-weight: 600;
  color: var(--bleu);
  background: var(--bleu-clair);
  padding: 4px 10px;
  border-radius: 6px;
  transition: background 0.2s;
}

.lien-commandes:hover {
  background: #d6e6ff;
}

.btn-deconnexion {
  background: transparent;
  border: 1px solid var(--gris-bordure);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--gris-texte);
  cursor: pointer;
  transition: all 0.2s;
}

.btn-deconnexion:hover {
  background: #ffebee;
  border-color: #ffcdd2;
  color: #c62828;
}

.panier {
  background: var(--degrade);
  color: var(--bleu-nuit);
  font-weight: 600;
  padding: 8px 14px;
  border-radius: var(--rayon);
}

.actions a.panier:hover {
  color: var(--bleu-nuit);
  filter: brightness(0.95);
}

/* écran moyen : on cache la recherche pour garder les liens lisibles */
@media (max-width: 1100px) {
  .recherche { display: none; }
}

/* téléphone : les liens passent sur une 2e ligne défilante */
@media (max-width: 800px) {
  .barre {
    flex-wrap: wrap;
    height: auto;
    gap: 8px 14px;
    padding-top: 10px;
    padding-bottom: 10px;
  }
  .actions { margin-left: auto; }
  .liens {
    order: 3;
    width: 100%;
    overflow-x: auto;
    gap: 16px;
    padding-bottom: 4px;
    white-space: nowrap;
  }
}
</style>

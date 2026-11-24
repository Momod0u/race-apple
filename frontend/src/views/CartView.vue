<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { formatPrix } from '../utils/format'
import BadgeEtat from '../components/BadgeEtat.vue'

const cart = useCartStore()
const router = useRouter()

function passerCommande() {
  router.push('/commande')
}
</script>

<template>
  <section class="container page">
    <div class="panier-entete">
      <h1>Mon Panier</h1>
      <span v-if="cart.items.length" class="compteur-badge">
        {{ cart.nombreArticles }} article{{ cart.nombreArticles > 1 ? 's' : '' }}
      </span>
    </div>

    <!-- État panier vide -->
    <div v-if="cart.items.length === 0" class="panier-vide">
      <div class="icone-vide">🛒</div>
      <h2>Votre panier est vide</h2>
      <p>
        Explorez notre sélection de produits Apple neufs et d'occasion garantis et trouvez votre bonheur.
      </p>
      <RouterLink to="/boutique" class="btn btn-primary">
        Découvrir la boutique
      </RouterLink>
    </div>

    <!-- Contenu du panier -->
    <div v-else class="panier-grille">
      <!-- Liste des articles -->
      <div class="articles-colonne">
        <div class="articles-liste">
          <article v-for="item in cart.items" :key="item.id" class="article-carte">
            <!-- Miniature -->
            <RouterLink :to="`/produit/${item.produitId}`" class="article-image">
              <img
                v-if="item.image"
                :src="`/images/produits/${item.image}`"
                :alt="item.nom"
                @error="$event.target.style.display = 'none'"
              />
              <span v-else class="photo-placeholder">📱</span>
            </RouterLink>

            <!-- Infos article -->
            <div class="article-details">
              <div class="details-haut">
                <span class="article-cat">{{ item.categorie }}</span>
                <BadgeEtat :etat="item.etat" />
              </div>

              <RouterLink :to="`/produit/${item.produitId}`" class="article-nom">
                <h3>{{ item.nom }}</h3>
              </RouterLink>

              <!-- Variantes choisies -->
              <div class="variantes">
                <span v-if="item.couleur" class="variante-pastille">
                  <span
                    class="point-couleur"
                    :style="{ background: item.couleur.code || '#999' }"
                  ></span>
                  {{ item.couleur.nom }}
                </span>
                <span v-if="item.capacite" class="variante-badge">
                  {{ item.capacite }}
                </span>
              </div>

              <p class="article-prix-unitaire">
                Prix unitaire : <strong>{{ formatPrix(item.prix) }}</strong>
              </p>
            </div>

            <!-- Quantité et sous-total -->
            <div class="article-actions">
              <div class="quantite-selecteur">
                <button
                  type="button"
                  aria-label="Diminuer"
                  @click="cart.modifierQuantite(item.id, item.quantite - 1)"
                >
                  −
                </button>
                <span class="quantite-valeur">{{ item.quantite }}</span>
                <button
                  type="button"
                  aria-label="Augmenter"
                  :disabled="item.quantite >= item.stockMax"
                  @click="cart.modifierQuantite(item.id, item.quantite + 1)"
                >
                  +
                </button>
              </div>

              <p class="article-sous-total">
                {{ formatPrix(item.prix * item.quantite) }}
              </p>

              <button
                type="button"
                class="btn-supprimer"
                title="Supprimer cet article"
                @click="cart.supprimerArticle(item.id)"
              >
                ✕ Supprimer
              </button>
            </div>
          </article>
        </div>

        <!-- Boutons sous la liste -->
        <div class="actions-panier-bas">
          <RouterLink to="/boutique" class="btn btn-outline">
            ← Continuer mes achats
          </RouterLink>
          <button type="button" class="btn-vider" @click="cart.viderPanier">
            Vider le panier
          </button>
        </div>
      </div>

      <!-- Résumé de la commande -->
      <aside class="recap-colonne">
        <div class="recap-carte">
          <h2>Résumé de la commande</h2>

          <div class="recap-lignes">
            <div class="recap-ligne">
              <span>Articles ({{ cart.nombreArticles }})</span>
              <span>{{ formatPrix(cart.totalPrix) }}</span>
            </div>
            <div class="recap-ligne">
              <span>Livraison</span>
              <span class="vert">Partout au Sénégal</span>
            </div>
          </div>

          <div class="recap-total">
            <span>Total estimé</span>
            <span class="total-prix">{{ formatPrix(cart.totalPrix) }}</span>
          </div>

          <button
            type="button"
            class="btn btn-primary btn-commander"
            @click="passerCommande"
          >
            Passer la commande
          </button>

          <div class="reassurance-panier">
            <div class="reassurance-item">
              <span class="icone">💳</span>
              <span>Paiement par Wave ou à la livraison</span>
            </div>
            <div class="reassurance-item">
              <span class="icone">🚚</span>
              <span>Livraison rapide à Dakar et en régions</span>
            </div>
            <div class="reassurance-item">
              <span class="icone">🛡️</span>
              <span>Produits garantis et vérifiés</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.page {
  padding-top: 36px;
  padding-bottom: 70px;
}

.panier-entete {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 28px;
}

.panier-entete h1 {
  font-size: 28px;
  font-weight: 800;
  color: var(--bleu-nuit);
}

.compteur-badge {
  background: var(--bleu-clair);
  color: var(--bleu);
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
}

/* Panier vide */
.panier-vide {
  text-align: center;
  background: var(--gris-clair);
  border-radius: var(--rayon);
  padding: 60px 24px;
  max-width: 540px;
  margin: 40px auto;
}

.icone-vide {
  font-size: 54px;
  margin-bottom: 16px;
}

.panier-vide h2 {
  font-size: 22px;
  margin-bottom: 10px;
  color: var(--bleu-nuit);
}

.panier-vide p {
  color: var(--gris-texte);
  margin-bottom: 24px;
  font-size: 15px;
}

/* Grille principale */
.panier-grille {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 32px;
  align-items: start;
}

/* Liste des articles */
.articles-liste {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.article-carte {
  display: grid;
  grid-template-columns: 100px 1fr auto;
  gap: 20px;
  align-items: center;
  background: var(--blanc);
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  padding: 16px 20px;
  transition: box-shadow 0.2s;
}

.article-carte:hover {
  box-shadow: var(--ombre);
}

.article-image {
  width: 100px;
  height: 100px;
  background: var(--gris-clair);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.article-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 6px;
}

.photo-placeholder {
  font-size: 32px;
}

.article-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.details-haut {
  display: flex;
  align-items: center;
  gap: 10px;
}

.article-cat {
  font-size: 12px;
  font-weight: 600;
  color: var(--gris-texte);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.article-nom h3 {
  font-size: 17px;
  font-weight: 700;
  color: var(--bleu-nuit);
  transition: color 0.2s;
}

.article-nom:hover h3 {
  color: var(--bleu);
}

.variantes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
}

.variante-pastille {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--gris-texte);
  background: var(--gris-clair);
  padding: 2px 8px;
  border-radius: 6px;
}

.point-couleur {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.15);
  display: inline-block;
}

.variante-badge {
  font-size: 13px;
  font-weight: 600;
  background: var(--gris-clair);
  color: var(--bleu-nuit);
  padding: 2px 8px;
  border-radius: 6px;
}

.article-prix-unitaire {
  font-size: 13px;
  color: var(--gris-texte);
  margin-top: 4px;
}

/* Actions & Quantités */
.article-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  min-width: 130px;
}

.quantite-selecteur {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  overflow: hidden;
  background: var(--gris-clair);
}

.quantite-selecteur button {
  width: 32px;
  height: 32px;
  background: transparent;
  border: none;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--bleu-nuit);
  transition: background 0.2s;
}

.quantite-selecteur button:hover:not(:disabled) {
  background: var(--bleu-clair);
  color: var(--bleu);
}

.quantite-selecteur button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.quantite-valeur {
  min-width: 30px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
}

.article-sous-total {
  font-size: 17px;
  font-weight: 800;
  color: var(--bleu);
  white-space: nowrap;
}

.btn-supprimer {
  background: transparent;
  border: none;
  color: #d32f2f;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 4px;
  transition: background 0.2s;
}

.btn-supprimer:hover {
  background: #ffebee;
}

/* Actions sous la liste */
.actions-panier-bas {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--gris-bordure);
}

.btn-vider {
  background: transparent;
  border: none;
  color: var(--gris-texte);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  text-decoration: underline;
  transition: color 0.2s;
}

.btn-vider:hover {
  color: #d32f2f;
}

/* Colonne récapitulatif */
.recap-carte {
  background: var(--gris-clair);
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  padding: 24px;
  position: sticky;
  top: 90px;
}

.recap-carte h2 {
  font-size: 20px;
  font-weight: 800;
  margin-bottom: 20px;
  color: var(--bleu-nuit);
}

.recap-lignes {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gris-bordure);
}

.recap-ligne {
  display: flex;
  justify-content: space-between;
  font-size: 15px;
  color: var(--gris-texte);
}

.recap-ligne .vert {
  color: #2e7d32;
  font-weight: 600;
}

.recap-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--bleu-nuit);
}

.total-prix {
  font-size: 24px;
  font-weight: 800;
  color: var(--bleu);
}

.btn-commander {
  width: 100%;
  text-align: center;
  padding: 14px;
  font-size: 16px;
  margin-bottom: 24px;
}

.reassurance-panier {
  display: flex;
  flex-direction: column;
  gap: 12px;
  border-top: 1px solid var(--gris-bordure);
  padding-top: 18px;
}

.reassurance-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: var(--gris-texte);
}

.reassurance-item .icone {
  font-size: 16px;
}

/* Responsive */
@media (max-width: 900px) {
  .panier-grille {
    grid-template-columns: 1fr;
  }
  .recap-carte {
    position: static;
  }
}

@media (max-width: 600px) {
  .article-carte {
    grid-template-columns: 80px 1fr;
    gap: 14px;
  }
  .article-actions {
    grid-column: 1 / -1;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    margin-top: 8px;
    padding-top: 12px;
    border-top: 1px dashed var(--gris-bordure);
  }
}
</style>

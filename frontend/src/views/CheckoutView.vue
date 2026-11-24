<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
import { useOrdersStore } from '../stores/orders'
import { formatPrix } from '../utils/format'

const cart = useCartStore()
const auth = useAuthStore()
const ordersStore = useOrdersStore()
const router = useRouter()

const regionsSenegal = [
  'Dakar',
  'Thiès',
  'Saint-Louis',
  'Diourbel',
  'Fatick',
  'Kaolack',
  'Kolda',
  'Louga',
  'Matam',
  'Kaffrine',
  'Kédougou',
  'Sédhiou',
  'Tambacounda',
  'Ziguinchor',
]

// Informations de livraison pré-remplies si l'utilisateur est connecté
const formulaire = reactive({
  prenom: auth.user?.prenom || '',
  nom: auth.user?.nom || '',
  telephone: auth.user?.telephone || '',
  region: 'Dakar',
  ville: '',
  adresse: '',
  instructions: '',
})

// Méthode de paiement : 'livraison' (par défaut) ou 'wave'
const methodePaiement = ref('livraison')
const enCours = ref(false)
const erreur = ref('')

const numeroWaveMarchand = '+221 77 845 20 20'

function validerCommande() {
  erreur.value = ''

  if (!formulaire.prenom || !formulaire.nom || !formulaire.telephone || !formulaire.adresse) {
    erreur.value = 'Veuillez renseigner tous les champs obligatoires (nom, téléphone et adresse).'
    return
  }

  if (cart.items.length === 0) {
    erreur.value = 'Votre panier est vide.'
    return
  }

  enCours.value = true

  try {
    const nouvelleCmd = ordersStore.passerCommande({
      user: {
        id: auth.user?.id || 999,
        prenom: formulaire.prenom,
        nom: formulaire.nom,
        email: auth.user?.email || 'visiteur@raceapple.sn',
        telephone: formulaire.telephone,
      },
      livraison: {
        region: formulaire.region,
        ville: formulaire.ville,
        adresse: formulaire.adresse,
        instructions: formulaire.instructions,
      },
      methodePaiement: methodePaiement.value,
      articles: cart.items,
      total: cart.totalPrix,
    })

    // On vide le panier une fois la commande validée
    cart.viderPanier()

    // Redirection vers l'historique des commandes avec l'id
    router.push({ path: '/mes-commandes', query: { succes: nouvelleCmd.id } })
  } catch (err) {
    erreur.value = err.message || 'Une erreur est survenue lors de la création de la commande.'
  } finally {
    enCours.value = false
  }
}
</script>

<template>
  <section class="container page">
    <div class="entete-commande">
      <RouterLink to="/panier" class="lien-retour">← Retour au panier</RouterLink>
      <h1>Finaliser ma commande</h1>
    </div>

    <!-- Si le panier est vide -->
    <div v-if="cart.items.length === 0" class="panier-vide-alerte">
      <p>Votre panier est vide. Vous ne pouvez pas passer de commande pour le moment.</p>
      <RouterLink to="/boutique" class="btn btn-primary">Retour à la boutique</RouterLink>
    </div>

    <div v-else class="commande-grille">
      <!-- Colonne Formulaire -->
      <div class="commande-form-col">
        <div v-if="erreur" class="alerte alerte-erreur">{{ erreur }}</div>

        <!-- 1. Coordonnées & Livraison -->
        <div class="bloc-section">
          <div class="titre-etape">
            <span class="numero-etape">1</span>
            <h2>Adresse de livraison (Sénégal)</h2>
          </div>

          <div class="champs-grille">
            <div class="champ">
              <label for="cmd-prenom">Prénom *</label>
              <input id="cmd-prenom" v-model="formulaire.prenom" type="text" required />
            </div>

            <div class="champ">
              <label for="cmd-nom">Nom *</label>
              <input id="cmd-nom" v-model="formulaire.nom" type="text" required />
            </div>
          </div>

          <div class="champs-grille">
            <div class="champ">
              <label for="cmd-tel">Téléphone (appel ou Wave) *</label>
              <input
                id="cmd-tel"
                v-model="formulaire.telephone"
                type="tel"
                placeholder="+221 77 123 45 67"
                required
              />
            </div>

            <div class="champ">
              <label for="cmd-region">Région *</label>
              <select id="cmd-region" v-model="formulaire.region">
                <option v-for="r in regionsSenegal" :key="r" :value="r">{{ r }}</option>
              </select>
            </div>
          </div>

          <div class="champ">
            <label for="cmd-ville">Commune / Quartier *</label>
            <input
              id="cmd-ville"
              v-model="formulaire.ville"
              type="text"
              placeholder="Ex : Almadies, Mermoz, Sacré-Cœur, Thiès centre..."
              required
            />
          </div>

          <div class="champ">
            <label for="cmd-adresse">Adresse précise / Repère pour le livreur *</label>
            <input
              id="cmd-adresse"
              v-model="formulaire.adresse"
              type="text"
              placeholder="Ex : Immeuble A, 2e étage, en face de la pharmacie"
              required
            />
          </div>

          <div class="champ">
            <label for="cmd-instructions">Instructions facultatives (horaire souhaité, etc.)</label>
            <textarea
              id="cmd-instructions"
              v-model="formulaire.instructions"
              rows="2"
              placeholder="Ex : Appeler avant de venir..."
            ></textarea>
          </div>
        </div>

        <!-- 2. Mode de paiement -->
        <div class="bloc-section">
          <div class="titre-etape">
            <span class="numero-etape">2</span>
            <h2>Mode de paiement</h2>
          </div>

          <div class="options-paiement">
            <!-- Option 1 : Livraison -->
            <label
              class="option-carte"
              :class="{ selectionnee: methodePaiement === 'livraison' }"
            >
              <input
                v-model="methodePaiement"
                type="radio"
                value="livraison"
                name="paiement"
              />
              <div class="option-contenu">
                <div class="option-titre-ligne">
                  <span class="option-icone">💵</span>
                  <strong>Paiement à la livraison</strong>
                </div>
                <p>Payez en espèces ou par Wave directement au livreur à la réception de votre colis.</p>
              </div>
            </label>

            <!-- Option 2 : Wave direct -->
            <label
              class="option-carte"
              :class="{ selectionnee: methodePaiement === 'wave' }"
            >
              <input
                v-model="methodePaiement"
                type="radio"
                value="wave"
                name="paiement"
              />
              <div class="option-contenu">
                <div class="option-titre-ligne">
                  <span class="option-icone">🌊</span>
                  <strong>Paiement Wave manuel direct</strong>
                  <span class="badge-populaire">Rapide & Sécurisé</span>
                </div>
                <p>Transférez le montant par Wave dès maintenant pour une préparation prioritaire.</p>
              </div>
            </label>
          </div>

          <!-- Instructions Wave si sélectionné -->
          <div v-if="methodePaiement === 'wave'" class="encart-wave">
            <div class="wave-header">
              <span class="wave-logo">Wave</span>
              <h4>Instructions de paiement Wave</h4>
            </div>
            <p>1. Ouvrez votre application Wave sur votre téléphone.</p>
            <p>
              2. Envoyez le montant exact de <strong>{{ formatPrix(cart.totalPrix) }}</strong> au numéro marchand :
            </p>
            <div class="numero-marchand-box">
              <span>{{ numeroWaveMarchand }}</span>
              <span class="nom-titulaire">(Race Apple Sénégal)</span>
            </div>
            <p class="mention-validation">
              ⚠️ Dès votre commande confirmée, nous vérifions la réception de votre virement pour expédier votre colis !
            </p>
          </div>
        </div>
      </div>

      <!-- Colonne Récapitulatif -->
      <aside class="commande-recap-col">
        <div class="recap-carte">
          <h3>Articles commandés ({{ cart.nombreArticles }})</h3>

          <div class="mini-articles-liste">
            <div v-for="item in cart.items" :key="item.id" class="mini-article">
              <div class="mini-photo">
                <img
                  v-if="item.image"
                  :src="`/images/produits/${item.image}`"
                  :alt="item.nom"
                  @error="$event.target.style.display = 'none'"
                />
                <span v-else>📱</span>
              </div>
              <div class="mini-infos">
                <p class="mini-nom">{{ item.nom }}</p>
                <p class="mini-details">
                  Qté : {{ item.quantite }}
                  <span v-if="item.capacite">| {{ item.capacite }}</span>
                  <span v-if="item.couleur">| {{ item.couleur.nom }}</span>
                </p>
              </div>
              <span class="mini-prix">{{ formatPrix(item.prix * item.quantite) }}</span>
            </div>
          </div>

          <div class="lignes-totaux">
            <div class="ligne-total">
              <span>Sous-total</span>
              <span>{{ formatPrix(cart.totalPrix) }}</span>
            </div>
            <div class="ligne-total">
              <span>Livraison ({{ formulaire.region }})</span>
              <span class="vert">Gratuite</span>
            </div>
            <div class="ligne-grand-total">
              <span>Total à régler</span>
              <span class="prix-final">{{ formatPrix(cart.totalPrix) }}</span>
            </div>
          </div>

          <button
            type="button"
            class="btn btn-primary btn-confirmer"
            :disabled="enCours"
            @click="validerCommande"
          >
            {{ enCours ? 'Validation...' : 'Confirmer et commander' }}
          </button>

          <p class="securite-note">
            🔒 Vos données sont protégées. Livraison suivie et soignée dans tout le pays.
          </p>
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

.entete-commande {
  margin-bottom: 28px;
}

.lien-retour {
  display: inline-block;
  font-size: 14px;
  color: var(--bleu);
  font-weight: 600;
  margin-bottom: 10px;
}

.entete-commande h1 {
  font-size: 28px;
  font-weight: 800;
  color: var(--bleu-nuit);
}

.commande-grille {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 36px;
  align-items: start;
}

/* Sections du formulaire */
.bloc-section {
  background: var(--blanc);
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  padding: 24px;
  margin-bottom: 24px;
}

.titre-etape {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--gris-bordure);
  padding-bottom: 14px;
}

.numero-etape {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--bleu);
  color: var(--blanc);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
}

.titre-etape h2 {
  font-size: 18px;
  font-weight: 700;
  color: var(--bleu-nuit);
}

.champs-grille {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.champ {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.champ label {
  font-size: 13px;
  font-weight: 600;
  color: var(--bleu-nuit);
}

.champ input,
.champ select,
.champ textarea {
  padding: 12px 14px;
  border: 1px solid var(--gris-bordure);
  border-radius: 8px;
  background: var(--gris-clair);
  outline: none;
  font-size: 14px;
  transition: border-color 0.2s, background 0.2s;
}

.champ input:focus,
.champ select:focus,
.champ textarea:focus {
  border-color: var(--bleu);
  background: var(--blanc);
}

/* Options de paiement */
.options-paiement {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.option-carte {
  display: flex;
  gap: 14px;
  padding: 16px;
  border: 2px solid var(--gris-bordure);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  background: var(--blanc);
}

.option-carte.selectionnee {
  border-color: var(--bleu);
  background: var(--bleu-clair);
}

.option-contenu {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.option-titre-ligne {
  display: flex;
  align-items: center;
  gap: 8px;
}

.option-contenu p {
  font-size: 13px;
  color: var(--gris-texte);
}

.badge-populaire {
  background: #00c853;
  color: white;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  text-transform: uppercase;
}

/* Encart Wave */
.encart-wave {
  margin-top: 18px;
  background: #e1f5fe;
  border: 1px solid #b3e5fc;
  border-radius: 10px;
  padding: 18px;
  color: #01579b;
}

.wave-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.wave-logo {
  background: #0288d1;
  color: white;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 13px;
}

.numero-marchand-box {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
  font-size: 18px;
  font-weight: 800;
  color: #0277bd;
  background: white;
  padding: 10px 14px;
  border-radius: 8px;
  width: fit-content;
}

.nom-titulaire {
  font-size: 13px;
  font-weight: 500;
  color: var(--gris-texte);
}

.mention-validation {
  font-size: 12px;
  font-weight: 600;
  margin-top: 10px;
  color: #0277bd;
}

/* Récapitulatif commande */
.recap-carte {
  background: var(--gris-clair);
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  padding: 24px;
  position: sticky;
  top: 90px;
}

.recap-carte h3 {
  font-size: 18px;
  font-weight: 800;
  color: var(--bleu-nuit);
  margin-bottom: 16px;
}

.mini-articles-liste {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 280px;
  overflow-y: auto;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--gris-bordure);
}

.mini-article {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mini-photo {
  width: 44px;
  height: 44px;
  background: var(--blanc);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.mini-photo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.mini-infos {
  flex: 1;
}

.mini-nom {
  font-size: 13px;
  font-weight: 700;
  color: var(--bleu-nuit);
}

.mini-details {
  font-size: 11px;
  color: var(--gris-texte);
}

.mini-prix {
  font-size: 13px;
  font-weight: 700;
  color: var(--bleu-nuit);
}

.lignes-totaux {
  margin: 16px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ligne-total {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: var(--gris-texte);
}

.ligne-total .vert {
  color: #2e7d32;
  font-weight: 600;
}

.ligne-grand-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid var(--gris-bordure);
  font-size: 16px;
  font-weight: 700;
  color: var(--bleu-nuit);
}

.prix-final {
  font-size: 20px;
  font-weight: 800;
  color: var(--bleu);
}

.btn-confirmer {
  width: 100%;
  padding: 14px;
  font-size: 16px;
  margin-top: 10px;
}

.securite-note {
  font-size: 12px;
  color: var(--gris-texte);
  text-align: center;
  margin-top: 12px;
}

.alerte {
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 20px;
}

.alerte-erreur {
  background: #ffebee;
  color: #c62828;
  border: 1px solid #ffcdd2;
}

.panier-vide-alerte {
  text-align: center;
  background: var(--gris-clair);
  border-radius: var(--rayon);
  padding: 50px 20px;
  margin: 40px auto;
  max-width: 500px;
}

.panier-vide-alerte p {
  margin-bottom: 20px;
  color: var(--gris-texte);
}

@media (max-width: 900px) {
  .commande-grille {
    grid-template-columns: 1fr;
  }
  .recap-carte {
    position: static;
  }
}

@media (max-width: 600px) {
  .champs-grille {
    grid-template-columns: 1fr;
  }
}
</style>

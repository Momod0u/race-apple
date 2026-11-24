<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useOrdersStore } from '../stores/orders'
import { formatPrix } from '../utils/format'

const route = useRoute()
const auth = useAuthStore()
const ordersStore = useOrdersStore()

onMounted(() => {
  if (auth.estConnecte) {
    ordersStore.chargerMesCommandes()
  }
})

// Récupère les commandes de l'utilisateur connecté
const mesCommandes = computed(() => {
  if (!auth.user) return []
  return ordersStore.getCommandesUtilisateur(auth.user.id)
})

// Détecte si l'utilisateur vient juste de passer une commande (via query ?succes=CMD-XXXX)
const derniereCommandeId = computed(() => route.query.succes)

function formaterDate(isoString) {
  try {
    const d = new Date(isoString)
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch (e) {
    return isoString
  }
}

function getClasseStatut(statut) {
  if (statut.includes('Wave en attente')) return 'statut-attente'
  if (statut.includes('préparation')) return 'statut-preparation'
  if (statut.includes('Livrée') || statut.includes('Payé')) return 'statut-succes'
  return 'statut-neutre'
}
</script>

<template>
  <section class="container page">
    <div class="entete-commandes">
      <h1>Mes Commandes</h1>
      <p class="sous-titre">
        Retrouvez ici le suivi et l'historique de vos achats chez Race Apple.
      </p>
    </div>

    <!-- Message de succès si commande tout juste validée -->
    <div v-if="derniereCommandeId" class="banniere-succes">
      <span class="icone-succes">🎉</span>
      <div>
        <h3>Commande #{{ derniereCommandeId }} enregistrée avec succès !</h3>
        <p>Merci pour votre confiance. Votre commande est prise en charge par notre équipe.</p>
      </div>
    </div>

    <!-- Si l'utilisateur n'a aucune commande -->
    <div v-if="mesCommandes.length === 0" class="commandes-vide">
      <div class="icone-vide">📦</div>
      <h2>Vous n'avez pas encore passé de commande</h2>
      <p>Retrouvez les derniers iPhone, MacBook, AirPods et accessoires sur notre boutique.</p>
      <RouterLink to="/boutique" class="btn btn-primary">
        Visiter la boutique
      </RouterLink>
    </div>

    <!-- Liste des commandes -->
    <div v-else class="liste-commandes">
      <article
        v-for="cmd in mesCommandes"
        :key="cmd.id"
        class="commande-carte"
        :class="{ recente: cmd.id === derniereCommandeId }"
      >
        <!-- En-tête de la carte commande -->
        <div class="cmd-entete">
          <div>
            <div class="cmd-id-ligne">
              <span class="cmd-id">Commande #{{ cmd.id }}</span>
              <span class="badge-statut" :class="getClasseStatut(cmd.statut)">
                {{ cmd.statut }}
              </span>
            </div>
            <p class="cmd-date">{{ formaterDate(cmd.date) }}</p>
          </div>

          <div class="cmd-total-bloc">
            <span class="total-label">Montant total</span>
            <span class="total-montant">{{ formatPrix(cmd.total) }}</span>
          </div>
        </div>

        <!-- Alerte spécifique si paiement Wave en attente -->
        <div v-if="cmd.paiement.methode === 'wave' && cmd.statut.includes('attente')" class="rappel-wave">
          <strong>Rappel Wave :</strong> Envoyez <strong>{{ formatPrix(cmd.total) }}</strong> au <strong>+221 77 845 20 20</strong> avec la référence <strong>#{{ cmd.id }}</strong> pour validation immédiate.
        </div>

        <!-- Détails de livraison & mode de paiement -->
        <div class="cmd-metas">
          <div class="meta-item">
            <span class="meta-titre">📍 Livraison :</span>
            <span>{{ cmd.livraison.region }}, {{ cmd.livraison.ville }} - {{ cmd.livraison.adresse }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-titre">💳 Paiement :</span>
            <span>
              {{ cmd.paiement.methode === 'wave' ? 'Wave manuel' : 'À la livraison' }}
              ({{ cmd.paiement.statut }})
            </span>
          </div>
          <div class="meta-item">
            <span class="meta-titre">📞 Contact :</span>
            <span>{{ cmd.client.telephone }}</span>
          </div>
        </div>

        <!-- Liste des articles commandés -->
        <div class="cmd-articles">
          <h4>Articles commandés</h4>
          <div class="articles-grille">
            <div v-for="art in cmd.articles" :key="art.produitId" class="art-ligne">
              <div class="art-photo">
                <img
                  v-if="art.image"
                  :src="`/images/produits/${art.image}`"
                  :alt="art.nom"
                  @error="$event.target.style.display = 'none'"
                />
                <span v-else>📱</span>
              </div>
              <div class="art-infos">
                <p class="art-nom">{{ art.nom }}</p>
                <p class="art-details">
                  Qté : {{ art.quantite }}
                  <span v-if="art.capacite">| {{ art.capacite }}</span>
                  <span v-if="art.couleur">| {{ art.couleur.nom }}</span>
                </p>
              </div>
              <span class="art-prix">{{ formatPrix(art.sousTotal) }}</span>
            </div>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.page {
  padding-top: 36px;
  padding-bottom: 70px;
}

.entete-commandes {
  margin-bottom: 28px;
}

.entete-commandes h1 {
  font-size: 28px;
  font-weight: 800;
  color: var(--bleu-nuit);
}

.sous-titre {
  color: var(--gris-texte);
  margin-top: 4px;
}

.banniere-succes {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #e8f5e9;
  border: 1px solid #c8e6c9;
  border-radius: var(--rayon);
  padding: 18px 24px;
  margin-bottom: 28px;
  color: #1b5e20;
}

.icone-succes {
  font-size: 32px;
}

.banniere-succes h3 {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 2px;
}

.banniere-succes p {
  font-size: 14px;
}

/* Vide */
.commandes-vide {
  text-align: center;
  background: var(--gris-clair);
  border-radius: var(--rayon);
  padding: 60px 24px;
  max-width: 520px;
  margin: 40px auto;
}

.icone-vide {
  font-size: 54px;
  margin-bottom: 16px;
}

.commandes-vide h2 {
  font-size: 22px;
  margin-bottom: 8px;
  color: var(--bleu-nuit);
}

.commandes-vide p {
  color: var(--gris-texte);
  margin-bottom: 24px;
  font-size: 15px;
}

/* Liste des commandes */
.liste-commandes {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.commande-carte {
  background: var(--blanc);
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.commande-carte.recente {
  border-color: #4caf50;
  box-shadow: 0 4px 16px rgba(76, 175, 80, 0.15);
}

.cmd-entete {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--gris-bordure);
}

.cmd-id-ligne {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
}

.cmd-id {
  font-size: 18px;
  font-weight: 800;
  color: var(--bleu-nuit);
}

.badge-statut {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
}

.statut-attente {
  background: #fff3e0;
  color: #e65100;
}

.statut-preparation {
  background: var(--bleu-clair);
  color: var(--bleu);
}

.statut-succes {
  background: #e8f5e9;
  color: #2e7d32;
}

.statut-neutre {
  background: var(--gris-clair);
  color: var(--gris-texte);
}

.cmd-date {
  font-size: 13px;
  color: var(--gris-texte);
}

.cmd-total-bloc {
  text-align: right;
}

.total-label {
  display: block;
  font-size: 12px;
  color: var(--gris-texte);
}

.total-montant {
  font-size: 20px;
  font-weight: 800;
  color: var(--bleu);
}

.rappel-wave {
  background: #fff8e1;
  border: 1px solid #ffe082;
  border-radius: 8px;
  padding: 12px 16px;
  margin: 16px 0;
  font-size: 13px;
  color: #f57f17;
}

.cmd-metas {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 0;
  border-bottom: 1px solid var(--gris-bordure);
  font-size: 14px;
}

.meta-titre {
  font-weight: 600;
  color: var(--bleu-nuit);
  margin-right: 6px;
}

.cmd-articles {
  margin-top: 16px;
}

.cmd-articles h4 {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 12px;
  color: var(--bleu-nuit);
}

.articles-grille {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.art-ligne {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 12px;
  background: var(--gris-clair);
  border-radius: 8px;
}

.art-photo {
  width: 40px;
  height: 40px;
  background: white;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.art-photo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.art-infos {
  flex: 1;
}

.art-nom {
  font-size: 14px;
  font-weight: 700;
  color: var(--bleu-nuit);
}

.art-details {
  font-size: 12px;
  color: var(--gris-texte);
}

.art-prix {
  font-size: 14px;
  font-weight: 700;
  color: var(--bleu-nuit);
}

@media (max-width: 600px) {
  .cmd-entete {
    flex-direction: column;
    gap: 12px;
  }
  .cmd-total-bloc {
    text-align: left;
  }
}
</style>

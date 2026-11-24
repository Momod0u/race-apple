<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useCatalogStore } from '../stores/catalog'
import { useOrdersStore } from '../stores/orders'
import { useAuthStore } from '../stores/auth'
import { formatPrix } from '../utils/format'
import BadgeEtat from '../components/BadgeEtat.vue'

const catalog = useCatalogStore()
const ordersStore = useOrdersStore()
const auth = useAuthStore()

onMounted(() => {
  ordersStore.chargerToutesCommandes()
  catalog.chargerCatalogue()
})

// Onglet actif : 'dashboard' | 'commandes' | 'produits' | 'categories'
const ongletActif = ref('dashboard')

// --- KPI & DASHBOARD ---
const totalVentes = computed(() => {
  return ordersStore.orders.reduce((sum, cmd) => sum + (cmd.total || 0), 0)
})

const commandesEnAttenteWave = computed(() => {
  return ordersStore.orders.filter((c) => c.statut.includes('Wave en attente')).length
})

const produitsStockFaible = computed(() => {
  return catalog.produits.filter((p) => p.stock <= 3)
})

const dernieresCommandes = computed(() => {
  return ordersStore.orders.slice(0, 5)
})

// --- GESTION DES COMMANDES ---
const filtreStatutCmd = ref('tous')
const rechercheCmd = ref('')

const commandesFiltrees = computed(() => {
  return ordersStore.orders.filter((c) => {
    const matchStatut =
      filtreStatutCmd.value === 'tous' ||
      (filtreStatutCmd.value === 'wave' && c.statut.includes('Wave en attente')) ||
      (filtreStatutCmd.value === 'preparation' && c.statut.includes('préparation')) ||
      (filtreStatutCmd.value === 'livree' && c.statut.includes('Livrée'))

    const q = rechercheCmd.value.toLowerCase().trim()
    const matchRecherche =
      !q ||
      c.id.toLowerCase().includes(q) ||
      c.client.nom.toLowerCase().includes(q) ||
      c.client.prenom.toLowerCase().includes(q) ||
      c.client.telephone.includes(q)

    return matchStatut && matchRecherche
  })
})

function changerStatut(id, statut) {
  ordersStore.modifierStatut(id, statut)
}

function validerPaiementWave(id) {
  ordersStore.modifierStatut(id, 'Validée - En préparation')
}

// --- GESTION DES PRODUITS ---
const modalProduitOuverte = ref(false)
const modeEdition = ref(false)
const idProduitEnEdition = ref(null)

const produitForm = reactive({
  nom: '',
  prix: 0,
  etat: 'neuf',
  categorie: 'iPhone',
  image: 'iphone-15-pro.jpg',
  stock: 5,
  description: '',
})

const imagesDisponibles = [
  'iphone-15-pro.jpg',
  'iphone-13.jpg',
  'macbook-air-m2.jpg',
  'macbook-pro-m1.jpg',
  'airpods-pro-2.jpg',
  'apple-watch-9.jpg',
  'ipad-air.png',
  'magsafe.jpg',
]

function ouvrirAjoutProduit() {
  modeEdition.value = false
  idProduitEnEdition.value = null
  produitForm.nom = ''
  produitForm.prix = 150000
  produitForm.etat = 'neuf'
  produitForm.categorie = catalog.categories[0]?.nom || 'iPhone'
  produitForm.image = 'iphone-15-pro.jpg'
  produitForm.stock = 5
  produitForm.description = ''
  modalProduitOuverte.value = true
}

function ouvrirModifierProduit(p) {
  modeEdition.value = true
  idProduitEnEdition.value = p.id
  produitForm.nom = p.nom
  produitForm.prix = p.prix
  produitForm.etat = p.etat
  produitForm.categorie = p.categorie
  produitForm.image = p.image
  produitForm.stock = p.stock
  produitForm.description = p.description
  modalProduitOuverte.value = true
}

function enregistrerProduit() {
  if (!produitForm.nom) return

  if (modeEdition.value) {
    catalog.modifierProduit(idProduitEnEdition.value, { ...produitForm })
  } else {
    catalog.ajouterProduit({ ...produitForm })
  }
  modalProduitOuverte.value = false
}

function supprimerProduit(id) {
  if (confirm('Voulez-vous vraiment supprimer ce produit du catalogue ?')) {
    catalog.supprimerProduit(id)
  }
}

// --- GESTION DES CATÉGORIES ---
const nouvelleCatNom = ref('')
const nouvelleCatImage = ref('accessoires.jpg')

function ajouterCategorie() {
  if (!nouvelleCatNom.value.trim()) return
  catalog.ajouterCategorie({
    nom: nouvelleCatNom.value.trim(),
    image: nouvelleCatImage.value,
  })
  nouvelleCatNom.value = ''
}

function supprimerCategorie(id) {
  if (confirm('Supprimer cette catégorie ?')) {
    catalog.supprimerCategorie(id)
  }
}
</script>

<template>
  <div class="admin-wrapper container">
    <!-- En-tête Administration -->
    <header class="admin-entete">
      <div>
        <h1>Espace Administration</h1>
        <p class="admin-sub">Gestion complète de la plateforme Race Apple</p>
      </div>

      <div class="admin-nav-onglets">
        <button
          type="button"
          :class="{ actif: ongletActif === 'dashboard' }"
          @click="ongletActif = 'dashboard'"
        >
          📊 Tableau de bord
        </button>
        <button
          type="button"
          :class="{ actif: ongletActif === 'commandes' }"
          @click="ongletActif = 'commandes'"
        >
          📦 Commandes ({{ ordersStore.orders.length }})
        </button>
        <button
          type="button"
          :class="{ actif: ongletActif === 'produits' }"
          @click="ongletActif = 'produits'"
        >
          📱 Produits ({{ catalog.produits.length }})
        </button>
        <button
          type="button"
          :class="{ actif: ongletActif === 'categories' }"
          @click="ongletActif = 'categories'"
        >
          🏷️ Catégories ({{ catalog.categories.length }})
        </button>
      </div>
    </header>

    <!-- 1. VUE TABLEAU DE BORD -->
    <section v-if="ongletActif === 'dashboard'" class="section-admin">
      <div class="kpi-grille">
        <div class="kpi-carte">
          <span class="kpi-icone">💰</span>
          <div>
            <span class="kpi-label">Chiffre d'affaires total</span>
            <p class="kpi-valeur">{{ formatPrix(totalVentes) }}</p>
          </div>
        </div>

        <div class="kpi-carte">
          <span class="kpi-icone">📦</span>
          <div>
            <span class="kpi-label">Commandes passées</span>
            <p class="kpi-valeur">{{ ordersStore.orders.length }}</p>
          </div>
        </div>

        <div class="kpi-carte" :class="{ alerte: commandesEnAttenteWave > 0 }">
          <span class="kpi-icone">🌊</span>
          <div>
            <span class="kpi-label">En attente Wave</span>
            <p class="kpi-valeur">{{ commandesEnAttenteWave }}</p>
          </div>
        </div>

        <div class="kpi-carte">
          <span class="kpi-icone">⚠️</span>
          <div>
            <span class="kpi-label">Stock faible (≤ 3)</span>
            <p class="kpi-valeur">{{ produitsStockFaible.length }}</p>
          </div>
        </div>
      </div>

      <!-- Dernières commandes rapides -->
      <div class="panneau-admin">
        <div class="panneau-titre-barre">
          <h2>Commandes récentes</h2>
          <button type="button" class="btn btn-outline btn-sm" @click="ongletActif = 'commandes'">
            Voir toutes les commandes →
          </button>
        </div>

        <div v-if="ordersStore.orders.length === 0" class="vide-texte">
          Aucune commande enregistrée pour l'instant.
        </div>

        <div v-else class="table-container">
          <table class="table-admin">
            <thead>
              <tr>
                <th>N° Commande</th>
                <th>Client</th>
                <th>Téléphone</th>
                <th>Montant</th>
                <th>Paiement</th>
                <th>Statut</th>
                <th>Action rapide</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in dernieresCommandes" :key="c.id">
                <td><strong>#{{ c.id }}</strong></td>
                <td>{{ c.client.prenom }} {{ c.client.nom }}</td>
                <td>{{ c.client.telephone }}</td>
                <td><strong>{{ formatPrix(c.total) }}</strong></td>
                <td>
                  <span class="badge-paiement" :class="c.paiement.methode">
                    {{ c.paiement.methode === 'wave' ? 'Wave' : 'Livraison' }}
                  </span>
                </td>
                <td>
                  <span class="badge-statut-tab" :class="{ attente: c.statut.includes('attente') }">
                    {{ c.statut }}
                  </span>
                </td>
                <td>
                  <button
                    v-if="c.statut.includes('Wave en attente')"
                    type="button"
                    class="btn-valider-wave"
                    @click="validerPaiementWave(c.id)"
                  >
                    ✓ Valider Wave
                  </button>
                  <span v-else class="texte-ok">Géré</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 2. VUE COMMANDES -->
    <section v-if="ongletActif === 'commandes'" class="section-admin">
      <div class="filtres-barre">
        <input
          v-model="rechercheCmd"
          type="search"
          placeholder="Rechercher par N°, nom, téléphone..."
          class="champ-recherche-admin"
        />

        <div class="boutons-filtres">
          <button
            type="button"
            :class="{ actif: filtreStatutCmd === 'tous' }"
            @click="filtreStatutCmd = 'tous'"
          >
            Toutes
          </button>
          <button
            type="button"
            :class="{ actif: filtreStatutCmd === 'wave' }"
            @click="filtreStatutCmd = 'wave'"
          >
            En attente Wave
          </button>
          <button
            type="button"
            :class="{ actif: filtreStatutCmd === 'preparation' }"
            @click="filtreStatutCmd = 'preparation'"
          >
            En préparation
          </button>
          <button
            type="button"
            :class="{ actif: filtreStatutCmd === 'livree' }"
            @click="filtreStatutCmd = 'livree'"
          >
            Livrées
          </button>
        </div>
      </div>

      <div class="panneau-admin">
        <div v-if="commandesFiltrees.length === 0" class="vide-texte">
          Aucune commande ne correspond aux critères.
        </div>

        <div v-else class="table-container">
          <table class="table-admin">
            <thead>
              <tr>
                <th>N°</th>
                <th>Client & Contact</th>
                <th>Région & Adresse</th>
                <th>Articles</th>
                <th>Total</th>
                <th>Paiement</th>
                <th>Statut</th>
                <th>Modifier statut</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in commandesFiltrees" :key="c.id">
                <td><strong>#{{ c.id }}</strong></td>
                <td>
                  <div>{{ c.client.prenom }} {{ c.client.nom }}</div>
                  <small class="gris">{{ c.client.telephone }}</small>
                </td>
                <td>
                  <div><strong>{{ c.livraison.region }}</strong></div>
                  <small class="gris">{{ c.livraison.adresse }}</small>
                </td>
                <td>
                  <ul class="liste-mini-art">
                    <li v-for="a in c.articles" :key="a.produitId">
                      {{ a.quantite }}x {{ a.nom }} ({{ a.capacite || '' }})
                    </li>
                  </ul>
                </td>
                <td><strong>{{ formatPrix(c.total) }}</strong></td>
                <td>
                  <span class="badge-paiement" :class="c.paiement.methode">
                    {{ c.paiement.methode === 'wave' ? 'Wave' : 'Livraison' }}
                  </span>
                </td>
                <td>
                  <span class="badge-statut-tab" :class="{ attente: c.statut.includes('attente') }">
                    {{ c.statut }}
                  </span>
                </td>
                <td>
                  <select
                    :value="c.statut"
                    class="select-statut"
                    @change="changerStatut(c.id, $event.target.value)"
                  >
                    <option value="Paiement Wave en attente">Paiement Wave en attente</option>
                    <option value="Validée - En préparation">Validée - En préparation</option>
                    <option value="En cours de livraison">En cours de livraison</option>
                    <option value="Livrée">Livrée</option>
                    <option value="Annulée">Annulée</option>
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 3. VUE PRODUITS -->
    <section v-if="ongletActif === 'produits'" class="section-admin">
      <div class="actions-haut-barre">
        <h2>Catalogue des produits ({{ catalog.produits.length }})</h2>
        <button type="button" class="btn btn-primary" @click="ouvrirAjoutProduit">
          + Ajouter un nouveau produit
        </button>
      </div>

      <div class="panneau-admin">
        <div class="table-container">
          <table class="table-admin">
            <thead>
              <tr>
                <th>Visuel</th>
                <th>Nom du produit</th>
                <th>Catégorie</th>
                <th>État</th>
                <th>Prix (FCFA)</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in catalog.produits" :key="p.id">
                <td>
                  <img
                    :src="`/images/produits/${p.image}`"
                    :alt="p.nom"
                    class="admin-thumb"
                    @error="$event.target.style.display = 'none'"
                  />
                </td>
                <td><strong>{{ p.nom }}</strong></td>
                <td>{{ p.categorie }}</td>
                <td><BadgeEtat :etat="p.etat" /></td>
                <td><strong>{{ formatPrix(p.prix) }}</strong></td>
                <td>
                  <span class="badge-stock" :class="{ bas: p.stock <= 3 }">
                    {{ p.stock }} en stock
                  </span>
                </td>
                <td>
                  <div class="btn-groupe-action">
                    <button type="button" class="btn-action edit" @click="ouvrirModifierProduit(p)">
                      Modifier
                    </button>
                    <button type="button" class="btn-action delete" @click="supprimerProduit(p.id)">
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- 4. VUE CATÉGORIES -->
    <section v-if="ongletActif === 'categories'" class="section-admin">
      <div class="categories-layout">
        <div class="panneau-admin">
          <h2>Ajouter une catégorie</h2>
          <form class="cat-form" @submit.prevent="ajouterCategorie">
            <div class="champ">
              <label>Nom de la catégorie</label>
              <input v-model="nouvelleCatNom" type="text" placeholder="Ex : Accessoires MagSafe" required />
            </div>
            <div class="champ">
              <label>Image associée</label>
              <select v-model="nouvelleCatImage">
                <option value="iphone.jpg">iPhone</option>
                <option value="macbook.jpg">MacBook</option>
                <option value="airpods.jpg">AirPods</option>
                <option value="apple-watch.jpg">Apple Watch</option>
                <option value="ipad.png">iPad</option>
                <option value="accessoires.jpg">Accessoires</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary">Ajouter la catégorie</button>
          </form>
        </div>

        <div class="panneau-admin">
          <h2>Catégories existantes</h2>
          <div class="grille-cat-admin">
            <div v-for="c in catalog.categories" :key="c.id" class="cat-carte-admin">
              <img :src="`/images/categories/${c.image}`" :alt="c.nom" class="cat-thumb" />
              <div class="cat-infos">
                <strong>{{ c.nom }}</strong>
                <button type="button" class="btn-action delete" @click="supprimerCategorie(c.id)">
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- MODAL AJOUT / MODIFICATION DE PRODUIT -->
    <div v-if="modalProduitOuverte" class="modal-overlay">
      <div class="modal-carte">
        <div class="modal-header">
          <h3>{{ modeEdition ? 'Modifier le produit' : 'Ajouter un nouveau produit' }}</h3>
          <button type="button" class="btn-fermer" @click="modalProduitOuverte = false">✕</button>
        </div>

        <form @submit.prevent="enregistrerProduit">
          <div class="champs-grille">
            <div class="champ">
              <label>Nom du produit *</label>
              <input v-model="produitForm.nom" type="text" placeholder="Ex : iPhone 16 Pro Max" required />
            </div>

            <div class="champ">
              <label>Prix de base (FCFA) *</label>
              <input v-model.number="produitForm.prix" type="number" min="0" step="1000" required />
            </div>
          </div>

          <div class="champs-grille">
            <div class="champ">
              <label>Catégorie *</label>
              <select v-model="produitForm.categorie">
                <option v-for="c in catalog.categories" :key="c.id" :value="c.nom">{{ c.nom }}</option>
              </select>
            </div>

            <div class="champ">
              <label>État *</label>
              <select v-model="produitForm.etat">
                <option value="neuf">Neuf</option>
                <option value="occasion">Occasion</option>
              </select>
            </div>
          </div>

          <div class="champs-grille">
            <div class="champ">
              <label>Quantité en stock *</label>
              <input v-model.number="produitForm.stock" type="number" min="0" required />
            </div>

            <div class="champ">
              <label>Image du produit</label>
              <select v-model="produitForm.image">
                <option v-for="img in imagesDisponibles" :key="img" :value="img">{{ img }}</option>
              </select>
            </div>
          </div>

          <div class="champ">
            <label>Description détaillée</label>
            <textarea
              v-model="produitForm.description"
              rows="3"
              placeholder="Description des caractéristiques, état de la batterie, accessoires..."
            ></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-outline" @click="modalProduitOuverte = false">
              Annuler
            </button>
            <button type="submit" class="btn btn-primary">
              {{ modeEdition ? 'Mettre à jour' : 'Ajouter au catalogue' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-wrapper {
  padding-top: 32px;
  padding-bottom: 70px;
}

.admin-entete {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 30px;
  border-bottom: 1px solid var(--gris-bordure);
  padding-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.admin-entete h1 {
  font-size: 28px;
  font-weight: 800;
  color: var(--bleu-nuit);
}

.admin-sub {
  color: var(--gris-texte);
  font-size: 14px;
}

.admin-nav-onglets {
  display: flex;
  background: var(--gris-clair);
  padding: 4px;
  border-radius: var(--rayon);
  gap: 4px;
  flex-wrap: wrap;
}

.admin-nav-onglets button {
  background: transparent;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--gris-texte);
  cursor: pointer;
  transition: all 0.2s;
}

.admin-nav-onglets button.actif {
  background: var(--blanc);
  color: var(--bleu);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

/* KPI */
.kpi-grille {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.kpi-carte {
  background: var(--blanc);
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.kpi-carte.alerte {
  border-color: #ff9800;
  background: #fff8e1;
}

.kpi-icone {
  font-size: 32px;
}

.kpi-label {
  font-size: 12px;
  color: var(--gris-texte);
  text-transform: uppercase;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.kpi-valeur {
  font-size: 22px;
  font-weight: 800;
  color: var(--bleu-nuit);
}

/* Panneaux & Tables */
.panneau-admin {
  background: var(--blanc);
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.panneau-titre-barre,
.actions-haut-barre {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-container {
  overflow-x: auto;
}

.table-admin {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 14px;
}

.table-admin th {
  background: var(--gris-clair);
  padding: 12px 14px;
  color: var(--gris-texte);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  border-bottom: 1px solid var(--gris-bordure);
}

.table-admin td {
  padding: 12px 14px;
  border-bottom: 1px solid var(--gris-bordure);
  vertical-align: middle;
}

.admin-thumb {
  width: 44px;
  height: 44px;
  object-fit: contain;
  background: var(--gris-clair);
  border-radius: 6px;
  padding: 2px;
}

.badge-paiement {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  text-transform: uppercase;
}

.badge-paiement.wave {
  background: #e1f5fe;
  color: #0288d1;
}

.badge-paiement.livraison {
  background: #e8f5e9;
  color: #2e7d32;
}

.badge-statut-tab {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  background: var(--gris-clair);
}

.badge-statut-tab.attente {
  background: #fff3e0;
  color: #e65100;
  font-weight: 700;
}

.btn-valider-wave {
  background: #00c853;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.btn-valider-wave:hover {
  background: #009624;
}

.select-statut {
  padding: 6px 8px;
  font-size: 12px;
  border: 1px solid var(--gris-bordure);
  border-radius: 6px;
  background: var(--gris-clair);
}

.liste-mini-art {
  font-size: 12px;
  color: var(--gris-texte);
}

.badge-stock {
  font-weight: 600;
  font-size: 12px;
  color: #2e7d32;
}

.badge-stock.bas {
  color: #d32f2f;
  font-weight: 700;
}

.btn-groupe-action {
  display: flex;
  gap: 8px;
}

.btn-action {
  border: none;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.btn-action.edit {
  background: var(--bleu-clair);
  color: var(--bleu);
}

.btn-action.delete {
  background: #ffebee;
  color: #c62828;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}

.modal-carte {
  background: var(--blanc);
  border-radius: var(--rayon);
  width: 100%;
  max-width: 580px;
  padding: 28px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.btn-fermer {
  background: transparent;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: var(--gris-texte);
}

.champs-grille {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.champ {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.champ label {
  font-size: 12px;
  font-weight: 700;
  color: var(--bleu-nuit);
}

.champ input,
.champ select,
.champ textarea {
  padding: 10px 12px;
  border: 1px solid var(--gris-bordure);
  border-radius: 8px;
  font-size: 14px;
  background: var(--gris-clair);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}

/* Catégories Layout */
.categories-layout {
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 24px;
}

.grille-cat-admin {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 14px;
  margin-top: 14px;
}

.cat-carte-admin {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--gris-clair);
  padding: 10px;
  border-radius: 8px;
}

.cat-thumb {
  width: 44px;
  height: 44px;
  object-fit: contain;
}

.cat-infos {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filtres-barre {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.champ-recherche-admin {
  flex: 1;
  min-width: 250px;
  padding: 10px 14px;
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
}

.boutons-filtres {
  display: flex;
  gap: 8px;
}

.boutons-filtres button {
  background: var(--blanc);
  border: 1px solid var(--gris-bordure);
  padding: 8px 14px;
  border-radius: var(--rayon);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.boutons-filtres button.actif {
  background: var(--bleu);
  color: var(--blanc);
  border-color: var(--bleu);
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.gris {
  color: var(--gris-texte);
}

.texte-ok {
  color: #2e7d32;
  font-size: 12px;
  font-weight: 600;
}
</style>

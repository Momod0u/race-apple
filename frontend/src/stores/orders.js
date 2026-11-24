import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref([])
  const chargement = ref(false)

  // Création d'une commande via l'API PostgreSQL
  async function passerCommande({ client, livraison, methodePaiement, articles, total }) {
    try {
      const payload = {
        client,
        livraison,
        methodePaiement,
        articles: articles.map((a) => ({
          produitId: a.produitId,
          nom: a.nom,
          image: a.image,
          couleur: a.couleur,
          capacite: a.capacite,
          prix: a.prix,
          quantite: a.quantite,
        })),
        total,
      }

      const res = await api.post('/commandes', payload)
      const nouvelle = res.data.commande
      orders.value.unshift(nouvelle)
      return nouvelle
    } catch (e) {
      const msg = e.response?.data?.message || "Erreur lors de l'enregistrement de la commande."
      throw new Error(msg)
    }
  }

  // Charge les commandes de l'utilisateur connecté depuis l'API
  async function chargerMesCommandes() {
    chargement.value = true
    try {
      const res = await api.get('/commandes/mes-commandes')
      orders.value = res.data
    } catch (e) {
      console.warn('Impossible de charger les commandes :', e.message)
    } finally {
      chargement.value = false
    }
  }

  // Charge TOUTES les commandes (Admin) depuis l'API
  async function chargerToutesCommandes() {
    chargement.value = true
    try {
      const res = await api.get('/commandes')
      orders.value = res.data
    } catch (e) {
      console.warn('Impossible de charger toutes les commandes :', e.message)
    } finally {
      chargement.value = false
    }
  }

  // Met à jour le statut d'une commande (Admin) avec gestion du stock PostgreSQL
  async function modifierStatut(idCommande, nouveauStatut) {
    try {
      const res = await api.put(`/commandes/${idCommande}/statut`, {
        statut: nouveauStatut,
      })

      const index = orders.value.findIndex((o) => o.id === idCommande)
      if (index !== -1) {
        orders.value[index] = { ...orders.value[index], ...res.data.commande }
      }
      return res.data.commande
    } catch (e) {
      const msg = e.response?.data?.message || 'Erreur lors de la mise à jour du statut.'
      throw new Error(msg)
    }
  }

  function getCommandesUtilisateur() {
    return orders.value
  }

  function getCommandeParId(id) {
    return orders.value.find((o) => o.id === id)
  }

  return {
    orders,
    chargement,
    passerCommande,
    chargerMesCommandes,
    chargerToutesCommandes,
    modifierStatut,
    getCommandesUtilisateur,
    getCommandeParId,
  }
})

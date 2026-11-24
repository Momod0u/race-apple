import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  // initialisation depuis le localStorage pour conserver les articles
  const savedCart = localStorage.getItem('race_apple_cart')
  const items = ref(savedCart ? JSON.parse(savedCart) : [])

  function sauvegarder() {
    localStorage.setItem('race_apple_cart', JSON.stringify(items.value))
  }

  // nombre total d'articles dans le panier
  const nombreArticles = computed(() => {
    return items.value.reduce((total, item) => total + item.quantite, 0)
  })

  // montant total calculé en FCFA
  const totalPrix = computed(() => {
    return items.value.reduce((total, item) => total + item.prix * item.quantite, 0)
  })

  // identifiant unique composé du produit, de sa couleur et de sa capacité
  function genererCle(produitId, couleur, capacite) {
    const codeCouleur = couleur?.nom || 'defaut'
    const labelCapacite = capacite?.label || 'defaut'
    return `${produitId}-${codeCouleur}-${labelCapacite}`
  }

  // ajoute un article au panier ou augmente sa quantité s'il existe déjà
  function ajouterArticle({ produit, couleur, capacite, quantite, prix }) {
    const cle = genererCle(produit.id, couleur, capacite)
    const existant = items.value.find((i) => i.id === cle)
    const stockDispo = produit.stock || 99

    if (existant) {
      const nouvelleQuantite = existant.quantite + quantite
      existant.quantite = Math.min(nouvelleQuantite, stockDispo)
    } else {
      items.value.push({
        id: cle,
        produitId: produit.id,
        nom: produit.nom,
        image: produit.image,
        etat: produit.etat,
        categorie: produit.categorie,
        couleur: couleur ? { nom: couleur.nom, code: couleur.code } : null,
        capacite: capacite ? capacite.label : null,
        prix: prix,
        quantite: Math.min(quantite, stockDispo),
        stockMax: stockDispo,
      })
    }

    sauvegarder()
  }

  // met à jour la quantité d'un article
  function modifierQuantite(itemId, nouvelleQuantite) {
    const item = items.value.find((i) => i.id === itemId)
    if (!item) return

    if (nouvelleQuantite <= 0) {
      supprimerArticle(itemId)
    } else {
      item.quantite = Math.min(nouvelleQuantite, item.stockMax || 99)
      sauvegarder()
    }
  }

  // retire un article du panier
  function supprimerArticle(itemId) {
    items.value = items.value.filter((i) => i.id !== itemId)
    sauvegarder()
  }

  // vide l'ensemble du panier
  function viderPanier() {
    items.value = []
    sauvegarder()
  }

  return {
    items,
    nombreArticles,
    totalPrix,
    ajouterArticle,
    modifierQuantite,
    supprimerArticle,
    viderPanier,
  }
})

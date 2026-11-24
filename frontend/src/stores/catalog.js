import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'
import { categories as initialCategories, produits as initialProduits } from '../services/donnees'

export const useCatalogStore = defineStore('catalog', () => {
  const produits = ref([...initialProduits])
  const categories = ref([...initialCategories])
  const chargement = ref(false)
  const erreur = ref('')

  // Charge les données fraîches depuis l'API PostgreSQL
  async function chargerCatalogue() {
    chargement.value = true
    erreur.value = ''
    try {
      const [resCat, resProd] = await Promise.all([
        api.get('/categories'),
        api.get('/produits'),
      ])

      if (Array.isArray(resCat.data)) categories.value = resCat.data
      if (Array.isArray(resProd.data)) produits.value = resProd.data
    } catch (e) {
      console.warn('API non joignable, utilisation des données de secours :', e.message)
      erreur.value = 'Mode hors-ligne ou serveur indisponible.'
    } finally {
      chargement.value = false
    }
  }

  function getProduitParId(id) {
    return produits.value.find((p) => String(p.id) === String(id))
  }

  // Ajout d'un produit en base (Admin)
  async function ajouterProduit(nouveau) {
    try {
      const res = await api.post('/produits', nouveau)
      produits.value.unshift(res.data)
      return res.data
    } catch (e) {
      const msg = e.response?.data?.message || "Erreur lors de l'ajout du produit."
      throw new Error(msg)
    }
  }

  // Modification d'un produit en base (Admin)
  async function modifierProduit(id, donnees) {
    try {
      const res = await api.put(`/produits/${id}`, donnees)
      const index = produits.value.findIndex((p) => String(p.id) === String(id))
      if (index !== -1) {
        produits.value[index] = res.data
      }
      return res.data
    } catch (e) {
      const msg = e.response?.data?.message || 'Erreur lors de la modification du produit.'
      throw new Error(msg)
    }
  }

  // Suppression d'un produit en base (Admin)
  async function supprimerProduit(id) {
    try {
      await api.delete(`/produits/${id}`)
      produits.value = produits.value.filter((p) => String(p.id) !== String(id))
    } catch (e) {
      const msg = e.response?.data?.message || 'Erreur lors de la suppression.'
      throw new Error(msg)
    }
  }

  // Ajout d'une catégorie (Admin)
  async function ajouterCategorie({ nom, image }) {
    try {
      const res = await api.post('/categories', { nom, image })
      categories.value.push(res.data)
      return res.data
    } catch (e) {
      const msg = e.response?.data?.message || "Erreur lors de l'ajout de la catégorie."
      throw new Error(msg)
    }
  }

  // Suppression d'une catégorie (Admin)
  async function supprimerCategorie(id) {
    try {
      await api.delete(`/categories/${id}`)
      categories.value = categories.value.filter((c) => String(c.id) !== String(id))
    } catch (e) {
      const msg = e.response?.data?.message || 'Erreur lors de la suppression.'
      throw new Error(msg)
    }
  }

  // Upload d'image produit vers backend/uploads/
  async function uploadImage(fichier) {
    const formData = new FormData()
    formData.append('image', fichier)

    const res = await api.post('/produits/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return res.data // { filename, url }
  }

  return {
    produits,
    categories,
    chargement,
    erreur,
    chargerCatalogue,
    getProduitParId,
    ajouterProduit,
    modifierProduit,
    supprimerProduit,
    ajouterCategorie,
    supprimerCategorie,
    uploadImage,
  }
})

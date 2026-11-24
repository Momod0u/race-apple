import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const savedUser = localStorage.getItem('race_apple_user')
  const user = ref(savedUser ? JSON.parse(savedUser) : null)
  const token = ref(localStorage.getItem('race_apple_token') || null)

  const estConnecte = computed(() => !!user.value && !!token.value)
  const estAdmin = computed(() => user.value?.role === 'admin')
  const nomAffiche = computed(() => {
    if (!user.value) return ''
    return user.value.prenom || user.value.email.split('@')[0]
  })

  // Connexion via l'API Express + PostgreSQL
  async function connexion(email, motDePasse) {
    try {
      const response = await api.post('/auth/connexion', {
        email: email.trim(),
        motDePasse,
      })

      const data = response.data
      user.value = data.user
      token.value = data.token

      localStorage.setItem('race_apple_user', JSON.stringify(data.user))
      localStorage.setItem('race_apple_token', data.token)

      return data.user
    } catch (error) {
      const msg = error.response?.data?.message || 'Identifiants incorrects ou serveur indisponible.'
      throw new Error(msg)
    }
  }

  // Inscription via l'API Express + PostgreSQL
  async function inscription({ prenom, nom, email, telephone, motDePasse }) {
    try {
      const response = await api.post('/auth/inscription', {
        prenom,
        nom,
        email,
        telephone,
        motDePasse,
      })

      const data = response.data
      user.value = data.user
      token.value = data.token

      localStorage.setItem('race_apple_user', JSON.stringify(data.user))
      localStorage.setItem('race_apple_token', data.token)

      return data.user
    } catch (error) {
      const msg = error.response?.data?.message || "Erreur lors de l'inscription."
      throw new Error(msg)
    }
  }

  // Synchronisation du profil avec le serveur
  async function verifierSession() {
    if (!token.value) return
    try {
      const res = await api.get('/auth/profil')
      user.value = res.data
      localStorage.setItem('race_apple_user', JSON.stringify(res.data))
    } catch (e) {
      deconnexion()
    }
  }

  // Déconnexion
  function deconnexion() {
    user.value = null
    token.value = null
    localStorage.removeItem('race_apple_user')
    localStorage.removeItem('race_apple_token')
  }

  return {
    user,
    token,
    estConnecte,
    estAdmin,
    nomAffiche,
    connexion,
    inscription,
    verifierSession,
    deconnexion,
  }
})

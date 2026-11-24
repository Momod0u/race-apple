<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

// Onglet actif : 'connexion' ou 'inscription'
const mode = ref('connexion')

// Formulaire de connexion
const loginForm = reactive({
  email: '',
  motDePasse: '',
})

// Formulaire d'inscription
const registerForm = reactive({
  prenom: '',
  nom: '',
  email: '',
  telephone: '',
  motDePasse: '',
  confirmation: '',
})

const erreur = ref('')
const succes = ref('')
const chargement = ref(false)

function basculerMode(nouveauMode) {
  mode.value = nouveauMode
  erreur.value = ''
  succes.value = ''
}

function apresConnexion() {
  const destination = route.query.redirect || '/'
  router.push(destination)
}

function soumettreConnexion() {
  erreur.value = ''
  succes.value = ''

  if (!loginForm.email || !loginForm.motDePasse) {
    erreur.value = 'Veuillez renseigner votre email et votre mot de passe.'
    return
  }

  chargement.value = true
  try {
    auth.connexion(loginForm.email, loginForm.motDePasse)
    succes.value = 'Connexion réussie ! Redirection...'
    setTimeout(apresConnexion, 800)
  } catch (err) {
    erreur.value = err.message || 'Erreur lors de la connexion.'
  } finally {
    chargement.value = false
  }
}

function soumettreInscription() {
  erreur.value = ''
  succes.value = ''

  if (
    !registerForm.prenom ||
    !registerForm.nom ||
    !registerForm.email ||
    !registerForm.telephone ||
    !registerForm.motDePasse
  ) {
    erreur.value = 'Veuillez remplir tous les champs.'
    return
  }

  if (registerForm.motDePasse.length < 6) {
    erreur.value = 'Le mot de passe doit comporter au moins 6 caractères.'
    return
  }

  if (registerForm.motDePasse !== registerForm.confirmation) {
    erreur.value = 'Les mots de passe ne correspondent pas.'
    return
  }

  chargement.value = true
  try {
    auth.inscription({
      prenom: registerForm.prenom,
      nom: registerForm.nom,
      email: registerForm.email,
      telephone: registerForm.telephone,
      motDePasse: registerForm.motDePasse,
    })
    succes.value = 'Compte créé avec succès ! Redirection...'
    setTimeout(apresConnexion, 800)
  } catch (err) {
    erreur.value = err.message || "Erreur lors de l'inscription."
  } finally {
    chargement.value = false
  }
}
</script>

<template>
  <section class="container page auth-page">
    <!-- Si l'utilisateur est déjà connecté -->
    <div v-if="auth.estConnecte" class="auth-carte deja-connecte">
      <div class="avatar-connecte">👤</div>
      <h2>Vous êtes déjà connecté</h2>
      <p class="identite">
        Connecté en tant que <strong>{{ auth.user.prenom }} {{ auth.user.nom }}</strong> ({{ auth.user.email }})
      </p>
      <span v-if="auth.estAdmin" class="badge-admin">Compte Administrateur</span>

      <div class="actions-connecte">
        <RouterLink to="/boutique" class="btn btn-primary">
          Aller à la boutique
        </RouterLink>
        <button type="button" class="btn btn-outline" @click="auth.deconnexion">
          Se déconnecter
        </button>
      </div>
    </div>

    <!-- Carte principale de connexion / inscription -->
    <div v-else class="auth-carte">
      <!-- Onglets -->
      <div class="auth-onglets">
        <button
          type="button"
          :class="{ actif: mode === 'connexion' }"
          @click="basculerMode('connexion')"
        >
          Connexion
        </button>
        <button
          type="button"
          :class="{ actif: mode === 'inscription' }"
          @click="basculerMode('inscription')"
        >
          Créer un compte
        </button>
      </div>

      <!-- Messages alertes -->
      <div v-if="erreur" class="alerte alerte-erreur">{{ erreur }}</div>
      <div v-if="succes" class="alerte alerte-succes">{{ succes }}</div>

      <!-- Formulaire Connexion -->
      <form v-if="mode === 'connexion'" @submit.prevent="soumettreConnexion">
        <div class="champ">
          <label for="login-email">Adresse email</label>
          <input
            id="login-email"
            v-model="loginForm.email"
            type="email"
            placeholder="exemple@raceapple.sn"
            required
            autocomplete="email"
          />
        </div>

        <div class="champ">
          <label for="login-password">Mot de passe</label>
          <input
            id="login-password"
            v-model="loginForm.motDePasse"
            type="password"
            placeholder="Votre mot de passe"
            required
            autocomplete="current-password"
          />
        </div>

        <button type="submit" class="btn btn-primary btn-soumettre" :disabled="chargement">
          {{ chargement ? 'Connexion...' : 'Se connecter' }}
        </button>
      </form>

      <!-- Formulaire Inscription -->
      <form v-else @submit.prevent="soumettreInscription">
        <div class="grille-nom">
          <div class="champ">
            <label for="reg-prenom">Prénom</label>
            <input
              id="reg-prenom"
              v-model="registerForm.prenom"
              type="text"
              placeholder="Moussa"
              required
            />
          </div>
          <div class="champ">
            <label for="reg-nom">Nom</label>
            <input
              id="reg-nom"
              v-model="registerForm.nom"
              type="text"
              placeholder="Diop"
              required
            />
          </div>
        </div>

        <div class="champ">
          <label for="reg-email">Adresse email</label>
          <input
            id="reg-email"
            v-model="registerForm.email"
            type="email"
            placeholder="moussa@exemple.sn"
            required
            autocomplete="email"
          />
        </div>

        <div class="champ">
          <label for="reg-tel">Numéro de téléphone (Sénégal)</label>
          <input
            id="reg-tel"
            v-model="registerForm.telephone"
            type="tel"
            placeholder="+221 77 123 45 67"
            required
          />
        </div>

        <div class="champ">
          <label for="reg-mdp">Mot de passe (6 caractères minimum)</label>
          <input
            id="reg-mdp"
            v-model="registerForm.motDePasse"
            type="password"
            placeholder="••••••••"
            required
            minlength="6"
            autocomplete="new-password"
          />
        </div>

        <div class="champ">
          <label for="reg-conf">Confirmer le mot de passe</label>
          <input
            id="reg-conf"
            v-model="registerForm.confirmation"
            type="password"
            placeholder="••••••••"
            required
            minlength="6"
            autocomplete="new-password"
          />
        </div>

        <button type="submit" class="btn btn-primary btn-soumettre" :disabled="chargement">
          {{ chargement ? 'Création en cours...' : 'Créer mon compte' }}
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.auth-page {
  padding-top: 50px;
  padding-bottom: 80px;
  display: flex;
  justify-content: center;
}

.auth-carte {
  width: 100%;
  max-width: 480px;
  background: var(--blanc);
  border: 1px solid var(--gris-bordure);
  border-radius: var(--rayon);
  box-shadow: var(--ombre);
  padding: 32px 36px;
}

/* Onglets Connexion / Inscription */
.auth-onglets {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: var(--gris-clair);
  border-radius: 10px;
  padding: 4px;
  margin-bottom: 24px;
}

.auth-onglets button {
  background: transparent;
  border: none;
  padding: 10px 14px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 8px;
  color: var(--gris-texte);
  cursor: pointer;
  transition: all 0.2s;
}

.auth-onglets button.actif {
  background: var(--blanc);
  color: var(--bleu-nuit);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

/* Alertes */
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

.alerte-succes {
  background: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #c8e6c9;
}

/* Formulaires */
form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.grille-nom {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.champ {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.champ label {
  font-size: 13px;
  font-weight: 600;
  color: var(--bleu-nuit);
}

.champ input {
  padding: 12px 14px;
  border: 1px solid var(--gris-bordure);
  border-radius: 8px;
  background: var(--gris-clair);
  outline: none;
  font-size: 14px;
  transition: border-color 0.2s, background 0.2s;
}

.champ input:focus {
  border-color: var(--bleu);
  background: var(--blanc);
}

.btn-soumettre {
  width: 100%;
  padding: 14px;
  font-size: 16px;
  margin-top: 6px;
}

/* Déjà connecté */
.deja-connecte {
  text-align: center;
  padding: 40px 30px;
}

.avatar-connecte {
  font-size: 48px;
  margin-bottom: 12px;
}

.deja-connecte h2 {
  font-size: 22px;
  color: var(--bleu-nuit);
  margin-bottom: 10px;
}

.identite {
  color: var(--gris-texte);
  margin-bottom: 16px;
  font-size: 15px;
}

.badge-admin {
  display: inline-block;
  background: #ede7f6;
  color: #512da8;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 999px;
  margin-bottom: 24px;
}

.actions-connecte {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}
</style>

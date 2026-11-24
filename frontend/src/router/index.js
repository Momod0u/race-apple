import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ShopView from '../views/ShopView.vue'
import ProductView from '../views/ProductView.vue'
import CartView from '../views/CartView.vue'
import LoginView from '../views/LoginView.vue'
import CheckoutView from '../views/CheckoutView.vue'
import OrdersView from '../views/OrdersView.vue'
import AdminView from '../views/AdminView.vue'
import { useAuthStore } from '../stores/auth'

// chaque route associe une URL à une page
const routes = [
  { path: '/', name: 'accueil', component: HomeView },
  { path: '/boutique', name: 'boutique', component: ShopView },
  { path: '/produit/:id', name: 'produit', component: ProductView },
  { path: '/panier', name: 'panier', component: CartView },
  { path: '/connexion', name: 'connexion', component: LoginView },
  { path: '/commande', name: 'commande', component: CheckoutView, meta: { requiresAuth: true } },
  { path: '/mes-commandes', name: 'mes-commandes', component: OrdersView, meta: { requiresAuth: true } },
  { path: '/admin', name: 'admin', component: AdminView, meta: { requiresAuth: true, requiresAdmin: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // remonte en haut de la page à chaque changement de page
  scrollBehavior() {
    return { top: 0 }
  },
})

// Protection des pages avec vérification d'authentification et de rôle
router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.estConnecte) {
    // Redirection vers la page de connexion avec mémorisation de la cible
    next({ path: '/connexion', query: { redirect: to.fullPath } })
  } else if (to.meta.requiresAdmin && !auth.estAdmin) {
    // Redirection si l'accès nécessite le rôle administrateur
    next({ path: '/' })
  } else {
    next()
  }
})

export default router

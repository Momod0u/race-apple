<template>
  <footer class="footer">
    <div class="container contenu">
      <div>
        <p class="logo">Race <span>Apple</span></p>
        <p class="texte">Produits Apple neufs et d'occasion, livrés partout au Sénégal.</p>
      </div>

      <ul class="liens">
        <li><RouterLink to="/">Accueil</RouterLink></li>
        <li><RouterLink to="/boutique">Boutique</RouterLink></li>
        <li><RouterLink to="/panier">Panier</RouterLink></li>
      </ul>
    </div>

    <div class="container barre-copyright">
      <p class="copyright">© 2026 Race Apple. Tous droits réservés.</p>
      <RouterLink to="/admin" class="lien-admin-discret" title="Espace réservé à l'administrateur">
        ⚙️ Espace Admin
      </RouterLink>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: var(--degrade-doux);
  color: var(--bleu-nuit);
  padding-top: 40px;
}

.contenu {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 24px;
}

.logo {
  font-size: 20px;
  font-weight: 800;
}

.logo span {
  color: var(--bleu);
}

.texte {
  margin-top: 8px;
  color: var(--gris-texte);
  font-size: 14px;
}

.liens {
  display: flex;
  gap: 20px;
  font-size: 14px;
  font-weight: 500;
}

.liens a:hover {
  color: var(--bleu);
}

.barre-copyright {
  margin-top: 32px;
  padding-top: 16px;
  padding-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(11, 31, 58, 0.12);
  font-size: 13px;
  color: var(--gris-texte);
  flex-wrap: wrap;
  gap: 12px;
}

.copyright {
  margin: 0;
}

.lien-admin-discret {
  color: var(--gris-texte);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  opacity: 0.6;
  transition: opacity 0.2s, color 0.2s;
  padding: 4px 8px;
  border-radius: 4px;
}

.lien-admin-discret:hover {
  opacity: 1;
  color: var(--bleu);
  background: rgba(31, 111, 235, 0.08);
}
</style>

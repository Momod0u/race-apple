// affiche un prix au format FCFA, ex : 650 000 FCFA
export function formatPrix(montant) {
  return new Intl.NumberFormat('fr-FR').format(montant) + ' FCFA'
}

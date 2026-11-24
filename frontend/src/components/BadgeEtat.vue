<script setup>
// affiche "Neuf" ou "Occasion" selon l'état du produit
defineProps({
  etat: { type: String, required: true },
})
</script>

<template>
  <span class="badge" :class="etat">
    {{ etat === 'neuf' ? 'Neuf' : 'Occasion' }}
  </span>
</template>

<style scoped>
.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.neuf {
  background: var(--bleu-clair);
  color: var(--bleu);
}

.occasion {
  background: #fff3e0;
  color: #b25e00;
}
</style>

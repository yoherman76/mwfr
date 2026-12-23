<script setup>
defineProps({
  weapon: { type: Object, required: true },
  detail: Boolean
});
const base = import.meta.env.BASE_URL;
</script>

<template>
  <img :src="`${base}images/weapons/${weapon.id}.jpg`" width="900" height="506"
    :alt="detail ? weapon.name : ''" :loading="detail ? 'eager' : 'lazy'" decoding="async">
</template>

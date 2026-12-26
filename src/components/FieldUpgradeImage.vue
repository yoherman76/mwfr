<script setup>
defineProps({ image: { type: String, required: true } });
const base = import.meta.env.BASE_URL;
</script>

<template>
  <span class="upgrade-image" :data-image="image" aria-hidden="true">
    <img :src="`${base}images/guide/${image}.webp`" alt="">
  </span>
</template>

<style scoped>
.upgrade-image {
  display: block;
  aspect-ratio: 16 / 9;
  flex-shrink: 0;
}

.upgrade-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: inherit;
}

/* The Dead Silence screenshot has menu overlays above, below and to the left. */
[data-image="dead-silence"] img {
  mask-image:
    linear-gradient(transparent 15%, black 22% 68%, transparent 78%),
    radial-gradient(ellipse 43% 25% at 0% 60%, transparent 77%, black);
  mask-composite: intersect;
  filter: brightness(2);
}
</style>

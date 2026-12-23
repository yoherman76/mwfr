<script setup>
defineProps({
  image: Object,
  markers: Array,
  expanded: Boolean
});
defineEmits(['expand']);
</script>

<template>
  <figure :class="{ 'map-figure-expanded': expanded }">
    <component v-if="image" :is="expanded ? 'div' : 'button'" class="map-image relative mx-auto block max-w-full"
      :style="{ '--map-ratio': image.width / image.height }" :type="expanded ? undefined : 'button'"
      :aria-label="expanded ? undefined : `Ampliar ${image.alt}`" :aria-haspopup="expanded ? undefined : 'dialog'"
      :class="{ 'cursor-zoom-in': !expanded }" @click="!expanded && $emit('expand', $event.currentTarget)">
      <img class="block h-auto w-full rounded-md bg-tile object-contain" :src="image.url" :alt="image.alt" :width="image.width" :height="image.height" decoding="async">
      <span v-for="([x, y], index) in markers" :key="index" :style="{ left: `${x}%`, top: `${y}%` }" aria-hidden="true"
        class="absolute grid aspect-square w-[clamp(18px,5%,38px)] -translate-1/2 place-items-center rounded-full border border-black bg-acid text-[clamp(11px,1.7vw,18px)] font-extrabold text-black">{{ index + 1 }}</span>
    </component>
  </figure>
</template>

<style scoped>
figure {
  --map-image-height: max(90px, calc(100dvh - var(--rail) - 128px));
}

.map-image { width: calc(var(--map-image-height) * var(--map-ratio)); }
.map-image img { aspect-ratio: var(--map-ratio); }

@media (max-width: 650px) {
  figure {
    --map-image-height: max(90px, calc(100dvh - var(--rail) - 224px));
  }
}

@media (max-width: 650px) and (max-height: 500px) {
  figure {
    --map-image-height: max(90px, calc(100dvh - var(--rail) - 272px));
  }
}

.map-figure-expanded {
  --map-image-height: max(90px, calc(100dvh - 104px));
}
</style>

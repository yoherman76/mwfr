<script setup>
defineProps({
  image: Object,
  markers: Array,
  expanded: Boolean
});
defineEmits(['expand']);
</script>

<template>
  <figure :class="{ 'map-figure-expanded': expanded }" :style="image && { '--map-ratio': image.width / image.height }">
    <component v-if="image" :is="expanded ? 'div' : 'button'" class="map-image grid place-items-center"
      :type="expanded ? undefined : 'button'"
      :aria-label="expanded ? undefined : `Ampliar ${image.alt}`" :aria-haspopup="expanded ? undefined : 'dialog'"
      :class="{ 'cursor-zoom-in rounded-md bg-(--control-surface)': !expanded }" @click="!expanded && $emit('expand', $event.currentTarget)">
      <span class="map-art relative block">
        <img class="block size-full rounded-md bg-tile object-contain" :src="image.url" :alt="image.alt" :width="image.width" :height="image.height" decoding="async">
        <span v-for="([x, y], index) in markers" :key="index" :style="{ left: `${x}%`, top: `${y}%` }" aria-hidden="true"
          class="absolute grid aspect-square w-[clamp(18px,5%,38px)] -translate-1/2 place-items-center rounded-full border border-black bg-acid text-[clamp(11px,1.7vw,18px)] font-extrabold text-black">{{ index + 1 }}</span>
      </span>
    </component>
  </figure>
</template>

<style scoped>
figure {
  --map-frame-height: max(90px, calc(100dvh - var(--rail) - 128px));
  width: 100%;
  max-width: calc(var(--map-frame-height) * 16 / 9);
  aspect-ratio: 16 / 9;
  margin: 0 auto;
}

.map-image {
  container-type: inline-size;
  width: 100%;
  height: 100%;
  padding: 0;
}

.map-art {
  width: min(100%, calc(100cqw * var(--map-ratio) * .5625));
  aspect-ratio: var(--map-ratio);
}

@media (max-width: 650px) {
  figure {
    --map-frame-height: max(90px, calc(100dvh - var(--rail) - 224px));
  }
}

@media (max-width: 650px) and (max-height: 500px) {
  figure {
    --map-frame-height: max(90px, calc(100dvh - var(--rail) - 272px));
  }
}

.map-figure-expanded {
  max-width: none;
  aspect-ratio: var(--map-ratio);
}

.map-figure-expanded .map-art {
  width: 100%;
}
</style>

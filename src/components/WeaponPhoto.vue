<script setup>
import { computed } from 'vue';
import WeaponImage from './WeaponImage.vue';
import profiles from '../data/weapon-profiles.json';

const props = defineProps({
  weapon: { type: Object, required: true },
  aspectRatio: { type: Number, default: 900 / 506 },
  panorama: Boolean,
  blendSurface: Boolean
});
const base = import.meta.env.BASE_URL;
const profile = computed(() => profiles[props.weapon.id]);
const crop = computed(() => {
  if (!profile.value) return null;
  const [left, right, top, bottom] = profile.value.bounds;
  const gutter = 5;
  const width = Math.min(100, right + gutter) - Math.max(0, left - gutter);
  const offsetX = Math.max(0, left - gutter);
  const offsetY = Math.max(0, top - gutter);
  const height = Math.min(100, bottom + gutter) - offsetY;
  const heightRatio = props.aspectRatio / profile.value.aspect;
  const maxWidth = props.panorama ? 96 : 91;
  // Leave room for the preview's vertical fade and its wider desktop aspect ratio.
  const maxHeight = props.panorama ? 74 : 78;
  const scale = Math.min(maxWidth / width, maxHeight / (height * heightRatio));
  const scaleY = scale * heightRatio;

  return {
    left, right, top, bottom, offsetX, offsetY, scale, scaleY,
    cropLeft: (100 - width * scale) / 2,
    cropTop: (100 - height * scaleY) / 2,
    windowWidth: width * scale,
    windowHeight: height * scaleY,
    image: { width: `${10000 / width}%`, left: `${-100 * offsetX / width}%`, top: `${-100 * offsetY / height}%` }
  };
});
</script>

<template>
  <div class="weapon-photo overflow-hidden" :style="{ aspectRatio }" :class="{ 'weapon-photo--blend': blendSurface }">
    <div v-if="crop" class="weapon-photo__crop absolute overflow-hidden"
      :style="{ left: `${crop.cropLeft}%`, top: `${crop.cropTop}%`, width: `${crop.windowWidth}%`, height: `${crop.windowHeight}%` }">
      <img class="absolute max-w-none" :src="`${base}images/weapon-profiles/${profile.file}`" :style="crop.image"
        :alt="`Vista base de ${weapon.name}`" decoding="async">
    </div>
    <WeaponImage v-else :weapon="weapon" detail class="absolute object-contain"
      :class="panorama ? 'inset-[10%] size-[80%]' : 'inset-0 size-full'" />
    <slot v-if="crop" :crop="crop" />
  </div>
</template>

<style scoped>
.weapon-photo { background: #050505; }
.weapon-photo--blend { background: transparent; }
/* Pure black leaves the modal surface visible while shadow detail stays in the photo. */
.weapon-photo--blend .weapon-photo__crop { mix-blend-mode: screen; }
</style>

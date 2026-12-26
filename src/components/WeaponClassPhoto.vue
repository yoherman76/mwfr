<script setup>
import { computed } from 'vue';
import AttachmentIcon from './AttachmentIcon.vue';
import WeaponPhoto from './WeaponPhoto.vue';
import { slotNames } from '../data/catalog.js';

const props = defineProps({
  weapon: { type: Object, required: true },
  attachments: { type: Array, required: true },
  selectable: Boolean,
  selectedSlot: String
});
const emit = defineEmits(['select-attachment']);
const base = import.meta.env.BASE_URL;
const anchors = {
  muzzle: [0.02, 0.34],
  barrel: [0.24, 0.30],
  laser: [0.33, 0.08],
  optic: [0.56, 0.05],
  stock: [0.93, 0.35],
  underbarrel: [0.30, 0.68],
  magazine: [0.52, 0.86],
  rearGrip: [0.73, 0.75]
};
const handgunAnchors = {
  muzzle: [0.02, 0.19],
  barrel: [0.27, 0.14],
  stock: [0.96, 0.31],
  magazine: [0.74, 0.85],
  rearGrip: [0.78, 0.58]
};
const profileAnchors = {
  m4a1: {
    muzzle: [0.02, 0.26],
    underbarrel: [0.30, 0.34]
  }
};
const upperSlots = ['muzzle', 'barrel', 'laser', 'optic', 'stock'];
const rows = computed(() => {
  const upper = upperSlots.flatMap(slot => props.attachments.filter(attachment => attachment[0] === slot));
  const lower = props.attachments.filter(([slot]) => !upperSlots.includes(slot))
    .sort(([a], [b]) => (anchors[a]?.[0] ?? 1) - (anchors[b]?.[0] ?? 1));
  return [upper, lower];
});

function point(slot, crop) {
  const familyAnchors = props.weapon.family === 'handgun' ? handgunAnchors : anchors;
  const [x, y] = profileAnchors[props.weapon.id]?.[slot] ?? familyAnchors[slot] ?? anchors[slot];
  const subjectX = crop.left + x * (crop.right - crop.left);
  const subjectY = crop.top + y * (crop.bottom - crop.top);
  return {
    x: crop.cropLeft + (subjectX - crop.offsetX) * crop.scale,
    y: crop.cropTop + (subjectY - crop.offsetY) * crop.scaleY
  };
}
</script>

<template>
  <div class="class-photo grid w-full grid-cols-1">
    <ul v-for="(row, side) in rows" v-show="row.length" :key="side" role="list"
      class="attachment-row" :class="side === 0 ? 'attachment-row--top' : 'attachment-row--bottom'">
      <li v-for="[slot, name, thumbnail] in row" :key="slot" class="min-w-0">
        <component :is="selectable ? 'button' : 'div'" class="attachment-card"
          :type="selectable ? 'button' : undefined"
          :aria-pressed="selectable ? selectedSlot === slot : undefined"
          @click="selectable && emit('select-attachment', { slot, name })">
          <span class="attachment-image" aria-hidden="true">
            <img v-if="thumbnail" :src="`${base}images/attachments/${encodeURIComponent(thumbnail)}`" alt="" width="45" height="42">
            <AttachmentIcon v-else :slot="slot" />
          </span>
          <span class="min-w-0">
            <span class="attachment-slot block text-xs text-(--control-muted)">{{ slotNames[slot] }}</span>
            <strong class="attachment-name block wrap-anywhere font-semibold">{{ name }}</strong>
          </span>
        </component>
      </li>
    </ul>
    <WeaponPhoto :weapon="weapon" :aspect-ratio="2" class="class-photo__image relative row-start-2 w-full" panorama blend-surface>
      <template #default="{ crop }">
        <svg class="attachment-lines absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <template v-for="(row, side) in rows" :key="side">
            <template v-for="([slot], index) in row" :key="slot">
              <line v-if="anchors[slot]" :x1="100 * (index + .5) / row.length" :y1="side * 100"
                :x2="point(slot, crop).x" :y2="point(slot, crop).y" vector-effect="non-scaling-stroke" />
            </template>
          </template>
        </svg>
      </template>
    </WeaponPhoto>
  </div>
</template>

<style scoped>
.attachment-row {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  align-items: stretch;
  gap: 6px;
}

.attachment-row--top { grid-row: 1; padding-top: 8px; }
.attachment-row--bottom { grid-row: 3; padding-bottom: 8px; }

.attachment-card {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  width: 100%;
  height: 100%;
  padding: 4px 6px;
  border: 1px solid var(--control-border);
  border-radius: 4px;
  background: var(--control-surface);
  text-align: left;
}

button.attachment-card:is(:hover, [aria-pressed="true"], :focus-visible) {
  border-color: var(--nav-accent);
  background: var(--nav-active);
}

button.attachment-card:focus-visible {
  outline: 2px solid var(--nav-accent);
  outline-offset: 2px;
}

.attachment-image {
  display: grid;
  width: 30px;
  height: 27px;
  flex: none;
  place-items: center;
  border-radius: 2px;
  overflow: hidden;
  background: var(--page-surface-dark);
}

.attachment-slot, .attachment-name { line-height: 1.15; }
.attachment-name { font-size: 0.75rem; }

.attachment-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.attachment-lines {
  pointer-events: none;
  stroke: var(--control-muted);
  stroke-opacity: .55;
  stroke-width: 1;
}

@media (min-width: 1200px) and (min-height: 780px) {
  .attachment-card { padding: 6px 9px; gap: 9px; }
  .attachment-image { width: 40px; height: 36px; }
  .attachment-slot { font-size: 0.8125rem; }
  .attachment-name { font-size: 0.875rem; }
}

@media (max-width: 740px), (max-height: 520px) {
  .class-photo {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 4px;
  }

  .class-photo__image {
    grid-row: 1;
    grid-column: 1 / -1;
    justify-self: center;
    max-width: clamp(90px, calc((100cqh - 445px) * 2), 100%);
  }

  .attachment-lines { display: none; }
  .attachment-row { display: contents; }
  .attachment-card { gap: 4px; padding: 3px; }
  .attachment-name, .attachment-slot { font-size: 0.6875rem; }
  .attachment-image { width: 22px; height: 24px; }
}

@media (min-width: 560px) and (max-height: 520px) {
  .class-photo__image { max-width: max(90px, calc((100cqh - 154px) * 2)); }
}

@media (max-width: 380px) {
  .attachment-image { width: 16px; height: 18px; }
}

@media (max-width: 380px) and (max-height: 620px) {
  .attachment-card { padding: 2px; }
}
</style>

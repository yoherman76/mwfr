<script setup>
import FieldUpgradeImage from './FieldUpgradeImage.vue';
import PerkEmblem from './PerkEmblem.vue';

defineProps({ entry: { type: Object, required: true } });
const pouchImage = `url("${import.meta.env.BASE_URL}images/guide/pouch.webp")`;
</script>

<template>
  <article class="preview" :class="{ 'field-preview': entry.image }" aria-labelledby="entry-title">
    <div class="scene" aria-hidden="true">
      <div v-if="entry.slot" class="pouch" :style="{ '--pouch-image': pouchImage }">
        <div class="patch">
          <PerkEmblem :key="entry.name" :perk="entry" class="thread" />
        </div>
      </div>
      <FieldUpgradeImage v-else :key="entry.image" :image="entry.image" class="equipment" />
    </div>

    <div class="description">
      <div aria-live="polite" aria-atomic="true">
        <div :key="entry.name" class="copy">
          <p class="category">
            <span v-if="entry.slot">Ventaja {{ entry.slot }}</span>
            <span v-if="entry.alias" lang="en">{{ entry.alias }}</span>
          </p>
          <h2 id="entry-title" :lang="entry.slot ? 'en' : 'es'">{{ entry.name }}</h2>
          <p class="effect">{{ entry.description }}</p>
          <p v-if="entry.recharge" class="recharge" :data-rate="entry.recharge">
            Recarga <strong>{{ entry.recharge }}</strong>
          </p>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.preview {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-self: stretch;
  min-width: 0;
}

.scene {
  container-type: size;
  display: grid;
  flex: 1;
  min-height: 165px;
  max-height: calc(100cqw * 2 / 3);
  place-items: center;
  pointer-events: none;
}

.field-preview .scene { max-height: calc(100cqw * 9 / 16); }

.pouch,
.equipment {
  mask-image:
    radial-gradient(ellipse 68% 66%, black 47%, transparent 100%),
    linear-gradient(to right, transparent, black 13% 87%, transparent),
    linear-gradient(to bottom, transparent, black 12% 84%, transparent);
  mask-composite: intersect;
}

.pouch {
  position: relative;
  aspect-ratio: 3 / 2;
  width: min(100cqw, 150cqh);
  background: var(--pouch-image) center / contain no-repeat;
}

/* Keep the ink registered to the stitching as the pouch scales. */
.patch {
  position: absolute;
  width: 38.5%;
  aspect-ratio: 1;
  left: 65%;
  top: 41.5%;
  translate: -50% -50%;
  rotate: -10deg;
  border-radius: 50%;
  background: color-mix(in srgb, var(--accent) 26%, transparent);
  mix-blend-mode: hard-light;
  display: grid;
  place-items: center;
}

.thread {
  width: 67%;
  color: color-mix(in srgb, var(--accent), var(--control-text) 55%);
  background-image: repeating-linear-gradient(45deg, transparent 0 1px, rgb(0 0 0 / 12%) 1px 2px);
}

.equipment {
  width: min(100cqw, calc(100cqh * 16 / 9));
}

.equipment[data-image="emp-drone"] {
  mask-image:
    linear-gradient(to right, transparent, black 4% 96%, transparent),
    linear-gradient(to bottom, transparent, black 20% 77%, transparent);
}

.description {
  container-type: inline-size;
  width: min(100%, 840px);
  align-self: center;
  flex: none;
  padding-block: clamp(10px, 1.8dvh, 20px) clamp(6px, 1dvh, 12px);
}

.category {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 20px;
  color: var(--accent);
  text-transform: uppercase;
  font-size: 13px;
  font-weight: 720;
  letter-spacing: .12em;
}

.category::before {
  content: '';
  width: 2rem;
  height: 2px;
  background: currentColor;
}

.category span + span::before { content: '· '; }

h2 {
  margin-top: 8px;
  text-transform: uppercase;
  font-size: clamp(30px, min(8.5cqw, 7.5dvh), 74px);
  font-weight: 830;
  letter-spacing: -.05em;
  line-height: 1;
  text-wrap: balance;
  overflow-wrap: anywhere;
}

.field-preview h2 { font-size: var(--upgrade-title); }

.recharge {
  color: var(--control-muted);
  margin-top: 8px;
  font-size: 14px;
}

.recharge strong { margin-inline-start: 6px; }
[data-rate="Rápida"] strong { color: var(--guide-green); }
[data-rate="Media"] strong { color: var(--guide-amber); }
[data-rate="Lenta"] strong { color: var(--guide-rose); }

.copy {
  --upgrade-title: clamp(26px, min(5.5cqw, 6dvh), 54px);
  font-size: clamp(15px, 1.28vw, 20px);
  line-height: 1.5;
}

.effect {
  margin-top: 14px;
  max-width: 62ch;
  text-wrap: pretty;
}

@media (max-width: 599px), (max-width: 760px) and (min-height: 521px), (max-width: 1024px) and (orientation: portrait) {
  .scene { min-height: min(calc(100cqw * 2 / 3), 34dvh); }
  .field-preview .scene { min-height: min(calc(100cqw * 9 / 16), 32dvh); }
  .description { padding-block: 10px 16px; }
  .category { font-size: 11px; }
  .category::before { width: 18px; }
  h2, .field-preview h2 { font-size: clamp(23px, 6.5vw, 36px); margin-top: 5px; }
  .copy { font-size: clamp(14px, 2vw, 18px); line-height: 1.45; }
  .effect { margin-top: 8px; }
  .recharge { margin-top: 4px; font-size: 13px; }
}

@media (min-width: 600px) and (max-height: 520px), (min-width: 761px) and (max-height: 620px) {
  .scene { min-height: 90px; }
  .description { padding: 6px 0; }
  .category { font-size: 10px; letter-spacing: .06em; gap: 5px; }
  .category::before { width: 14px; }
  h2, .field-preview h2 { font-size: clamp(20px, 5cqw, 30px); margin-top: 3px; }
  .effect { margin-top: 6px; font-size: 14px; line-height: 1.35; }
  .recharge { margin-top: 4px; font-size: 12px; }
}

@media (prefers-reduced-motion: no-preference) {
  .thread, .equipment, .copy { animation: appear var(--motion-standard) var(--ease-arrive); }
  .patch { transition: background-color var(--motion-standard); }
  @keyframes appear {
    from { opacity: .35; transform: translateY(5px); }
  }
}
</style>

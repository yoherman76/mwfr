<script setup>
import { nextTick, ref } from 'vue';
import ArsenalPreview from './ArsenalPreview.vue';
import NavigationButton from './NavigationButton.vue';
import WeaponImage from './WeaponImage.vue';
import { families } from '../data/catalog.js';

const props = defineProps({
  weapons: { type: Array, required: true },
  selectedWeapon: { type: Object, required: true },
  controlsHeight: { type: Number, required: true },
  renderVersion: { type: Number, required: true },
  revealFrom: { type: Number, required: true }
});
const emit = defineEmits(['select', 'open-class']);
const workspace = ref(null);
const list = ref(null);
const preview = ref(null);

async function selectWeapon(id) {
  emit('select', id);
  await nextTick();
  if (!preview.value || props.selectedWeapon.id !== id) return;

  const bounds = preview.value.getBoundingClientRect();
  const railHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rail'));
  const viewportBottom = window.innerHeight - railHeight;
  const inset = 8;
  const revealDistance = bounds.height <= viewportBottom - inset * 2
    ? bounds.bottom - viewportBottom + inset
    : bounds.top - inset;
  const distance = window.matchMedia('(min-width: 800px)').matches
    ? Math.max(revealDistance, workspace.value.getBoundingClientRect().top - props.controlsHeight)
    : revealDistance;

  if (distance > 1) window.scrollBy({ top: Math.ceil(distance), behavior: 'auto' });
}

defineExpose({ resetScroll: () => list.value.scrollTo(0, 0) });
</script>

<template>
  <div ref="workspace"
    class="grid gap-4 min-[800px]:grid-cols-[clamp(245px,22%,310px)_minmax(0,1fr)] min-[800px]:gap-[clamp(16px,2vw,32px)] min-[800px]:[--workspace-height:max(300px,calc(100dvh-var(--rail)-var(--arsenal-controls-height)-20px))]"
    :style="{ '--arsenal-controls-height': `${controlsHeight}px` }">
    <div id="weapon-list" ref="list"
      class="grid auto-cols-[clamp(128px,40vw,176px)] grid-flow-col navigation-gap overflow-x-auto pb-2 min-[800px]:h-(--workspace-height) min-[800px]:auto-rows-max min-[800px]:grid-flow-row min-[800px]:auto-cols-auto min-[800px]:overflow-x-hidden min-[800px]:overflow-y-auto min-[800px]:pr-1 min-[800px]:pb-0"
      role="group" aria-label="Seleccionar arma">
      <NavigationButton v-for="(weapon, index) in weapons" :key="`${renderVersion}-${weapon.id}`"
        :aria-pressed="selectedWeapon.id === weapon.id"
        :class="{ 'is-new': index >= revealFrom }"
        :style="index >= revealFrom ? { '--reveal-delay': `${Math.min(index - revealFrom, 5) * 36}ms` } : undefined"
        class="grid min-w-0 grid-rows-[auto_1fr] items-center gap-2 px-2 py-2 text-left min-[800px]:grid-cols-[clamp(84px,8vw,130px)_minmax(0,1fr)] min-[800px]:grid-rows-none min-[800px]:gap-3"
        @click="selectWeapon(weapon.id)">
        <WeaponImage :weapon="weapon" class="aspect-video h-auto w-full object-contain" />
        <span class="min-w-0">
          <strong class="block wrap-anywhere text-sm">{{ weapon.name }}</strong>
          <span class="mt-1 block text-[11px] leading-tight text-(--control-muted)">{{ families[weapon.family] }}</span>
        </span>
      </NavigationButton>
    </div>
    <div ref="preview" class="min-w-0">
      <ArsenalPreview :key="selectedWeapon.id" :weapon="selectedWeapon" @open-class="emit('open-class', $event)" />
    </div>
  </div>
</template>

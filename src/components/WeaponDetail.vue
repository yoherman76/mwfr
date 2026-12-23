<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import AttachmentIcon from './AttachmentIcon.vue';
import SiteIcon from './SiteIcon.vue';
import SourceLink from './SourceLink.vue';
import WeaponImage from './WeaponImage.vue';
import { families, featured, noAttachmentRoles, slotNames, stats, weaponById, weaponSlots } from '../data/catalog.js';
import loadouts from '../data/loadouts.json';

const props = defineProps({ catalogId: { type: String, required: true } });
const base = import.meta.env.BASE_URL;
const modal = ref(null);
const panel = ref(null);
const closeButton = ref(null);
const weapon = ref(null);
const view = ref('estadisticas');
const changingView = ref(false);
const tabs = { estadisticas: 'Estadísticas', clase: 'Clase recomendada' };
const build = computed(() => loadouts[weapon.value?.id]);
const recommendation = computed(() => featured.find(({ id }) => id === weapon.value?.id));
let currentHash;
let opener;
let statVisibility;

async function syncRoute() {
  const hash = location.hash;
  const [, id, requestedView] = /^#arma\/([a-z0-9-]+)(?:\/(estadisticas|clase))?$/.exec(hash) ?? [];
  const selected = weaponById.get(id);
  const dialog = modal.value;
  if (!selected) {
    currentHash = undefined;
    statVisibility?.disconnect();
    if (dialog.open) {
      dialog.close();
      opener?.focus({ preventScroll: true });
    }
    opener = undefined;
    return;
  }
  if (currentHash === hash) return;

  const restoreTabFocus = document.activeElement?.matches('[data-detail-tab]');
  changingView.value = dialog.open && weapon.value === selected;
  currentHash = hash;
  weapon.value = selected;
  view.value = requestedView ?? 'estadisticas';
  statVisibility?.disconnect();
  await nextTick();
  if (currentHash !== hash) return;

  if (!dialog.open) dialog.showModal();
  else if (restoreTabFocus) dialog.querySelector('[data-detail-tab][aria-current]')?.focus({ preventScroll: true });
  else if (!dialog.contains(document.activeElement)) closeButton.value?.focus({ preventScroll: true });

  for (const track of panel.value.querySelectorAll('[data-stat-track]')) {
    if (statVisibility) statVisibility.observe(track);
    else track.classList.add('is-visible');
  }
}

function followLink(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  const link = event.currentTarget;
  if (modal.value.open) {
    history.replaceState(history.state, '', link.hash);
  } else {
    opener = link;
    history.pushState({ openedWeapon: true }, '', link.hash);
  }
  syncRoute();
}

function closeDetail() {
  if (history.state?.openedWeapon) {
    history.back();
    return;
  }
  history.replaceState(null, '', `#${props.catalogId}`);
  syncRoute();
  document.getElementById(props.catalogId)?.scrollIntoView();
}

onMounted(() => {
  if ('IntersectionObserver' in window) {
    statVisibility = new IntersectionObserver((entries, observer) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < 0.5) continue;
        target.classList.add('is-visible');
        observer.unobserve(target);
      }
    }, { root: modal.value, threshold: 0.5 });
  }
  window.addEventListener('hashchange', syncRoute);
  syncRoute();
});

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', syncRoute);
  statVisibility?.disconnect();
});

defineExpose({ followLink });
</script>

<template>
  <dialog id="weapon-detail" ref="modal" aria-labelledby="detail-title"
    class="m-auto h-[700px] max-h-[calc(100dvh-48px)] w-[min(1220px,100%-48px)] max-w-none overflow-hidden rounded-3xl bg-white text-black backdrop:bg-black/65 max-[740px]:max-h-[calc(100dvh-20px)] max-[740px]:w-[calc(100%-20px)] max-[740px]:rounded-[18px] [--detail-inset:clamp(18px,2.4vw,32px)]"
    @click.self="closeDetail" @cancel.prevent="closeDetail">
    <div v-if="weapon" class="grid h-full grid-rows-[auto_minmax(0,1fr)]">
      <div class="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-[clamp(12px,2vw,24px)] border-b border-[#ddd] px-(--detail-inset) py-[clamp(14px,1.8vw,22px)] max-[740px]:grid-cols-[minmax(0,1fr)_auto] max-[740px]:gap-y-[9px]">
        <div>
          <p class="mb-1 text-[13px] text-muted">{{ families[weapon.family] }} · {{ weaponSlots[weapon.slot] }}</p>
          <h2 id="detail-title" class="wrap-anywhere text-[clamp(31px,4.7vw,60px)] leading-[.96] font-bold tracking-[-.06em]">{{ weapon.name }}</h2>
        </div>
        <button ref="closeButton" type="button" aria-label="Cerrar ficha" autofocus
          class="col-start-3 row-start-1 grid size-11 place-items-center self-start rounded-full border border-black bg-white text-[21px] text-black hover:bg-black hover:text-white motion-safe:press-motion max-[740px]:col-start-2" @click="closeDetail">
          <SiteIcon name="close" />
        </button>
        <nav class="relative isolate col-start-2 row-start-1 grid w-[260px] max-w-full grid-cols-[minmax(0,2fr)_minmax(0,3fr)] max-[740px]:col-span-full max-[740px]:col-start-1 max-[740px]:row-start-2"
          aria-label="Contenido de la ficha">
          <span aria-hidden="true" class="absolute inset-y-0 -z-1 rounded-[7px] bg-acid motion-safe:transition-[left,width] motion-safe:duration-[230ms] motion-safe:ease-in-out"
            :class="view === 'clase' ? 'left-[40%] w-[60%]' : 'left-0 w-[40%]'"></span>
          <a v-for="(label, key) in tabs" :key="key" data-detail-tab :href="`#arma/${weapon.id}/${key}`" :aria-current="view === key ? 'page' : undefined"
            class="grid min-h-10 place-items-center rounded-[7px] px-3 py-[7px] text-center text-[13px] font-[650] text-muted hover:text-black not-aria-[current=page]:hover:bg-[#f0f0f0] aria-[current=page]:text-black motion-safe:press-motion forced-colors:aria-[current=page]:border"
            @click="followLink">{{ label }}</a>
        </nav>
      </div>

      <div class="grid grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] gap-x-[clamp(22px,2.8vw,36px)] gap-y-5 p-(--detail-inset) max-[740px]:grid-cols-1 max-[740px]:grid-rows-[auto_minmax(0,1fr)]">
        <div class="grid aspect-[900/506] max-h-full w-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center place-self-center max-[740px]:max-h-[min(220px,30dvh,max(0px,100dvh-250px))]">
          <WeaponImage :weapon="weapon" detail class="h-auto max-h-full w-auto rounded-[13px] bg-tile object-contain" />
        </div>
        <div :key="`${weapon.id}/${view}`" ref="panel" role="region" tabindex="0" :aria-label="tabs[view]" :class="{ 'is-changing-view': changingView }"
          class="-m-[5px] min-h-0 overflow-auto overscroll-contain scroll-py-[5px] p-[5px]">
          <template v-if="view === 'estadisticas'">
            <p class="text-[13px] leading-[1.4] text-muted">Índices base del juego en una escala de 0 a 100.</p>
            <ul class="mt-[15px] mb-2 grid gap-[13px]" role="list">
              <li v-for="([key, label], index) in Object.entries(stats)" :key="key" class="grid grid-cols-[1fr_auto] items-baseline gap-x-2 gap-y-[5px] text-sm">
                <span>{{ label }}</span><b class="tabular-nums">{{ weapon.stats[key] }}</b>
                <span data-stat-track class="col-span-full h-2 overflow-hidden rounded-sm bg-[#e6e6e6]" aria-hidden="true">
                  <span class="stat-fill block h-full rounded-[inherit] bg-black" :style="{ width: `${weapon.stats[key]}%`, '--stat-delay': `${index * 24}ms` }"></span>
                </span>
              </li>
            </ul>
            <SourceLink :url="`https://www.gamesatlas.com/cod-modern-warfare/weapons/${weapon.id}`" compact>Estadísticas en GamesAtlas</SourceLink>
          </template>
          <p v-else-if="weapon.slot === 'special'" class="text-sm leading-normal">El MGL-32 aparece en campaña y Operaciones Especiales. El multijugador estándar no ofrece una clase para esta arma.</p>
          <template v-else>
            <h3 class="mb-[7px] text-[clamp(23px,2.45vw,31px)] leading-[1.04] font-bold tracking-[-.045em]">
              {{ recommendation?.role ?? (build ? 'Accesorios' : 'Equipamiento') }}
            </h3>
            <template v-if="build">
              <p class="text-[13px] leading-[1.4] text-muted">Nombres de los accesorios en inglés.</p>
              <dl class="mt-4 mb-1">
                <div v-for="[slot, name, thumbnail] in build.attachments" :key="slot" class="relative grid min-h-14 content-center gap-[3px] border-t border-[#ddd] py-2 pl-[68px]">
                  <dt class="text-xs text-muted">
                    <span class="absolute top-1/2 left-0 grid h-10 w-14 -translate-y-1/2 place-items-center overflow-hidden rounded-md bg-[#f0f0f0]" aria-hidden="true">
                      <img v-if="thumbnail" class="size-full object-contain" :src="`${base}images/attachments/${encodeURIComponent(thumbnail)}`" alt="" width="56" height="40" loading="lazy" decoding="async">
                      <AttachmentIcon v-else :slot="slot" />
                    </span>
                    {{ slotNames[slot] }}
                  </dt>
                  <dd class="wrap-anywhere text-sm font-[650]">{{ name }}</dd>
                </div>
              </dl>
              <SourceLink :url="build.source" compact>Fuente de los accesorios</SourceLink>
            </template>
            <p v-else class="text-sm leading-normal">{{ noAttachmentRoles[weapon.id] }} Se equipa sin accesorios del Armero.</p>
          </template>
        </div>
      </div>
    </div>
  </dialog>
</template>

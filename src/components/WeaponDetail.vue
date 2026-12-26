<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import classCamo from '../assets/camuflajes/originales/primera-tanda/damasco-metalico-iridiscente.png';
import NavigationButton from './NavigationButton.vue';
import SiteIcon from './SiteIcon.vue';
import SourceLink from './SourceLink.vue';
import WeaponClassPhoto from './WeaponClassPhoto.vue';
import WeaponPhoto from './WeaponPhoto.vue';
import WeaponStats from './WeaponStats.vue';
import { families, featured, noAttachmentRoles, weaponById, weaponSlots } from '../data/catalog.js';
import loadouts from '../data/loadouts.json';
import measurements from '../data/weapon-measurements.json';

const props = defineProps({ catalogId: { type: String, required: true } });
const modal = ref(null);
const panel = ref(null);
const closeButton = ref(null);
const weapon = ref(null);
const view = ref('estadisticas');
const changingView = ref(false);
const tabs = { estadisticas: 'Estadísticas', clase: 'Clase recomendada' };
const build = computed(() => loadouts[weapon.value?.id]);
const measurement = computed(() => measurements[weapon.value?.id]);
const selectedSlot = ref(null);
const classAttachments = computed(() => {
  if (!measurement.value || !build.value) return [];
  return build.value.attachments.map(([slot, name]) =>
    measurement.value.attachments.find(attachment => attachment.slot === slot && attachment.name === name) ?? { slot, name }
  );
});
const visibleEffects = computed(() => {
  if (view.value !== 'clase') return [];
  if (!selectedSlot.value) return classAttachments.value;
  return classAttachments.value.filter(({ slot }) => slot === selectedSlot.value);
});
const recommendation = computed(() => featured.find(({ id }) => id === weapon.value?.id));

function selectAttachment({ slot }) {
  selectedSlot.value = selectedSlot.value === slot ? null : slot;
}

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
  selectedSlot.value = null;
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
    class="detail-dialog m-auto isolate max-w-none overflow-hidden rounded-3xl bg-(--page-surface-dark) text-(--control-text) backdrop:bg-black/65 max-[740px]:rounded-[18px] [--detail-inset:clamp(18px,2.4vw,32px)]"
    @click.self="closeDetail" @cancel.prevent="closeDetail">
    <div v-if="weapon" class="grid h-full grid-rows-[auto_minmax(0,1fr)]">
      <header :class="{ 'detail-header--class': view === 'clase' }"
        :style="view === 'clase' ? { '--class-camo': `url(${JSON.stringify(classCamo)})` } : undefined"
        class="detail-header grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-[clamp(12px,2vw,24px)] border-b border-(--control-border) bg-(--page-surface-dark) px-(--detail-inset) text-(--control-text) py-(--detail-header-padding) [--detail-header-padding:clamp(14px,1.8vw,22px)] max-[740px]:grid-cols-[minmax(0,1fr)_auto] max-[740px]:gap-y-[9px]">
        <div>
          <p class="detail-weapon-category mb-1 text-[13px] text-(--control-muted)">{{ families[weapon.family] }} · {{ weaponSlots[weapon.slot] }}</p>
          <h2 id="detail-title" class="wrap-anywhere text-[clamp(31px,4.7vw,60px)] leading-[.96] font-bold tracking-[-.06em]">{{ weapon.name }}</h2>
        </div>
        <button ref="closeButton" type="button" aria-label="Cerrar ficha" autofocus
          class="col-start-3 row-start-1 grid size-11 place-items-center self-start rounded-full border border-(--control-border) text-[21px] hover:border-(--nav-accent) hover:bg-(--control-surface) hover:text-(--nav-accent) motion-safe:press-motion max-[740px]:col-start-2" @click="closeDetail">
          <SiteIcon name="close" />
        </button>
        <nav class="col-start-2 row-start-1 -mb-(--detail-header-padding) grid w-[260px] max-w-full self-end grid-cols-[minmax(0,2fr)_minmax(0,3fr)] navigation-gap max-[740px]:col-span-full max-[740px]:col-start-1 max-[740px]:row-start-2"
          aria-label="Contenido de la ficha">
          <NavigationButton v-for="(label, key) in tabs" :key="key" data-detail-tab :href="`#arma/${weapon.id}/${key}`"
            class="grid min-h-13 place-items-center px-2 text-center text-xs" :aria-current="view === key ? 'page' : undefined"
            @click="followLink">{{ label }}</NavigationButton>
        </nav>
      </header>

      <div :key="`${weapon.id}/${view}`" ref="panel" role="region" tabindex="0" :aria-label="tabs[view]"
        class="detail-content class-content min-h-0 overflow-auto overscroll-contain px-(--detail-inset) py-1 min-[381px]:py-2 min-[741px]:py-3"
        :class="{ 'is-changing-view': changingView }">
        <div class="class-detail-grid grid min-h-full content-center items-center">
          <div v-if="view === 'clase' && build" class="class-visual min-w-0">
            <h3 v-if="recommendation" class="mb-2 text-sm font-semibold text-(--control-muted) min-[1200px]:text-base max-[741px]:sr-only [@media(max-height:520px)]:sr-only">{{ recommendation.role }}</h3>
            <WeaponClassPhoto :weapon="weapon" :attachments="build.attachments" :selectable="Boolean(measurement)"
              :selected-slot="selectedSlot" @select-attachment="selectAttachment" />
            <SourceLink :url="build.source" compact :class="{ 'max-[741px]:sr-only max-[741px]:focus:not-sr-only': measurement }">
              Fuente de los accesorios
            </SourceLink>
          </div>
          <WeaponPhoto v-else :weapon="weapon" :aspect-ratio="2" panorama blend-surface
            class="class-visual base-photo relative w-full justify-self-center" />
          <WeaponStats v-if="view === 'estadisticas' || build" :weapon="weapon" :attachments="visibleEffects">
            <button v-if="selectedSlot" type="button" class="text-xs text-(--nav-accent) underline"
              @click="selectedSlot = null">Ver clase</button>
          </WeaponStats>
          <p v-else-if="weapon.slot === 'special'" class="text-sm leading-normal">El MGL-32 aparece en campaña y Operaciones Especiales. El multijugador estándar no ofrece una clase para esta arma.</p>
          <p v-else class="text-sm leading-normal">{{ noAttachmentRoles[weapon.id] }} Se equipa sin accesorios del Armero.</p>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
@media (forced-colors: none) {
  .detail-header--class {
    background-image:
      linear-gradient(color-mix(in srgb, var(--page-surface-dark) 58%, transparent),
        color-mix(in srgb, var(--page-surface-dark) 80%, transparent)),
      var(--class-camo);
    background-position: center;
    background-size: cover;
  }
}

.detail-content { scrollbar-width: none; }

.class-content { container: class-panel / size; }

.class-detail-grid {
  grid-template-columns: minmax(0, 1.75fr) minmax(272px, 1fr);
  gap: clamp(20px, 3vw, 56px);
}

@media (min-width: 741px) and (min-height: 521px) {
  .class-visual {
    /* Leave room for both attachment rows, the class title and its source. */
    width: min(100%, max(340px, calc((100cqh - 184px) * 2)));
    justify-self: center;
  }
}

.detail-dialog {
  width: min(1680px, calc(100% - 48px));
  height: min(900px, calc(100dvh - 40px));
  max-height: none;
}

@media (max-width: 740px), (max-height: 520px) {
  .class-detail-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .base-photo { max-width: max(100px, calc((100cqh - 280px) * 2)); }

  .detail-dialog {
    width: calc(100% - 12px);
    height: calc(100dvh - 12px);
    --detail-inset: 10px;
  }
}

@media (min-width: 560px) and (max-height: 520px) {
  .class-detail-grid { grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr); }
  .base-photo { max-width: 200cqh; }
  .detail-header nav {
    grid-row: 1;
    grid-column: 2;
  }
  .detail-header { grid-template-columns: minmax(0, 1fr) auto auto; }
  .detail-header > button { grid-column: 3; }
}

@media (max-width: 740px), (max-height: 640px) {
  .detail-header {
    --detail-header-padding: 7px;
    row-gap: 4px;
  }

  .detail-header [data-detail-tab] { min-height: 2rem; }
  .detail-header h2 { font-size: clamp(24px, 5vw, 36px); }
}

@media (max-width: 380px) and (max-height: 620px), (min-width: 560px) and (max-height: 520px) {
  .detail-header .detail-weapon-category {
    position: absolute;
    clip-path: inset(50%);
  }
}

@media (forced-colors: none) {
  [data-detail-tab] {
    --tab-hover-bg: linear-gradient(to top, color-mix(in srgb, var(--nav-active) 65%, transparent), transparent);
    --tab-active-bg: linear-gradient(to top, color-mix(in srgb, var(--nav-active) 90%, transparent), transparent);
  }

  [data-detail-tab]:is(:hover, [aria-current="page"], :focus-visible) {
    color: var(--nav-accent);
  }

  [data-detail-tab]:focus-visible {
    background-image: var(--tab-active-bg);
    outline: none;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}
</style>

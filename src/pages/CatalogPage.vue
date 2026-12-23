<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import CamoBanner from '../components/CamoBanner.vue';
import SiteIcon from '../components/SiteIcon.vue';
import WeaponDetail from '../components/WeaponDetail.vue';
import WeaponImage from '../components/WeaponImage.vue';
import { byName, defaultOrder, families, featured, pageSize, weaponById } from '../data/catalog.js';
import loadouts from '../data/loadouts.json';
import { createCategoryMotion } from '../category-motion.js';
import { revealOnScroll, searchKey } from '../site.js';

const props = defineProps({ classesPage: Boolean });
const base = import.meta.env.BASE_URL;
const catalogId = props.classesPage ? 'catalogo-clases' : 'arsenal';
const initialView = props.classesPage ? 'clase' : 'estadisticas';
const categories = { '': 'Todas', ...families };
const podium = [
  { camo: 'damasco', label: 'Damasco' },
  { camo: 'platino', label: 'Platino' },
  { camo: 'oro', label: 'Oro' }
];
const categoryList = ref(null);
const categoryIndicator = ref(null);
const results = ref(null);
const featuredList = ref(null);
const search = ref(null);
const detail = ref(null);
const query = ref('');
const sort = ref('featured');
const family = ref('');
const visibleCount = ref(pageSize);
const revealFrom = ref(Infinity);
const renderVersion = ref(0);
let moveCategory;

const filtered = computed(() => {
  const keyword = searchKey(query.value);
  const matches = defaultOrder.filter((weapon) =>
    (!family.value || family.value === weapon.family) &&
    [weapon.name, weapon.id, families[weapon.family]].some((value) => searchKey(value).includes(keyword))
  );
  if (sort.value === 'name') matches.sort((a, b) => byName.compare(a.name, b.name));
  if (sort.value === 'damage' || sort.value === 'control') matches.sort((a, b) => b.stats[sort.value] - a.stats[sort.value]);
  return matches;
});
const visibleWeapons = computed(() => filtered.value.slice(0, visibleCount.value));

function resetPagination(animate) {
  visibleCount.value = pageSize;
  revealFrom.value = animate ? 0 : Infinity;
  renderVersion.value++;
}

function selectFamily(key, button) {
  if (key === family.value) return;
  moveCategory(button);
  family.value = key;
  resetPagination(true);
}

function clearFilters() {
  query.value = '';
  selectFamily('', categoryList.value.querySelector('[data-family=""]'));
  resetPagination(true);
  search.value.focus();
}

async function showMore() {
  const firstNewItem = visibleCount.value;
  revealFrom.value = firstNewItem;
  visibleCount.value += pageSize;
  await nextTick();
  results.value.children[firstNewItem]?.focus();
}

onMounted(() => {
  moveCategory = createCategoryMotion(categoryList.value, categoryIndicator.value);
  revealOnScroll(featuredList.value);
  const anchor = location.hash.slice(1);
  if ([catalogId, 'clases-destacadas', 'contenido'].includes(anchor)) {
    document.getElementById(anchor)?.scrollIntoView();
  }
});

function openWeapon(event) {
  detail.value.followLink(event);
}
</script>

<template>
  <main id="contenido" tabindex="-1">
    <div v-if="classesPage" class="grid min-h-[calc(100dvh-var(--rail))] grid-rows-[auto_1fr]">
      <CamoBanner class="py-[clamp(20px,4dvh,42px)] [@media(max-height:650px)]:py-4">
        <div class="frame section-heading">
          <h1 class="display-title text-[clamp(48px,min(7.5vw,13dvh),108px)]">Clases</h1>
          <p class="heading-copy">Configuraciones del Armero para el multijugador de Modern Warfare (2019).</p>
        </div>
      </CamoBanner>

      <section id="clases-destacadas" class="camo-showcase bg-black py-[clamp(18px,3.5dvh,36px)] text-white [@media(max-height:650px)]:py-3" aria-labelledby="classes-title">
        <div class="frame">
          <div class="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-t border-white/40 pt-3">
            <h2 id="classes-title" class="text-[clamp(23px,3vw,42px)] leading-[.98] font-bold tracking-[-.06em]">Clases destacadas</h2>
            <a class="inline-flex w-fit items-center gap-[9px] text-[13px] font-[620] hover:underline hover:underline-offset-4" :href="`${base}arsenal/`">
              Ver todas las armas <SiteIcon name="arrow" class="text-base" />
            </a>
          </div>
          <div id="featured-list" ref="featuredList" class="grid grid-cols-3 gap-[clamp(12px,2vw,28px)] max-[650px]:mx-auto max-[650px]:max-w-[420px] max-[650px]:auto-cols-[100%] max-[650px]:grid-flow-col max-[650px]:grid-cols-none max-[650px]:snap-x max-[650px]:snap-mandatory max-[650px]:overflow-x-auto">
            <a v-for="({ id, role }, index) in featured" :key="id" :href="`#arma/${id}/clase`"
              :data-camo="podium[index]?.camo" @click="openWeapon"
              class="camo-exhibit group grid min-w-0 grid-rows-[auto_1fr_auto] gap-2.5 rounded-[clamp(18px,2vw,28px)] p-[clamp(14px,1.5vw,22px)] focus-visible:outline-offset-[-5px] max-[650px]:snap-start">
              <span class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs font-[640]">
                {{ families[weaponById.get(id).family] }}
                <span v-if="podium[index]" class="rounded-full border border-white/35 bg-black/75 px-2.5 py-1 text-white">{{ index + 1 }}.º {{ podium[index].label }}</span>
              </span>
              <WeaponImage :weapon="weaponById.get(id)"
                class="aspect-video h-auto w-[86%] max-w-[max(180px,54dvh)] place-self-center rounded-[9px] object-contain grayscale motion-safe:transition-[scale,filter] motion-safe:duration-[390ms,230ms] motion-safe:ease-arrive motion-safe:group-hover:scale-103 motion-safe:group-hover:grayscale-0" />
              <span class="flex items-end justify-between gap-2.5">
                <span>
                  <strong class="block wrap-anywhere text-[clamp(22px,3vw,42px)] leading-none tracking-[-.06em]">{{ weaponById.get(id).name }}</strong>
                  <small class="mt-[7px] block text-xs">{{ role }}</small>
                </span>
                <span class="grid size-9 shrink-0 place-items-center rounded-full border text-[17px] group-hover:bg-white group-hover:text-black motion-safe:float-arrow">
                  <SiteIcon name="arrow" />
                </span>
              </span>
            </a>
          </div>
        </div>
      </section>
    </div>

    <section :id="catalogId" class="pb-[clamp(58px,7vw,104px)]" aria-labelledby="catalog-title">
      <component :is="classesPage ? 'header' : CamoBanner" class="pt-[clamp(58px,7vw,104px)] pb-[26px]">
        <div :class="{ 'camo-heading camo-heading--catalog': classesPage }"
          class="frame flex items-end justify-between gap-4 max-[650px]:flex-col max-[650px]:items-start">
          <component :is="classesPage ? 'h2' : 'h1'" id="catalog-title" class="display-title">{{ classesPage ? 'Por arma' : 'Arsenal' }}</component>
          <label class="search-field">
            <SiteIcon name="search" class="text-[19px]" />
            <span class="sr-only">{{ classesPage ? 'Buscar clases por arma' : 'Buscar armas' }}</span>
            <input id="weapon-search" ref="search" v-model="query" class="search-input" type="search" placeholder="Buscar un arma" autocomplete="off" @input="resetPagination(false)">
          </label>
        </div>
      </component>
      <div class="frame">
        <div id="category-list" ref="categoryList" class="group relative isolate flex flex-wrap gap-[7px] border-y border-black py-4 min-[740px]:max-[1250px]:grid min-[740px]:max-[1250px]:grid-cols-[repeat(5,auto)] max-[350px]:grid max-[350px]:grid-cols-2" role="group" aria-label="Familias de armas">
          <button v-for="(label, key) in categories" :key="key" type="button" :data-family="key" :aria-pressed="family === key"
            class="min-h-[42px] grow rounded-full px-3 py-1.5 text-[13px] font-[540] hover:bg-black/[.03] focus-visible:shadow-[0_0_0_3px_#0003,0_7px_18px_#0002] focus-visible:outline-none aria-pressed:bg-acid group-has-[[data-category-indicator]:not([hidden])]:bg-transparent! motion-safe:hover:shadow-[0_7px_18px_#00000018] forced-colors:aria-pressed:outline forced-colors:aria-pressed:outline-[Highlight] max-[650px]:min-h-11 max-[650px]:px-2.5"
            @click="selectFamily(key, $event.currentTarget)">{{ label }}</button>
          <span ref="categoryIndicator" data-category-indicator class="pointer-events-none absolute top-0 left-0 -z-1 rounded-full bg-acid" aria-hidden="true" hidden></span>
        </div>

        <div class="mt-3 mb-[18px] flex items-center justify-between gap-4 text-[13px] text-muted">
          <p id="results-count" role="status">{{ filtered.length === 1 ? '1 arma' : `${filtered.length} armas` }}</p>
          <label class="select-field">
            <span class="sr-only">Ordenar armas</span>
            <select id="weapon-sort" v-model="sort" class="select-input items-center" @change="resetPagination(true)">
              <option value="featured">Destacadas primero</option>
              <option value="name">Nombre (A–Z)</option>
              <option value="damage">Mayor daño</option>
              <option value="control">Mayor control</option>
            </select>
          </label>
        </div>

        <div id="weapon-list" ref="results" class="grid grid-cols-4 gap-x-[clamp(14px,2vw,26px)] gap-y-7 max-[900px]:grid-cols-3 max-[650px]:grid-cols-2">
          <a v-for="(weapon, index) in visibleWeapons" :key="`${renderVersion}-${weapon.id}`" :href="`#arma/${weapon.id}/${initialView}`"
            class="group block min-w-0 rounded-[17px] p-2 hover:shadow-[0_12px_30px_#00000018,0_3px_8px_#00000012] focus-visible:shadow-[0_12px_30px_#00000018,0_3px_8px_#00000012] focus-visible:outline-none motion-safe:transition-[box-shadow,translate] motion-safe:duration-[390ms] motion-safe:ease-arrive motion-safe:hover:-translate-y-[3px] motion-safe:focus-visible:-translate-y-[3px]"
            @click="openWeapon">
            <span class="flex items-baseline justify-between gap-[7px]">
              <strong class="min-w-0 wrap-anywhere text-[clamp(18px,2.2vw,31px)] leading-none tracking-[-.055em] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[3px]">{{ weapon.name }}</strong>
              <SiteIcon name="arrow" class="motion-safe:float-arrow" />
            </span>
            <span class="mt-1 block text-xs font-medium text-muted">{{ families[weapon.family] }}</span>
            <WeaponImage :weapon="weapon" :class="{ 'is-new': index >= revealFrom }"
              :style="index >= revealFrom ? { '--reveal-delay': `${Math.min(index - revealFrom, 5) * 36}ms` } : undefined"
              class="mt-2.5 aspect-video h-auto w-full rounded-xl bg-tile object-cover grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0 motion-safe:transition-[scale,filter] motion-safe:duration-[390ms,230ms] motion-safe:ease-arrive motion-safe:group-hover:scale-103" />
            <span class="mt-[11px] flex flex-wrap gap-x-3.5 gap-y-1 border-t border-[#d5d5d5] pt-[9px] text-[11px] text-muted max-[650px]:gap-x-2">
              <template v-if="!classesPage">
                <span>Daño <b class="text-black tabular-nums">{{ weapon.stats.damage }}</b></span>
                <span>Control <b class="text-black tabular-nums">{{ weapon.stats.control }}</b></span>
              </template>
              <template v-else-if="weapon.slot === 'special'">Campaña y Operaciones Especiales</template>
              <template v-else>{{ loadouts[weapon.id]?.attachments.length ? `${loadouts[weapon.id].attachments.length} accesorios` : 'Sin accesorios del Armero' }}</template>
            </span>
          </a>
        </div>
        <div v-if="!filtered.length" id="empty-search" class="is-changing-view pt-8 pb-5">
          <p>No hay armas que coincidan con los filtros.</p>
          <button id="reset-search" type="button" class="pill mt-4" @click="clearFilters">Limpiar filtros</button>
        </div>
        <button v-if="visibleCount < filtered.length" id="show-more" type="button" class="pill mx-auto mt-9 flex! motion-safe:hover:-translate-y-[3px]" @click="showMore">{{ classesPage ? 'Ver más clases' : 'Ver más armas' }}</button>
      </div>
    </section>
  </main>
  <WeaponDetail ref="detail" :catalog-id="catalogId" />
</template>

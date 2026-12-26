<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowReactive, watch } from 'vue';
import FieldUpgradeImage from '../components/FieldUpgradeImage.vue';
import GuidePreview from '../components/GuidePreview.vue';
import PerkEmblem from '../components/PerkEmblem.vue';
import SearchField from '../components/SearchField.vue';
import SiteIcon from '../components/SiteIcon.vue';
import SourceLink from '../components/SourceLink.vue';
import { fieldUpgrades, fieldUpgradesSource, perkBalanceSource, perkGroups, perksSource } from '../data/guides.js';
import { searchKey } from '../site.js';

const entries = [...perkGroups.flatMap(group => group.entries), ...fieldUpgrades];
const query = ref('');
const term = computed(() => searchKey(query.value));
const slot = ref(1);
const showUpgrades = ref(false);
const chosen = shallowReactive(Object.fromEntries(perkGroups.map(group => [
  group.slot, group.entries.find(entry => entry.name === group.initial)
])));
const upgradeName = ref(fieldUpgrades[0].name);
const search = ref(null);
const list = ref(null);

const visible = computed(() => {
  if (term.value) {
    return entries.filter(({ name, alias, description, recharge }) =>
      [name, alias, description, recharge].some(value => value && searchKey(value).includes(term.value))
    );
  }
  return showUpgrades.value ? fieldUpgrades : perkGroups.find(group => group.slot === slot.value).entries;
});
const active = computed(() => {
  const name = showUpgrades.value ? upgradeName.value : chosen[slot.value].name;
  return visible.value.find(entry => entry.name === name) ?? visible.value[0];
});

function select(entry) {
  showUpgrades.value = !entry.slot;
  if (entry.slot) {
    slot.value = entry.slot;
    chosen[entry.slot] = entry;
  } else {
    upgradeName.value = entry.name;
  }
}

function pick(entry) {
  select(entry);
  if (matchMedia('(max-width: 760px), (max-width: 1024px) and (orientation: portrait)').matches && window.scrollY > 0) {
    window.scrollTo({ top: 0 });
  }
}

function openSection(upgrades) {
  query.value = '';
  showUpgrades.value = upgrades;
}

function readSection() {
  openSection(location.hash === '#mejoras-de-campo');
}

function clearSearch() {
  query.value = '';
  search.value.focus();
}

async function step(offset) {
  const items = visible.value;
  select(items[(items.indexOf(active.value) + offset + items.length) % items.length]);
  await nextTick();
  list.value.querySelector('[aria-pressed="true"]').focus();
  revealChoice();
}

function revealChoice() {
  const menu = list.value;
  if (!menu || menu.scrollHeight <= menu.clientHeight) return;
  const row = menu.querySelector('[aria-pressed="true"]').getBoundingClientRect();
  const bounds = menu.getBoundingClientRect();
  if (row.top < bounds.top) menu.scrollTop += row.top - bounds.top;
  if (row.bottom > bounds.bottom) menu.scrollTop += row.bottom - bounds.bottom;
}

watch(visible, revealChoice, { flush: 'post' });
onMounted(() => {
  readSection();
  revealChoice();
  window.addEventListener('hashchange', readSection);
  window.addEventListener('resize', revealChoice);
});
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', readSection);
  window.removeEventListener('resize', revealChoice);
});
</script>

<template>
  <main id="contenido" tabindex="-1" class="guide-page" :data-slot="active?.slot">
    <h1 class="sr-only">Ventajas y mejoras de campo</h1>
    <header class="frame toolbar">
      <nav aria-label="Secciones de la guía">
        <a id="perks-list" href="#perks-list" :aria-current="active?.slot ? 'location' : undefined"
          @click="openSection(false)">Ventajas</a>
        <a id="mejoras-de-campo" href="#mejoras-de-campo" :aria-current="active?.image ? 'location' : undefined"
          @click="openSection(true)">Mejoras de campo</a>
      </nav>
      <SearchField ref="search" v-model="query" label="Buscar ventajas y mejoras de campo"
        placeholder="Buscar en la guía" @keydown.esc="clearSearch" />
    </header>

    <div v-if="active" class="frame workspace">
      <div class="selector">
        <div v-if="!term && !showUpgrades" role="group" aria-label="Ranuras de ventajas" class="slots">
          <button v-for="group in perkGroups" :key="group.slot" type="button" class="slot"
            :data-slot="group.slot" :aria-pressed="slot === group.slot" @click="pick(chosen[group.slot])">
            <PerkEmblem :perk="chosen[group.slot]" />
            Ventaja {{ group.slot }}
          </button>
        </div>
        <div v-if="term" class="search-summary">
          <span role="status">{{ visible.length === 1 ? '1 resultado' : `${visible.length} resultados` }}</span>
          <button type="button" @click="clearSearch">Borrar búsqueda <SiteIcon name="close" /></button>
        </div>
        <div ref="list" role="group" :aria-label="term ? 'Resultados' : showUpgrades ? 'Mejoras de campo' : `Ventaja ${slot}`"
          class="item-list" :class="{ 'search-results': term, upgrades: showUpgrades && !term }"
          @keydown.down.prevent="step(1)" @keydown.up.prevent="step(-1)"
          @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
          <button v-for="item in visible" :key="item.name" type="button" class="choice"
            :aria-pressed="active === item" :tabindex="active === item ? 0 : -1" :data-slot="item.slot" @click="pick(item)">
            <PerkEmblem v-if="item.slot" :perk="item" />
            <FieldUpgradeImage v-else :image="item.image" />
            <span>
              <span :lang="item.slot ? 'en' : 'es'">{{ item.name }}</span>
              <small v-if="term">{{ item.slot ? `Ventaja ${item.slot}` : 'Mejora de campo' }}</small>
            </span>
            <SiteIcon name="chevron" class="indicator -rotate-90" />
          </button>
        </div>
      </div>

      <GuidePreview :entry="active" />

      <footer class="sources">
        <SourceLink v-if="active.slot" :url="perksSource">Guía de ventajas</SourceLink>
        <SourceLink v-if="active.slot" :url="perkBalanceSource">Ajustes de temporada 2</SourceLink>
        <SourceLink v-else :url="fieldUpgradesSource">Guía de Activision</SourceLink>
      </footer>
    </div>

    <div v-else class="frame empty">
      <p role="status">No se encontraron ventajas ni mejoras de campo.</p>
      <button type="button" @click="clearSearch">Borrar búsqueda <SiteIcon name="close" /></button>
    </div>
  </main>
</template>

<style scoped>
.guide-page {
  --accent: var(--nav-accent);
  position: relative;
  isolation: isolate;
  overflow: clip;
  min-height: calc(100dvh - var(--rail));
  display: grid;
  grid-template-rows: auto 1fr;
  background-color: var(--page-surface-dark);
}

.guide-page::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: url('../assets/camuflajes/web/platino-topografico-oscuro.webp') center / cover;
  opacity: .14;
  mask-image: linear-gradient(105deg, black, transparent 70%);
}

[data-slot="1"] { --accent: var(--nav-accent); }
[data-slot="2"] { --accent: var(--guide-rose); }
[data-slot="3"] { --accent: var(--guide-amber); }

.toolbar {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: clamp(16px, 3.2dvh, 42px);
  border-bottom: 1px solid var(--control-border);
}

.toolbar nav {
  display: flex;
  gap: clamp(20px, 3vw, 48px);
}

.toolbar a {
  display: flex;
  align-items: center;
  padding-block: 14px 20px;
  border-bottom: 3px solid transparent;
  font-size: clamp(22px, 3.1vw, 46px);
  line-height: 1;
  font-weight: 810;
  letter-spacing: -.05em;
  text-transform: uppercase;
  color: var(--control-muted);
}

.toolbar a:is(:hover, :focus-visible) { color: var(--nav-accent); }
.toolbar a[aria-current] {
  border-color: var(--nav-accent);
  color: var(--control-text);
}

.toolbar :deep(.field-control) { margin-bottom: 8px; }

.workspace {
  display: grid;
  grid-template-columns: clamp(306px, 32vw, 448px) minmax(0, 1fr);
  grid-template-rows: 1fr auto;
  grid-template-areas: "selector preview" "sources preview";
  column-gap: clamp(32px, 6vw, 100px);
  padding-block: clamp(18px, 3.2dvh, 42px) 12px;
}

.selector {
  grid-area: selector;
  position: relative;
  z-index: 1;
  align-self: center;
}

.preview { grid-area: preview; }

.slots {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--nav-gap);
  margin-bottom: clamp(12px, 2.4dvh, 24px);
}

.slot, .choice {
  background: color-mix(in srgb, var(--control-surface) 86%, transparent);
  border: 1px solid var(--control-border);
  border-radius: var(--control-radius);
  font-weight: 600;
}

.slot {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: clamp(6px, 1dvh, 12px);
  padding: clamp(9px, 1.8dvh, 20px) 2px;
  font-size: clamp(12px, 1.05vw, 15px);
}

.slot .emblem {
  width: clamp(38px, 6.4dvh, 72px);
  color: var(--accent);
}

.slot[aria-pressed="true"], .choice[aria-pressed="true"] {
  border-color: color-mix(in srgb, var(--accent) 56%, var(--control-border));
  color: var(--accent);
  background: linear-gradient(var(--fill-angle, 0deg), color-mix(in srgb, var(--accent) 21%, var(--control-surface)), var(--control-surface));
  box-shadow: inset var(--stripe, 0 -3px) var(--accent);
}

.item-list {
  display: grid;
  gap: var(--nav-gap);
}

.choice {
  --fill-angle: 90deg;
  --stripe: 3px 0;
  display: flex;
  gap: clamp(12px, 1.3vw, 20px);
  align-items: center;
  text-align: left;
  min-width: 0;
  min-height: clamp(51px, 7.7dvh, 84px);
  padding: 6px clamp(12px, 1.25vw, 22px);
  font-size: clamp(15px, 1.25vw, 19px);
  letter-spacing: -.02em;
}

.choice .emblem {
  width: clamp(30px, 4.7dvh, 46px);
  color: var(--control-muted);
}

.choice[aria-pressed="true"] .emblem { color: var(--accent); }
.choice .indicator { margin-left: auto; opacity: 0; }
.choice[aria-pressed="true"] .indicator, .choice:hover .indicator { opacity: 1; }

.choice .upgrade-image {
  width: clamp(49px, 6.9dvh, 80px);
  border-radius: var(--control-radius);
}

.upgrades .choice {
  padding: 5px 12px;
  min-height: clamp(45px, calc(10dvh - 23px), 78px);
  font-size: clamp(14px, 1.1vw, 17px);
}

button:is(:hover, :focus-visible) {
  border-color: var(--accent);
  color: var(--accent);
}

button:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }

.sources {
  grid-area: sources;
  display: flex;
  align-items: center;
  gap: 4px 20px;
  flex-wrap: wrap;
  margin-top: 8px;
  color: var(--control-muted);
}

.sources a { font-size: 12px; min-height: 32px; }
.sources a:hover { color: var(--nav-accent); }

.search-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
  color: var(--control-muted);
}

.search-summary button, .empty button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  color: var(--nav-accent);
}

.search-results {
  max-height: max(260px, calc(100dvh - var(--rail) - 260px));
  overflow: auto;
  padding-right: 4px;
}

.choice small {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  font-weight: 500;
  color: var(--control-muted);
}

.empty {
  align-self: center;
  text-align: center;
}

@media (min-width: 761px) and (max-width: 960px) {
  .toolbar :deep(.field-control) { width: 240px; }
  .toolbar a { font-size: 2.9vw; }
}

@media (min-width: 600px) and (max-height: 520px), (min-width: 761px) and (max-height: 710px) {
  .toolbar { padding-top: 6px; }
  .toolbar a { font-size: min(3vw, 32px); padding-block: 10px 12px; }
  .workspace { padding-block: 12px 4px; }
  .slot { padding-block: 6px; }
  .choice { min-height: 46px; }
  .item-list {
    max-height: max(130px, calc(100dvh - var(--rail) - 208px));
    overflow: auto;
  }
  .item-list.upgrades { max-height: max(175px, calc(100dvh - var(--rail) - 122px)); }
}

@media (min-width: 600px) and (max-height: 520px) {
  .workspace { grid-template-columns: min(36vw, 320px) minmax(0, 1fr); column-gap: 3vw; }
  .toolbar a { font-size: 2.8vw; }
  .toolbar :deep(.field-control) { width: min(34vw, 250px); }
  .slot { gap: 2px; font-size: 11px; }
  .slot .emblem { width: 30px; }
  .sources { margin-top: 0; }
  .upgrades .choice { padding: 4px 8px; gap: 8px; font-size: 13px; }
}

@media (max-width: 599px), (max-width: 760px) and (min-height: 521px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
    padding-top: 4px;
    border-bottom: 0;
  }
  .toolbar nav { justify-content: space-between; gap: 10px; }
  .toolbar a {
    padding-block: 14px 10px;
    font-size: clamp(17px, 5vw, 28px);
  }
  .toolbar :deep(.field-control) { width: 100%; margin-bottom: 0; }
}

@media (max-width: 599px), (max-width: 760px) and (min-height: 521px), (max-width: 1024px) and (orientation: portrait) {
  .workspace {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto auto;
    grid-template-areas: "preview" "selector" "sources";
    align-content: space-evenly;
    padding-top: 8px;
  }
  .slots { margin-bottom: 10px; }
  .slot { display: flex; align-items: center; gap: 6px; min-height: 46px; }
  .slot .emblem { width: clamp(22px, 6vw, 30px); }
  .item-list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .choice, .upgrades .choice {
    --fill-angle: 0deg;
    --stripe: 0 -2px;
    flex-direction: column;
    justify-content: center;
    text-align: center;
    gap: 4px;
    padding: 8px 3px;
    font-size: clamp(11px, 3.05vw, 14px);
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  .choice .indicator { display: none; }
  .choice .emblem { width: 28px; }
  .choice .upgrade-image { width: clamp(54px, 8vw, 80px); }
  .choice small { font-size: 10px; }
  .upgrades .choice { padding-block: 5px; }
  .upgrades .upgrade-image { width: clamp(46px, 8vw, 80px); }
  .sources { justify-content: center; gap: 0 12px; }
  .sources a { font-size: 11px; }
}

@media (prefers-reduced-motion: no-preference) {
  .choice, .slot, .toolbar a { transition: color .18s, border-color .18s; }
  .choice .emblem { transition: scale .18s; }
  .choice:hover .emblem { scale: 1.1; }
}

@media (forced-colors: active) {
  .slot[aria-pressed="true"], .choice[aria-pressed="true"], .toolbar a[aria-current] {
    outline: 2px solid Highlight;
    outline-offset: -3px;
  }
}
</style>

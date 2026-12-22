import { renderNavigation, revealOnScroll } from './site.js';
import { escapeHtml, perksList, sourceLink } from './components.js';
import { createCategoryMotion } from './category-motion.js';
import weapons from './data/weapons.json';
import loadouts from './data/loadouts.json';
import { perkClasses, perksSource } from './data/guides.js';

const classesPage = document.body.dataset.page === 'clases';
const catalogSection = document.querySelector('.catalog');

const featured = [
  { id: 'm4a1', role: 'Equilibrio a media distancia' },
  { id: 'mp5', role: 'Movilidad en distancias cortas' },
  { id: 'kar98k', role: 'Apuntado rápido' }
];
const families = {
  assault: 'Fusiles de asalto',
  smg: 'Subfusiles',
  shotgun: 'Escopetas',
  lmg: 'Ametralladoras ligeras',
  marksman: 'Fusiles tácticos',
  sniper: 'Francotiradores',
  handgun: 'Pistolas',
  launcher: 'Lanzadores',
  melee: 'Cuerpo a cuerpo'
};
const roles = {
  assault: 'objectives',
  smg: 'mobility',
  shotgun: 'mobility',
  lmg: 'objectives',
  marksman: 'mobility',
  sniper: 'stealth',
  handgun: 'mobility',
  launcher: 'objectives',
  melee: 'mobility'
};
const stats = {
  accuracy: 'Precisión',
  damage: 'Daño',
  range: 'Alcance',
  fireRate: 'Cadencia',
  mobility: 'Movilidad',
  control: 'Control'
};
const slotNames = {
  muzzle: 'Bocacha',
  barrel: 'Cañón',
  underbarrel: 'Acople',
  optic: 'Mira',
  stock: 'Culata',
  magazine: 'Munición',
  rearGrip: 'Empuñadura trasera',
  laser: 'Láser',
  perk: 'Ventaja de arma'
};
const weaponSlots = {
  primary: 'Arma principal',
  secondary: 'Arma secundaria',
  special: 'Campaña y Operaciones Especiales'
};
const noAttachmentRoles = {
  'pila': 'Apoyo contra rachas aéreas. Permite fijar objetivos o disparar sin fijación.',
  'strela-p': 'Apoyo contra vehículos y rachas. Funciona sin fijar objetivo.',
  'jokr': 'Apoyo a distancia con fijación de objetivos.',
  'rpg-7': 'Apoyo en objetivos. Se dispara sin fijar objetivo.',
  'riot-shield': 'Protección frontal para capturar objetivos.',
  'combat-knife': 'Secundaria ligera para partidas en mapas pequeños.',
  'dual-kodachis': 'Secundaria de corto alcance con más alcance en el juego que el cuchillo.',
  'kali-sticks': 'Secundaria cuerpo a cuerpo orientada a la movilidad.'
};

const pageSize = 12;
const byName = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
const weaponById = new Map(weapons.map((weapon) => [weapon.id, weapon]));
const featuredIds = new Set(featured.map(({ id }) => id));
const defaultOrder = [
  ...featured.map(({ id }) => weaponById.get(id)),
  ...weapons.filter(({ id }) => !featuredIds.has(id)).sort((a, b) => byName.compare(a.name, b.name))
];

const categories = document.querySelector('#category-list');
const results = document.querySelector('#weapon-list');
const count = document.querySelector('#results-count');
const search = document.querySelector('#weapon-search');
const sort = document.querySelector('#weapon-sort');
const more = document.querySelector('#show-more');
const empty = document.querySelector('#empty-search');
const dialog = document.querySelector('#weapon-detail');
const detailContent = document.querySelector('#detail-content');
const statVisibility = new IntersectionObserver((entries, observer) => {
  for (const { target, intersectionRatio } of entries) {
    if (intersectionRatio < 0.5) continue;
    target.classList.add('is-visible');
    observer.unobserve(target);
  }
}, { root: dialog, threshold: 0.5 });

let visibleCount = pageSize;
let detailOpener;
let currentDetail = '';
let renderedWeapon;

function searchKey(value) {
  return value.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function weaponImage(weapon, { detail = false } = {}) {
  const alt = detail ? weapon.name : '';
  return `<img class="${detail ? 'detail-image' : ''}" src="${import.meta.env.BASE_URL}images/weapons/${weapon.id}.jpg" width="900" height="506" alt="${escapeHtml(alt)}" loading="${detail ? 'eager' : 'lazy'}" decoding="async">`;
}

function weaponCard(weapon, revealIndex) {
  const { id, name, family } = weapon;
  const view = classesPage ? 'clase' : 'estadisticas';
  const info = slotSummary(weapon);
  const reveal = revealIndex !== undefined;
  const timing = reveal ? `style="--reveal-delay: ${Math.min(revealIndex, 5) * 36}ms"` : '';
  return `
    <a class="weapon-card${reveal ? ' is-new' : ''}" href="#arma/${id}/${view}" data-weapon-link ${timing}>
      ${weaponImage(weapon)}
      <span class="family">${families[family]}</span>
      <span class="card-title"><strong>${escapeHtml(name)}</strong><span aria-hidden="true">↗</span></span>
      <span class="card-stats">${info}</span>
    </a>`;
}

function slotSummary(weapon) {
  if (!classesPage) {
    const { damage, control } = weapon.stats;
    return `<span>Daño <b>${damage}</b></span><span>Control <b>${control}</b></span>`;
  }

  if (weapon.slot === 'special') return 'Campaña y Operaciones Especiales';
  const count = loadouts[weapon.id]?.attachments.length;
  return count ? `${count} accesorios` : 'Sin accesorios del Armero';
}

function renderCatalog({ appendFrom = 0, reveal = false } = {}) {
  const selectedFamily = categories.querySelector('[aria-pressed="true"]').dataset.family;
  const query = searchKey(search.value);
  const filtered = defaultOrder.filter((weapon) => {
    const matchesFamily = !selectedFamily || weapon.family === selectedFamily;
    const matchesQuery = [weapon.name, weapon.id, families[weapon.family]].some((value) => searchKey(value).includes(query));
    return matchesFamily && matchesQuery;
  });

  if (sort.value === 'name') {
    filtered.sort((a, b) => byName.compare(a.name, b.name));
  }
  if (sort.value === 'damage' || sort.value === 'control') {
    filtered.sort((a, b) => b.stats[sort.value] - a.stats[sort.value]);
  }

  const visibleWeapons = filtered.slice(appendFrom, visibleCount);
  const cards = visibleWeapons.map((weapon, index) => weaponCard(weapon, reveal ? index : undefined)).join('');
  if (appendFrom) results.insertAdjacentHTML('beforeend', cards);
  else results.innerHTML = cards;

  const resultCount = filtered.length === 1 ? '1 arma' : `${filtered.length} armas`;
  if (count.textContent !== resultCount) count.textContent = resultCount;
  more.hidden = visibleCount >= filtered.length;
  empty.hidden = filtered.length !== 0;
}

function applyFilters(reveal = false) {
  visibleCount = pageSize;
  renderCatalog({ reveal });
}

function statsPanel(weapon) {
  return `
    <p class="detail-caption">Índices base del juego en una escala de 0 a 100.</p>
    <ul class="stats" role="list">
      ${Object.entries(stats).map(([key, label], index) => {
        const value = weapon.stats[key];
        return `
          <li>
            <span>${label}</span><b>${value}</b>
            <span class="stat-track" aria-hidden="true">
              <span class="stat-fill" style="--stat-value: ${value}%; --stat-delay: ${index * 24}ms"></span>
            </span>
          </li>`;
      }).join('')}
    </ul>
    ${sourceLink(`https://www.gamesatlas.com/cod-modern-warfare/weapons/${weapon.id}`, 'Estadísticas en GamesAtlas')}`;
}

function attachmentRow([slot, name, thumbnail]) {
  const visual = thumbnail
    ? `<img src="${import.meta.env.BASE_URL}images/attachments/${encodeURIComponent(thumbnail)}" alt="" width="56" height="40" loading="lazy" decoding="async">`
    : `<span class="attachment-icon" data-slot="${slot}"></span>`;

  return `
    <div>
      <dt><span class="attachment-thumb" aria-hidden="true">${visual}</span>${slotNames[slot]}</dt>
      <dd>${escapeHtml(name)}</dd>
    </div>`;
}

function classPanel(weapon) {
  const { id, slot } = weapon;
  if (slot === 'special') {
    return '<p class="detail-description">El MGL-32 aparece en campaña y Operaciones Especiales. El multijugador estándar no ofrece una clase para esta arma.</p>';
  }

  const build = loadouts[id];
  const recommendation = featured.find((item) => item.id === id);
  const attachmentInfo = build ? `
    <p class="detail-caption">Nombres de los accesorios en inglés.</p>
    <dl class="attachment-list">
      ${build.attachments.map(attachmentRow).join('')}
    </dl>` : `<p class="detail-description">${noAttachmentRoles[id]} Se equipa sin accesorios del Armero.</p>`;

  return `
    <h3>${recommendation?.role ?? (build ? 'Accesorios' : 'Equipamiento')}</h3>
    ${attachmentInfo}
    ${build ? sourceLink(build.source, 'Fuente de los accesorios') : ''}
    ${perksPanel(weapon)}`;
}

function perksPanel(weapon) {
  const perks = perkClasses[weapon.id === 'riot-shield' ? 'objectives' : roles[weapon.family]];
  return `
    <section class="detail-perks" aria-labelledby="detail-perks-title">
      <div class="detail-perks-heading">
        <h3 id="detail-perks-title">Ventajas</h3>
        <p class="detail-caption">${perks.name}</p>
      </div>
      ${perksList(perks)}
      ${sourceLink(perksSource, 'Referencia de ventajas')}
    </section>`;
}

function renderDetailFrame(weapon) {
  const base = `#arma/${weapon.id}`;
  detailContent.innerHTML = `
    <div class="detail-heading">
      <div>
        <p class="detail-family">${families[weapon.family]} · ${weaponSlots[weapon.slot]}</p>
        <h2 id="detail-title">${escapeHtml(weapon.name)}</h2>
      </div>
      <button type="button" class="detail-close" aria-label="Cerrar ficha" autofocus>×</button>
      <nav class="detail-nav" aria-label="Contenido de la ficha">
        <a data-weapon-link href="${base}/estadisticas">Estadísticas</a>
        <a data-weapon-link href="${base}/clase">Clase recomendada</a>
      </nav>
    </div>
    <div class="detail-grid">
      <div class="detail-media">${weaponImage(weapon, { detail: true })}</div>
      <div class="detail-panel" role="region" tabindex="0"></div>
    </div>`;
}

function renderDetail(weapon, view) {
  const changingTab = dialog.open && renderedWeapon === weapon;
  if (renderedWeapon !== weapon) {
    renderDetailFrame(weapon);
    renderedWeapon = weapon;
  }

  const isClass = view === 'clase';
  const [statsTab, classTab] = dialog.querySelectorAll('.detail-nav a');
  const [activeTab, inactiveTab] = isClass ? [classTab, statsTab] : [statsTab, classTab];
  activeTab.setAttribute('aria-current', 'page');
  inactiveTab.removeAttribute('aria-current');

  const previousPanel = dialog.querySelector('.detail-panel');
  const panel = previousPanel.cloneNode(false);
  statVisibility.disconnect();
  panel.classList.toggle('is-changing-view', changingTab);
  panel.setAttribute('aria-label', activeTab.textContent);
  panel.innerHTML = isClass ? classPanel(weapon) : statsPanel(weapon);
  previousPanel.replaceWith(panel);

  for (const track of panel.querySelectorAll('.stat-track')) statVisibility.observe(track);
}

function syncRoute() {
  const [, id, view] = location.hash.match(/^#arma\/([a-z0-9-]+)(?:\/(estadisticas|clase))?$/) ?? [];
  const weapon = weaponById.get(id);

  if (!weapon) {
    if (dialog.open) {
      statVisibility.disconnect();
      dialog.close();
      detailOpener?.focus({ preventScroll: true });
    }
    currentDetail = '';
    return;
  }
  if (currentDetail === location.hash) return;

  const restoreTabFocus = document.activeElement?.matches('.detail-nav a');
  currentDetail = location.hash;
  renderDetail(weapon, view);
  if (!dialog.open) dialog.showModal();
  else if (restoreTabFocus) dialog.querySelector('.detail-nav [aria-current]').focus({ preventScroll: true });
  else if (!dialog.contains(document.activeElement)) dialog.querySelector('.detail-close').focus({ preventScroll: true });
}

function closeDetail() {
  if (history.state?.openedWeapon) {
    history.back();
    return;
  }
  history.replaceState(null, '', `#${catalogSection.id}`);
  syncRoute();
  catalogSection.scrollIntoView();
}

if (classesPage) {
  document.querySelector('#featured-list').innerHTML = featured.map(({ id, role }) => {
    const weapon = weaponById.get(id);
    return `
      <a class="exhibit" href="#arma/${id}/clase" data-weapon-link>
        <span class="family">${families[weapon.family]}</span>
        ${weaponImage(weapon)}
        <span class="exhibit-caption">
          <span><strong>${escapeHtml(weapon.name)}</strong><small>${role}</small></span>
          <span class="circle-arrow" aria-hidden="true">↗</span>
        </span>
      </a>`;
  }).join('');
}

categories.innerHTML = [['', 'Todas'], ...Object.entries(families)].map(([family, name]) =>
  `<button class="category" type="button" data-family="${family}" aria-pressed="${family === ''}">${name}</button>`
).join('');

const selectCategory = createCategoryMotion(categories);
categories.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;
  selectCategory(button);
  applyFilters(true);
});

search.addEventListener('input', () => applyFilters());
sort.addEventListener('change', () => applyFilters(true));
document.querySelector('#reset-search').addEventListener('click', () => {
  search.value = '';
  selectCategory(categories.querySelector('[data-family=""]'));
  applyFilters(true);
  search.focus();
});
more.addEventListener('click', () => {
  const firstNewItem = visibleCount;
  visibleCount += pageSize;
  renderCatalog({ appendFrom: firstNewItem, reveal: true });
  results.children[firstNewItem]?.focus();
});

document.addEventListener('click', (event) => {
  const link = event.target.closest('[data-weapon-link]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

  event.preventDefault();
  if (dialog.open) {
    history.replaceState(history.state, '', link.hash);
  } else {
    detailOpener = link;
    history.pushState({ openedWeapon: true }, '', link.hash);
  }
  syncRoute();
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog || event.target.closest('.detail-close')) closeDetail();
});
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeDetail();
});
window.addEventListener('hashchange', syncRoute);

renderNavigation();
renderCatalog();
syncRoute();
revealOnScroll(document.querySelector('#featured-list'), results);

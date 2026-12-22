import { renderNavigation, revealOnScroll } from './site.js';
import { escapeHtml, sourceLink } from './components.js';
import maps from './data/maps.json';

renderNavigation();

const defaultView = 'tactical';
const views = {
  tactical: 'Mapa táctico',
  zones: 'Puntos de interés',
  hardpoint: 'Punto caliente'
};
const modes = {
  standard: 'Multijugador',
  gunfight: 'Tiroteo',
  ground: 'Guerra terrestre',
  night: 'Nocturnos'
};
const mapById = new Map(maps.map((map) => [map.id, map]));
const mapList = document.querySelector('#map-list');
const directory = document.querySelector('#map-directory');
const search = document.querySelector('#map-search');
const mode = document.querySelector('#map-mode');
const count = document.querySelector('#map-count');
let activeId;

function mapFigure(image, caption, markers = '') {
  return `
    <figure class="map-figure">
      ${image ? `
        <a class="map-plot" href="${escapeHtml(image.url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir imagen original a tamaño completo">
          <img src="${escapeHtml(image.url)}" alt="${escapeHtml(image.alt)}" width="${image.width}" height="${image.height}" decoding="async">
          ${markers}
        </a>
      ` : ''}
      <figcaption>
        ${caption}
        ${image ? sourceLink(image.url, 'Ver imagen original', 'text-link') : ''}
      </figcaption>
    </figure>`;
}

function mapLegend(title, entries, ordered) {
  if (!entries.length) return '';
  const listTag = ordered ? 'ol' : 'ul';

  return `
    <section class="map-legend" aria-label="${title}">
      <h3>${title}</h3>
      <${listTag}>${entries.map((name) => `<li>${escapeHtml(name)}</li>`).join('')}</${listTag}>
    </section>`;
}

function mapView(map, view) {
  const sources = map.source === map.imageSource || !map.imageSource
    ? sourceLink(map.source, map.sourceName, 'text-link')
    : `${sourceLink(map.source, map.sourceName, 'text-link')} ${sourceLink(map.imageSource, 'Fuente del plano', 'text-link')}`;

  if (view === 'hardpoint') {
    if (!map.rotations?.length) {
      return `<p class="map-note">${escapeHtml(map.hardpointNote)}</p>`;
    }

    return map.rotations.map((rotation) => {
      const image = rotation.image ?? (rotation.markers ? map.tacticalImage : null);
      const markers = rotation.markers?.map(([x, y], index) => `
        <span class="map-marker" style="--x: ${x}%; --y: ${y}%" aria-hidden="true">${index + 1}</span>`).join('');
      const references = rotation.image
        ? sourceLink(rotation.source, 'Fuente del plano y la rotación', 'text-link')
        : `${rotation.markers ? sources : ''} ${sourceLink(rotation.source, 'Fuente de la rotación', 'text-link')}`;

      return `
        <div class="map-rotation">
          ${rotation.title ? `<h3>${escapeHtml(rotation.title)}</h3>` : ''}
          ${mapFigure(image, references, markers)}
          ${mapLegend('Orden de rotación', rotation.points, true)}
        </div>`;
    }).join('');
  }

  if (view === 'zones') {
    return `
      ${mapFigure(map.zonesImage || map.tacticalImage, sources)}
      ${mapLegend(map.zonesImage ? 'Zonas del plano' : 'Lugares destacados', map.zones, Boolean(map.zonesImage))}`;
  }

  return `
    ${mapFigure(map.tacticalImage, sources)}
    ${map.alternateLayout ? `
      <details class="map-alternate">
        <summary>Ver el segundo plano</summary>
        ${mapFigure(map.alternateLayout, sources)}
      </details>
    ` : ''}`;
}

function renderMap(map) {
  activeId = map.id;
  mapList.innerHTML = `
    <article id="${map.id}" class="map-entry" aria-labelledby="${map.id}-title">
      <div class="map-info">
        <h2 id="${map.id}-title" tabindex="-1">${escapeHtml(map.name)}</h2>
        <p class="map-label">${map.modes.map((key) => modes[key]).join(' / ')}</p>
        <p>${escapeHtml(map.description)}</p>
      </div>
      <div class="map-viewer">
        <fieldset class="map-views">
          <legend class="visually-hidden">Vista de ${escapeHtml(map.name)}</legend>
          ${Object.entries(views).map(([view, title]) => `
            <label class="map-view">
              <input class="visually-hidden" type="radio" name="${map.id}-view" value="${view}" autocomplete="off"${view === defaultView ? ' checked' : ''}>
              <span>${title}</span>
            </label>
          `).join('')}
        </fieldset>
        <div class="map-panel">${mapView(map, defaultView)}</div>
      </div>
    </article>`;
}

function searchKey(value) {
  return value.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function renderDirectory() {
  const query = searchKey(search.value);
  const filtered = maps.filter((map) =>
    (!mode.value || map.modes.includes(mode.value)) && searchKey(map.name).includes(query)
  );
  count.textContent = filtered.length === 1 ? '1 mapa' : `${filtered.length} mapas`;
  directory.innerHTML = filtered.map(({ id, name }) => `
    <a href="#${id}"${activeId === id ? ' aria-current="location"' : ''}>
      <span>${escapeHtml(name)}</span> <span aria-hidden="true">↓</span>
    </a>
  `).join('');
  directory.hidden = filtered.length === 0;
}

function openMapFromUrl() {
  const requested = mapById.get(location.hash.slice(1));
  const map = requested ?? maps[0];

  if (map.id !== activeId) renderMap(map);
  for (const link of directory.querySelectorAll('a')) {
    if (link.hash === `#${activeId}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }

  if (requested) {
    const heading = document.getElementById(`${requested.id}-title`);
    heading.focus({ preventScroll: true });
    document.getElementById(requested.id).scrollIntoView();
  }
}

mapList.addEventListener('change', (event) => {
  const selector = event.target;
  if (!selector.matches('.map-view input')) return;
  const panel = mapList.querySelector('.map-panel');
  panel.classList.add('is-changing-view');
  panel.innerHTML = mapView(mapById.get(activeId), selector.value);
});

search.addEventListener('input', renderDirectory);
mode.addEventListener('change', renderDirectory);
window.addEventListener('hashchange', openMapFromUrl);

openMapFromUrl();
renderDirectory();
revealOnScroll(mapList);

import { renderNavigation, revealOnScroll } from './site.js';
import { perksList, sourceLink } from './components.js';
import { perkClasses, perksSource } from './data/guides.js';

renderNavigation();

const directory = document.querySelector('#perks-list');
directory.innerHTML = Object.values(perkClasses).map((perks) => `
  <details>
    <summary><strong>${perks.name}</strong><span>${perks.perks.join(' / ')}</span></summary>
    <div class="directory-body">
      <p>${perks.description}</p>
      ${perksList(perks, true)}
      ${sourceLink(perksSource, 'Referencia de ventajas', 'text-link')}
    </div>
  </details>`).join('');
revealOnScroll(directory);

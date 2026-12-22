import { renderNavigation, revealOnScroll } from './site.js';
import { drawPixelField } from './pixel-field.js';

const previousHash = location.hash;
const previousSection = previousHash.slice(1);
const oldWeaponLink = /^#arma\/[a-z0-9-]+(?:\/(estadisticas|clase))?$/.exec(previousHash);

if (oldWeaponLink) {
  const section = oldWeaponLink[1] === 'clase' ? 'clases' : 'arsenal';
  location.replace(`${import.meta.env.BASE_URL}${section}/${previousHash}`);
} else if (['arsenal', 'clases', 'ventajas', 'mapas'].includes(previousSection)) {
  location.replace(`${import.meta.env.BASE_URL}${previousSection}/`);
} else {
  const rail = renderNavigation();
  const cover = document.querySelector('.opening');
  const coverVisibility = new IntersectionObserver(([entry]) => {
    rail.hidden = entry.intersectionRatio >= 0.96;
  }, { threshold: 0.96 });

  coverVisibility.observe(cover);
  drawPixelField(document.querySelector('#pixel-field'));
  revealOnScroll(document.querySelector('.overview-links'));
}

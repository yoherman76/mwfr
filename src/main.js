import { createApp } from 'vue';
import App from './App.vue';
import './tailwind.css';

export function mountPage(view) {
  const page = document.body.dataset.page;
  const base = import.meta.env.BASE_URL;
  const hash = location.hash;
  const oldWeaponLink = /^#arma\/[a-z0-9-]+(?:\/(estadisticas|clase))?$/.exec(hash);
  const oldSection = ['arsenal', 'clases', 'ventajas', 'mapas'].find((section) => hash === `#${section}`);

  if (page === 'inicio' && oldWeaponLink) {
    const section = oldWeaponLink[1] === 'clase' ? 'clases' : 'arsenal';
    location.replace(`${base}${section}/${hash}`);
  } else if (page === 'inicio' && oldSection) {
    location.replace(`${base}${oldSection}/`);
  } else {
    createApp(App, { page, view }).mount('#app');
  }
}

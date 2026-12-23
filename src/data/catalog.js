import weapons from './weapons.json';

export const featured = [
  { id: 'm4a1', role: 'Equilibrio a media distancia' },
  { id: 'mp5', role: 'Movilidad en distancias cortas' },
  { id: 'kar98k', role: 'Apuntado rápido' }
];
export const families = {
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
export const stats = {
  accuracy: 'Precisión',
  damage: 'Daño',
  range: 'Alcance',
  fireRate: 'Cadencia',
  mobility: 'Movilidad',
  control: 'Control'
};
export const slotNames = {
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
export const weaponSlots = {
  primary: 'Arma principal',
  secondary: 'Arma secundaria',
  special: 'Campaña y Operaciones Especiales'
};
export const noAttachmentRoles = {
  'pila': 'Apoyo contra rachas aéreas. Permite fijar objetivos o disparar sin fijación.',
  'strela-p': 'Apoyo contra vehículos y rachas. Funciona sin fijar objetivo.',
  'jokr': 'Apoyo a distancia con fijación de objetivos.',
  'rpg-7': 'Apoyo en objetivos. Se dispara sin fijar objetivo.',
  'riot-shield': 'Protección frontal para capturar objetivos.',
  'combat-knife': 'Secundaria ligera para partidas en mapas pequeños.',
  'dual-kodachis': 'Secundaria de corto alcance con más alcance en el juego que el cuchillo.',
  'kali-sticks': 'Secundaria cuerpo a cuerpo orientada a la movilidad.'
};

export const pageSize = 12;
export const byName = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
export const weaponById = new Map(weapons.map((weapon) => [weapon.id, weapon]));
const featuredIds = new Set(featured.map(({ id }) => id));
export const defaultOrder = [
  ...featured.map(({ id }) => weaponById.get(id)),
  ...weapons.filter(({ id }) => !featuredIds.has(id)).sort((a, b) => byName.compare(a.name, b.name))
];

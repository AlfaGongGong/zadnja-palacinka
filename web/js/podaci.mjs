export const NASLOV = 'Tko je pojeo zadnju palačinku?';
export const TKO = [
  { id: 'djed', ime: 'Djed Brko', znak: '👴', opis: 'Kaže da je cijelo vrijeme drijemao.' },
  { id: 'baka', ime: 'Baka Rozika', znak: '👵', opis: 'Pekla je palačinke i brojala ih. Ili nije?' },
  { id: 'teta', ime: 'Teta Šlagica', znak: '💃', opis: 'Na dijeti je. Od sutra.' },
  { id: 'susjed', ime: 'Susjed Mljacko', znak: '🧔', opis: 'Došao je samo posuditi čekić.' },
  { id: 'macak', ime: 'Mačak Brkica', znak: '🐱', opis: 'Ima nešto ljepljivo na brkovima.' },
  { id: 'pas', ime: 'Pas Kobasica', znak: '🐶', opis: 'Gleda nevino. Previše nevino.' }
];
export const NAMAZ = [
  { id: 'cokolada', ime: 'Čokoladni namaz', znak: '🍫' },
  { id: 'dzem', ime: 'Džem od marelice', znak: '🍑' },
  { id: 'med', ime: 'Med', znak: '🍯' },
  { id: 'secer', ime: 'Šećer i cimet', znak: '🧂' },
  { id: 'sir', ime: 'Sir i vrhnje', znak: '🧀' },
  { id: 'slag', ime: 'Šlag', znak: '🍦' }
];
export const SOBA = [
  { id: 'kuhinja', ime: 'Kuhinja', znak: '🍳' },
  { id: 'blagovaonica', ime: 'Blagovaonica', znak: '🍽️' },
  { id: 'dnevni', ime: 'Dnevni boravak', znak: '🛋️' },
  { id: 'djecja', ime: 'Dječja soba', znak: '🧸' },
  { id: 'kupaonica', ime: 'Kupaonica', znak: '🛁' },
  { id: 'tavan', ime: 'Tavan', znak: '🕸️' },
  { id: 'ostava', ime: 'Ostava', znak: '🫙' },
  { id: 'vrt', ime: 'Vrt', znak: '🌳' },
  { id: 'garaza', ime: 'Garaža', znak: '🚲' }
];
export const SVE = [...TKO, ...NAMAZ, ...SOBA];

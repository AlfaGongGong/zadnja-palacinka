export const NASLOV = 'Tko je pojeo zadnju palačinku?';
export const TKO = [
  { id: 'jasa', ime: 'Jasa', znak: '👨', opis: 'Kaže da samo provjerava je li tijesto uspjelo.' },
  { id: 'dani', ime: 'Dani', znak: '🧑', opis: 'Zna za svaku skrivenu policu sa slatkišima.' },
  { id: 'ira', ime: 'Ira', znak: '🧒', opis: 'Ima brkove od čokolade i savršen alibi.' },
  { id: 'rea', ime: 'Rea', znak: '🍔', opis: 'Rado ću ti vratiti u utorak, ako mi sada daš jednu pljeskavicu.' },
  { id: 'josko', ime: 'Misteriozni komšija Joško', znak: '🔧', opis: 'Opet imam belaj s vodom, curi li kod vas?' },
  { id: 'macak', ime: 'Mačak Brkica', znak: '🐱', opis: 'Ima nešto ljepljivo na brkovima.' }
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

// Polja po hodniku: c = stupac, r = red. Koordinate kao na skici hodnika.
export const STRANICA = 32.5;
export const VRATA = { '0,3': 'spavaca', '3,9': 'kupatilo', '0,8': 'prolaz', '2,9': 'druga' };
export const POLJA = [];
for (let c = 0; c < 8; c++) {
  for (let r = 0; r < (c < 4 ? 10 : 4); r++) {
    POLJA.push({ c, r, x: 100 + STRANICA * (c + .5), y: 40 + STRANICA * (r + .5), vrata: VRATA[c + ',' + r] || null });
  }
}

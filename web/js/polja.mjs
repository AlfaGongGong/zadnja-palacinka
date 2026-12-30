// Polja po hodniku: c = stupac, r = red. Koordinate kao na skici hodnika.
export const STRANICA = 32.5;
export const VRATA = { '0,3': 'spavaca', '3,9': 'kupatilo', '0,8': 'prolaz', '2,9': 'druga' };
export const POLJA = [];
for (let c = 0; c < 8; c++) {
  for (let r = 0; r < (c < 4 ? 10 : 4); r++) {
    POLJA.push({ c, r, x: 100 + STRANICA * (c + .5), y: 40 + STRANICA * (r + .5), vrata: VRATA[c + ',' + r] || null });
  }
}

// sobe po polju pred vratima; x, y je mjesto figura u sobi
export const SOBE = {
  '0,3': { ime: 'spavaću sobu', x: 45, y: 120 },
  '3,9': { ime: 'kupatilo', x: 345, y: 350 }
};
const IMA = new Set(POLJA.map(p => p.c + ',' + p.r));

// Kamo se može s polja "start" u najviše n koraka. Izlazak iz sobe košta 1 korak.
export function putovi(start, n, zauzeto = new Set(), izSobe = false) {
  const vidjeno = new Map();
  if (izSobe && zauzeto.has(start)) return vidjeno;
  const [c0, r0] = start.split(',').map(Number);
  const red = [{ c: c0, r: r0, d: izSobe ? 1 : 0, put: [[c0, r0]] }];
  vidjeno.set(start, red[0]);
  for (const { c, r, d, put } of red) {
    const tu = c + ',' + r;
    if (d >= n || (SOBE[tu] && tu !== start)) continue;
    for (const [u, v] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) {
      const k = u + ',' + v;
      if (!IMA.has(k) || vidjeno.has(k) || zauzeto.has(k)) continue;
      const novo = { c: u, r: v, d: d + 1, put: [...put, [u, v]] };
      vidjeno.set(k, novo);
      red.push(novo);
    }
  }
  vidjeno.delete(start);
  return vidjeno;
}

import { TKO, NAMAZ, SOBA } from './podaci.mjs';
const KAT = { tko: TKO, namaz: NAMAZ, soba: SOBA };

function slucaj(s) {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mijesaj(niz, r) {
  const m = [...niz];
  for (let i = m.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [m[i], m[j]] = [m[j], m[i]];
  }
  return m;
}
export function novaIgra(ids, sjeme = Date.now()) {
  if (ids.length < 2 || ids.length > 6 || new Set(ids).size !== ids.length) throw new Error('Igra 2 do 6 različitih igrača');
  const r = slucaj(sjeme), omotnica = {}, ostatak = [];
  for (const [k, lista] of Object.entries(KAT)) {
    const m = mijesaj(lista.map(x => x.id), r);
    omotnica[k] = m[0];
    ostatak.push(...m.slice(1));
  }
  const igraci = ids.map(id => ({ id, karte: [], preskace: 0 }));
  mijesaj(ostatak, r).forEach((c, i) => igraci[i % igraci.length].karte.push(c));
  return { igraci, omotnica, red: 0, faza: 'potez', ceka: null, pobjednik: null, zapis: [] };
}
export const naRedu = g => g.igraci[g.red];

function provjeri(g, id, faze) {
  if (!faze.includes(g.faza)) throw new Error('Sada to nije moguće');
  if (naRedu(g).id !== id) throw new Error('Nisi na redu');
}
function valjan(p) {
  for (const [k, lista] of Object.entries(KAT))
    if (!lista.some(x => x.id === p[k])) throw new Error('Nepoznata karta: ' + k);
}
function dalje(g) {
  for (;;) {
    g.red = (g.red + 1) % g.igraci.length;
    if (naRedu(g).preskace > 0) { naRedu(g).preskace--; continue; }
    break;
  }
  g.faza = 'potez';
  g.ceka = null;
}
export function sumnja(g, id, p) {
  provjeri(g, id, ['potez']);
  valjan(p);
  const trazene = [p.tko, p.namaz, p.soba];
  for (let d = 1; d < g.igraci.length; d++) {
    const o = g.igraci[(g.red + d) % g.igraci.length];
    const moguce = o.karte.filter(c => trazene.includes(c));
    if (moguce.length) {
      g.faza = 'pokazivanje';
      g.ceka = { igrac: o.id, moguce };
      g.zapis.push({ pita: id, sumnja: { ...p }, pokazuje: o.id });
      return { pokazuje: o.id, moguce: [...moguce] };
    }
  }
  g.faza = 'poslije';
  g.zapis.push({ pita: id, sumnja: { ...p }, pokazuje: null });
  return { pokazuje: null, moguce: [] };
}
export function pokazi(g, id, karta) {
  if (g.faza !== 'pokazivanje' || g.ceka.igrac !== id || !g.ceka.moguce.includes(karta)) throw new Error('Tu kartu ne možeš pokazati');
  g.faza = 'poslije';
  g.ceka = null;
  return karta;
}
export function zavrsi(g, id) {
  provjeri(g, id, ['potez', 'poslije']);
  dalje(g);
}
export function optuzba(g, id, p) {
  provjeri(g, id, ['potez', 'poslije']);
  valjan(p);
  if (Object.keys(KAT).every(k => g.omotnica[k] === p[k])) {
    g.pobjednik = id;
    g.faza = 'kraj';
    return true;
  }
  naRedu(g).preskace = 1; // kazna: pere suđe
  dalje(g);
  return false;
}
// Što smije vidjeti pojedini igrač
export function pogled(g, id) {
  const ja = g.igraci.find(i => i.id === id);
  return {
    karte: ja ? [...ja.karte] : [],
    igraci: g.igraci.map(i => ({ id: i.id, brojKarata: i.karte.length, preskace: i.preskace })),
    naRedu: naRedu(g).id,
    faza: g.faza,
    ceka: g.ceka ? { igrac: g.ceka.igrac, moguce: g.ceka.igrac === id ? [...g.ceka.moguce] : null } : null,
    pobjednik: g.pobjednik,
    omotnica: g.faza === 'kraj' ? { ...g.omotnica } : null
  };
}

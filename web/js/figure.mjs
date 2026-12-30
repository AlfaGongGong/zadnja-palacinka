// Figure igrača i hodanje po poljima.
import { S, C, R, X, Z, mat, mesh, ball, rea, zraka, pomak } from './ploca.mjs';
import { STRANICA, SOBE, putovi } from './polja.mjs';
const THREE = window.THREE;
const dugme = document.getElementById('k');

const svijet = (c, r) => [X(100 + STRANICA * (c + .5)), Z(40 + STRANICA * (r + .5))];
function pijun(boja) {
  const g = new THREE.Group();
  mesh(new THREE.CylinderGeometry(5, 11, 22, 20), mat(boja, { roughness: .35 }), 0, 11, 0, g);
  mesh(new THREE.CylinderGeometry(8, 8, 3, 20), mat(boja), 0, 22, 0, g);
  ball(8, boja, 0, 30, 0, g);
  S.add(g);
  return g;
}
rea.scale.set(.6, .6, .6);
const igraci = [['Jasa', '#1971c2', 7, 0], ['Dani', '#2f9e44', 7, 1], ['Ira', '#ae3ec9', 6, 0], ['Rea', '#222222', 6, 1], ['Joško', '#e8590c', 5, 0]]
  .map(([ime, boja, c, r], i) => ({ ime, boja, c, r, i, soba: null, f: ime === 'Rea' ? rea : pijun(boja) }));
const mjesto = p => p.soba
  ? [X(SOBE[p.soba].x + (p.i % 3) * 22), Z(SOBE[p.soba].y + Math.floor(p.i / 3) * 24)]
  : svijet(p.c, p.r);
for (const p of igraci) {
  const [x, z] = mjesto(p);
  p.f.position.set(x, 0, z);
}

const natpis = document.createElement('div');
natpis.id = 'natpis';
document.body.appendChild(natpis);
const prsten = mesh(new THREE.TorusGeometry(15, 2.2, 8, 32), mat(0xffd60a, { emissive: 0x886600 }), 0, 3, 0);
prsten.rotation.x = Math.PI / 2;

let red = 0, zauzet = false, oznake = [];
function stanje(tekst) {
  const p = igraci[red];
  natpis.style.background = p.boja;
  natpis.textContent = tekst || p.ime + ': baci kocke';
  prsten.position.set(p.f.position.x, 3, p.f.position.z);
}
function sljedeci() {
  zauzet = false;
  dugme.disabled = false;
  red = (red + 1) % igraci.length;
  stanje();
}
function ponudi(n) {
  const p = igraci[red];
  const zauzeto = new Set(igraci.filter(q => q !== p && !q.soba).map(q => q.c + ',' + q.r));
  const moguce = putovi(p.soba || p.c + ',' + p.r, n, zauzeto, !!p.soba);
  zauzet = true;
  dugme.disabled = true;
  if (!moguce.size) {
    stanje(p.ime + ' ne može nikamo');
    setTimeout(sljedeci, 1500);
    return;
  }
  for (const [k, { c, r, put }] of moguce) {
    const [x, z] = svijet(c, r);
    const boje = mat(SOBE[k] ? 0xff6b00 : 0x37b24d, { transparent: true, opacity: .65, emissive: SOBE[k] ? 0x662200 : 0x0b3d14 });
    const o = mesh(new THREE.BoxGeometry(STRANICA - 5, 1.5, STRANICA - 5), boje, x, 2, z);
    o.userData = { k, put };
    oznake.push(o);
  }
  stanje(p.ime + ': ' + n + ', dodirni polje');
}
function idi({ k, put }) {
  const p = igraci[red];
  for (const o of oznake) S.remove(o);
  oznake = [];
  const tocke = put.map(([c, r]) => svijet(c, r));
  if (p.soba) tocke.unshift(mjesto(p));
  p.soba = SOBE[k] ? k : null;
  [p.c, p.r] = k.split(',').map(Number);
  if (p.soba) tocke.push(mjesto(p));
  let i = 0, t0 = performance.now();
  (function skok(t) {
    const u = Math.min(1, Math.max(0, (t - t0) / 220)), a = tocke[i], b = tocke[i + 1] || a;
    p.f.position.set(a[0] + (b[0] - a[0]) * u, Math.sin(u * Math.PI) * 14, a[1] + (b[1] - a[1]) * u);
    prsten.position.set(p.f.position.x, 3, p.f.position.z);
    if (u === 1) { i++; t0 = t; }
    if (i < tocke.length - 1) return requestAnimationFrame(skok);
    p.f.position.y = 0;
    if (p.soba) stanje(p.ime + ' uđe u ' + SOBE[p.soba].ime + '!');
    setTimeout(sljedeci, p.soba ? 1800 : 500);
  })(t0);
}

addEventListener('baceno', e => { if (!zauzet) ponudi(e.detail); });
R.domElement.addEventListener('pointerup', e => {
  if (pomak >= 8 || !oznake.length) return;
  zraka.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, C);
  const pogodak = zraka.intersectObjects(oznake)[0];
  if (!pogodak) return;
  const cilj = pogodak.object.userData;
  idi(cilj);
});
stanje();

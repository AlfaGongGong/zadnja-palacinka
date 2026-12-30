// 3D ploča. Koordinate su iste kao na skici hodnika.
const THREE = window.THREE;
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.shadowMap.enabled = true;
document.body.appendChild(R.domElement);
const S = new THREE.Scene(), C = new THREE.PerspectiveCamera(40, 1, 1, 4000);
S.add(new THREE.HemisphereLight(0xffffff, 0xc9a27a, .75));
const L = new THREE.DirectionalLight(0xfff1d6, .55);
L.position.set(180, 400, 220);
L.castShadow = true;
Object.assign(L.shadow.camera, { left: -260, right: 260, top: 260, bottom: -260, far: 900 });
L.shadow.mapSize.set(1024, 1024);
S.add(L);

const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .75 }, o));
function mesh(g, m, x, y, z, p) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  (p || S).add(o);
  return o;
}
const X = x => x - 230, Z = y => y - 200;
const box = (w, h, d, c, x, y, z, p, o) => mesh(new THREE.BoxGeometry(w, h, d), mat(c, o), X(x), y, Z(z), p);
const ball = (r, c, x, y, z, p) => mesh(new THREE.SphereGeometry(r, 20, 14), mat(c), x, y, z, p);

// podovi
function tex(w, h, f) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  f(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(w, h);
  return t;
}
const laminat = (w, d) => tex(w / 64, d / 90, g => {
  g.fillStyle = '#e8e7e2'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#bcbab3'; g.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    g.strokeRect(i * 64, i % 2 ? 70 : -60, 64, 190);
    g.strokeRect(i * 64, i % 2 ? 260 : 130, 64, 190);
  }
});
const linoleum = tex(2, 2, g => {
  g.fillStyle = '#515359'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = i % 2 ? '#65676d' : '#43454a';
    g.fillRect((i * 97) % 256, (i * 57 + i * i) % 256, 3, 3);
  }
});
function pod(x1, y1, x2, y2, map) {
  box(x2 - x1, 8, y2 - y1, 0xffffff, (x1 + x2) / 2, -4, (y1 + y2) / 2, S, { map });
}
pod(100, 40, 230, 365, laminat(130, 325));
pod(230, 40, 236, 170, laminat(6, 130));
pod(236, 40, 360, 170, linoleum);

// zidovi: onaj ispred kamere se spusti
const zidovi = [];
function zid(nx, nz, dijelovi) {
  const g = new THREE.Group();
  S.add(g);
  zidovi.push({ g, nx, nz });
  for (const [x1, y1, x2, y2] of dijelovi) {
    const v = x1 === x2, d = v ? y2 - y1 : x2 - x1;
    box(v ? 8 : d + 8, 84, v ? d + 8 : 8, 0x2f9e44, (x1 + x2) / 2, 42, (y1 + y2) / 2, g);
    box(v ? 10 : d + 10, 5, v ? d + 10 : 10, 0x8ce99a, (x1 + x2) / 2, 85, (y1 + y2) / 2, g);
  }
  return g;
}
const gore = zid(0, -1, [[100, 40, 360, 40]]);
zid(1, 0, [[360, 40, 360, 170]]);
zid(0, 1, [[230, 170, 360, 170]]);
const desno = zid(1, 0, [[230, 260, 230, 365]]);
const dolje = zid(0, 1, [[100, 365, 230, 365]]);
const lijevo = zid(-1, 0, [[100, 40, 100, 294], [100, 354, 100, 365]]);

// vrata
function vrataX(p, cx, y, w, c) {
  box(w, 68, 11, 0x7a4a21, cx, 34, y, p);
  box(w - 8, 62, 13, c, cx, 31, y, p);
  for (const s of [8, -8]) ball(3, 0xffc53d, X(cx + w / 2 - 12), 32, Z(y) + s, p);
}
function vrataZ(p, x, cy, w, c) {
  box(11, 68, w, 0x7a4a21, x, 34, cy, p);
  box(13, 62, w - 8, c, x, 31, cy, p);
  for (const s of [8, -8]) ball(3, 0xffc53d, X(x) + s, 32, Z(cy + w / 2 - 12), p);
}
vrataX(gore, 315, 40, 66, 0x9c5b2b);
vrataX(dolje, 165, 365, 58, 0xf6e7c6);
vrataZ(lijevo, 100, 143, 56, 0xf6e7c6);
vrataZ(desno, 230, 336, 44, 0xffffff);

// ogledalo s bakrenim okvirom
box(9, 62, 32, 0xc7773f, 101, 40, 196, lijevo, { metalness: .8, roughness: .28, emissive: 0x3a1a08 });
box(11, 56, 26, 0xd6f1fb, 101, 40, 196, lijevo, { roughness: .1, emissive: 0x2a4a55 });
box(12, 34, 3, 0xffffff, 101, 46, 192, lijevo).rotation.x = .6;

// plakar u tri boje
box(24, 76, 82, 0x8a6a45, 235, 38, 215);
for (const [c, h] of [[0xf78fb8, 14], [0xa9d8f5, 38], [0xaaf0c9, 62]]) {
  for (const s of [-1, 1]) {
    box(3, 22, 38, c, 222, h, 215 + s * 20);
    box(3, 8, 2, 0x5c4a32, 220, h, 215 + s * 5);
  }
}

// vješalica s moto opremom
box(84, 4, 20, 0x9c6b3f, 165, 64, 54, gore);
box(84, 8, 3, 0x6b4423, 165, 56, 46, gore);
for (const [x, k, j, t] of [[145, 0xe03131, 0x25262b, 0xff922b], [186, 0xffd43b, 0x1c4a7a, 0xe9ecef]]) {
  ball(11, k, X(x), 77, Z(55), gore).scale.set(1, .95, 1.05);
  mesh(new THREE.SphereGeometry(11.6, 20, 8, Math.PI / 2 - 1, 2, 1.15, .65),
    mat(0x16202c, { roughness: .1, metalness: .6 }), X(x), 77, Z(55), gore).scale.set(1, .95, 1.05);
  ball(2.5, 0xced4da, X(x), 55, Z(49), gore);
  box(22, 32, 9, j, x, 34, 52, gore);
  box(23, 4, 10, t, x, 39, 52, gore);
  box(10, 5, 10, t, x, 52, 52, gore);
  box(2, 30, 10, 0xadb5bd, x, 34, 52, gore);
  for (const s of [-1, 1]) box(7, 30, 8, j, x + s * 14, 33, 52, gore).rotation.z = s * .16;
}

// palačinke
const px = X(332), pz = Z(145);
mesh(new THREE.CylinderGeometry(17, 14, 3, 32), mat(0xffffff), px, 2, pz);
for (const i of [0, 1, 2]) {
  mesh(new THREE.CylinderGeometry(11, 11, 3, 28, 1, false, i === 2 ? 1.2 : 0, i === 2 ? 5.1 : 6.283),
    mat(i % 2 ? 0xf2b95a : 0xe8a33d), px, 5 + i * 3, pz);
}
ball(3.5, 0x8a3b12, px - 3, 13, pz);

// Mačak Brkica
const macak = new THREE.Group();
macak.position.set(X(185), 0, Z(215));
S.add(macak);
const N = 0xff922b;
ball(14, N, 0, 14, 0, macak).scale.set(1, 1, 1.25);
const glava = new THREE.Group();
glava.position.set(0, 32, 12);
macak.add(glava);
ball(11, N, 0, 0, 0, glava);
ball(5, 0xfff4e6, 0, -4, 8, glava);
ball(1.6, 0xe64980, 0, -2, 13, glava);
for (const s of [-1, 1]) {
  mesh(new THREE.ConeGeometry(4.5, 9, 4), mat(N), s * 6, 11, 0, glava).rotation.z = -s * .35;
  ball(2.3, 0x2b8a3e, s * 4, 2, 9.5, glava);
  ball(1, 0x111111, s * 4, 2, 11.6, glava);
  for (const k of [-1, 1]) {
    mesh(new THREE.BoxGeometry(10, .4, .4), mat(0x4a2b12), s * 9, -4 + k * 1.5, 10, glava).rotation.z = s * k * .18;
  }
  ball(4.5, 0xfff4e6, s * 6, 3, 15, macak);
}
const rep = new THREE.Group();
rep.position.set(0, 10, -15);
macak.add(rep);
for (let i = 0; i < 8; i++) ball(4 - i * .2, i > 6 ? 0xfff4e6 : N, 0, i * i * .45, -i * 3, rep);

// kamera i dodir
let th = .35, ph = .75, dist = 640, skok = 0, pomak = 0, razmak = 0;
const prsti = new Map(), el = R.domElement, zraka = new THREE.Raycaster();
const ogranici = d => Math.max(260, Math.min(1200, d));
el.onpointerdown = e => {
  el.setPointerCapture(e.pointerId);
  prsti.set(e.pointerId, [e.clientX, e.clientY]);
  if (prsti.size === 1) pomak = 0;
  razmak = 0;
};
el.onpointermove = e => {
  const o = prsti.get(e.pointerId);
  if (!o) return;
  const dx = e.clientX - o[0], dy = e.clientY - o[1];
  prsti.set(e.pointerId, [e.clientX, e.clientY]);
  pomak += Math.abs(dx) + Math.abs(dy);
  if (prsti.size === 1) {
    th -= dx * .008;
    ph = Math.max(.12, Math.min(1.4, ph - dy * .006));
  } else {
    const [a, b] = [...prsti.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (razmak && d) dist = ogranici(dist * razmak / d);
    razmak = d;
    pomak = 99;
  }
};
el.onpointerup = el.onpointercancel = e => {
  prsti.delete(e.pointerId);
  razmak = 0;
  if (e.type !== 'pointerup' || pomak >= 8) return;
  zraka.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, C);
  if (!zraka.intersectObject(macak, true).length) return;
  skok = 1;
  const m = document.getElementById('m');
  m.textContent = 'Mijau! Nisam ja pojeo!';
  setTimeout(() => { m.textContent = ''; }, 2200);
};
el.onwheel = e => { dist = ogranici(dist + e.deltaY); };
function velicina() {
  R.setSize(innerWidth, innerHeight);
  C.aspect = innerWidth / innerHeight;
  C.fov = C.aspect < 1 ? 52 : 40;
  C.updateProjectionMatrix();
}
addEventListener('resize', velicina);
velicina();
const mirno = matchMedia('(prefers-reduced-motion:reduce)').matches;
function crtaj(t = 0) {
  requestAnimationFrame(crtaj);
  C.position.set(dist * Math.sin(ph) * Math.sin(th), dist * Math.cos(ph), dist * Math.sin(ph) * Math.cos(th));
  C.lookAt(0, 10, 0);
  for (const w of zidovi) {
    const ispred = w.nx * Math.sin(th) + w.nz * Math.cos(th) > .25 && ph > .3;
    w.g.scale.y += ((ispred ? .14 : 1) - w.g.scale.y) * .15;
  }
  if (!mirno) rep.rotation.z = Math.sin(t / 400) * .45;
  if (skok > 0) skok = Math.max(0, skok - .025);
  macak.position.y = Math.sin(skok * Math.PI) * 30;
  R.render(S, C);
}
crtaj();

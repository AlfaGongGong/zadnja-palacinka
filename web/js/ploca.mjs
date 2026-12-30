// 3D ploča. Koordinate su iste kao na skici hodnika.
import { POLJA, STRANICA } from './polja.mjs';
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
Object.assign(L.shadow.camera, { left: -500, right: 500, top: 500, bottom: -500, far: 1200 });
L.shadow.mapSize.set(2048, 2048);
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
function zid(nx, nz, dijelovi, boja = 0x2f9e44, rub = 0x8ce99a) {
  const g = new THREE.Group();
  S.add(g);
  zidovi.push({ g, nx, nz });
  for (const [x1, y1, x2, y2] of dijelovi) {
    const v = x1 === x2, d = v ? y2 - y1 : x2 - x1;
    box(v ? 8 : d + 8, 84, v ? d + 8 : 8, boja, (x1 + x2) / 2, 42, (y1 + y2) / 2, g);
    box(v ? 10 : d + 10, 5, v ? d + 10 : 10, rub, (x1 + x2) / 2, 85, (y1 + y2) / 2, g);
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
vrataZ(lijevo, 100, 143, 56, 0xb48ac8);
vrataZ(desno, 230, 336, 44, 0x9aa57e);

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

// Rea, američki stafford
const rea = new THREE.Group();
rea.position.set(X(185), 0, Z(215));
S.add(rea);
const CRNA = 0x1f1b1a, BIJELA = 0xf7f4ee;
ball(13, CRNA, 0, 17, -5, rea).scale.set(1, 1, 1.35);
ball(10, BIJELA, 0, 17, 7, rea).scale.set(1, 1.15, .8);
const glava = new THREE.Group();
glava.position.set(0, 35, 11);
rea.add(glava);
ball(12.5, CRNA, 0, 0, 0, glava).scale.set(1.1, 1, 1);
ball(7.5, BIJELA, 0, -4, 9, glava).scale.set(1.05, .85, 1.15);
ball(5, BIJELA, 0, 3, 9, glava).scale.set(.6, 1.7, .65);
ball(2.6, 0x2b2524, 0, -2, 17.5, glava);
ball(2, 0xe8798f, 0, -9, 13, glava).scale.set(1, .5, 1.2);
for (const s of [-1, 1]) {
  ball(2.4, 0x4a2b12, s * 5.5, 2, 10, glava);
  ball(1.3, 0x0b0b0b, s * 5.5, 2, 12, glava);
  ball(.5, 0xffffff, s * 5, 2.8, 13, glava);
  ball(.8, 0x8a807c, s * 2.5, -3, 16, glava);
  const uho = mesh(new THREE.ConeGeometry(4.5, 9, 8), mat(CRNA), s * 10, 10, -1, glava);
  uho.rotation.z = -s;
  uho.scale.z = .5;
  for (const z of [8, -13]) {
    mesh(new THREE.CylinderGeometry(3.6, 3.2, 14, 12), mat(z > 0 ? BIJELA : CRNA), s * 7, 7, z, rea);
    ball(4.2, BIJELA, s * 7, 2, z + 2, rea).scale.set(1, .6, 1.25);
  }
}
mesh(new THREE.TorusGeometry(8.5, 1.6, 8, 24), mat(0xc0392b), 0, 27, 8, rea).rotation.x = Math.PI / 2 - .45;
ball(2, 0xffc53d, 0, 23, 17, rea);
const rep = new THREE.Group();
rep.position.set(0, 22, -21);
rea.add(rep);
for (let i = 0; i < 6; i++) ball(2.8 - i * .3, i > 4 ? BIJELA : CRNA, 0, i * 2.4, -i * 2.2, rep);

// spavaća soba
pod(-210, 11, 26, 65, laminat(236, 54));
pod(-210, 65, 100, 223, laminat(310, 158));
const W = 0xdfe3e6, T = 0xffffff;
const zidTapeta = zid(0, -1, [[-210, 11, 26, 11]], W, T);
zid(1, 0, [[26, 11, 26, 65]], W, T);
zid(0, -1, [[26, 65, 100, 65]], W, T);
const zidProzor = zid(-1, 0, [[-210, 11, -210, 223]], W, T);
const zidCigla = zid(0, 1, [[-210, 223, 100, 223]], W, T);
box(1, 84, 154, W, 95.5, 42, 146, lijevo);

// tirkizna tapeta
const tapeta = tex(4, 1.4, g => {
  g.fillStyle = '#1f5560'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#4f8b93'; g.lineWidth = 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    g.save();
    g.translate(i * 64 + 32, j * 64 + 32);
    g.rotate((i + j * 3) % 4 * Math.PI / 2);
    g.beginPath();
    for (let k = -24; k <= 24; k += 12) { g.moveTo(k, -30); g.lineTo(30, -k); }
    g.stroke();
    g.restore();
  }
});
box(232, 84, 1, 0xffffff, -92, 42, 15.5, zidTapeta, { map: tapeta });

// cigle
const cigle = tex(1, 2, g => {
  g.fillStyle = '#e4e3da'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = 'rgba(80,82,76,.25)';
    g.beginPath(); g.arc(i * 97 % 256, i * 61 % 256, 6 + i % 11, 0, 7); g.fill();
  }
  g.strokeStyle = '#aeada4'; g.lineWidth = 3;
  for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) g.strokeRect(c * 80 + (r % 2) * 40, r * 32, 80, 32);
});
box(76, 84, 36, 0xffffff, -168, 42, 201, zidCigla, { map: cigle });

// prozor s noćnim gradom
const noc = tex(1, 1, g => {
  g.fillStyle = '#14213d'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 110; i++) {
    g.fillStyle = i % 5 ? '#ffd166' : '#ff6b6b';
    g.fillRect(i * 83 % 256, 150 + i * 47 % 100, 4, 4);
  }
  g.fillStyle = '#ffd166'; g.fillRect(176, 80, 5, 100); g.fillRect(170, 100, 17, 9);
});
box(3, 56, 104, 0xffffff, -204.5, 50, 95, zidProzor);
for (const s of [-1, 1]) box(3, 46, 42, 0xffffff, -203, 50, 95 + s * 24, zidProzor, { map: noc, emissive: 0x1a2038 });
box(8, 7, 110, 0x6c737a, -203, 80, 95, zidProzor);
for (const y of [19, 25]) box(3, 84, 3, 0xf1ede0, -203, 42, y, zidProzor);

// krevet
const uzglavlje = tex(2, 1, g => {
  g.fillStyle = '#c4b4a0'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#a5947f'; g.lineWidth = 5;
  for (let i = -8; i < 14; i++) { g.beginPath(); g.moveTo(0, i * 28); g.lineTo(256, i * 28 + 90); g.stroke(); }
});
box(10, 52, 112, 0xffffff, -197, 26, 71, S, { map: uzglavlje });
box(188, 18, 106, 0xb8875f, -98, 9, 71);
const poplun = tex(2, 2, g => {
  g.fillStyle = '#4d6a80'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = i % 3 ? '#9db4bd' : '#22384f';
    g.fillRect(i * 71 % 256, i * 43 % 256, 9, 3);
  }
  g.fillStyle = '#e8957a';
  for (let x = 20; x < 256; x += 64) for (let y = 0; y < 256; y += 12) g.fillRect(x + (y % 24 ? 4 : 0), y, 7, 7);
});
box(180, 14, 108, 0xffffff, -94, 25, 71, S, { map: poplun });
for (const y of [46, 97]) box(30, 9, 38, 0xf6f1e7, -172, 36, y);
box(17, 3, 21, 0xff4d6d, -45, 33, 96).rotation.y = .5;

// TV na nosaču u uglu
const tv = new THREE.Group();
tv.position.set(X(-2), 56, Z(40));
tv.rotation.y = -Math.PI / 4;
zidTapeta.add(tv);
mesh(new THREE.BoxGeometry(66, 38, 3), mat(0x14151a), 0, 0, 0, tv);
mesh(new THREE.BoxGeometry(60, 32, 1), mat(0x2b4a6f, { roughness: .15, emissive: 0x0d1b2e }), 0, 0, 2, tv);
mesh(new THREE.BoxGeometry(5, 5, 26), mat(0x555a62), 0, 0, -14, tv);

// plakar s ladicama
const daske = tex(3, 1, g => {
  g.fillStyle = '#f1efea'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#cfccc4';
  for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 4, 256);
});
box(226, 80, 34, 0xe4e1da, -17, 40, 204);
box(232, 5, 38, 0xc9a36b, -17, 82, 203);
const krilo = (x, w, h, y) => box(w, h, 2, 0xffffff, x, y, 186, S, { map: daske });
krilo(-99, 58, 74, 41);
krilo(-42, 48, 50, 53);
krilo(8, 48, 50, 53);
krilo(65, 58, 74, 41);
krilo(-17, 98, 11, 19);
krilo(-17, 98, 11, 7);
for (const [x, y] of [[-76, 42], [-22, 46], [-12, 46], [42, 42]]) ball(2.6, 0x6b4a2b, X(x), y, Z(183.5));
for (const y of [19, 7]) for (const x of [-42, 8]) box(11, 4, 3, 0x6b4a2b, x, y, 184);
box(26, 30, 10, 0x1b1b20, -80, 28, 179);
box(3, 14, 2, 0xffd60a, -80, 49, 182);
// spužva na plakaru
mesh(new THREE.CylinderGeometry(10, 10, 80, 20), mat(0xf7d774), X(-20), 95, Z(204)).rotation.z = Math.PI / 2;

// kupatilo
{
pod(230, 258, 430, 438, tex(5, 5, g => {
  g.fillStyle = '#86868a'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#6d6d72'; g.lineWidth = 5; g.strokeRect(0, 0, 256, 256);
}));
const siva = 0x77767a, rub = 0xd8d8d8, menta = 0xbfe3d0;
const zidS = zid(0, -1, [[230, 258, 430, 258]], siva, rub);
const zidI = zid(1, 0, [[430, 258, 430, 438]], siva, rub);
const zidJ = zid(0, 1, [[230, 438, 430, 438]], siva, rub);
const zidZ = zid(-1, 0, [[230, 365, 230, 438]], siva, rub);
desno.userData.kupatilo = zidZ.userData.kupatilo = true;
box(1, 84, 56, siva, 234.5, 42, 286, desno);
box(1, 84, 7, siva, 234.5, 42, 361.5, desno);
box(192, 18, 1, menta, 330, 46, 262.5, zidS);
box(1, 18, 172, menta, 425.5, 46, 348, zidI);
box(192, 18, 1, menta, 330, 46, 433.5, zidJ);
const valjak = (a, b, h, c, x, y, z, p, o) => mesh(new THREE.CylinderGeometry(a, b, h, 24), mat(c, o), X(x), y, Z(z), p);

// plakar u kupatilu
const lice = tex(1, 1, g => {
  g.fillStyle = '#f4efe6'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#b9b2a6';
  for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 3);
});
box(100, 82, 32, 0xe8e2d8, 288, 41, 278);
for (const [x, y, w, h] of [[263, 56, 48, 48], [313, 56, 48, 48], [288, 26, 98, 10], [263, 11, 48, 18], [313, 11, 48, 18]]) {
  box(w, h, 2, 0xffffff, x, y, 295, S, { map: lice, roughness: .25 });
  ball(2, 0xd9dde0, X(w > 50 ? 288 : x < 288 ? 282 : 294), h > 20 ? y - 8 : y, Z(297.5));
}

// wc s pečatima
const pecati = tex(1, 1, g => {
  g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, 256, 256);
  g.lineWidth = 5;
  for (let i = 0; i < 22; i++) {
    g.strokeStyle = i % 4 ? '#55565c' : '#c0392b';
    const x = i * 89 % 236, y = i * 57 % 236;
    g.beginPath();
    if (i % 2) g.arc(x + 10, y + 10, 17, 0, 7); else g.rect(x, y, 40, 24);
    g.stroke();
  }
});
const wc = new THREE.Group();
wc.position.set(X(408), 0, Z(282));
wc.rotation.y = -Math.PI / 4;
S.add(wc);
mesh(new THREE.BoxGeometry(32, 22, 13), mat(0xd9b96a), 0, 56, -18, wc);
mesh(new THREE.CylinderGeometry(2, 2, 34, 8), mat(0xeeeeee), 0, 30, -19, wc);
mesh(new THREE.CylinderGeometry(13, 8, 22, 24), mat(0xf2f2ee), 0, 11, 4, wc).scale.z = 1.25;
const daska = mesh(new THREE.TorusGeometry(10, 4, 10, 28), mat(0xffffff, { map: pecati }), 0, 23, 4, wc);
daska.rotation.x = Math.PI / 2;
daska.scale.y = 1.25;
mesh(new THREE.CylinderGeometry(13, 13, 2, 28), mat(0xffffff, { map: pecati }), 0, 38, -11, wc).rotation.x = Math.PI / 2 - .15;
for (const [x, z] of [[358, 273], [372, 271], [424, 318]]) {
  valjak(6, 6, 20, 0xbfe0ea, x, 10, z, S, { transparent: true, opacity: .7 });
  valjak(2.5, 2.5, 4, 0x2a9d8f, x, 22, z);
}

// lavabo i ogledalo
box(28, 34, 42, 0xf1ede6, 411, 17, 334);
box(1, 28, 1, 0x999999, 396.5, 17, 334);
for (const z of [329, 339]) ball(1.8, 0xb9bec3, X(395.5), 24, Z(z));
box(36, 7, 48, 0xffffff, 408, 38, 334);
valjak(13, 9, 3, 0xdfe6ea, 403, 42, 334);
valjak(1.5, 1.5, 10, 0xc0c6cc, 418, 47, 334);
box(9, 2, 3, 0xc0c6cc, 414, 52, 334);
valjak(3, 3, 11, 0xf06595, 420, 47, 317);
valjak(3, 3, 13, 0xb197fc, 420, 48, 325);
box(2, 32, 46, 0xe9e4da, 425, 70, 334, zidI);
box(3, 27, 41, 0x9fc3cf, 424.5, 70, 334, zidI, { metalness: .6, roughness: .15, emissive: 0x1d2b30 });
box(10, 4, 48, 0xffffff, 421, 90, 334, zidI, { emissive: 0x776644 });

// tuš kabina
const luk = (r, h, c, y, o, otvoren) => mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, otvoren, Math.PI, Math.PI / 2), mat(c, o), X(426), y, Z(434));
luk(78, 8, 0x55555a, 4);
luk(73, 1, 0xf0eeea, 8.5);
luk(76, 66, 0xcdeaf2, 41, { transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }, true).castShadow = false;
luk(77, 4, 0xffffff, 76, { side: THREE.DoubleSide }, true);
for (const [x, z] of [[350, 434], [372, 380], [426, 356]]) box(3, 68, 3, 0xffffff, x, 42, z);
valjak(1.6, 1.6, 66, 0x5b5e63, 423, 52, 402);
box(18, 3, 18, 0x44474c, 411, 86, 402);
box(5, 13, 9, 0x44474c, 418, 58, 402).rotation.z = -.4;
mesh(new THREE.TorusGeometry(11, 1.2, 8, 24), mat(0x5b5e63), X(422), 32, Z(402)).rotation.y = Math.PI / 2;
for (const [y, c] of [[60, 0x74c0fc], [47, 0xff8787], [34, 0xffffff]]) {
  box(12, 2, 16, 0x222222, 418, y, 424);
  for (const d of [-4, 4]) valjak(2.6, 2.6, 9, c, 418, y + 5, 424 + d);
}
box(6, 24, 18, 0xb8b6b2, 372, 66, 379).rotation.y = -.8;

// veš mašina
box(50, 52, 46, 0xf4f4f2, 298, 26, 411);
box(48, 9, 2, 0x202226, 298, 46, 387);
mesh(new THREE.TorusGeometry(15, 3, 10, 32), mat(0x2b2d31), X(298), 23, Z(387));
mesh(new THREE.CircleGeometry(13, 32), mat(0x10151c, { roughness: .1, metalness: .5 }), X(298), 23, Z(387)).rotation.y = Math.PI;
box(8, 4, 1, 0x74c0fc, 288, 46, 385.5, S, { emissive: 0x2266aa });
ball(3, 0x111111, X(310), 46, Z(385));
box(34, 18, 28, 0xd8c7ae, 296, 61, 414);
valjak(13, 11, 5, 0xf3d9c4, 294, 73, 413).rotation.z = .5;
for (const z of [398, 424]) valjak(6, 6, 9, 0xffffff, 320, 57, z);

// otirač
box(38, 2, 66, 0x3d3d44, 375, 1, 334);
}

// polja za kretanje: tanke linije, zlatna su pred vratima
for (const { x, y, vrata } of POLJA) {
  const a = STRANICA;
  for (const s of [-1, 1]) {
    box(a, .6, 1.8, 0x8a5a2b, x, .5, y + s * (a / 2 - .9)).castShadow = false;
    box(1.8, .6, a, 0x8a5a2b, x + s * (a / 2 - .9), .5, y).castShadow = false;
  }
  if (vrata) box(a - 4, .4, a - 4, 0xffb000, x, .4, y, S, { transparent: true, opacity: .4 }).castShadow = false;
}

// kamera i dodir
let th = .35, ph = .5, dist = 640, skok = 0, pomak = 0, razmak = 0;
// pogledi: [x, z, udaljenost, kut, natpis na dugmetu]
const pogledi = [[100, 148, 470, -1.45, 'Cijeli stan'], [-120, 25, 1050, .35, 'Soba'], [-285, -83, 580, 2.35, 'Hodnik'], [0, 2, 640, .35, 'Kupatilo']];
let pogled = 3, tx = 0, tz = 2;
document.getElementById('b').onclick = e => {
  pogled = (pogled + 1) % pogledi.length;
  [, , dist, th] = pogledi[pogled];
  e.target.textContent = pogledi[pogled][4];
};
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
  if (!zraka.intersectObject(rea, true).length) return;
  skok = 1;
  const m = document.getElementById('m');
  m.textContent = 'Vau! Pljeskavicu vraćam u utorak!';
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
  tx += (pogledi[pogled][0] - tx) * .1;
  tz += (pogledi[pogled][1] - tz) * .1;
  C.position.set(tx + dist * Math.sin(ph) * Math.sin(th), dist * Math.cos(ph), tz + dist * Math.sin(ph) * Math.cos(th));
  C.lookAt(tx, 10, tz);
  for (const w of zidovi) {
    const ispred = (pogled === 0 && w.g.userData.kupatilo) || (w.nx * Math.sin(th) + w.nz * Math.cos(th) > .25 && ph > .3);
    w.g.scale.y += ((ispred ? .14 : 1) - w.g.scale.y) * .15;
  }
  if (!mirno) rep.rotation.z = Math.sin(t / 160) * .5;
  if (skok > 0) {
    skok = Math.max(0, skok - .025);
    rea.position.y = Math.sin(skok * Math.PI) * 30;
  }
  R.render(S, C);
}
crtaj();

export { S, C, R, X, Z, mat, mesh, ball, rea, zraka, pomak };

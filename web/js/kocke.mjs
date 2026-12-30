// Dvije kocke koje se bacaju u prozorčiću.
const THREE = window.THREE;
const el = id => document.getElementById(id);
const kr = new THREE.WebGLRenderer({ canvas: el('kc'), antialias: true, alpha: true });
kr.setPixelRatio(Math.min(devicePixelRatio, 2));
const scena = new THREE.Scene(), oko = new THREE.PerspectiveCamera(35, 1.3, .1, 100);
oko.position.set(0, 11, 6);
oko.lookAt(0, 0, 0);
scena.add(new THREE.HemisphereLight(0xffffff, 0x886644, .85));
const svjetlo = new THREE.DirectionalLight(0xffffff, .4);
svjetlo.position.set(3, 8, 4);
scena.add(svjetlo);

const TOCKE = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
function strana(n) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#d8c9a8'; g.lineWidth = 14; g.strokeRect(0, 0, 256, 256);
  g.fillStyle = n === 1 ? '#c0392b' : '#3a2210';
  for (const i of TOCKE[n]) {
    g.beginPath();
    g.arc(58 + i % 3 * 70, 58 + Math.floor(i / 3) * 70, n === 1 ? 36 : 25, 0, 7);
    g.fill();
  }
  return new THREE.MeshStandardMaterial({ roughness: .4, map: new THREE.CanvasTexture(c) });
}
const LICA = [3, 4, 1, 6, 2, 5];
const NORMALE = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const kocke = [0, 1].map(() => {
  const k = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), LICA.map(strana));
  scena.add(k);
  return k;
});

let baca = false, zbroj = 0;
function baci() {
  if (baca) return;
  baca = true;
  el('zbroj').textContent = '';
  el('pop').style.display = 'grid';
  const c = kr.domElement;
  kr.setSize(c.clientWidth, c.clientHeight, false);
  oko.aspect = c.clientWidth / c.clientHeight;
  oko.updateProjectionMatrix();
  const gore = new THREE.Vector3(0, 1, 0);
  const plan = kocke.map((k, i) => {
    const v = 1 + Math.floor(Math.random() * 6);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...NORMALE[LICA.indexOf(v)]), gore);
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(gore, (Math.random() - .5) * 1.2));
    const os = new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize();
    return { k, v, q, os, x: i ? 1.4 : -1.4, z: (Math.random() - .5) * 1.4 };
  });
  const start = performance.now();
  const traje = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 1500;
  (function korak(sad) {
    const u = Math.min(1, Math.max(0, (sad - start) / traje)), m = 1 - u;
    for (const p of plan) {
      p.k.position.set(p.x - m * m * 5, .85 + Math.abs(Math.cos(u * Math.PI * 3.5)) * m * m * 4, p.z + m * m * 2);
      p.k.quaternion.setFromAxisAngle(p.os, m * m * 16).multiply(p.q);
    }
    kr.render(scena, oko);
    if (u < 1) return requestAnimationFrame(korak);
    baca = false;
    zbroj = plan[0].v + plan[1].v;
    el('zbroj').textContent = `${plan[0].v} + ${plan[1].v} = ${plan[0].v + plan[1].v} koraka`;
  })(start);
}
el('k').onclick = baci;
el('ok').onclick = () => {
  if (baca) return;
  el('pop').style.display = 'none';
  if (!zbroj) return;
  dispatchEvent(new CustomEvent('baceno', { detail: zbroj }));
  zbroj = 0;
};

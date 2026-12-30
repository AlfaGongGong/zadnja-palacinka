import assert from 'node:assert/strict';
import { TKO, NAMAZ, SOBA, SVE } from '../web/js/podaci.mjs';
import * as P from '../web/js/pravila.mjs';

assert.equal(new Set(SVE.map(x => x.id)).size, 21);
for (let s = 1; s <= 500; s++) {
  const n = 2 + (s % 5);
  const g = P.novaIgra(Array.from({ length: n }, (_, i) => 'i' + i), s);
  const sve = [...g.igraci.flatMap(i => i.karte), ...Object.values(g.omotnica)];
  assert.equal(sve.length, 21);
  assert.equal(new Set(sve).size, 21);
  const vel = g.igraci.map(i => i.karte.length);
  assert.ok(Math.max(...vel) - Math.min(...vel) <= 1);
  for (let k = 0; k < 30; k++) {
    const id = P.naRedu(g).id;
    const p = { tko: TKO[(s + k) % 6].id, namaz: NAMAZ[k % 6].id, soba: SOBA[(s + k) % 9].id };
    const r = P.sumnja(g, id, p);
    if (r.pokazuje) {
      assert.notEqual(r.pokazuje, id);
      P.pokazi(g, r.pokazuje, r.moguce[0]);
    }
    assert.equal(P.pogled(g, id).omotnica, null);
    P.zavrsi(g, id);
  }
  const id = P.naRedu(g).id;
  assert.equal(P.optuzba(g, id, g.omotnica), true);
  assert.equal(g.pobjednik, id);
  assert.throws(() => P.zavrsi(g, id));
}
const g = P.novaIgra(['a', 'b'], 7);
const krivo = { ...g.omotnica, tko: TKO.find(x => x.id !== g.omotnica.tko).id };
assert.throws(() => P.zavrsi(g, 'b'));
assert.equal(P.optuzba(g, 'a', krivo), false);
assert.equal(P.naRedu(g).id, 'b');
P.zavrsi(g, 'b');
assert.equal(P.naRedu(g).id, 'b');
P.zavrsi(g, 'b');
assert.equal(P.naRedu(g).id, 'a');
console.log('TEST PRAVILA OK');

import { POLJA, VRATA } from '../web/js/polja.mjs';
assert.equal(POLJA.length, 56);
assert.equal(POLJA.filter(p => p.vrata).length, Object.keys(VRATA).length);
console.log('TEST POLJA OK');

import { putovi } from '../web/js/polja.mjs';
assert.equal(putovi('5,0', 1).size, 3);
assert.ok(putovi('0,3', 12, new Set(), true).has('3,9'));
assert.ok(!putovi('0,3', 12, new Set(), true).has('0,3'));
assert.equal(putovi('0,3', 5, new Set(['0,3']), true).size, 0);
console.log('TEST HODANJA OK');

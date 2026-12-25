// Gölge Müzesi: her turun salonları çözülebilir mi, en az / en çok küp hesabı doğru mu, art arda turlar farklı mı?
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const kok = path.join(__dirname, '..');
const oku = (p) => fs.readFileSync(path.join(kok, p), 'utf8');
const html = oku('oyun-atolyesi/golge.html');
const kod = html.slice(html.indexOf('const TEMEL='), html.indexOf('let tur=1'));
assert.ok(kod.length > 100, 'salon üreticisi bulunamadı');
const w = {};
const c = vm.createContext({ window: w });
vm.runInContext(oku('features/shared/oyun-parcalari.js'), c);
c.UfkoraOyun = w.UfkoraOyun;
const { views, solve, salonlar, cevap, sum } = vm.runInContext(`(()=>{${kod};return{views,solve,salonlar,cevap,sum}})()`, c);

// 3 × 3 zeminde 0–3 kat bütün yapılar: aynı görünümü verenlerin gerçek en azı ve en çoğu.
const gruplar = new Map();
for (let n = 1; n < 4 ** 9; n++) {
  const d = Array.from({ length: 9 }, (_, i) => (n >> (2 * i)) & 3);
  const m = (a, b, e) => Math.max(d[a], d[b], d[e]);
  const ad = [m(0, 3, 6), m(1, 4, 7), m(2, 5, 8), m(0, 1, 2), m(3, 4, 5), m(6, 7, 8), ...d.map((v) => (v ? 1 : 0))].join('');
  const t = d.reduce((a, b) => a + b, 0);
  const g = gruplar.get(ad);
  if (!g) gruplar.set(ad, { d, mn: t, mx: t });
  else { g.mn = Math.min(g.mn, t); g.mx = Math.max(g.mx, t); }
}
for (const { d, mn, mx } of gruplar.values()) {
  const s = solve(views([d.slice(0, 3), d.slice(3, 6), d.slice(6)]));
  assert.ok(s.mn === mn && s.mx === mx, `${d}: ${s.mn}/${s.mx}, gerçek ${mn}/${mx}`);
}

const ilk = salonlar(1);
for (let t = 1; t <= 200; t++) {
  const lv = salonlar(t);
  assert.equal(lv.length, 6);
  assert.equal(JSON.stringify(salonlar(t)), JSON.stringify(lv), 'aynı tur aynı salonları vermeli');
  lv.forEach((l, i) => {
    assert.ok(l.h.length === ilk[i].h.length && l.h.every((r) => r.length === l.h.length));
    assert.ok(l.h.flat().every((v) => Number.isInteger(v) && v >= 0 && v <= 4));
    assert.ok(Math.abs(cevap(l.h, l.goal) - cevap(ilk[i].h, l.goal)) <= 4, `tur ${t}, salon ${i + 1}: zorluk`);
    if (t > 1) assert.notEqual(cevap(l.h, l.goal), cevap(salonlar(t - 1)[i].h, l.goal), `tur ${t}, salon ${i + 1}: cevap aynı`);
  });
  assert.ok(sum(lv[3].h) > cevap(lv[3].h, 'min'), 'dördüncü salonda küp tasarrufu olmalı');
}
assert.ok(!/https?:\/\//.test(html), 'dış adres olmamalı');
console.log(`Gölge Müzesi: ${gruplar.size} görünüm ve 200 tur doğrulandı.`);

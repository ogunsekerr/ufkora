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
vm.runInContext(oku('features/ogretmen/sonuc-kodu.js'), c);
c.UfkoraKod = w.UfkoraKod;
c.UfkoraOyun = w.UfkoraOyun;
const { views, solve, salonlar, cevap, sum, bulmacaKodu, bulmacaOku } = vm.runInContext(`(()=>{${kod};return{views,solve,salonlar,cevap,sum,bulmacaKodu,bulmacaOku}})()`, c);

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
// Bulmaca kodu: gidip gelme, yazım hatası, sonuç koduyla karışmama.
const kodlar = new Set();
let sayac = 7;
const zar = (n) => { sayac = (Math.imul(sayac, 1103515245) + 12345) >>> 0; return (sayac >>> 8) % n; };
for (let i = 0; i < 3000; i++) {
  const h = i ? Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => (zar(3) ? zar(5) : 0))) : Array.from({ length: 4 }, () => Array(4).fill(4));
  if (!h.flat().some(Boolean)) continue;
  const t = JSON.stringify(views(h)), k = bulmacaKodu(views(h));
  assert.equal(k.length, 10);
  assert.equal(JSON.stringify(bulmacaOku(`${k.slice(0, 5).toLowerCase()} ${k.slice(5)}`).t), t);
  assert.ok(w.UfkoraKod.oku(k).hata, 'öğretmen sayfası bulmaca kodunu sonuç sanmamalı');
  kodlar.add(k);
  if (i > 300) continue;
  const A = w.UfkoraKod.ALFABE;
  for (let j = 0; j < 10; j++) {
    const c1 = A[(A.indexOf(k[j]) + 1 + zar(22)) % 23];
    assert.ok(bulmacaOku(k.slice(0, j) + c1 + k.slice(j + 1)).hata, 'tek yanlış karakter yakalanmalı');
    if (j && k[j] !== k[j - 1]) assert.ok(bulmacaOku(k.slice(0, j - 1) + k[j] + k[j - 1] + k.slice(j + 1)).hata, 'yer değiştirme yakalanmalı');
  }
}
assert.ok(kodlar.size > 2900);
assert.ok(bulmacaOku(w.UfkoraKod.yaz('golge', 1, [1, 1, 1, 1, 1, 1])).hata.includes('sonuç kodu') && bulmacaOku('').hata);
assert.ok(!/https?:\/\//.test(html), 'dış adres olmamalı');
console.log(`Gölge Müzesi: ${gruplar.size} görünüm ve 200 tur doğrulandı.`);

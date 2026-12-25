// Paylaşım Makinesi ve Panayır Müfettişi: her turun sayıları geçerli mi, art arda turlar farklı mı?
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const kok = path.join(__dirname, '..');
const oku = (p) => fs.readFileSync(path.join(kok, p), 'utf8');
const parcalar = oku('features/shared/oyun-parcalari.js');
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

function uretici(dosya, bas, son, ad) {
  const html = oku(dosya);
  const kod = html.slice(html.indexOf(bas), html.indexOf(son));
  assert.ok(kod.length > 100, `${dosya}: üretici bulunamadı`);
  const w = {};
  const c = vm.createContext({ window: w, U: { gcd } });
  vm.runInContext(parcalar, c);
  c.UfkoraOyun = w.UfkoraOyun;
  vm.runInContext(kod, c);
  const f = (tur) => JSON.parse(JSON.stringify(vm.runInContext(`${ad}(${tur})`, c)));
  f.calis = (ifade) => vm.runInContext(ifade, c);
  return f;
}

const pide = uretici('oyun-atolyesi/pide.html', 'const YER=', 'let tur=1', 'siparisler');
const sayi = (o) => JSON.stringify([o.a, o.b, o.f]);
for (let t = 1; t <= 200; t++) {
  const o = pide(t);
  assert.equal(o.length, 8);
  assert.deepEqual(pide(t), o, 'aynı tur aynı sayıları vermeli');
  const [s1, s2, s3, s4, s5, s6, s7, s8] = o;
  assert.equal(s1.a, 1);
  assert.ok(s2.b === s1.b && s2.a > 1 && s2.a < s2.b && gcd(s2.a, s2.b) === 1);
  assert.ok(s3.a < s3.b && gcd(s3.a, s3.b) === 1 && s3.b !== s1.b);
  assert.ok(s4.b === s3.b && s4.a > s4.b);
  assert.deepEqual([...s5.sira].sort(), [0, 1, 2, 3]);
  assert.ok(s6.a > 2 * s6.b && s6.a <= 10 && s6.a % s6.b);
  assert.ok(s7.a < s7.b && gcd(s7.a, s7.b) > 1);
  // Bıçak: üç seçenekten tam biri dilim artırmaz; 3, 6 ve 7. bölümde o bıçak kişi sayısı değildir.
  o.forEach((x, i) => {
    if (!x.a) return;
    assert.equal(new Set(x.bicak).size, 3);
    const tam = x.bicak.filter((k) => (x.a * k) % x.b === 0);
    assert.equal(tam.length, 1, `tur ${t}, bölüm ${i + 1}: ${x.bicak}`);
    assert.equal(tam[0] === x.b, [0, 1, 3].includes(i));
    assert.ok((x.a * tam[0]) / x.b <= 24, 'pay sayacın sınırında');
    const d = pide.calis(`dagit(${x.a},${x.b},${tam[0]})`);
    assert.ok(d.artan === 0 && d.per * x.b === d.T && d.per * x.b === x.a * tam[0]);
    for (const k of x.bicak) { const e = pide.calis(`dagit(${x.a},${x.b},${k})`); assert.equal(e.per * x.b + e.artan, x.a * k); }
  });
  const [d1, d2] = s5.defter;
  assert.ok(d1[0] < d1[1] && d2[0] > d2[1] && gcd(...d1) === 1 && gcd(...d2) === 1);
  for (const [a, b] of s5.defter) assert.ok(!o.some((x) => x.a === a && x.b === b), 'defter satırı oyunda kesilmemiş olmalı');
  const p = (s8.b * s8.f[0]) / s8.f[1];
  { const d = pide.calis(`dagit(${p},${s8.b},${s8.f[1]},${s8.f[0]})`); assert.ok(d.artan === 0 && d.doyan === s8.b); }
  assert.ok(Number.isInteger(p) && p >= 1 && p <= 12);
  if (t > 1) { const e = pide(t - 1); o.forEach((x, i) => { if (!x.rule) assert.notEqual(sayi(x), sayi(e[i]), `tur ${t}, bölüm ${i + 1}`); }); }
}
assert.deepEqual(pide(1).map(sayi), [[1, 3], [2, 3], [3, 4], [5, 4], [], [7, 3], [4, 6], [undefined, 8, [3, 4]]].map(([a, b, f]) => sayi({ a, b, f })));

const panayir = uretici('oyun-atolyesi/panayir.html', 'const T3=', 'let tur=1', 'tezgahlar');
for (let t = 1; t <= 200; t++) {
  const lv = panayir(t);
  assert.equal(lv.length, 6);
  assert.deepEqual(panayir(t), lv);
  for (const l of lv) {
    const top = (d) => d.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(top(l.p) - 1) < 1e-9 && Math.abs(top(l.cp) - 1) < 1e-9 && l.p.every((x) => x > 0), l.name);
    assert.equal(l.p.length, l.faces.length);
    assert.equal(l.ok, l.p.every((x, i) => Math.abs(x - l.cp[i]) < 1e-9), `${t} ${l.name}: iddia ve gerçek`);
    assert.ok(l.tg >= 0 && l.tg < l.faces.length);
    if (l.heavy != null) assert.equal(l.p[l.heavy], Math.max(...l.p));
    // Beklenen tahmin: içi görünen kavanozda gerçek olasılık, ötekilerde iddia.
    const taban = l.type === 'kavanoz' ? l.p : l.cp;
    assert.equal(l.ex, Math.round(taban[l.tg] * 60), `${t} ${l.name}: beklenen`);
    assert.ok(!/undefined|NaN/.test(JSON.stringify(l)), l.name);
  }
  assert.equal(new Set(lv.map((l) => l.type)).size, 6, 'altı tezgâhın düzeneği farklı');
  assert.equal(lv.filter((l) => l.ok).length, 3, 'iddiaların tam yarısı doğru');
  assert.equal(lv[2].p[0], lv[2].cil / 20);
  assert.ok(lv[1].sec.every((x) => x === 0.25), 'çarkın dilimleri eş çizilir');
  if (t > 1) {
    const e = panayir(t - 1);
    lv.forEach((l, i) => assert.notDeepEqual([l.tg, l.p, l.cp], [e[i].tg, e[i].p, e[i].cp], `tur ${t}, ${l.name}`));
  }
}
// Kese ve kanıt gücü
const P = (x) => panayir.calis(x);
assert.equal(P('harcanabilir(KESE,0)'), 250);
assert.equal(P('harcanabilir(10,5)'), 10);
assert.equal(P('harcanabilir(60,0)'), 10);
for (let t = 1; t <= 40; t++) for (let i = 0; i < 6; i++) {
  let once = 1;
  for (const n of [10, 50, 100, 250]) {
    const y = P(`yanilma(tezgahlar(${t})[${i}],${n})`);
    assert.ok(y > 0 && y < once, `tur ${t}, tezgâh ${i + 1}: deneme arttıkça yanılma azalmalı`); once = y;
  }
}
const g = (n, i = 0) => P(`olcu(tezgahlar(1)[${i}],${n})`);
assert.deepEqual([20, 50, 120].map((n) => g(n)), [0, 1, 2]);
assert.ok(Math.abs(P('yanilma(tezgahlar(1)[0],100)') - 0.08) < 0.01);
// Yanlış karara "güçlü" demek yıldızları siler; zayıf kanıtı zayıf saymak ödüllenir.
assert.equal(P('puan(tezgahlar(1)[0],20,30,false,2).s'), 0);
assert.equal(P('puan(tezgahlar(1)[0],20,30,false,0).s'), 2);
assert.equal(P('puan(tezgahlar(1)[0],120,30,true,2).s'), 3);
for (const f of ['pide', 'panayir']) {
  const h = oku(`oyun-atolyesi/${f}.html`);
  assert.ok(!/https?:\/\//.test(h), `${f}: dış adres olmamalı`);
  assert.ok(h.includes('oyun-parcalari.js') && h.includes('oyun-kabugu.js'));
}
console.log('Oyun turları: 200 tur doğrulandı.');

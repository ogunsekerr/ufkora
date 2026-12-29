// Sonuç kodu ve ders kartları: gidiş dönüş, yazım hatası, oyunların kendi verisiyle uyum.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const kok = path.join(__dirname, '..');
const oku = (p) => fs.readFileSync(path.join(kok, p), 'utf8');
const w = {};
const c = vm.createContext({ window: w });
for (const p of ['features/shared/oyun-parcalari.js', 'features/ogretmen/kartlar.js', 'features/ogretmen/sonuc-kodu.js', 'features/ogretmen/sinif.js']) vm.runInContext(oku(p), c);
const { UfkoraKod: K, UfkoraKartlar: kartlar } = w;
const duz = (x) => JSON.parse(JSON.stringify(x));

// ---- kartlar: on üç oyun, zorunlu alanlar, bölümler kodla aynı sırada
assert.deepEqual(Object.keys(kartlar).sort(), ['aci', 'ayna', 'bahce', 'boya', 'cember', 'cokgen', 'golge', 'iksir', 'isik', 'kargo', 'panayir', 'pide', 'sera']);
assert.deepEqual(duz(K.oyunlar.map((o) => o.id)).sort(), Object.keys(kartlar).sort());
for (const o of K.oyunlar) {
  const k = kartlar[o.id];
  for (const alan of ['oyun', 'kazanim', 'sure', 'hazirlik', 'giris', 'yanilgi', 'bakis', 'kapanis', 'cevap', 'ders']) assert.ok(typeof k[alan] === 'string' && k[alan].length > 5, `${o.id}.${alan}`);
  assert.ok(k.akis.length >= 4 && k.akis.every((a) => a.length > 20));
  assert.ok(fs.existsSync(path.join(kok, k.dosya.split('?')[0])) && fs.existsSync(path.join(kok, k.gorsel)));
  assert.deepEqual(duz(k.bolumler.map((b) => b.no)), duz(o.bolum), `${o.id}: bölümler`);
  if (k.ustaBolumler) assert.ok(k.ustaTur > 1 && k.ustaBolumler.every((b, i) => b.no === o.bolum[i] && b.ad && b.soru.includes('?')) && k.ustaBolumler.length === o.bolum.length);
  k.bolumler.forEach((b, i) => {
    assert.ok(b.ad && b.soru.includes('?'), `${o.id} ${b.no}: soru`);
    assert.equal(Boolean(b.yanilgi), o.secenek[i] === 4, `${o.id} ${b.no}: yanılgı yalnız ayırt edilebiliyorsa`);
    if (b.yanilgi) { const y = k.yanilgilar[b.yanilgi]; assert.ok(y.ad && y.acik && y.soru.includes('?')); }
  });
  const html = oku(k.dosya.split('?')[0]);
  assert.ok(html.includes('features/ogretmen/kartlar.js') && html.includes('features/ogretmen/sonuc-kodu.js'), `${o.id}: tek kaynak bağlı`);
  assert.ok((html.includes(`UfkoraKartlar.${o.id}`) || html.includes('UfkoraKartlar[mode]')) && (html.includes(`UfkoraKod.oyundan('${o.id}'`) || html.includes('UfkoraKod.oyundan(mode,')), `${o.id}: kart ve kod`);
  assert.ok(!html.includes(k.kapanis.replace(/[“”]/g, '')), `${o.id}: kart metni oyunda yinelenmemeli`);
}

// ---- gidiş dönüş: her oyun, her tur, her durum
let toplam = 0;
const gorulen = new Set();
for (const o of K.oyunlar) {
  const adet = o.secenek.reduce((a, b) => a * b, 1);
  for (let tur = 1; tur <= K.EN_COK_TUR; tur += tur < 3 ? 1 : 19) {
    for (let v = 0; v < adet; v++) {
      let x = v;
      const d = o.secenek.map((s) => { const r = x % s; x = Math.floor(x / s); return r; });
      const kod = K.yaz(o.id, tur, d), g = K.oku(kod);
      if (g.oyun !== o.id || g.tur !== tur || g.durumlar.join() !== d.join()) assert.fail(`${o.id} ${tur} ${d} ${kod}`);
      if (kod.length !== 7 || gorulen.has(kod)) assert.fail(`kod tek değil: ${kod}`);
      gorulen.add(kod); toplam++;
    }
  }
  for (let tur = 1; tur <= K.EN_COK_TUR; tur++) { const d = o.secenek.map((s, i) => (tur + i) % s); assert.deepEqual(duz(K.oku(K.yaz(o.id, tur, d)).durumlar), duz(d)); }
}
assert.equal(K.yaz('pide', K.EN_COK_TUR + 1, [0, 0, 0, 0, 0, 0, 0]), null, 'sınır dışı tur kod vermez');
assert.equal(K.yaz('pide', 0, [0, 0, 0, 0, 0, 0, 0]), null);
assert.equal(K.yaz('sera', 1, [3, 0, 0, 0, 0, 0, 0]), null, 'Sera kodu yanılgı taşımaz');
assert.equal(K.yaz('yok', 1, []), null);

// ---- yazım hataları: örnek kodlarda BÜTÜN tek ve çift değişimler, bütün yer değiştirmeler
const A = K.ALFABE;
assert.equal(new Set(A).size, 23);
assert.ok(!/[01OIİLSZBGDQWX]/.test(A));
const ornek = [...gorulen].filter((_, i) => i % 9973 === 0);
let tek = 0, cift = 0, yer = 0, kacan = 0;
ornek.forEach((kod, n) => {
  const k = [...kod];
  for (let i = 0; i < 7; i++) {
    for (const a of A) {
      if (a === k[i]) continue;
      const y = k.slice(); y[i] = a; tek++;
      if (!K.oku(y.join('')).hata) kacan++;
      if (n % 5 === 0) for (let j = i + 1; j < 7; j++) for (const b of A) { if (b === k[j]) continue; const z = y.slice(); z[j] = b; cift++; if (!K.oku(z.join('')).hata) kacan++; }
    }
    for (let j = i + 1; j < 7; j++) if (k[i] !== k[j]) { const y = k.slice(); [y[i], y[j]] = [y[j], y[i]]; yer++; if (!K.oku(y.join('')).hata) kacan++; }
  }
});
assert.equal(kacan, 0, 'bir ya da iki yanlış karakter ve her yer değiştirme yakalanmalı');
// Rastgele yedi karakter ne sıklıkla geçerli çıkar? (üç ve daha çok yanlış için kaba ölçü)
const r = w.UfkoraOyun.rng('kod', 1);
let gecen = 0;
const DENEME = 200000;
for (let i = 0; i < DENEME; i++) if (!K.oku(Array.from({ length: 7 }, () => A[Math.floor(r() * 23)]).join('')).hata) gecen++;
assert.ok(gecen / DENEME < 1 / 529, `rastgele geçen: ${gecen}`);

// ---- normalleştirme
const kod = K.yaz('pide', 1, [1, 1, 3, 1, 2, 0, 1]);
for (const b of [kod.toLowerCase(), K.goster(kod), ` ${kod.slice(0, 2)}-${kod.slice(2)} `, kod.split('').join(' ')]) assert.equal(K.oku(b).kod, kod);
for (const [yanlis, dogru] of [['S', '5'], ['ş', '5'], ['z', '2'], ['b', '8'], ['g', '6'], ['ğ', '6'], ['ç', 'C'], ['ü', 'U']]) {
  const k = [...gorulen].find((x) => x.includes(dogru));
  assert.equal(K.oku(k.replaceAll(dogru, yanlis)).kod, k, `${yanlis} → ${dogru}`);
}
for (const h of ['i', 'ı', 'I', 'İ', 'o', '0', '1', 'l', '<']) assert.match(K.oku(h + kod.slice(1)).hata, /yoktur/);
for (const h of ['', '   ', null, undefined, kod.slice(1), kod + 'A']) assert.ok(K.oku(h).hata);

// ---- oyunların kendi verisi: yanılgı yalnız karttaki cevapla birebir aynıysa işaretlenir
function uret(dosya, bas, son) {
  const html = oku(dosya), s = {};
  const x = vm.createContext({ window: s, U: { gcd: (a, b) => (b ? x.U.gcd(b, a % b) : a) } });
  vm.runInContext(oku('features/shared/oyun-parcalari.js'), x);
  x.UfkoraOyun = s.UfkoraOyun;
  x.UfkoraKod = K;
  vm.runInContext(html.slice(html.indexOf(bas), html.indexOf(son)), x);
  return (ifade) => duz(vm.runInContext(ifade, x));
}
const pide = uret('oyun-atolyesi/pide.html', 'const YER=', 'let tur=1');
const panayir = uret('oyun-atolyesi/panayir.html', 'const T3=', 'let tur=1');
const golge = uret('oyun-atolyesi/golge.html', 'const TEMEL=', 'let tur=1');
const TAHMIN = ['1 pideden az', 'tam 1 pide', '1 pideden çok'];
const say = {};
for (let tur = 1; tur <= K.EN_COK_TUR; tur++) {
  const P = pide(`siparisler(${tur})`);
  TAHMIN.forEach((t, i) => {
    const notlar = P.map((b) => (b.rule ? { ad: 'kural' } : { tahmin: t, tuttu: b.inv ? false : i === (b.a < b.b ? 0 : b.a === b.b ? 1 : 2) }));
    const d = K.durumlar('pide', P, notlar);
    assert.equal(d.length, 7);
    d.forEach((x, s) => { const b = P[[0, 1, 2, 3, 5, 6, 7][s]]; assert.equal(x, notlar[P.indexOf(b)].tuttu ? 1 : !b.inv && b.a < b.b && i === 2 ? 3 : 2); });
    assert.ok(K.oyundan('pide', tur, P, notlar));
  });
  const Y = panayir(`tezgahlar(${tur})`);
  for (let t = 0; t <= 60; t++) {
    const notlar = Y.map((l) => ({ tahmin: `${l.faces[l.tg]}: ${t}`, tuttu: Math.abs(t - l.ex) <= 3 }));
    const d = K.durumlar('panayir', Y, notlar);
    d.forEach((x, i) => { if (x === 3) { assert.equal(t, 30); assert.ok([2, 4, 5].includes(i) && Y[i].ex !== 30); say.panayir = 1; } });
    assert.ok(K.oyundan('panayir', tur, Y, notlar));
  }
  const S = golge(`salonlar(${tur})`);
  S.forEach((l, i) => {
    const kare = golge(`(()=>{const v=views(${JSON.stringify(l.h)});return v.F.concat(v.G).reduce((a,b)=>a+b,0)})()`), en = golge(`cevap(${JSON.stringify(l.h)},'${l.goal}')`);
    for (const t of [en - 1, kare]) {
      const notlar = []; notlar[i] = { tahmin: `${t} küp`, tuttu: t === en };
      const d = K.durumlar('golge', S, notlar);
      assert.equal(d[i], t === en ? 1 : t === kare ? 3 : 2);
      assert.equal(d.filter(Boolean).length, 1);
    }
  });
}
assert.ok(say.panayir);
assert.deepEqual(duz(K.durumlar('sera', [], [{ tuttu: true }, { tuttu: false }, null])), [1, 2, 0, 0, 0, 0, 0]);
assert.equal(K.oyundan('pide', 1, null, null), null, 'bozuk kayıt oyunu durdurmaz');

// ---- sınıf özeti
const S = w.UfkoraSinif, o6 = S.ornek();
assert.ok(o6.ornek && o6.sonuclar.every((s) => s.kart <= o6.sayi));
assert.deepEqual(duz(S.gruplar(o6).map((g) => [g.anahtar, g.satirlar.length])), [['pide-1', 20], ['panayir-1', 14]]);
{
  const g = S.gruplar(o6)[0], z = S.ozet(g, o6.sayi);
  for (const b of z.bolumler) assert.equal(b.tuttu + b.tutmadi + b.bos, g.satirlar.length);
  assert.ok(z.enCok.no === 7 && z.cogu && z.yanilgilar[0].anahtar === 'ters');
  assert.equal(S.ozet(g, 60).cogu, false, '"Sınıfın çoğu" kart sayısına göre söylenir');
}
const sn = { id: 'a1', ad: '6-B', sayi: 3, sonuclar: [] }, k1 = K.oku(K.yaz('sera', 1, [2, 1, 1, 1, 1, 1, 0])), k2 = K.oku(K.yaz('sera', 2, [1, 1, 1, 1, 1, 1, 1]));
assert.equal(S.ekle(sn, 1, k1), null); S.ekle(sn, 2, k1); S.ekle(sn, 1, k2);
assert.equal(S.gruplar(sn).length, 2, 'turlar ayrı özetlenir');
assert.equal(S.ozet(S.gruplar(sn)[0], 3).bolumler[6].bos, 2, 'yapılmamış tahmin yanlış sayılmaz');
assert.equal(S.ekle(sn, 1, k1).kod, k1.kod, 'aynı kart, oyun ve tur yenilenir');
assert.deepEqual(duz(S.coz({ id: 'a1', ad: '6-B', sayi: 3, sonuclar: [{ kart: 1, kod: k1.kod }, { kart: 2, kod: 'BOZUK' }] }).sonuclar.map((x) => [x.kart, x.oyun, x.tur])), [[1, 'sera', 1]]);

// ---- rapor: her tahmin bölümü tam bir kazanıma bağlı, her bölümün hatası bir yere yazılır; son tur sayılır
for (const [id, k] of Object.entries(kartlar)) {
  assert.deepEqual(duz(k.kazanimlar.flatMap((z) => z.bolum)), duz(k.bolumler.map((b) => b.no)), `${id}: kazanım bölümleri`);
  assert.deepEqual(duz(k.kazanimlar.flatMap((z) => z.gorev || z.bolum)), Array.from({ length: k.bolumler.at(-1).no }, (_, i) => i + 1), `${id}: hata bölümleri`);
}
assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 40].map(S.renk), ['yesil', 'yesil', 'yesil', 'sari', 'turuncu', 'turuncu', 'kirmizi', 'kirmizi']);
assert.ok(o6.sonuclar.every((x) => x.hata.length && x.hata.every(Number.isInteger)));
{
  const z = { id: 'z', ad: 'z', sayi: 9, sonuclar: [] }, koy = (no, tur, d, h) => S.ekle(z, no, K.oku(K.yaz('bahce', tur, d)), h);
  koy(1, 1, [2, 2, 2, 1, 1], [9, 9, 9, 9, 9, 9, 9, 9]); koy(1, 2, [1, 1, 1, 2, 1], [0, 1, 0, 2, 0, 0, 1, 0]); koy(2, 1, [3, 3, 1, 1, 1]); koy(3, 1, [2, 1, 1, 1, 2], [3, 3, 4, 0, 0, 0, 0, 0]);
  const r = duz(S.kazanimlar(z));
  assert.deepEqual(r.map((x) => x.kod), ['MAT.5.4.1 · 5.4.2', 'MAT.5.4.3', 'MAT.5.4.4']);
  assert.deepEqual(r.map((x) => x.ogrenciler.map((o) => o.hata)), [[1, null, 6], [3, 2, 4], [0, 0, 1]], 'sayı gelmediyse yalnız tutmayan tahmin; tahminsiz kazanım bilinmez');
  assert.deepEqual(r.map((x) => x.soru), [null, kartlar.bahce.bolumler[0].soru, null]);
  const c = S.coz({ duzey: 5, sonuclar: [{ kart: 1, kod: K.yaz('kargo', 1, [1, 1, 1, 1, 1]), hata: '0,1,0,0,2' }, { kart: 1, kod: K.yaz('pide', 1, [1, 1, 1, 1, 1, 1, 1]) }] });
  assert.deepEqual(duz(c.sonuclar.map((x) => [x.oyun, x.hata])), [['kargo', [0, 1, 0, 0, 2]]], 'yalnız sınıfın düzeyi');
}

console.log(`PASS 5 kart; ${toplam} kod gidiş dönüş; ${tek} tek, ${cift} çift karakter hatası ve ${yer} yer değiştirme: hepsi yakalandı; rastgele 7 karakterin ${gecen}/${DENEME} tanesi geçerli çıktı`);

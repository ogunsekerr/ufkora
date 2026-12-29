/* Sonuç kodu: oyun sonunda öğrencinin gördüğü, öğretmenin ogretmen.html'de yazdığı 7 karakter.
   Sunucu yoktur; bütün bilgi kodun içindedir. Kod ad, kart numarası ya da tarih taşımaz.

   UfkoraKod.yaz('pide', tur, durumlar) -> 'K7M4RTA' ya da null (tur kodun sınırını aşarsa)
   UfkoraKod.oku('k7m 4rta')            -> {oyun, tur, durumlar, kod} ya da {hata}
   UfkoraKod.oyundan('pide', tur, bolumler, notlar) -> oyunun kendi sonuç tablosundan kod

   Durum: 0 tahmin yok · 1 tuttu · 2 tutmadı · 3 tutmadı ve kartta yazan yanılgının vereceği cevap.
   Biçim: 5 bilgi + 2 denetim karakteri, 23 karakterlik alfabe. 23 asal olduğu için iki denetim karakteri
   en çok iki yanlış karakteri ve herhangi iki karakterin yer değiştirmesini her zaman yakalar. */
(() => {
  'use strict';
  // 0 O 1 I İ L 2 Z 5 S 8 B 6 G gibi karışan çiftlerden yalnız biri var; D, Q, W, X de yok.
  const ALFABE = '23456789ACEFHJKMNPRTUVY';
  const T = ALFABE.length, UZUNLUK = 7, BILGI = 5, N = T ** BILGI;
  // Sıra ve sayılar değişirse eski kodlar bozulur; yeni oyun yalnız sona eklenir.
  // bolum: tahmin yapılan bölümlerin numarası · secenek: o tahminde kaç durum olabilir (4: yanılgı ayırt edilir).
  const OYUNLAR = [
    { id: 'bahce', bolum: [3, 5, 6, 7, 8], secenek: [4, 4, 4, 3, 4] },
    { id: 'pide', bolum: [1, 2, 3, 4, 6, 7, 8], secenek: [4, 4, 4, 3, 3, 4, 3] },
    { id: 'sera', bolum: [1, 2, 3, 4, 5, 6, 7], secenek: [3, 3, 3, 3, 3, 3, 3] },
    { id: 'panayir', bolum: [1, 2, 3, 4, 5, 6], secenek: [3, 3, 4, 3, 4, 4] },
    { id: 'golge', bolum: [1, 2, 3, 4, 5, 6], secenek: [4, 4, 4, 4, 4, 4] },
    { id: 'isik', bolum: [1, 2, 3, 4, 5], secenek: [3, 3, 3, 3, 3] },
    { id: 'cember', bolum: [1, 2, 3, 4, 5], secenek: [3, 3, 3, 3, 3] },
    { id: 'kargo', bolum: [1, 2, 3, 4, 5], secenek: [3, 3, 3, 3, 3] },
    { id: 'iksir', bolum: [1, 2, 3, 4, 5], secenek: [3, 3, 3, 3, 3] },
    { id: 'aci', bolum: [1, 2, 3, 4, 5], secenek: [3, 3, 3, 3, 3] },
    { id: 'ayna', bolum: [1, 2, 3, 4, 5], secenek: [3, 3, 3, 3, 3] },
    { id: 'cokgen', bolum: [1, 2, 3, 4, 5], secenek: [3, 3, 3, 3, 3] },
    { id: 'boya', bolum: [1, 2, 3, 4, 5], secenek: [3, 3, 3, 3, 3] },
  ];
  const TUR_BOYU = 65536; // bir turun ayrılmış yeri; oyunların hepsi bunun yarısından azını kullanır
  const EN_COK_TUR = Math.floor(N / TUR_BOYU);
  let bas = 0;
  OYUNLAR.forEach((o) => { o.bas = bas; o.boy = o.secenek.reduce((a, b) => a * b, 1); bas += o.boy; });

  // Yakın sonuçların kodu birbirine benzemesin diye sayı karıştırılır (gizlilik için değil).
  const CARPAN = 2718283, EK = 1618033;
  const TERS = (() => { let [a, b, x, y] = [CARPAN, N, 1, 0]; while (b) { const q = Math.floor(a / b); [a, b, x, y] = [b, a - q * b, y, x - q * y]; } return ((x % N) + N) % N; })();
  const carp = (a, b) => Number((BigInt(a) * BigInt(b)) % BigInt(N));
  const mod = (n) => ((n % T) + T) % T;
  // Denetim: rakamların toplamı 7, sıra numarasıyla ağırlıklı toplamı 11 olmalı (mod 23).
  const denetim = (r) => {
    const a = mod(7 - r.reduce((t, x) => t + x, 0)), b = mod(11 - r.reduce((t, x, i) => t + x * (i + 1), 0));
    const son = mod(b - 6 * a);
    return [mod(a - son), son];
  };

  const bul = (id) => OYUNLAR.find((o) => o.id === id);

  function yaz(id, tur, durumlar) {
    const o = bul(id);
    if (!o || !Number.isInteger(tur) || tur < 1 || tur > EN_COK_TUR) return null;
    if (!Array.isArray(durumlar) || durumlar.length !== o.secenek.length) return null;
    let v = 0;
    for (let i = 0; i < durumlar.length; i++) {
      if (!Number.isInteger(durumlar[i]) || durumlar[i] < 0 || durumlar[i] >= o.secenek[i]) return null;
      v = v * o.secenek[i] + durumlar[i];
    }
    let s = (carp((tur - 1) * TUR_BOYU + o.bas + v, CARPAN) + EK) % N;
    const r = [];
    for (let i = 0; i < BILGI; i++) { r.unshift(s % T); s = Math.floor(s / T); }
    return [...r, ...denetim(r)].map((x) => ALFABE[x]).join('');
  }

  // Küçük harf, boşluk, tire fark etmez. Alfabede olmayan ama eşi olan karakter eşine çevrilir (S yerine 5 gibi);
  // yanlış çeviri denetime takılır.
  const ES = { S: '5', Ş: '5', Z: '2', B: '8', G: '6', Ğ: '6', Ç: 'C', Ü: 'U' };
  const sade = (m) => String(m ?? '').toLocaleUpperCase('tr').replace(/[\s\-–—_.·]/g, '').replace(/[SŞZBGĞÇÜ]/g, (c) => ES[c]);

  function oku(metin) {
    const k = sade(metin);
    if (!k) return { hata: 'Kodu yaz.' };
    const yabanci = [...k].find((c) => !ALFABE.includes(c));
    if (yabanci) return { hata: `Kodlarda “${yabanci}” yoktur. Öğrencinin ekranındaki kodu yeniden oku.` };
    if (k.length !== UZUNLUK) return { hata: `Kod ${UZUNLUK} karakterdir, ${k.length} karakter yazdın.` };
    const r = [...k].map((c) => ALFABE.indexOf(c)), d = denetim(r.slice(0, BILGI));
    const yanlis = { hata: 'Bu kod geçerli değil. Bir harf ya da rakam yanlış yazılmış olabilir.' };
    if (d[0] !== r[5] || d[1] !== r[6]) return yanlis;
    const s = r.slice(0, BILGI).reduce((t, x) => t * T + x, 0);
    const v = carp((s - EK + N) % N, TERS), tur = Math.floor(v / TUR_BOYU) + 1, ic = v % TUR_BOYU;
    const o = OYUNLAR.find((x) => ic >= x.bas && ic < x.bas + x.boy);
    if (!o || tur > EN_COK_TUR) return yanlis;
    let kalan = ic - o.bas;
    const durumlar = [];
    for (let i = o.secenek.length - 1; i >= 0; i--) { durumlar.unshift(kalan % o.secenek[i]); kalan = Math.floor(kalan / o.secenek[i]); }
    return { oyun: o.id, tur, durumlar, kod: k };
  }

  // Okumak ve yazmak kolay olsun: K7M 4RTA
  const goster = (kod) => `${kod.slice(0, 3)} ${kod.slice(3)}`;

  // Yanılgı yalnız oyunun kendi verisinden kesin çıkıyorsa işaretlenir: öğrencinin yanlış tahmini,
  // karttaki yanılgının vereceği cevabın ta kendisidir. Şüphede kalınan her yerde yalnız "tutmadı" yazılır.
  const enBuyukler = (h) => h.reduce((t, s) => t + Math.max(...s), 0) + h[0].reduce((t, _, x) => t + Math.max(...h.map((s) => s[x])), 0);
  const YANILGI = {
    // Pide kişiden azken "1 pideden çok": büyük sayı küçüğe bölünmüş gibi.
    pide: (b, n) => b.a < b.b && n.tahmin === '1 pideden çok',
    // İki sonuç eşit şansta değilken 60'ta tam 30.
    panayir: (b, n) => ['kavanoz', 'ordek', 'kutu'].includes(b.type) && b.ex !== 30 && /: 30$/.test(n.tahmin),
    // Tahmin, ön ve yan görünümdeki karelerin toplamı.
    golge: (b, n) => n.tahmin === `${enBuyukler(b.h)} küp`,
    // Bahçede oyun, seçilen yönü kendisi kaydeder (n.yanilgi).
    bahce: (b, n) => n.yanilgi === true,
  };
  const durumlar = (id, bolumler, notlar) => bul(id).bolum.map((no) => {
    const n = notlar[no - 1];
    if (!n || typeof n.tuttu !== 'boolean') return 0;
    if (n.tuttu) return 1;
    return YANILGI[id] && YANILGI[id](bolumler[no - 1], n) ? 3 : 2;
  });
  function oyundan(id, tur, bolumler, notlar) {
    try { return yaz(id, tur, durumlar(id, bolumler, notlar)); } catch { return null; }
  }

  window.UfkoraKod = { ALFABE, UZUNLUK, EN_COK_TUR, oyunlar: OYUNLAR.map((o) => ({ id: o.id, bolum: o.bolum.slice(), secenek: o.secenek.slice() })), yaz, oku, sade, goster, durumlar, oyundan };
})();

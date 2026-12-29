/* Sınıf verisi ve sonuç özeti. Ekran bilgisi içermez; sayfa.js ve testler kullanır.
   Sınıf: {id, ad, sayi, sonuclar: [{kart, oyun, tur, durumlar, kod}]}. Öğrenci adı tutulmaz. */
(() => {
  'use strict';
  const ANAHTAR = 'ufkora-ogretmen-v1', EN_COK_KART = 60, AD_BOYU = 24;
  const tam = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;

  // Bozuk ya da elle değiştirilmiş kayıt sayfayı durdurmaz; yalnız geçerli sonuçlar alınır.
  function temizle(veri) {
    if (!veri || veri.v !== 1 || !Array.isArray(veri.siniflar)) return [];
    const idler = new Set();
    return veri.siniflar.filter((s) => {
      const olur = s && typeof s.id === 'string' && /^[a-z0-9]{1,20}$/.test(s.id) && !idler.has(s.id) && typeof s.ad === 'string' && s.ad.trim() && tam(s.sayi, 1, EN_COK_KART) && Array.isArray(s.sonuclar);
      if (olur) idler.add(s.id);
      return olur;
    }).map((s) => {
      const sinif = { id: s.id, ad: s.ad.trim().slice(0, AD_BOYU), sayi: s.sayi, sonuclar: [] };
      s.sonuclar.forEach((x) => { const o = x && window.UfkoraKod.oku(x.kod); if (o && !o.hata && tam(x.kart, 1, s.sayi)) ekle(sinif, x.kart, o); });
      return sinif;
    });
  }
  function oku() { try { return temizle(JSON.parse(localStorage.getItem(ANAHTAR) || 'null')); } catch { return []; } }
  function yaz(siniflar) { try { localStorage.setItem(ANAHTAR, JSON.stringify({ v: 1, siniflar })); return true; } catch { return false; } }

  // Bir kartın aynı oyun ve turdaki yeni kodu eskisinin yerine geçer; eski sonuç geri alınabilsin diye döner.
  function ekle(sinif, kart, o) {
    const i = sinif.sonuclar.findIndex((s) => s.kart === kart && s.oyun === o.oyun && s.tur === o.tur);
    const yeni = { kart, oyun: o.oyun, tur: o.tur, durumlar: o.durumlar.slice(), kod: o.kod };
    if (i < 0) { sinif.sonuclar.push(yeni); return null; }
    return sinif.sonuclar.splice(i, 1, yeni)[0];
  }
  const cikar = (sinif, kart, oyun, tur) => { sinif.sonuclar = sinif.sonuclar.filter((s) => !(s.kart === kart && s.oyun === oyun && s.tur === tur)); };

  // Turların sayıları farklı olduğu için her oyun ve tur ayrı özetlenir.
  function gruplar(sinif) {
    const m = new Map();
    sinif.sonuclar.forEach((s) => { const a = `${s.oyun}-${s.tur}`; if (!m.has(a)) m.set(a, { anahtar: a, oyun: s.oyun, tur: s.tur, satirlar: [] }); m.get(a).satirlar.push(s); });
    const sira = Object.keys(window.UfkoraKartlar);
    return [...m.values()].sort((a, b) => sira.indexOf(a.oyun) - sira.indexOf(b.oyun) || a.tur - b.tur)
      .map((g) => ({ ...g, satirlar: g.satirlar.sort((a, b) => a.kart - b.kart) }));
  }

  // sayi: sınıftaki kart sayısı. "Çoğu" ancak sınıfın yarısından fazlasında tutmadıysa denir.
  function ozet(grup, sayi) {
    const k = window.UfkoraKartlar[grup.oyun];
    const bolumler = (k.ustaTur && grup.tur >= k.ustaTur ? k.ustaBolumler : k.bolumler).map((b, i) => {
      const o = { ...b, sira: i, tuttu: 0, tutmadi: 0, yanilgiSayisi: 0, bos: 0, kartlar: [], yanilgiKartlari: [] };
      grup.satirlar.forEach((s) => {
        const d = s.durumlar[i];
        if (!d) o.bos++;
        else if (d === 1) o.tuttu++;
        else { o.tutmadi++; o.kartlar.push(s.kart); if (d === 3) { o.yanilgiSayisi++; o.yanilgiKartlari.push(s.kart); } }
      });
      o.tahmin = o.tuttu + o.tutmadi;
      return o;
    });
    // En çok tutmayan: önce tutmayan sayısı, eşitse oran, eşitse önceki bölüm.
    const enCok = bolumler.filter((b) => b.tutmadi).sort((a, b) => b.tutmadi - a.tutmadi || b.tutmadi / b.tahmin - a.tutmadi / a.tahmin || a.sira - b.sira)[0] || null;
    const y = new Map();
    bolumler.forEach((b) => b.yanilgiKartlari.forEach((n) => { if (!y.has(b.yanilgi)) y.set(b.yanilgi, new Set()); y.get(b.yanilgi).add(n); }));
    const yanilgilar = [...y].map(([a, s]) => ({ anahtar: a, ...k.yanilgilar[a], kartlar: [...s].sort((p, q) => p - q) })).sort((a, b) => b.kartlar.length - a.kartlar.length);
    return { kart: k, bolumler, enCok, cogu: Boolean(enCok && enCok.tutmadi * 2 > sayi), yanilgilar };
  }

  // Örnek sınıf: uydurulmuş sonuçlar, gösterim için. Tarayıcıya kaydedilmez.
  const ORNEK = {
    pide: '1111131 1131131 1111111 1312132 1111131 3331232 1111121 1111111 1311132 - 1111131 1112111 1311231 1111132 3111131 - 1111111 1112231 1331132 1111121 1111131 - 1111112',
    panayir: '113111 121133 111111 113122 212111 113133 - - 111112 113111 111121 - 123131 113111 111111 - 211113 113112',
  };
  function ornek() {
    const s = { id: 'ornek', ad: '6-A', sayi: 24, ornek: true, sonuclar: [] };
    for (const [oyun, m] of Object.entries(ORNEK)) m.split(' ').forEach((d, i) => { if (d !== '-') ekle(s, i + 1, window.UfkoraKod.oku(window.UfkoraKod.yaz(oyun, 1, [...d].map(Number)))); });
    return s;
  }

  window.UfkoraSinif = { ANAHTAR, EN_COK_KART, AD_BOYU, temizle, oku, yaz, ekle, cikar, gruplar, ozet, ornek };
})();

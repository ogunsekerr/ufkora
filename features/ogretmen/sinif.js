/* Sınıf verisi, sonuç özeti ve öğrenci raporu. Ekran bilgisi içermez; öğretmen sayfası ve testler kullanır.
   Sınıf: {id, ad, sayi, duzey, sonuclar: [{kart, oyun, tur, durumlar, kod, hata}]}. hata: oyunun bölüm bölüm hata sayıları ya da null. kart: öğrencinin sınıf numarası. Öğrenci adı tutulmaz. */
(() => {
  'use strict';
  const EN_COK_KART = 60, AD_BOYU = 24;

  // Sunucudan gelen sınıf: sonuçlar kod olarak gelir, burada çözülür. zaman sırası korunur.
  // Yalnız sınıfın düzeyindeki oyunlar gösterilir.
  function coz(s) {
    const sinif = { ...s, sonuclar: [] };
    s.sonuclar.forEach((x) => { const o = window.UfkoraKod.oku(x.kod); if (!o.hata && (!s.duzey || window.UfkoraKartlar[o.oyun].sinif === s.duzey)) sinif.sonuclar.push({ kart: x.kart, oyun: o.oyun, tur: o.tur, durumlar: o.durumlar, kod: o.kod, hata: x.hata ? x.hata.split(',').map(Number) : null }); });
    return sinif;
  }

  // Bir kartın aynı oyun ve turdaki yeni kodu eskisinin yerine geçer; eski sonuç geri alınabilsin diye döner.
  function ekle(sinif, kart, o, hata = null) {
    const i = sinif.sonuclar.findIndex((s) => s.kart === kart && s.oyun === o.oyun && s.tur === o.tur);
    const yeni = { kart, oyun: o.oyun, tur: o.tur, durumlar: o.durumlar.slice(), kod: o.kod, hata };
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

  // Rapor: öğrencinin o oyunda SON oynadığı turda, kazanım başına kaç hata yaptığı. Renk sınırlarını Ogün belirledi (25 Aralık 2026).
  const renk = (n) => (n <= 2 ? 'yesil' : n === 3 ? 'sari' : n <= 5 ? 'turuncu' : 'kirmizi');
  // Hata sayısı gelmediyse (elle yazılan kod, eski sonuç) yalnız tutmayan tahminler sayılır; tahminsiz kazanımda karar verilmez.
  function hataSayisi(x, k, z) {
    const tutmadi = (no) => (x.durumlar[k.bolumler.findIndex((b) => b.no === no)] > 1 ? 1 : 0);
    const gorev = x.hata ? z.gorev || z.bolum : z.bolum;
    return gorev.length ? gorev.reduce((t, no) => t + Math.max(x.hata ? x.hata[no - 1] || 0 : 0, tutmadi(no)), 0) : null;
  }
  function kazanimlar(sinif) {
    const son = new Map(), liste = [];
    sinif.sonuclar.forEach((x) => son.set(`${x.oyun}-${x.kart}`, x));
    for (const [oyun, k] of Object.entries(window.UfkoraKartlar)) {
      const satirlar = [...son.values()].filter((x) => x.oyun === oyun).sort((a, b) => a.kart - b.kart);
      if (!satirlar.length) continue;
      k.kazanimlar.forEach((z) => {
        const ogrenciler = satirlar.map((x) => { const hata = hataSayisi(x, k, z); return { kart: x.kart, tur: x.tur, hata, renk: hata === null ? null : renk(hata) }; });
        // Derste sorulacak soru: 3 ve üzeri hatası olanların en çok yanıldığı tahmin bölümünden.
        const zor = satirlar.filter((x, i) => ogrenciler[i].hata > 2);
        const yanilan = (no) => { const i = k.bolumler.findIndex((b) => b.no === no); return zor.filter((x) => x.durumlar[i] > 1); };
        const no = z.bolum.reduce((a, b) => (a !== null && yanilan(a).length >= yanilan(b).length ? a : b), null), kim = no === null ? [] : yanilan(no);
        // Oyunun ileri turlarında bölümler değişir (Sera); soru, yanılanların çoğunun oynadığı tura göredir.
        const ileri = k.ustaTur ? kim.filter((x) => x.tur >= k.ustaTur).length : 0;
        const soru = kim.length ? (ileri * 2 > kim.length ? k.ustaBolumler : k.bolumler).find((b) => b.no === no).soru : null;
        liste.push({ kod: z.kod, ad: z.ad, oyun, ogrenciler, soru });
      });
    }
    return liste;
  }

  // Örnek sınıf: uydurulmuş sonuçlar, gösterim için. Kaydedilmez.
  const ORNEK = {
    pide: '1111131 1131131 1111111 1312132 1111131 3331232 1111121 1111111 1311132 - 1111131 1112111 1311231 1111132 3111131 - 1111111 1112231 1331132 1111121 1111131 - 1111112',
    panayir: '113111 121133 111111 113122 212111 113133 - - 111112 113111 111121 - 123131 113111 111111 - 211113 113112',
  };
  // Tahmin dışındaki yanlış cevaplar, öğrenci öğrenci; ilk bölüme yazılır.
  const ORNEK_EK = { pide: '0 1 0 3 1 2 0 0 2 0 1 0 1 1 1 0 0 0 1 0 0 0 0', panayir: '0 1 0 0 1 2 0 0 0 0 0 0 1 0 0 0 1 1' };
  function ornek() {
    const s = { id: 'ornek', ad: '6-A', sayi: 24, duzey: 6, ornek: true, sonuclar: [], katilan: [], odevler: [] };
    for (const [oyun, m] of Object.entries(ORNEK)) {
      const ek = ORNEK_EK[oyun].split(' ').map(Number), bolum = window.UfkoraKartlar[oyun].bolumler;
      m.split(' ').forEach((d, i) => {
        if (d === '-') return;
        const hata = Array(bolum.at(-1).no).fill(0);
        [...d].forEach((x, j) => { if (x > 1) hata[bolum[j].no - 1] = 1; });
        hata[0] += ek[i];
        ekle(s, i + 1, window.UfkoraKod.oku(window.UfkoraKod.yaz(oyun, 1, [...d].map(Number))), hata);
      });
    }
    return s;
  }

  window.UfkoraSinif = { EN_COK_KART, AD_BOYU, coz, ekle, cikar, gruplar, ozet, renk, kazanimlar, ornek };
})();

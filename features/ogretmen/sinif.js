/* Sınıf verisi, sonuç özeti ve kazanım durumu. Ekran bilgisi içermez; öğretmen sayfası ve testler kullanır.
   Sınıf: {id, ad, sayi, sonuclar: [{kart, oyun, tur, durumlar, kod}]}. kart: öğrencinin sınıf numarası. Öğrenci adı tutulmaz. */
(() => {
  'use strict';
  const EN_COK_KART = 60, AD_BOYU = 24;

  // Sunucudan gelen sınıf: sonuçlar kod olarak gelir, burada çözülür. zaman sırası korunur.
  function coz(s) {
    const sinif = { ...s, sonuclar: [] };
    s.sonuclar.forEach((x) => { const o = window.UfkoraKod.oku(x.kod); if (!o.hata) sinif.sonuclar.push({ kart: x.kart, oyun: o.oyun, tur: o.tur, durumlar: o.durumlar, kod: o.kod }); });
    return sinif;
  }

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

  // Kazanım durumu öğrencinin o oyunda SON oynadığı tura bakar: ilk turda yanılıp öğrenen öğrenci yeni sayılarla bunu gösterebilir.
  // Eşikler öneridir, tek yerden değişir. Tahminlerin yarısı yapılmadıysa karar verilmez.
  const ESIK = { tamam: 0.8, tekrar: 0.5, sinifTamam: 0.75, sinifTekrar: 0.4 };
  function ogrenciDurumu(tuttu, tahmin, bolum) {
    if (!tahmin || tahmin * 2 < bolum) return null;
    const oran = tuttu / tahmin;
    return oran >= ESIK.tamam ? 'tamam' : oran < ESIK.tekrar ? 'tekrar' : 'az';
  }
  function kazanimlar(sinif) {
    const son = new Map();
    sinif.sonuclar.forEach((x) => son.set(`${x.oyun}-${x.kart}`, x));
    const liste = [];
    for (const [oyun, k] of Object.entries(window.UfkoraKartlar)) {
      const satirlar = [...son.values()].filter((x) => x.oyun === oyun).sort((a, b) => a.kart - b.kart);
      if (!satirlar.length) continue;
      k.kazanimlar.forEach((z) => {
        const yer = z.bolum.map((no) => k.bolumler.findIndex((b) => b.no === no)), say = { tamam: 0, az: 0, tekrar: 0 }, tutmayan = yer.map(() => 0);
        const ogrenciler = satirlar.map((x) => {
          const d = yer.map((i) => x.durumlar[i]), tahmin = d.filter(Boolean).length, tuttu = d.filter((v) => v === 1).length, durum = ogrenciDurumu(tuttu, tahmin, d.length);
          if (durum) { say[durum]++; if (durum !== 'tamam') d.forEach((v, i) => { if (v > 1) tutmayan[i]++; }); }
          return { kart: x.kart, tur: x.tur, tuttu, tahmin, durum };
        });
        // Oyunun ileri turlarında bölümler değişir (Sera); soru, o bölümde yanılanların çoğunun oynadığı tura göredir.
        const soruBul = (i) => {
          const yanilan = satirlar.filter((x) => x.durumlar[i] > 1), ileri = k.ustaTur ? yanilan.filter((x) => x.tur >= k.ustaTur).length : 0;
          return (ileri * 2 > yanilan.length ? k.ustaBolumler : k.bolumler)[i].soru;
        };
        const n = say.tamam + say.az + say.tekrar, enCok = Math.max(...tutmayan);
        const durum = !n ? null : say.tamam / n >= ESIK.sinifTamam ? 'tamam' : say.tekrar / n >= ESIK.sinifTekrar ? 'tekrar' : 'az';
        liste.push({ kod: z.kod, ad: z.ad, oyun, ogrenciler, say, n, durum, soru: enCok ? soruBul(yer[tutmayan.indexOf(enCok)]) : null });
      });
    }
    return liste;
  }

  // Örnek sınıf: uydurulmuş sonuçlar, gösterim için. Kaydedilmez.
  const ORNEK = {
    pide: '1111131 1131131 1111111 1312132 1111131 3331232 1111121 1111111 1311132 - 1111131 1112111 1311231 1111132 3111131 - 1111111 1112231 1331132 1111121 1111131 - 1111112',
    panayir: '113111 121133 111111 113122 212111 113133 - - 111112 113111 111121 - 123131 113111 111111 - 211113 113112',
  };
  function ornek() {
    const s = { id: 'ornek', ad: '6-A', sayi: 24, ornek: true, sonuclar: [], katilan: [], odevler: [] };
    for (const [oyun, m] of Object.entries(ORNEK)) m.split(' ').forEach((d, i) => { if (d !== '-') ekle(s, i + 1, window.UfkoraKod.oku(window.UfkoraKod.yaz(oyun, 1, [...d].map(Number)))); });
    return s;
  }

  window.UfkoraSinif = { EN_COK_KART, AD_BOYU, coz, ekle, cikar, gruplar, ozet, ogrenciDurumu, kazanimlar, ornek };
})();

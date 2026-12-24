/* Işık Rotası, Çember Tamircisi ve Sayı Kargo için tur sayıları.
   1. tur sabittir. Sonraki turlar UfkoraOyun.rng ile kurulur; aynı turda her cihaz aynı sayıları görür.
   Görev sırası (kolaydan zora) her turda aynı kalır. Önce features/shared/oyun-parcalari.js yüklenir. */
(() => {
  'use strict';
  // Havuz bir kez karıştırılır, sonra sırayla gezilir: art arda iki turda aynı değer çıkmaz.
  const sirali = (ad, havuz, tur) => {
    const d = window.UfkoraOyun.rng(ad, 'sira').karistir(havuz);
    return d[(tur - 2) % d.length];
  };

  // ---- Işık: hedefin açısı. 1–3 ölçülür, 4–5 bütünler açıdan bulunur.
  const ISIK = [40, 115, 70, 55, 125];
  const ISIK_HAVUZ = [
    [30, 50, 60, 80],
    [95, 135, 155],
    [100, 110, 120, 130, 140, 150, 160],
    [25, 35, 45, 65, 75, 85],
    [105, 145, 165],
  ];
  const isik = (tur) => (tur === 1 ? ISIK.slice() : ISIK_HAVUZ.map((h, i) => sirali(`isik-${i}`, h, tur)));

  // ---- Çember: yarıçap (cm). 1–3 yarıçap, 4–5 çap verilir.
  const CEMBER = [3, 4, 5, 2, 4];
  const cemberHavuz = [];
  {
    const s = [2, 3, 4, 5, 6];
    for (const a of s) for (const b of s) for (const c of s) for (const d of s) for (const e of s) {
      if (new Set([a, b, c]).size === 3 && c !== d && d !== e && String([a, b, c, d, e]) !== String(CEMBER)) cemberHavuz.push([a, b, c, d, e]);
    }
  }
  const cember = (tur) => (tur === 1 ? CEMBER : sirali('cember', cemberHavuz, tur)).slice();

  // ---- Kargo: üç bölük ve okunuşu
  const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const uclu = (n) => {
    const y = Math.floor(n / 100);
    return [y > 1 ? BIR[y] : '', y ? 'yüz' : '', ON[Math.floor(n / 10) % 10], BIR[n % 10]].filter(Boolean).join(' ');
  };
  function oku(gruplar) {
    const [m, b, k] = gruplar.map(Number);
    const s = [m ? `${uclu(m)} milyon` : '', b === 1 ? 'bin' : b ? `${uclu(b)} bin` : '', uclu(k)].filter(Boolean).join(' ');
    return s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
  }
  const KARGO = [['24', '006', '305'], ['3', '000', '085'], ['102', '040', '007'], ['8', '008', '008'], ['70', '900', '002']];
  function kargoGruplar(tur) {
    if (tur === 1) return KARGO;
    const r = window.UfkoraOyun.rng('kargo', tur), d = () => r.tam(1, 9);
    // İlk rakam 1. turdakinden farklı bir havuzdan sırayla gelir; böylece art arda iki turda aynı sayı çıkmaz.
    const ilk = KARGO.map((g, i) => sirali(`kargo-${i}`, [2, 3, 4, 5, 6, 7, 8, 9].filter((x) => String(x) !== g[0][0]), tur));
    return [
      [`${ilk[0]}${d()}`, `00${r.tam(2, 9)}`, `${d()}0${d()}`],
      [`${ilk[1]}`, '000', `0${d()}${d()}`],
      [`${ilk[2]}0${d()}`, `0${d()}0`, `00${d()}`],
      [`${ilk[3]}`, `00${ilk[3]}`, `00${ilk[3]}`],
      [`${ilk[4]}0`, `${d()}00`, `00${d()}`],
    ];
  }
  // Kasalar yuva sırasıyla ya da tam ters sırayla dizilmez.
  function kasalar(gruplar, tur, gorev) {
    const r = window.UfkoraOyun.rng('kargo-kasa', `${tur}-${gorev}`);
    return r.sec([[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1]]).map((i) => gruplar[i]);
  }
  const kargo = (tur) => kargoGruplar(tur).map((g, i) => ({ words: oku(g), groups: g.slice(), crates: kasalar(g, tur, i) }));

  window.UfkoraKesif = { isik, cember, kargo, oku };
})();

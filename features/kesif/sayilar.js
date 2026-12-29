/* Keşif oyunlarının tur sayıları (oyun-atolyesi/kesif.html).
   1. tur sabittir. Sonraki turlar UfkoraOyun.rng ile kurulur; aynı turda her cihaz aynı sayıları görür.
   Görev sırası (kolaydan zora) her turda aynı kalır. Önce features/shared/oyun-parcalari.js yüklenir. */
(() => {
  'use strict';
  const rng = (ad, tur) => window.UfkoraOyun.rng(ad, tur);
  // Havuz bir kez karıştırılır, sonra sırayla gezilir: art arda iki turda aynı değer çıkmaz.
  const sirali = (ad, havuz, tur) => {
    const d = rng(ad, 'sira').karistir(havuz);
    return d[(tur - 2) % d.length];
  };
  // Her görevin bir 1. tur değeri, bir de sonraki turlar için havuzu vardır.
  const turdan = (ad, ilk, havuzlar, tur) => (tur === 1 ? ilk.slice() : havuzlar.map((h, i) => sirali(`${ad}-${i}`, h, tur)));

  // ---- Işık: hedefin açısı. 1–3 ölçülür; 4 komşu bütünler (hedef geniş), 5 ters açı.
  const isik = (tur) => turdan('isik', [40, 115, 70, 140, 65], [
    [30, 50, 60, 80],
    [95, 135, 155],
    [100, 110, 120, 130, 140, 150, 160],
    [105, 125, 145, 155],
    [25, 35, 45, 55, 75],
  ], tur);

  // ---- Çember: yarıçap (cm). 1–2 yarıçap, 3 çap, 4–5 yalnız çemberin geçeceği nokta verilir.
  const CEMBER = [3, 4, 5, 2, 4];
  const cemberHavuz = [];
  {
    const s = [2, 3, 4, 5, 6];
    for (const a of s) for (const b of s) for (const c of s) for (const d of s) for (const e of s) {
      if (new Set([a, b, c]).size === 3 && c !== d && d !== e && String([a, b, c, d, e]) !== String(CEMBER)) cemberHavuz.push([a, b, c, d, e]);
    }
  }
  // Vidaların merkezden uzaklığı yarıçaptan ya tam aynı ya da gözle ayırt edilecek kadar farklıdır.
  const VIDA = {
    2: { ic: [[1, 1], [-1, 1]], dis: [[2, 2], [-2, 1], [2, -2]] },
    3: { ic: [[2, 1], [-2, 1], [1, -2]], dis: [[3, 2], [-2, 3], [2, -3]] },
    4: { ic: [[2, 3], [-3, 2], [3, -2]], dis: [[4, 2], [-4, 2], [2, -4]] },
    5: { ic: [[4, 2], [-3, 3], [3, -3]], dis: [[4, 4], [-5, 3], [5, -3]] },
    6: { ic: [[4, 4], [-5, 2], [4, -4]], dis: [[6, 3], [-6, 3], [5, -4]] },
  };
  const ust = (r) => [[r, 0], [0, r], [-r, 0], [0, -r], ...(r === 5 ? [[3, 4], [-4, 3]] : [])];
  const DIZI = [['ic', 'ust', 'dis'], ['dis', 'ic', 'ust'], ['ust', 'dis', 'ic'], ['ust', 'ic', 'ust'], ['dis', 'ust', 'dis'], ['ic', 'ust', 'ic']];
  const SINIF = ['ic', 'ust', 'dis'];
  const cember = (tur) => (tur === 1 ? CEMBER : sirali('cember', cemberHavuz, tur)).map((r, i) => {
    if (tur === 1 && i === 0) return { r, tip: 'yaricap', p: null, vida: [[2, 2], [3, 0], [-2, 3]], yer: [0, 1, 2] };
    const s = rng('cember-vida', `${tur}-${i}`), tip = i < 2 ? 'yaricap' : i === 2 ? 'cap' : 'nokta';
    const u = s.karistir(ust(r)), p = tip === 'nokta' ? u.pop() : null;
    const depo = { ic: s.karistir(VIDA[r].ic), dis: s.karistir(VIDA[r].dis), ust: u };
    const dizi = s.sec(DIZI);
    return { r, tip, p, vida: dizi.map((c) => depo[c].pop()), yer: dizi.map((c) => SINIF.indexOf(c)) };
  });

  // ---- Kargo: üç bölük ve okunuşu
  const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const uclu = (n) => {
    const y = Math.floor(n / 100);
    return [y > 1 ? BIR[y] : '', y ? 'yüz' : '', ON[Math.floor(n / 10) % 10], BIR[n % 10]].filter(Boolean).join(' ');
  };
  function oku(gruplar) {
    const [m, b, k] = gruplar.map(Number);
    const s = [m ? `${uclu(m)} milyon` : '', b === 1 ? 'bin' : b ? `${uclu(b)} bin` : '', uclu(k)].filter(Boolean).join(' ') || 'sıfır';
    return s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
  }
  // Makine yan yana duran rakamları tek sayı gibi okur: 24 | 6 | 305 yazılırsa 246 305 okunur.
  function makine(kutular) {
    const n = kutular.join('').padStart(9, '0');
    return oku([n.slice(0, -6), n.slice(-6, -3), n.slice(-3)]);
  }
  function kargoGruplar(tur) {
    if (tur === 1) return [['24', '006', '305'], ['3', '000', '085'], ['102', '040', '007']];
    const r = rng('kargo', tur), digit = () => r.tam(1, 9);
    const uc = (n) => String(n).padStart(3, '0');
    // 7–9 basamaklı sayılar dönüşümlü gelir; boş bölük ve iç sıfırlar korunur.
    const len = (i) => 1 + (tur + i) % 3;
    const m = (i) => String(r.tam(10 ** (len(i) - 1), 10 ** len(i) - 1));
    return [
      [m(0), uc(r.tam(1, 99)), uc(r.tam(100, 999))],
      [m(1), '000', uc(r.tam(1, 99))],
      [m(2), uc(digit() * 100 + digit()), uc(r.tam(1, 999))],
    ];
  }
  // Son iki görev: aynı üç kasayla en büyük ve en küçük sayı. Bir kasa sıfırla başlar.
  function kasalar(tur) {
    if (tur === 1) return ['240', '305', '006'];
    const r = rng('kargo-kasa', tur), sifirli = sirali('kargo-sifir', ['007', '030', '005', '080', '009', '060', '004'], tur);
    const a = r.tam(1, 4) * 100 + r.tam(10, 99), b = r.tam(5, 9) * 100 + r.tam(1, 99);
    return r.karistir([String(a), String(b), sifirli]);
  }
  const kargo = (tur) => {
    const k = kasalar(tur), kucuk = k.slice().sort(), buyuk = kucuk.slice().reverse();
    return [
      ...kargoGruplar(tur).map((g) => ({ tip: 'kur', words: oku(g), groups: g.slice() })),
      { tip: 'buyuk', words: 'Bu kasalarla en büyük sayıyı kur.', groups: buyuk, crates: k },
      { tip: 'kucuk', words: 'Aynı kasalarla en küçük sayıyı kur.', groups: kucuk, crates: k },
    ];
  };

  // ---- İksir: reçete n/d litre; paydası d olan kap kırıktır, kap listesindeki en az biri denk miktarı verir.
  const R = (n, d, kap, tam = false) => ({ n, d, kap, tam });
  const iksir = (tur) => turdan('iksir', [R(1, 2, [4, 3]), R(3, 4, [2, 8]), R(5, 3, [6, 4], true), R(4, 3, [2, 6]), R(18, 8, [3, 4], true)], [
    [R(1, 3, [2, 6]), R(2, 3, [4, 6]), R(3, 4, [3, 8]), R(2, 4, [2, 3]), R(1, 6, [3, 12]), R(3, 6, [2, 4]), R(4, 6, [3, 4]), R(1, 4, [2, 8])],
    [R(5, 4, [3, 8]), R(10, 6, [2, 3]), R(8, 6, [4, 3]), R(6, 4, [2, 3]), R(4, 2, [3, 4]), R(6, 8, [3, 4]), R(5, 3, [2, 6]), R(8, 12, [3, 4])],
    [R(4, 3, [4, 6], true), R(5, 2, [4, 3], true), R(6, 4, [2, 3], true), R(10, 6, [3, 4], true), R(10, 8, [4, 3], true), R(9, 6, [2, 4], true), R(5, 2, [4, 6], true), R(5, 4, [3, 8], true)],
    [R(5, 3, [2, 6]), R(3, 2, [3, 4]), R(14, 8, [3, 4]), R(10, 8, [3, 4]), R(10, 6, [3, 4]), R(8, 6, [2, 3]), R(12, 8, [2, 3]), R(10, 4, [2, 3])],
    [R(9, 6, [3, 2], true), R(14, 6, [3, 4], true), R(14, 8, [3, 4], true), R(15, 6, [2, 3], true), R(10, 4, [2, 3], true), R(8, 6, [3, 4], true), R(5, 3, [6, 4], true), R(18, 8, [3, 4], true)],
  ], tur);

  // ---- Açı Ustası: 1–2 iletkiyi yerleştir, 3 oku (sıfır solda), 4–5 vur. kol: başlangıç kolunun yönü, yon: açının açıldığı taraf.
  const aci = (tur) => {
    const a = turdan('aci', [50, 125, 65, 40, 75], [
      [35, 40, 55, 65, 70], [105, 110, 115, 130, 145], [40, 50, 55, 70], [30, 50, 55, 65], [35, 45, 60, 70],
    ], tur);
    const egim = tur === 1 ? 20 : sirali('aci-egim', [-20, 15, 25, -15], tur);
    return a.map((x, i) => ({ tip: i < 2 ? 'yerlestir' : i === 2 ? 'oku' : 'vur', a: x, kol: i === 1 ? egim : i === 2 || i === 4 ? 180 : 0, yon: i === 2 || i === 4 ? -1 : 1 }));
  };

  // ---- Ayna: kareli kâğıtta x −9..9, y −5..5. Ayna: dikey x = m, yatay y = m, eğik y = x + m.
  const yansit = ([x, y], tip, m) => (tip === 'dikey' ? [2 * m - x, y] : tip === 'yatay' ? [x, 2 * m - y] : [y - m, x + m]);
  const ayna = (tur) => {
    const r = rng('ayna', tur), icinde = ([x, y]) => Math.abs(x) <= 9 && Math.abs(y) <= 5;
    const alan = (n) => Math.abs((n[1][0] - n[0][0]) * (n[2][1] - n[0][1]) - (n[2][0] - n[0][0]) * (n[1][1] - n[0][1]));
    const uret = (tip, i) => {
      for (;;) {
        const m = tip === 'dikey' ? r.tam(-2, 2) : tip === 'yatay' ? r.tam(-1, 1) : r.tam(-1, 1), n = [];
        while (n.length < 3) {
          const p = tip === 'dikey' ? [m - r.tam(1, 6), r.tam(-4, 4)] : tip === 'yatay' ? [r.tam(-7, 7), m + r.tam(1, 4)] : [r.tam(-5, 4), r.tam(-4, 4)];
          if (tip === 'egik') { const uz = p[1] - p[0] - m; if (n.length === 0 ? uz !== 0 : uz < 1 || uz > 5) continue; }
          n.push(p);
        }
        const g = n.map((p) => yansit(p, tip, m)), en = Math.max(...[0, 1].map((k) => Math.max(...n.map((p) => p[k])) - Math.min(...n.map((p) => p[k]))));
        if (![...n, ...g].every(icinde) || alan(n) < 6 || en > 6) continue;
        // A noktası aynadan en az 2 kare uzakta; ikizkenar ya da aynaya paralel şekil kaydırmayı gizler.
        const uzak = n.map((p) => Math.abs(tip === 'dikey' ? p[0] - m : p[1] - m));
        if (tip !== 'egik' && (uzak[0] < 2 || new Set(uzak).size < 2)) continue;
        if (tip === 'egik') { const k = r.tam(0, 2); [n[0], n[k]] = [n[k], n[0]]; [g[0], g[k]] = [g[k], g[0]]; return { tip, kayip: false, m, n, g, sabit: k }; }
        return { tip, kayip: i > 1, m, n, g };
      }
    };
    return ['dikey', 'yatay', 'dikey', 'yatay', 'egik'].map(uret);
  };

  // ---- Çokgen: doğrular [x, y, açı]; kâğıt 85–855 × 40–535. hedef: boyanacak bölgenin kenar sayısı.
  const SAG = 855, SOL = 85, UST = 40, ALT = 535;
  const COKGEN = [
    [{ hedef: 3, kapali: false, d: [[480, 200, 0], [480, 390, 0], [420, 293, 65]], kova: [560, 295] }, { hedef: 3, kapali: false, d: [[330, 293, 80], [620, 293, 80], [475, 390, 10]], kova: [475, 290] }],
    [{ hedef: 3, kapali: false, d: [[480, 300, 0], [480, 300, 60], [480, 300, 120]], kova: [480, 215] }, { hedef: 3, kapali: false, d: [[460, 290, 20], [460, 290, 80], [460, 290, 140]], kova: [380, 330] }],
    [{ hedef: 3, kapali: true, d: [[480, 430, 0], [360, 290, 55], [600, 290, 125]], kova: [200, 160] }, { hedef: 3, kapali: true, d: [[330, 293, 85], [500, 200, 160], [510, 400, 30]], kova: [760, 460] }],
    [{ hedef: 4, kapali: true, d: [[480, 180, 5], [480, 410, 5], [340, 293, 75], [620, 293, 75]], kova: [170, 300] }, { hedef: 4, kapali: true, d: [[480, 170, 172], [480, 400, 15], [330, 293, 95], [640, 293, 80]], kova: [780, 300] }],
    [{ hedef: 5, kapali: false, d: [[480, 160, 0], [480, 430, 0], [320, 293, 90], [650, 293, 90], [740, 390, 45]], kova: [480, 300] }, { hedef: 5, kapali: false, d: [[480, 160, 8], [480, 430, 172], [320, 293, 85], [650, 293, 95], [200, 200, 45]], kova: [480, 300] }],
  ];
  const cokgen = (tur) => COKGEN.map((h, i) => {
    const s = h[(tur - 1) % 2], ayna = Math.floor((tur - 1) / 2) % 2 === 1;
    return { hedef: s.hedef, kapali: s.kapali, d: s.d.map(([x, y, a]) => (ayna ? [960 - x, y, (180 - a) % 180] : [x, y, a])), kova: ayna ? [960 - s.kova[0], s.kova[1]] : s.kova.slice(), no: i };
  });
  // Kovanın bulunduğu bölge: kâğıttan başlayıp her doğrunun kova tarafı kesilir. Kâğıt kenarı kalırsa bölge açıktır.
  function bolge(dogrular, [kx, ky]) {
    let p = [[SOL, UST], [SAG, UST], [SAG, ALT], [SOL, ALT]].map((v) => ({ v, k: -1 })); // k: bu köşeden çıkan kenarın doğrusu
    let ustunde = false;
    dogrular.forEach(([x, y, a], no) => {
      const nx = Math.sin(a * Math.PI / 180), ny = Math.cos(a * Math.PI / 180), uz = (v) => (v[0] - x) * nx + (v[1] - y) * ny;
      const yon = uz([kx, ky]);
      if (Math.abs(yon) < 8) ustunde = true;
      const s = Math.sign(yon) || 1, y2 = [];
      p.forEach((q, i) => {
        const r = p[(i + 1) % p.length], a1 = uz(q.v) * s, b1 = uz(r.v) * s;
        const kes = () => { const t = a1 / (a1 - b1); return [q.v[0] + (r.v[0] - q.v[0]) * t, q.v[1] + (r.v[1] - q.v[1]) * t]; };
        if (a1 >= 0) y2.push(q);
        if (a1 >= 0 && b1 < 0) y2.push({ v: kes(), k: no });
        if (a1 < 0 && b1 >= 0) y2.push({ v: kes(), k: q.k });
      });
      p = y2;
    });
    p = p.filter((q, i) => { const r = p[(i + 1) % p.length].v; return Math.hypot(q.v[0] - r[0], q.v[1] - r[1]) > 0.5; });
    return { nokta: p.map((q) => q.v), kenar: p.length, kapali: p.length > 2 && p.every((q) => q.k >= 0), ustunde };
  }

  // ---- Boya Hesabı: a × b × c blok, çıkan küpler [x, y, z]. Yüzey bütün dış yüzlerdir, alt yüz de girer.
  function yuzey([a, b, c], cikan = []) {
    const yok = new Set(cikan.map(String)), var_ = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < a && y < b && z < c && !yok.has(`${x},${y},${z}`);
    let s = 0;
    for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) {
      if (var_(x, y, z)) for (const [i, j, k] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (!var_(x + i, y + j, z + k)) s++;
    }
    return s;
  }
  const B = (blok, cikan) => ({ blok, cikan, once: yuzey(blok), sonra: yuzey(blok, cikan) });
  const boya = (tur) => turdan('boya', [B([2, 2, 2], [[1, 1, 1]]), B([2, 2, 2], [[1, 1, 1], [0, 1, 1]]), B([3, 3, 3], [[1, 1, 2]]), B([3, 3, 2], [[1, 2, 1]]), B([4, 1, 1], [[3, 0, 0]])], [
    [B([3, 3, 3], [[2, 2, 2]]), B([3, 2, 2], [[2, 1, 1]]), B([2, 2, 3], [[1, 1, 2]])],
    [B([2, 2, 3], [[1, 1, 2], [0, 1, 2]]), B([3, 2, 2], [[2, 1, 1], [2, 0, 1]])],
    [B([3, 3, 2], [[1, 1, 1]]), B([4, 3, 2], [[1, 1, 1]])],
    [B([3, 3, 3], [[1, 2, 2]]), B([3, 3, 3], [[2, 1, 2]])],
    [B([3, 1, 1], [[2, 0, 0]]), B([5, 1, 1], [[4, 0, 0]])],
  ], tur);

  window.UfkoraKesif = { isik, cember, kargo, iksir, aci, ayna, cokgen, boya, oku, makine, yansit, bolge, yuzey };
})();


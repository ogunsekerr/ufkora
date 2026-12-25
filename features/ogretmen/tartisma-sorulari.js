/* Sınıf Tartışması soruları. Her çalışma uret(rnd) ile sayıları yenilenmiş bir soru verir:
   {soru, secenek, dogru, tartis, cozum, gorsel}. gorsel(acik): çözüm açılmadan önce cevabı göstermez. */
(() => {
  'use strict';
  const ar = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const sec = (r, d) => d[Math.floor(r() * d.length)];
  const kar = (r, d) => { const x = [...d]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  // İlk seçenek doğru yazılır, sonra karıştırılır.
  const karisik = (r, o) => { const x = kar(r, o.secenek); return { ...o, secenek: x, dogru: x.indexOf(o.secenek[0]) }; };
  const iddia = (soru, dogru, tartis, cozum, gorsel) => ({ soru, secenek: ['Doğru', 'Yanlış'], dogru: dogru ? 0 : 1, tartis, cozum, gorsel });
  const svg = (ad, ic, w = 420, h = 260) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${ad}">${ic}</svg>`;
  const yazi = (x, y, s, ek = '') => `<text x="${x}" y="${y}" ${ek}>${s}</text>`;
  const nokta = (x, y, ad, dx = 12, dy = -10) => `<circle cx="${x}" cy="${y}" r="6" class="n"/>${yazi(x + dx, y + dy, ad)}`;

  function dikdortgenler(ciftler) {
    const k = Math.min(24, 330 / ciftler.reduce((t, [w]) => t + w, 0), 170 / Math.max(...ciftler.map((c) => c[1])));
    let x = 20;
    const ic = ciftler.map(([w, h], i) => {
      const y = 215 - h * k, s = `<rect x="${x}" y="${y}" width="${w * k}" height="${h * k}" class="d${i}"/>${yazi(x + w * k / 2, 240, w, 'text-anchor="middle"')}${yazi(x + w * k + 8, y + h * k / 2 + 6, h)}`;
      x += w * k + 50; return s;
    }).join('');
    return svg(ciftler.map(([w, h]) => `${w} birime ${h} birim dikdörtgen`).join(' ve '), ic);
  }
  function cemberler(r1, r2, d, ad = '') {
    return (acik) => {
      const k = Math.min(380 / (r1 + r2 + d), 230 / (2 * Math.max(r1, r2))), ax = 20 + r1 * k, bx = ax + d * k, y = 130;
      const cx = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h2 = r1 * r1 - cx * cx, c = [ax + cx * k, y - Math.sqrt(Math.max(0, h2)) * k];
      return svg(`A ve B merkezli iki çember${ad}`, `<circle cx="${ax}" cy="${y}" r="${r1 * k}" class="c"/><circle cx="${bx}" cy="${y}" r="${r2 * k}" class="c"/>${acik ? `<path d="M${ax} ${y}L${bx} ${y}L${c}Z" class="u"/>${yazi((ax + bx) / 2, y + 22, d, 'text-anchor="middle"')}${yazi((ax + c[0]) / 2 - 22, (y + c[1]) / 2, r1)}${yazi((bx + c[0]) / 2 + 10, (y + c[1]) / 2, r2)}` : ''}${nokta(ax, y, 'A', -22, 20)}${nokta(bx, y, 'B', 10, 20)}${nokta(c[0], c[1], 'C', -6, -14)}`);
    };
  }
  const bahce = (w, h, g) => () => {
    const k = Math.min(300 / w, 170 / h), x = 40, y = 30, W = w * k, H = h * k;
    return svg(`${w} metreye ${h} metre bahçe, ${g} metre giriş`, `<rect x="${x}" y="${y}" width="${W}" height="${H}" class="cim"/><path d="M${x + W * .3} ${y + H}H${x}V${y}H${x + W}V${y + H}H${x + W * .3 + g * k}" class="cit"/>${yazi(x + W / 2, y - 10, `${w} m`, 'text-anchor="middle"')}${yazi(x + W + 12, y + H / 2, `${h} m`)}${yazi(x + W * .3 + g * k / 2, y + H + 24, `giriş ${g} m`, 'text-anchor="middle"')}`);
  };
  const dikme = (acik) => svg('d doğrusu ve P noktasından çizilen eğik yol', `<path d="M30 210H390" class="c"/>${yazi(394, 204, 'd')}<path d="M150 50L250 210" class="k"/>${acik ? '<path d="M150 50V210" class="y"/><path d="M150 194h16v16" class="c"/>' : ''}${nokta(150, 50, 'P')}`);
  const ucgen = (p, etiket) => (acik) => (acik ? svg(`Üçgen, açıları ${etiket.join(', ')}`, `<path d="M${p.join('L')}Z" class="u"/>${p.map(([x, y], i) => yazi(x + [-8, -34, 6][i], y + (i === 2 ? 26 : i ? 26 : -12), etiket[i])).join('')}`) : '');
  const tl = (n) => `${n} TL`, bolukle = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

  const SORULAR = [
    { id: 'sina', ad: 'İddiayı Sına', kod: 'MAT.5.3.2', konu: 'Geometrik çizimler', tur: 'iddia', havuz: [
      () => iddia('“Aynı çemberin bütün yarıçapları eşittir.”', true, 'Elips gibi yassı bir şekilde de böyle olur muydu?', 'Çember, merkeze eşit uzaklıktaki noktalardan oluşur. Yarıçap bu uzaklıktır.'),
      () => iddia('“İki farklı noktadan iki farklı doğru geçer.”', false, 'Defterinize iki nokta koyun. İkinci doğruyu çizebilen var mı?', 'İki farklı noktadan yalnız bir doğru geçer. Doğruyu uzatmak yeni doğru yapmaz.'),
      () => iddia('“Bir doğruya, dışındaki P noktasından iki farklı dikme çizilebilir.”', false, 'P’den d’ye birkaç yol çizin. Kaçı 90° yapıyor?', 'Yalnız bir dikme çizilir. Öteki bütün yollar eğiktir.', dikme),
      () => iddia('“Bir doğrunun aynı tarafında, ona eşit uzaklıktaki noktalar tek bir doğru üzerindedir.”', true, 'Doğrudan 3 kare yukarıda beş nokta işaretleyin. Birleştirince ne çıktı?', 'Noktalar, verilen doğruya paralel bir doğru oluşturur. Uzaklık hiç değişmez.'),
    ] },
    { id: 'mumkun', ad: 'Mümkün mü?', kod: 'MAT.5.3.6', konu: 'Çokgenlerin özellikleri', tur: 'iddia', secenek: ['Mümkün', 'Mümkün değil'], havuz: [
      () => iddia('Hem dik açılı hem ikizkenar bir üçgen.', true, 'Çizmeyi deneyin. Olmuyorsa neden olmadığını söyleyin.', 'Açıları 45°, 45° ve 90° olan üçgen ikisini de sağlar.', ucgen([[120, 40], [120, 210], [290, 210]], ['45°', '90°', '45°'])),
      () => iddia('Geniş açısı olan bir eşkenar üçgen.', false, 'Eşkenar üçgenin bir açısını büyütünce öteki açılara ne olur?', 'Eşkenar üçgenin her açısı 60°’dir. Geniş açısı olamaz.', ucgen([[210, 40], [112, 210], [308, 210]], ['60°', '60°', '60°'])),
      () => iddia('İki dik açısı olan bir üçgen.', false, 'İki dik açıyı çizin, kolları uzatın. Buluşuyorlar mı?', 'İki dik açı 180° eder. Üçüncü açıya yer kalmaz, kollar buluşmaz.'),
      () => iddia('Geniş açılı bir ikizkenar üçgen.', true, 'Eşit kenarların arasındaki açıyı açtıkça ne oluyor?', 'Açıları 100°, 40° ve 40° olan üçgen ikisini de sağlar.', ucgen([[210, 90], [67, 210], [353, 210]], ['100°', '40°', '40°'])),
      () => iddia('Dört açısı da dik olan ama kare olmayan bir dörtgen.', true, 'Dik açılar kenarların eşit olmasını zorunlu kılar mı?', 'Komşu kenarları farklı her dikdörtgen böyledir.', (acik) => (acik ? dikdortgenler([[12, 6]]) : '')),
    ] },
    { id: 'curut', ad: 'İddiayı Çürüt', kod: 'MAT.5.4.3', konu: 'Alan ve çevre', tur: 'iddia', havuz: [0, 1, 2, 3].map((v) => (r) => {
      const cevre = v % 2 === 0, uyar = v < 2;
      let a, b, dene = 0;
      do { a = [ar(r, 5, 12), ar(r, 2, 6)]; b = [ar(r, 4, 12), ar(r, 2, 8)]; dene++; } while (dene < 5000 && !(a[0] > a[1] && b[0] >= b[1] && (a[0] !== b[0] || a[1] !== b[1]) && (cevre
        ? (a[0] + a[1] === b[0] + b[1]) === uyar && a[0] * a[1] !== b[0] * b[1]
        : (a[0] * a[1] === b[0] * b[1]) === uyar && a[0] + a[1] !== b[0] + b[1])));
      const C = (x) => 2 * (x[0] + x[1]), A = (x) => x[0] * x[1];
      return { soru: `“${cevre ? 'Çevreleri eşitse alanları da eşittir.' : 'Alanları eşitse çevreleri de eşittir.'}” Bu iki dikdörtgen iddiayı çürütür mü?`, secenek: ['Çürütür', 'Çürütmez'], dogru: uyar ? 0 : 1,
        tartis: 'Bir örneğin iddiayı çürütmesi için önce hangi koşulu sağlaması gerekir?',
        cozum: `Çevreler ${C(a)} ve ${C(b)} birim, alanlar ${A(a)} ve ${A(b)} birimkare. ${uyar ? `${cevre ? 'Çevre' : 'Alan'} aynı, ${cevre ? 'alan' : 'çevre'} farklı: bu bir karşı örnek.` : `${cevre ? 'Çevreler' : 'Alanlar'} eşit değil. İddia bu durum için bir şey söylemiyor, örnek onu çürütmez.`}`,
        gorsel: () => dikdortgenler([a, b]) };
    }) },
    { id: 'fatura', ad: 'Ustanın Faturasını Denetle', kod: 'MAT.5.4.4', konu: 'Alan ve çevre', tur: 'iddia', havuz: [0, 1, 2].map((v) => (r) => {
      let w, h, g; do { w = ar(r, 5, 9); h = ar(r, 3, 6); g = ar(r, 1, 2); } while (h >= w || new Set([w * h, 2 * (w + h), 2 * (w + h) - g]).size < 3);
      const c = 2 * (w + h), a = w * h, gorsel = bahce(w, h, g);
      if (v === 0) return karisik(r, { soru: `Usta: “${a} metre çit lazım.” Girişe çit konmayacak. Kaç metre çit gerekir?`, secenek: [`${c - g} m`, `${c} m`, `${a} m`], tartis: 'Usta hangi hesabı yaptı? Çit bahçenin neresine konur?', cozum: `Çit kenarlara konur: 2 × (${w} + ${h}) − ${g} = ${c - g} m. Usta alanı hesaplamış.`, gorsel });
      if (v === 1) return karisik(r, { soru: `Usta: “${c} m² çim lazım.” Bahçenin tamamına kaç m² çim gerekir?`, secenek: [`${a} m²`, `${c} m²`, `${c - g} m²`], tartis: 'Usta hangi hesabı yaptı? Giriş, çim miktarını azaltır mı?', cozum: `Çim yüzeyi kaplar: ${w} × ${h} = ${a} m². Usta çevreyi hesaplamış.`, gorsel });
      return karisik(r, { soru: 'Faturada hangi birimler doğru?', secenek: ['Çit: m, çim: m²', 'Çit: m², çim: m', 'İkisi de m'], tartis: 'Çiti neyle ölçersiniz, çimi neyle?', cozum: 'Çit bir uzunluktur, metreyle ölçülür. Çim bir yüzeydir, metrekareyle ölçülür.', gorsel });
    }) },
    { id: 'usta', ad: 'Yanlış Usta', kod: 'MAT.5.3.1', konu: 'Çizim araçları', tur: 'iddia', havuz: [
      (r) => karisik(r, { soru: 'Usta yalnız cetvelle çember çizmeye çalışıyor. Ona hangi araç gerekir?', secenek: ['Pergel', 'Açıölçer', 'Gönye'], tartis: 'Çemberi çizerken değişmemesi gereken nedir?', cozum: 'Pergel, merkeze olan uzaklığı sabit tutar.' }),
      () => ({ soru: 'Usta P’den d’ye bu yolu çizdi: “Dikme tamam.” Haklı mı?', secenek: ['Haklı', 'Haklı değil'], dogru: 1, tartis: 'Bir yolun doğruya ulaşması dikme olması için yeter mi?', cozum: 'Dikme, doğruyla 90° yapar. Bu yol eğik.', gorsel: dikme }),
      (r) => karisik(r, { soru: 'Usta iki ucu belli bir tahta kenarı çizecek. Ne çizmeli?', secenek: ['Doğru parçası', 'Işın', 'Doğru'], tartis: 'Hangisinin ucu var, hangisi hiç bitmiyor?', cozum: 'Doğru parçasının iki ucu vardır. Işın bir yönde, doğru iki yönde sürer.' }),
    ] },
    { id: 'kalan', ad: 'Kalan Ne Olacak?', kod: 'MAT.5.1.2', konu: 'Bölme ve kalan', tur: 'karar', havuz: [0, 1, 2].map((v) => (r) => {
      let k, q, z; do { k = ar(r, 12, 28); q = ar(r, 3, 7); z = ar(r, 1, k - 1); } while (z === q || z === q + 1);
      const n = k * q + z, S = [q + 1, q, z];
      const T = [[`${n} öğrenci, ${k} kişilik araçlarla geziye gidiyor. En az kaç araç gerekir?`, q + 1, `Son ${z} öğrenci de gitmeli: ${q} araç yetmez, ${q + 1} araç gerekir.`],
        [`${n} boncuk, ${k}’lik paketlere konuyor. Kaç tam paket olur?`, q, `${q} paket dolar. Artan ${z} boncuk bir paketi doldurmaz.`],
        [`${n} ceviz, ${k} çocuğa eşit paylaştırılıyor. Kaç ceviz artar?`, z, `Her çocuk ${q} ceviz alır, ${z} ceviz artar.`]][v];
      return karisik(r, { soru: T[0], secenek: [T[1], ...S.filter((x) => x !== T[1])].map(String), tartis: 'Bölmeyi yaptınız. Kalanla ne yapacağınıza kim karar veriyor: işlem mi, hikâye mi?', cozum: `${n} ÷ ${k} = ${q}, kalan ${z}. ${T[2]}` });
    }) },
    { id: 'alisveris', ad: 'Mini Grubun Alışverişi', kod: 'MAT.5.1.2', konu: 'Doğal sayılarla problemler', tur: 'karar', havuz: [0, 1, 2].map((v) => (r) => {
      const u = ar(r, 11, 18), f = ar(r, 1, 3), a = 6 * (v === 1 ? u : u + (v ? 0 : f)), b = 8 * (v === 1 ? u + f : u);
      return { soru: `24 kalem alınacak. A paketi 6 kalem, ${tl(a)}. B paketi 8 kalem, ${tl(b)}. Hangisi daha ucuza gelir?`, secenek: ['A paketi', 'B paketi', 'İkisi aynı'], dogru: a * 4 < b * 3 ? 0 : a * 4 > b * 3 ? 1 : 2,
        tartis: 'Paket fiyatı düşük olan her zaman daha mı ucuz?', cozum: `A: 4 paket, 4 × ${a} = ${tl(4 * a)}. B: 3 paket, 3 × ${b} = ${tl(3 * b)}.` };
    }) },
    { id: 'cember', ad: 'Çemberden Üçgen', kod: 'MAT.5.3.7', konu: 'Kesişen çemberler', tur: 'karar', havuz: [0, 1, 2].map((v) => (r) => {
      let r1, r2, d; do { d = ar(r, 6, 10); r1 = ar(r, 4, 9); r2 = v === 2 ? ar(r, 4, 9) : r1; } while (r1 + r2 < d + 2 || r1 === d || r2 === d || (v === 2 && Math.abs(r1 - r2) < 1) || Math.abs(r1 - r2) >= d);
      const gorsel = cemberler(r1, r2, d);
      if (v === 0) return karisik(r, { soru: 'İki çemberin yarıçapları eşit. ABC üçgeninde hangi iki kenar kesinlikle eşittir?', secenek: ['AC ve BC', 'AB ve AC', 'Üçü de eşit'], tartis: 'Hangi kenar bir yarıçap, hangisi değil?', cozum: `AC ve BC yarıçaptır, eşittir. AB iki merkezin arasıdır, farklı olabilir. Burada ${r1}, ${r1} ve ${d} birim.`, gorsel });
      return { soru: `Yarıçaplar ${r1} ve ${r2} birim, merkezlerin arası ${d} birim. ABC nasıl bir üçgendir?`, secenek: ['Eşkenar', 'İkizkenar', 'Çeşitkenar'], dogru: v === 1 ? 1 : 2, tartis: 'Üçgenin üç kenarını tek tek söyleyin. Hangisi nereden geliyor?', cozum: `Kenarlar ${r1}, ${r2} ve ${d} birim. ${v === 1 ? 'İkisi eşit: ikizkenar.' : 'Üçü de farklı: çeşitkenar.'}`, gorsel };
    }) },
    { id: 'kilit', ad: 'Eşkenar Kilidi', kod: 'MAT.5.3.7', konu: 'Kesişen çemberler', tur: 'karar', havuz: [(r) => {
      const d = 2 * ar(r, 3, 7);
      return karisik(r, { soru: `A ile B arası ${d} cm. ABC’nin eşkenar olması için pergel kaç cm açılmalı?`, secenek: [`${d} cm`, `${d / 2} cm`, `${2 * d} cm`], tartis: `${d / 2} cm açarsanız iki çember nerede buluşur?`, cozum: `AC ve BC pergel açıklığıdır. AB ile eşit olmaları için ${d} cm gerekir. ${d / 2} cm’de çemberler yalnız AB’nin ortasında değer, üçgen oluşmaz.`,
        gorsel: (acik) => (acik ? cemberler(d, d, d)(true) : svg(`A ve B noktaları, arası ${d} cm`, `<path d="M110 130H310" class="c"/>${nokta(110, 130, 'A', -6, -14)}${nokta(310, 130, 'B', -6, -14)}${yazi(210, 160, `${d} cm`, 'text-anchor="middle"')}`)) });
    }] },
    { id: 'spiker', ad: 'Sayı Spikeri', kod: 'MAT.5.1.1', konu: 'Büyük sayıları okuma', tur: 'karar', havuz: [0, 1].map((v) => (r) => {
      const m = ar(r, 11, 98), b = ar(r, 2, 9), c = v ? ar(r, 2, 9) * 10 : ar(r, 201, 989), n = m * 1e6 + b * 1e3 + c, oku = window.UfkoraKesif.oku([m, b, c]);
      return karisik(r, { soru: `“${oku}.” Hangisi bu sayı?`, secenek: [n, m * 1e6 + b * 1e4 + c, Number(`${m}${b}${c}`)].map(bolukle), tartis: 'Her bölükte kaç basamak olmalı? Boş kalan yere ne yazılır?', cozum: `Binler bölüğü ${String(b).padStart(3, '0')}${v ? `, birler bölüğü ${String(c).padStart(3, '0')}` : ''} yazılır: ${bolukle(n)}. Baştaki sıfırlar okunmaz ama yazılır.` });
    }) },
  ];
  for (const s of SORULAR) s.uret = (tur, rnd = Math.random) => { const q = s.havuz[tur % s.havuz.length](rnd); return s.secenek ? { ...q, secenek: s.secenek } : q; };
  window.UfkoraTartisma = SORULAR;
})();

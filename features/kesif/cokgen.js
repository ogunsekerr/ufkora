/* Çokgen Atölyesi: doğruları taşı ve döndür, boyayı dök. Bölge kapalıysa dolar, açıksa boya kâğıdın kenarına akar. */
(window.UfkoraModlar ||= {}).cokgen = (O) => {
  'use strict';
  const { ctx, text, line, disk } = O, RENK = ['#c9452f', '#1d6fa3', '#2f7a45', '#6b3fa0', '#a86a00'], bolge = window.UfkoraKesif.bolge;
  const AD = { 3: 'üçgen', 4: 'dörtgen', 5: 'beşgen' };
  let d = [], kova = [0, 0], secili = 0, boya = null, tut = null;
  const sar = (a) => ((Math.round(a) % 180) + 180) % 180, sikistir = (v, a, b) => Math.max(a, Math.min(b, v));
  const yon = (a) => [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)];
  function oynat(dx, dy, da) { boya = null; if (secili === 'kova') kova = [sikistir(kova[0] + dx, 110, 850), sikistir(kova[1] + dy, 78, 508)]; else { const c = d[secili]; d[secili] = [sikistir(c[0] + dx, 110, 850), sikistir(c[1] + dy, 78, 508), sar(c[2] + da)]; } O.sync(); }
  return {
    surum: 1, sahne: 'cember', renk: '#e9dfef', title: 'Çokgen Atölyesi', topic: 'Çokgenler', goal: 'Doğrularla şekil kapat, içine boya dök.',
    help: 'Önce doğrular kapalı bir şekil oluşturur mu, tahmin et. Sonra doğruyu ortasından tutup taşı, ucundan tutup döndür. Kovayı şeklin içine koy ve boyayı dök. Kapalıysa dolar, açıksa boya akar.',
    support: ['İlk yanlışta ipucu gelir.', 'İkinci yanlışta ipucu gelir.', 'İpucu gelmez.'],
    check: 'Boyayı dök', ilk: 'c0', next: { ad: 'Çember Tamircisi', url: 'kesif.html?oyun=cember' }, end: 'Bütün şekiller boyandı!',
    soru: () => 'Üç doğru çizdin ama üçgen oluşmadı. Bu nasıl olabilir? İki farklı durum çiz.',
    info: (g) => ({ tur: 'secim', given: `${g.d.length} doğru iki yana uzayacak.`, ask: g.hedef === 5 ? 'Beş kenarlı kapalı bir şekil oluşur mu?' : 'Kapalı bir şekil oluşur mu?', act: `Bir ${AD[g.hedef]} kapat, kovayı içine koy, boyayı dök.`, once: 'Doğruları uzatınca ne olacağını düşün.', max: 1, answer: g.kapali ? 1 : 0, secenek: [{ s: ['Oluşmaz', 'Oluşur'] }], show: (v) => (v ? 'oluşur' : 'oluşmaz') }),
    kur() { d = O.d.d.map((x) => x.slice()); kova = O.d.kova.slice(); secili = 0; boya = null; },
    kilit: () => 'Doğrular uzadı. Tahminin tuttu mu, boyayla sına.',
    denetim() {
      O.dugmeler('cards', [...d.map((_, i) => ({ id: `c${i}`, ad: i + 1, etiket: `${i + 1}. doğruyu seç`, basili: secili === i, is: () => { secili = i; O.sync(); } })), { id: 'ck', ad: 'Kova', etiket: 'Boya kovasını seç', basili: secili === 'kova', is: () => { secili = 'kova'; O.sync(); } }]);
      const k = secili === 'kova';
      O.dugmeler('controls', [['sol', '←', 'Sola taşı', -20, 0, 0], ['yuk', '↑', 'Yukarı taşı', 0, -20, 0], ['asg', '↓', 'Aşağı taşı', 0, 20, 0], ['sag', '→', 'Sağa taşı', 20, 0, 0], ['ds', '⟲', 'Sola döndür', 0, 0, 10], ['dg', '⟳', 'Sağa döndür', 0, 0, -10]].map(([id, ad, etiket, dx, dy, da]) => ({ id, ad, etiket, pasif: k && da !== 0, is: () => oynat(dx, dy, da) })));
    },
    eksik: () => (bolge(d, kova).ustunde ? 'Kova bir doğrunun üstünde. Bir bölgenin içine koy.' : ''),
    dogru() { const b = bolge(d, kova); return b.kapali && b.kenar === O.d.hedef; },
    oynat(ok, bitti) { const b = bolge(d, kova); boya = { b, t: 0 }; O.anim(900, (t) => { boya.t = t; }, bitti); },
    yanlis() {
      const b = boya.b;
      if (b.kapali) return `Şekil kapandı ama ${b.kenar} kenarı var. ${O.d.hedef} kenarlı bir şekil gerekiyor.`;
      if (!O.hint) return 'Boya aktı. Kovanın çevresi kapalı değil.';
      const par = d.some((x, i) => d.some((y, j) => j > i && [0, 180].includes(Math.abs(x[2] - y[2]))));
      return O.d.kapali ? 'Boya aktı. Kovayı doğruların çevirdiği bölgeye taşı.' : par ? 'Boya aktı. Birbirine paralel iki doğru hiç kesişmez.' : 'Boya aktı. Doğrular farklı noktalarda kesişmeli.';
    },
    tamam: () => `Boya taşmadı: ${O.d.hedef} doğru, ${O.d.hedef} köşe, bir ${AD[O.d.hedef]}.`,
    not: () => `${O.d.hedef} doğruyla ${AD[O.d.hedef]}`,
    ciz() {
      if (!O.RS.var('cember')) O.box(95, 62, 770, 462, '#f8f5ee', '#d4c6df');
      ctx.save(); ctx.beginPath(); ctx.rect(85, 40, 770, 496); ctx.clip();
      if (boya) { ctx.save(); ctx.beginPath(); ctx.arc(kova[0], kova[1], 20 + 860 * boya.t, 0, 7); ctx.clip(); O.poly(boya.b.nokta, boya.b.kapali ? 'rgba(66,160,120,.6)' : 'rgba(224,120,90,.55)'); ctx.restore(); }
      d.forEach(([x, y, a], i) => {
        const [c, s] = yon(a), u = O.locked() ? 85 : 1000;
        if (!O.locked() && secili === i && !O.complete) line(x - c * u, y - s * u, x + c * u, y + s * u, 'rgba(255,225,130,.9)', 13);
        line(x - c * u, y - s * u, x + c * u, y + s * u, RENK[i], 5);
      });
      if (!O.locked() && !O.complete) d.forEach(([x, y, a], i) => { const [c, s] = yon(a); for (const k of [-1, 1]) disk(x + k * c * 95, y + k * s * 95, 9 * O.yk, RENK[i]); disk(x, y, 17 * O.yk, RENK[i]); text(i + 1, x, y + 7 * O.yk, 20); });
      ctx.restore();
      if (!O.locked()) { const [x, y] = kova; if (secili === 'kova' && !O.complete) disk(x, y, 27, 'rgba(255,225,130,.9)'); O.poly([[x - 17, y - 13], [x + 17, y - 13], [x + 12, y + 17], [x - 12, y + 17]], '#42a078', '#1d5c43', 3); ctx.strokeStyle = '#1d5c43'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 13, 15, Math.PI, 0); ctx.stroke(); }
    },
    tut({ x, y }) {
      boya = null;
      if (Math.hypot(x - kova[0], y - kova[1]) < 32 * O.yk) { secili = 'kova'; O.sync(); return 'kova'; }
      const ortada = d.map((c, i) => i).filter((i) => Math.hypot(x - d[i][0], y - d[i][1]) < 26 * O.yk), orta = ortada.includes(secili) ? secili : ortada.pop() ?? -1; if (orta >= 0) { secili = orta; O.sync(); return 'tasi'; }
      const uc = d.findIndex(([a, b, t]) => { const [c, s] = yon(t); return [-1, 1].some((k) => Math.hypot(x - a - k * c * 95, y - b - k * s * 95) < 26 * O.yk); }); if (uc >= 0) { secili = uc; O.sync(); return 'dondur'; }
      let en = -1, uz = 16 * O.yk; d.forEach(([a, b, t], i) => { const [c, s] = yon(t), u = Math.abs((x - a) * s - (y - b) * c); if (u < uz) { uz = u; en = i; } }); if (en >= 0) { secili = en; O.sync(); }
      return null;
    },
    tasi({ x, y }, ne) {
      if (ne === 'kova') kova = [sikistir(x, 110, 850), sikistir(y, 78, 508)];
      else if (ne === 'tasi') d[secili] = [sikistir(x, 110, 850), sikistir(y, 78, 508), d[secili][2]];
      else d[secili][2] = sar(Math.atan2(-(y - d[secili][1]), x - d[secili][0]) * 180 / Math.PI);
      O.draw();
    },
    sina: {
      coz() { const n = O.d.hedef; d = O.d.d.map((_, i) => { const a = i * 360 / n + 90; return [480 + 110 * Math.cos(a * Math.PI / 180), 293 + 110 * Math.sin(a * Math.PI / 180), sar(90 - a)]; }); kova = [480, 293]; },
      yanlis() { d = O.d.d.map((_, i) => [480, 120 + i * 60, 0]); kova = [480, 90]; },
      eksik() { d = O.d.d.map((_, i) => [480, 120 + i * 60, 0]); kova = [480, 120]; },
    },
  };
};

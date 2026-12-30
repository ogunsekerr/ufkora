/* Çokgen Atölyesi: doğruları taşı ve döndür, boyayı dök. Bölge kapalıysa dolar, açıksa boya kâğıdın kenarına akar. */
(window.UfkoraModlar ||= {}).cokgen = (O) => {
  'use strict';
  const { ctx, text, line, disk, circle } = O, RENK = ['#c9452f', '#1d6fa3', '#2f7a45', '#6b3fa0', '#a86a00'], bolge = window.UfkoraKesif.bolge;
  const AD = { 3: 'üçgen', 4: 'dörtgen', 5: 'beşgen' };
  let d = [], kova = [0, 0], secili = 0, boya = null;
  const sar = (a) => ((Math.round(a) % 180) + 180) % 180, sikistir = (v, a, b) => Math.max(a, Math.min(b, v));
  const yon = (a) => [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)];
  function oynat(dx, dy, da) {
    O.ses('tik'); boya = null;
    if (secili === 'kova') kova = [sikistir(kova[0] + dx, 110, 850), sikistir(kova[1] + dy, 78, 508)];
    else { const c = d[secili]; d[secili] = [sikistir(c[0] + dx, 110, 850), sikistir(c[1] + dy, 78, 508), sar(c[2] + da)]; }
    O.sync();
  }
  return {
    surum: 1, sahne: 'cember', renk: '#e9dfef', title: 'Çokgen Atölyesi', topic: 'Çokgenler', goal: 'Doğrularla şekil kapat, boyayı dök.',
    help: 'Önce doğrular kapalı şekil oluşturur mu tahmin et. Sonra her doğruyu ortasından taşı, ucundan döndür. Kovayı içine koy ve boyayı dök. Kapalıysa dolar, açıksa boya akar.',
    support: ['İlk yanlışta ipucu gelir.', 'İkinci yanlışta ipucu gelir.', 'İpucu gelmez.'],
    check: 'Boyayı dök', ilk: 'c0', next: { ad: 'Çember Tamircisi', url: 'kesif.html?oyun=cember' }, end: 'Bütün şekiller boyandı!',
    soru: () => 'Üç doğru çizdin ama üçgen oluşmadı. Bu nasıl olabilir? İki farklı durum çiz.',
    kutlaYer: () => [kova[0], kova[1]],
    info: (g) => ({ tur: 'secim', given: `${g.d.length} doğru iki yana uzayacak.`, ask: g.hedef === 5 ? 'Beşgen oluşur mu?' : 'Kapalı şekil oluşur mu?', act: `Bir ${AD[g.hedef]} kapat, kovayı içine koy.`, once: 'Doğruları uzatınca ne olur, tahmin et.', max: 1, answer: g.kapali ? 1 : 0, secenek: [{ s: ['Oluşmaz', 'Oluşur'] }], show: (v) => (v ? 'oluşur' : 'oluşmaz') }),
    kur() { d = O.d.d.map((x) => x.slice()); kova = O.d.kova.slice(); secili = 0; boya = null; },
    kilit: () => 'Doğrular uzadı. Ortadan taşı, uçtan döndür; boyayla dene.',
    denetim() {
      O.dugmeler('cards', [...d.map((_, i) => ({ id: `c${i}`, ad: i + 1, etiket: `${i + 1}. doğruyu seç`, basili: secili === i, is: () => { O.ses('tik'); secili = i; O.sync(); } })), { id: 'ck', ad: '🪣 Kova', etiket: 'Boya kovasını seç', basili: secili === 'kova', is: () => { O.ses('tik'); secili = 'kova'; O.sync(); } }]);
      const k = secili === 'kova';
      O.dugmeler('controls', [['sol', '←', 'Sola taşı', -20, 0, 0], ['yuk', '↑', 'Yukarı taşı', 0, -20, 0], ['asg', '↓', 'Aşağı taşı', 0, 20, 0], ['sag', '→', 'Sağa taşı', 20, 0, 0], ['ds', '↺ Sola', 'Sola döndür', 0, 0, 10], ['dg', '↻ Sağa', 'Sağa döndür', 0, 0, -10]].map(([id, ad, etiket, dx, dy, da]) => ({ id, ad, etiket, pasif: k && da !== 0, is: () => oynat(dx, dy, da) })));
    },
    tus(e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); oynat(-20, 0, 0); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); oynat(20, 0, 0); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); oynat(0, -20, 0); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); oynat(0, 20, 0); }
      else if ((e.key === 'q' || e.key === 'Q' || e.key === '[') && secili !== 'kova') { e.preventDefault(); oynat(0, 0, 10); }
      else if ((e.key === 'e' || e.key === 'E' || e.key === ']') && secili !== 'kova') { e.preventDefault(); oynat(0, 0, -10); }
    },
    eksik: () => (bolge(d, kova).ustunde ? 'Kova bir doğrunun üstünde. Bir bölgenin içine koy.' : ''),
    dogru() { const b = bolge(d, kova); return b.kapali && b.kenar === O.d.hedef; },
    oynat(ok, bitti) { O.ses('boya'); const b = bolge(d, kova); boya = { b, t: 0 }; O.anim(750, (t) => { boya.t = t; }, bitti); },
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
      if (boya) {
        const rad = 20 + 860 * boya.t;
        ctx.save(); ctx.beginPath(); ctx.arc(kova[0], kova[1], rad, 0, Math.PI * 2); ctx.clip();
        O.poly(boya.b.nokta, boya.b.kapali ? 'rgba(63,169,104,.58)' : 'rgba(224,110,80,.52)', boya.b.kapali ? '#1d5c43' : null, 4);
        if (boya.t < 0.9) circle(kova[0], kova[1], rad * 0.72, boya.b.kapali ? 'rgba(255,255,255,.45)' : 'rgba(255,220,200,.45)', 5);
        ctx.restore();
        if (boya.b.kapali && O.complete) boya.b.nokta.forEach(([px, py]) => { disk(px, py, 8, '#ffd64f'); circle(px, py, 8, '#1d5c43', 2.5); });
      }
      d.forEach(([x, y, a], i) => {
        const [c, s] = yon(a), u = O.locked() ? 85 : 1000;
        if (!O.locked() && secili === i && !O.complete) line(x - c * u, y - s * u, x + c * u, y + s * u, 'rgba(255,225,130,.9)', 14);
        line(x - c * u, y - s * u, x + c * u, y + s * u, RENK[i], 5);
      });
      if (!O.locked() && !O.complete) {
        // Doğruların kesişim köşelerini canlı göster
        for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) {
          const [x1, y1, a1] = d[i], [x2, y2, a2] = d[j], [c1, s1] = yon(a1), [c2, s2] = yon(a2);
          const det = c1 * s2 - s1 * c2;
          if (Math.abs(det) < 0.02) continue;
          const t = ((x2 - x1) * s2 - (y2 - y1) * c2) / det, ix = x1 + t * c1, iy = y1 + t * s1;
          if (ix > 92 && ix < 852 && iy > 46 && iy < 530) { disk(ix, iy, 6, '#ffd64f'); circle(ix, iy, 6, '#5a3a22', 2); }
        }
        d.forEach(([x, y, a], i) => {
          const [c, s] = yon(a), aktif = secili === i;
          for (const k of [-1, 1]) {
            const hx = x + k * c * 95, hy = y + k * s * 95;
            if (aktif) disk(hx, hy, 13 * O.yk, 'rgba(255,255,255,.9)');
            disk(hx, hy, 9 * O.yk, RENK[i]);
            if (aktif) circle(hx, hy, 13 * O.yk, RENK[i], 2);
          }
          disk(x, y, 17 * O.yk, RENK[i]); circle(x, y, 17 * O.yk, '#fff', 2.5); text(i + 1, x, y + 7 * O.yk, 20);
        });
      }
      ctx.restore();
      if (!O.locked()) {
        const [x, y] = kova;
        if (secili === 'kova' && !O.complete) disk(x, y, 29, 'rgba(255,225,130,.9)');
        O.poly([[x - 17, y - 13], [x + 17, y - 13], [x + 12, y + 17], [x - 12, y + 17]], '#42a078', '#1d5c43', 3);
        ctx.strokeStyle = '#1d5c43'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 13, 15, Math.PI, 0); ctx.stroke();
        disk(x, y + 2, 5, '#e8fff2');
      }
    },
    tut({ x, y }) {
      boya = null;
      if (Math.hypot(x - kova[0], y - kova[1]) < 36 * O.yk) { O.ses('tik'); secili = 'kova'; O.sync(); return 'kova'; }
      const ortada = d.map((c, i) => i).filter((i) => Math.hypot(x - d[i][0], y - d[i][1]) < 32 * O.yk), orta = ortada.includes(secili) ? secili : ortada.pop() ?? -1;
      if (orta >= 0) { O.ses('tik'); secili = orta; O.sync(); return 'tasi'; }
      const uc = d.findIndex(([a, b, t]) => { const [c, s] = yon(t); return [-1, 1].some((k) => Math.hypot(x - a - k * c * 95, y - b - k * s * 95) < 32 * O.yk); });
      if (uc >= 0) { O.ses('tik'); secili = uc; O.sync(); return 'dondur'; }
      let en = -1, uz = 18 * O.yk; d.forEach(([a, b, t], i) => { const [c, s] = yon(t), u = Math.abs((x - a) * s - (y - b) * c); if (u < uz) { uz = u; en = i; } });
      if (en >= 0) { O.ses('tik'); secili = en; O.sync(); }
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

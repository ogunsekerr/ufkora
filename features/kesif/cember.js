/* Çember Tamircisi: vidalar çemberin içinde mi, üstünde mi, dışında mı? Tahmin et → pergelle çiz → uzaklıkları gör. */
(window.UfkoraModlar ||= {}).cember = (O) => {
  'use strict';
  const { $, ctx, text, line, circle, disk } = O, X = 480, Y = 293, CM = 36, AD = ['A', 'B', 'C'], YER = ['içinde', 'üstünde', 'dışında'];
  const RENK = ['#2f7a45', '#d9822b', '#c9452f'], KISA = ['İ', 'Ü', 'D'];
  let r = 1, don = 0, cizili = new Set(), secTahmin = [null, null, null], sonSes = 0;
  const px = ([x, y]) => [X + x * CM, Y - y * CM], uz = ([x, y]) => Math.hypot(x, y), cm = (n) => `${String(Math.round(n * 10) / 10).replace('.', ',')} cm`;
  const sec = (v) => [Math.floor(v / 9), Math.floor(v / 3) % 3, v % 3];
  const bas = (n) => { r = Math.max(1, Math.min(6, n)); cizili = new Set(); don = 0; if ($('slider')) $('slider').value = r; if ($('value')) $('value').textContent = `${r} cm`; };
  function dondur() {
    if (O.frozen()) return;
    const once = cizili.size === 72 ? 0 : don; cizili = new Set(); sonSes = 0;
    O.anim(750, (t) => {
      const n = Math.round(72 * t);
      for (let i = 0; i < n; i++) cizili.add((once + i) % 72);
      don = (once + n) % 72;
      if (Math.floor(t * 8) > sonSes) { sonSes = Math.floor(t * 8); O.ses('pergel', sonSes % 5); }
    }, () => O.message('Çember kapandı. Kontrol et.'));
  }
  return {
    surum: 2, sahne: 'cember', parca: ['bacak', 'mafsal'], renk: '#e9dfef', title: 'Çember Tamircisi', topic: 'Çember', goal: 'Vidaların yerini tahmin et, pergelle çiz.',
    help: 'Üç vida var. Önce her birine dokunup çemberin içinde mi, üstünde mi, dışında mı kalacak seç. Sonra pergeli aç, turuncu ucu sürükle ya da “Pergeli döndür”e bas.',
    support: ['İlk yanlışta ipucu gelir.', 'İkinci yanlışta ipucu gelir.', 'İpucu gelmez.'],
    check: 'Çemberi kontrol et', ilk: 'slider', next: { ad: 'Çokgen Atölyesi', url: 'kesif.html?oyun=cokgen' }, end: 'Bütün tekerlekler tamam!',
    soru: () => 'Bir nokta merkeze 4 cm uzakta. Yarıçapı 5 cm olan çemberin neresinde kalır? Çizmeden nasıl anlarsın?',
    kutlaYer: () => [X, 118],
    info: (d) => ({ tur: 'secim', given: d.tip === 'yaricap' ? `Yarıçap ${d.r} cm.` : d.tip === 'cap' ? `Çap ${2 * d.r} cm.` : 'Çember P’den geçecek.', ask: 'A, B, C vidaları nerede kalır?', act: 'Pergeli aç, çemberi çiz.', once: '1 kare = 1 cm. Vidalara veya düğmelere dokun.', max: 26,
      answer: d.yer[0] * 9 + d.yer[1] * 3 + d.yer[2], secenek: AD.map((ad) => ({ ad, s: ['İçinde', 'Üstünde', 'Dışında'] })), show: (v) => sec(v).map((y, i) => `${AD[i]} ${YER[y]}`).join(', ') }),
    kur() {
      bas(1); secTahmin = O.guess === null ? [null, null, null] : sec(O.guess);
      if (O.locked()) return;
      $('controls').innerHTML = '<label class="sl"><span>Pergel açıklığı: <b id="value">1 cm</b></span><input id="slider" aria-label="Pergel açıklığı" type="range" min="1" max="6" step="1" value="1"></label><button type="button" id="rotate">↻ Pergeli döndür</button>';
      $('slider').oninput = (e) => { if (O.frozen()) return; O.ses('tik'); bas(+e.target.value); O.draw(); };
      $('rotate').onclick = dondur;
    },
    tus(e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); O.ses('tik'); bas(r - 1); O.draw(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); O.ses('tik'); bas(r + 1); O.draw(); }
      else if (e.key === ' ') { e.preventDefault(); dondur(); }
    },
    denetim() { for (const id of ['slider', 'rotate']) if ($(id)) $(id).disabled = O.frozen(); },
    eksik: () => (cizili.size < 72 ? (cizili.size ? 'Çember henüz kapanmadı. Çizmeye devam et.' : 'Önce çemberi çiz.') : ''),
    dogru: () => r === O.d.r,
    yanlis() {
      if (O.d.tip === 'nokta') return `Çember P’den geçmedi.${O.hint ? ' Pergelin iğnesi O’da, kalemi P’de durmalı.' : ''}`;
      if (O.d.tip === 'cap' && r === 2 * O.d.r) return 'Pergeli çap kadar açtın. Çap, çemberin bir yanından öbür yanına gider.';
      return O.hint ? `Pergel açıklığı ${r > O.d.r ? 'büyük' : 'küçük'}. Açıklık, merkezden çembere uzaklıktır.` : 'Çemberin ölçüsü tutmadı. Verilen ölçü çap mı, yarıçap mı?';
    },
    tamam() { const g = sec(O.guess), n = g.filter((y, i) => y === O.d.yer[i]).length; return `Yarıçap ${O.d.r} cm. ${n === 3 ? 'Üç vidayı da bildin.' : `${n} vidayı bildin.`}`; },
    not: () => `Yarıçap ${O.d.r} cm. ${O.d.vida.map((v, i) => `${AD[i]}: ${cm(uz(v))}`).join(' · ')}`,
    tahminTikla(p) {
      const i = O.d.vida.findIndex((v) => { const [vx, vy] = px(v); return Math.hypot(p.x - vx, p.y - vy) < 34 * O.yk; });
      if (i < 0) return false;
      const yeni = secTahmin[i] === null ? 0 : (secTahmin[i] + 1) % 3;
      secTahmin[i] = yeni; O.ses('tik', yeni); O.secimYap(i, yeni);
      return true;
    },
    ciz() {
      if (!O.RS.var('cember')) O.box(95, 62, 770, 462, '#f8f5ee', '#d4c6df');
      // Daha okunur kareli zemin + 1 cm ölçek çubuğu
      ctx.globalAlpha = 0.48;
      for (let x = -10; x <= 10; x++) line(X + x * CM, Y - 6 * CM, X + x * CM, Y + 6 * CM, x === 0 ? '#7b6346' : '#9b7f5b', x === 0 ? 1.8 : 1);
      for (let y = -6; y <= 6; y++) line(X - 10 * CM, Y + y * CM, X + 10 * CM, Y + y * CM, y === 0 ? '#7b6346' : '#9b7f5b', y === 0 ? 1.8 : 1);
      ctx.globalAlpha = 1;
      // 1 cm görsel ölçek cetveli (sol alt köşe)
      const sx = X - 9.5 * CM, sy = Y + 5.35 * CM;
      O.box(sx - 10, sy - 20, CM + 72, 34, 'rgba(255,250,238,.9)', '#bca78a');
      line(sx, sy, sx + CM, sy, '#554776', 3.5); line(sx, sy - 6, sx, sy + 6, '#554776', 2.5); line(sx + CM, sy - 6, sx + CM, sy + 6, '#554776', 2.5);
      text('1 cm', sx + CM + 30, sy + 5, 14, '#554776', 'center', true);
      // Çizilen çember yayı
      if (O.complete) { circle(X, Y, r * CM, 'rgba(63,169,104,.28)', 18); }
      ctx.strokeStyle = O.complete ? '#2f7a45' : '#d9822b'; ctx.lineWidth = 7;
      cizili.forEach((i) => { ctx.beginPath(); ctx.arc(X, Y, r * CM, i * Math.PI / 36, (i + 1) * Math.PI / 36 + 0.005); ctx.stroke(); });
      const g = O.guess !== null ? sec(O.guess) : O.draft !== null ? sec(O.draft) : secTahmin, d = O.d;
      d.vida.forEach((v, i) => {
        const [x, y] = px(v), tuttu = g[i] === d.yer[i];
        if (O.complete) { ctx.setLineDash([7, 6]); line(X, Y, x, y, tuttu ? '#2f7a45' : '#a53422', 2.5); ctx.setLineDash([]); }
        const n = 13 * O.yk;
        if (g[i] !== null && !O.complete) circle(x, y, n + 5, RENK[g[i]], 3.5);
        disk(x, y, n, '#7b5bb0'); circle(x, y, n, '#fff6e0', 2); text(AD[i], x, y + 6 * O.yk, 17);
        if (g[i] !== null && !O.complete) { disk(x + n + 4, y - n + 2, 10, RENK[g[i]]); text(KISA[g[i]], x + n + 4, y - n + 6, 12, '#fff', 'center', true); }
        if (O.complete) {
          const s = `${tuttu ? '✓' : '✗'} ${cm(uz(v))}`, k = uz(v) || 1;
          const ex = Math.max(155, Math.min(805, x + v[0] / k * 64 * O.yk)), ey = Math.max(90, Math.min(495, y - v[1] / k * 36 * O.yk));
          O.box(ex - 48 * O.yk, ey - 14 * O.yk, 96 * O.yk, 28 * O.yk, tuttu ? '#2f7a45' : '#a53422'); text(s, ex, ey + 6 * O.yk, 17);
        }
      });
      if (d.p) { const [x, y] = px(d.p); disk(x, y, 11, '#1d6fa3'); circle(x, y, 11, '#fff', 2.5); text('P', x + 22, y - 12, 22, '#17567f'); }
      const a = don * Math.PI / 36, ux = X + r * CM * Math.cos(a), uy = Y + r * CM * Math.sin(a);
      if (!O.locked() && !O.complete) {
        line(X, Y, ux, uy, '#6b5694', 6);
        disk(ux, uy, 17, 'rgba(215,140,41,.28)'); circle(ux, uy, 12, '#d78c29', 6); pergel(ux, uy);
        // Çakışmasız canlı yarıçap rozeti (alt orta)
        O.box(X - 72, sy - 20, 144, 34, 'rgba(85,71,118,.9)', '#f5dc89');
        text(`Yarıçap: ${r} cm`, X, sy + 4, 15, '#fff', 'center', true);
      }
      circle(X, Y, 6, '#554776', 6); text('O', X - 20, Y + 26, 20, '#554776');
    },
    tut: ({ x, y }) => { const a = don * Math.PI / 36; return Math.hypot(x - X - r * CM * Math.cos(a), y - Y - r * CM * Math.sin(a)) < 48 * O.yk ? 'uc' : null; },
    tasi({ x, y }) {
      const dx = x - X, dy = y - Y; if (Math.hypot(dx, dy) < 20) return;
      const n = Math.floor(((Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 72) % 72;
      let f = (n - don + 72) % 72; if (f > 36) f -= 72;
      if (Math.abs(f) <= 12 && f !== 0) {
        const s = Math.sign(f); for (let i = 0; i <= Math.abs(f); i++) cizili.add((don + s * i + 72) % 72);
        if (cizili.size % 9 === 0) O.ses('pergel', cizili.size % 5);
      }
      don = n; O.draw();
    },
    birak() { if (cizili.size === 72) { O.ses('otur'); O.message('Çember kapandı. Kontrol et.'); } },
    sina: { coz() { bas(O.d.r); for (let i = 0; i < 72; i++) cizili.add(i); }, yanlis() { bas(1); for (let i = 0; i < 72; i++) cizili.add(i); }, eksik: () => bas(3) },
  };
  // Pergel: iğne O'da, kalem uçta durur; açıklık yarıçaptır.
  function pergel(ux, uy) {
    if (!O.RS.var('bacak') || !O.RS.var('mafsal')) return;
    const hx = (X + ux) / 2, hy = (Y + uy) / 2 - Math.sqrt(Math.max(0, 205 * 205 - ((ux - X) ** 2 + (uy - Y) ** 2) / 4));
    const bacak = (bx, by) => { const l = Math.hypot(bx - hx, by - hy); ctx.save(); ctx.globalAlpha = 0.8; ctx.translate(hx, hy); ctx.rotate(Math.atan2(by - hy, bx - hx) - Math.PI / 2); O.RS.ciz(ctx, 'bacak', -13, -14, 26, l + 14); ctx.restore(); };
    bacak(X, Y); bacak(ux, uy); O.RS.ciz(ctx, 'mafsal', hx - 19, hy - 44, 38, 63);
  }
};

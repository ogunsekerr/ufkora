/* Çember Tamircisi: vidalar çemberin içinde mi, üstünde mi, dışında mı? Tahmin et → pergelle çiz → uzaklıkları gör. */
(window.UfkoraModlar ||= {}).cember = (O) => {
  'use strict';
  const { $, ctx, text, line, circle, disk } = O, X = 480, Y = 293, CM = 36, AD = ['A', 'B', 'C'], YER = ['içinde', 'üstünde', 'dışında'];
  let r = 1, don = 0, cizili = new Set();
  const px = ([x, y]) => [X + x * CM, Y - y * CM], uz = ([x, y]) => Math.hypot(x, y), cm = (n) => `${String(Math.round(n * 10) / 10).replace('.', ',')} cm`;
  const sec = (v) => [Math.floor(v / 9), Math.floor(v / 3) % 3, v % 3];
  const bas = (n) => { r = n; cizili = new Set(); don = 0; };
  return {
    surum: 2, sahne: 'cember', parca: ['bacak', 'mafsal'], renk: '#e9dfef', title: 'Çember Tamircisi', topic: 'Çember', goal: 'Vidaların yerini tahmin et, çemberi çiz.',
    help: 'Üç vida var. Çizmeden önce her biri çemberin içinde mi, üstünde mi, dışında mı kalacak, seç. Sonra pergeli aç ve çiz. Turuncu ucu sürükleyebilir ya da “Pergeli döndür”e basabilirsin. Açıklığı değiştirirsen çizim silinir.',
    support: ['İlk yanlışta ipucu gelir.', 'İkinci yanlışta ipucu gelir.', 'İpucu gelmez.'],
    check: 'Çemberi kontrol et', ilk: 'slider', next: { ad: 'Çokgen Atölyesi', url: 'kesif.html?oyun=cokgen' }, end: 'Bütün tekerlekler tamam!',
    soru: () => 'Bir nokta merkeze 4 cm uzakta. Yarıçapı 5 cm olan çemberin neresinde kalır? Çizmeden nasıl anlarsın?',
    info: (d) => ({ tur: 'secim', given: d.tip === 'yaricap' ? `Yarıçap ${d.r} cm.` : d.tip === 'cap' ? `Çap ${2 * d.r} cm.` : 'Çember P noktasından geçecek.', ask: 'Vidalar çemberin neresinde kalır?', act: 'Pergeli aç, çemberi çiz.', once: 'Bir kare 1 cm. Her vida için birini seç.', max: 26,
      answer: d.yer[0] * 9 + d.yer[1] * 3 + d.yer[2], secenek: AD.map((ad) => ({ ad, s: ['İçinde', 'Üstünde', 'Dışında'] })), show: (v) => sec(v).map((y, i) => `${AD[i]} ${YER[y]}`).join(', ') }),
    kur() {
      bas(1);
      if (O.locked()) return;
      $('controls').innerHTML = '<label class="sl"><span>Pergel açıklığı: <b id="value">1 cm</b></span><input id="slider" aria-label="Pergel açıklığı" type="range" min="1" max="6" step="1" value="1"></label><button type="button" id="rotate">Pergeli döndür</button>';
      $('slider').oninput = (e) => { if (O.frozen()) return; bas(+e.target.value); $('value').textContent = `${r} cm`; O.draw(); };
      $('rotate').onclick = () => { if (O.frozen()) return; const once = cizili.size === 72 ? 0 : don; cizili = new Set(); O.anim(900, (t) => { for (let i = 0; i < Math.round(72 * t); i++) cizili.add((once + i) % 72); don = (once + Math.round(72 * t)) % 72; }, () => O.message('Çember kapandı. Kontrol et.')); };
    },
    denetim() { for (const id of ['slider', 'rotate']) $(id).disabled = O.frozen(); },
    eksik: () => (cizili.size < 72 ? (cizili.size ? 'Çember henüz kapanmadı. Çizmeye devam et.' : 'Önce çemberi çiz.') : ''),
    dogru: () => r === O.d.r,
    yanlis() {
      if (O.d.tip === 'nokta') return `Çember P’den geçmedi.${O.hint ? ' Pergelin iğnesi O’da, kalemi P’de durmalı.' : ''}`;
      if (O.d.tip === 'cap' && r === 2 * O.d.r) return 'Pergeli çap kadar açtın. Çap, çemberin bir yanından öbür yanına gider.';
      return O.hint ? `Pergel açıklığı ${r > O.d.r ? 'büyük' : 'küçük'}. Açıklık, merkezden çembere uzaklıktır.` : 'Çemberin ölçüsü tutmadı. Verilen ölçü çap mı, yarıçap mı?';
    },
    tamam() { const g = sec(O.guess), n = g.filter((y, i) => y === O.d.yer[i]).length; return `Yarıçap ${O.d.r} cm. ${n === 3 ? 'Üç vidayı da bildin.' : `${n} vidayı bildin.`}`; },
    not: () => `Yarıçap ${O.d.r} cm. ${O.d.vida.map((v, i) => `${AD[i]}: ${cm(uz(v))}`).join(' · ')}`,
    ciz() {
      if (!O.RS.var('cember')) O.box(95, 62, 770, 462, '#f8f5ee', '#d4c6df');
      ctx.globalAlpha = 0.35;
      for (let x = -10; x <= 10; x++) line(X + x * CM, Y - 6 * CM, X + x * CM, Y + 6 * CM, '#9b7f5b', 1);
      for (let y = -6; y <= 6; y++) line(X - 10 * CM, Y + y * CM, X + 10 * CM, Y + y * CM, '#9b7f5b', 1);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#d9822b'; ctx.lineWidth = 7; cizili.forEach((i) => { ctx.beginPath(); ctx.arc(X, Y, r * CM, i * Math.PI / 36, (i + 1) * Math.PI / 36 + 0.005); ctx.stroke(); });
      const g = O.guess === null ? [] : sec(O.guess), d = O.d;
      d.vida.forEach((v, i) => {
        const [x, y] = px(v), tuttu = g[i] === d.yer[i];
        if (O.complete) { ctx.setLineDash([7, 6]); line(X, Y, x, y, tuttu ? '#2f7a45' : '#a53422', 2.5); ctx.setLineDash([]); }
        const n = 12 * O.yk; disk(x, y, n, '#7b5bb0'); circle(x, y, n, '#fff6e0', 2); text(AD[i], x, y + 6 * O.yk, 17);
        if (O.complete) { const s = `${tuttu ? '✓' : '✗'} ${cm(uz(v))}`, k = uz(v), ex = x + v[0] / k * 64 * O.yk, ey = y - v[1] / k * 36 * O.yk; O.box(ex - 48 * O.yk, ey - 14 * O.yk, 96 * O.yk, 28 * O.yk, tuttu ? '#2f7a45' : '#a53422'); text(s, ex, ey + 6 * O.yk, 17); }
      });
      if (d.p) { const [x, y] = px(d.p); disk(x, y, 10, '#1d6fa3'); circle(x, y, 10, '#fff', 2); text('P', x + 20, y - 12, 22, '#17567f'); }
      const a = don * Math.PI / 36, ux = X + r * CM * Math.cos(a), uy = Y + r * CM * Math.sin(a);
      if (!O.locked() && !O.complete) { line(X, Y, ux, uy, '#6b5694', 6); circle(ux, uy, 12, '#d78c29', 6); pergel(ux, uy); }
      circle(X, Y, 6, '#554776', 6); text('O', X - 20, Y + 26, 20, '#554776');
    },
    tut: ({ x, y }) => { const a = don * Math.PI / 36; return Math.hypot(x - X - r * CM * Math.cos(a), y - Y - r * CM * Math.sin(a)) < 44 * O.yk ? 'uc' : null; },
    tasi({ x, y }) {
      const dx = x - X, dy = y - Y; if (Math.hypot(dx, dy) < 20) return;
      const n = Math.floor(((Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 72) % 72;
      let f = (n - don + 72) % 72; if (f > 36) f -= 72;
      if (Math.abs(f) <= 12) { const s = Math.sign(f); for (let i = 0; i <= Math.abs(f); i++) cizili.add((don + s * i + 72) % 72); }
      don = n; O.draw();
    },
    birak() { if (cizili.size === 72) O.message('Çember kapandı. Kontrol et.'); },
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

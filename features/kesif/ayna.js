/* Aynanın Diğer Tarafı: görüntünün noktalarını yerleştir ya da kayıp aynayı bul; kâğıdı katlayarak kontrol et. */
(window.UfkoraModlar ||= {}).ayna = (O) => {
  'use strict';
  const { ctx, text, line, disk, circle } = O, B = 42, X0 = 480, Y0 = 293, AD = ['A', 'B', 'C'], G = AD.map((a) => `${a}′`);
  const px = ([x, y]) => [X0 + x * B, Y0 - y * B], yansit = window.UfkoraKesif.yansit;
  let yer = [null, null, null], secili = 0, cizgi = 0, kat = 0, suruk = null, sonuc = null;
  const tepsi = (i) => [330 + i * 150, 558], kayip = () => O.d.kayip, dikey = () => O.d.tip === 'dikey';
  const kisim = (n) => [n[0] >= -9 && n[0] <= 9, n[1] >= -5 && n[1] <= 5].every(Boolean);
  const sinir = () => (dikey() ? 9 : 5);
  const cakisan = () => O.d.g.filter((g, i) => yer[i] && String(yer[i]) === String(g)).length;
  function git(dx, dy) {
    const p = yer[secili] || [0, 0], n = yer[secili] ? [p[0] + dx, p[1] + dy] : [dikey() ? O.d.m : 0, O.d.tip === 'yatay' ? O.d.m : 0];
    if (kisim(n)) { O.ses('tik'); yer[secili] = n; O.sync(); }
  }
  function kaydir(v) { O.ses('tik'); cizgi = Math.max(-sinir(), Math.min(sinir(), v)); sonuc = null; O.sync(); }
  return {
    surum: 1, sahne: 'cember', renk: '#e9dfef', title: 'Aynanın Diğer Tarafı', topic: 'Yansıma', goal: 'Görüntüyü yerleştir, kâğıdı katlayıp dene.',
    help: 'Önce tahminini yap. Sonra A′, B′ ve C′ noktalarını alttaki tepsiden alıp aynanın öbür tarafına yerleştir. “Kâğıdı katla” deyince kâğıt katlanır ve çakışma görünür.',
    support: ['İlk yanlışta ipucu gelir.', 'İkinci yanlışta ipucu gelir.', 'İpucu gelmez.'],
    check: 'Kâğıdı katla', ilk: 'n0', next: { ad: 'Gölge Müzesi', url: 'golge.html' }, end: 'Bütün aynalar yerinde!',
    soru: () => 'Bir şeklin yansıması ile kaydırılmışı arasındaki fark nedir? Bir harfle göster.',
    kutlaYer: () => [X0, Y0],
    info(d, i) {
      if (d.kayip) return { tur: 'surgu', given: 'Ayna kayboldu. Turuncu şekil, morun görüntüsü.', ask: 'Ayna neredeydi?', act: 'Çizgiyi ayarla, kâğıdı katla.', etiket: d.tip === 'dikey' ? 'Aynanın yeri (sol–sağ)' : 'Aynanın yeri (alt–üst)', once: 'Çizgiyi sahnede sürükle ya da kaydır.', min: d.tip === 'dikey' ? -9 : -5, max: d.tip === 'dikey' ? 9 : 5, base: d.tip === 'dikey' ? -9 : -5, answer: d.m, show: (v) => (d.tip === 'dikey' ? `${v + 10}. dikey çizgi` : `${v + 6}. yatay çizgi`) };
      if (i === 4) return { tur: 'secim', given: 'Ayna bu kez eğik.', ask: 'Hangi nokta yerinde kalır?', act: 'Görüntüyü yerleştir, kâğıdı katla.', max: 2, answer: d.sabit, secenek: [{ s: AD }], show: (v) => AD[v] };
      const u = Math.abs(i === 0 ? d.n[0][0] - d.m : d.n[0][1] - d.m);
      return i === 0 ? { given: 'Mor şeklin görüntüsünü kur.', ask: 'A′ aynadan kaç kare uzakta?', act: 'A′, B′, C′ noktalarını yerleştir.', answer: u, unit: 'kare', max: 20, show: (v) => `${v} kare` }
        : { given: 'Ayna bu kez yatay.', ask: 'A ile A′ arası kaç kare?', act: 'A′, B′, C′ noktalarını yerleştir.', answer: 2 * u, unit: 'kare', max: 20, show: (v) => `${v} kare` };
    },
    kur() { yer = [null, null, null]; secili = 0; cizgi = kayip() ? O.guess ?? 0 : 0; kat = 0; suruk = null; sonuc = null; },
    kilit: () => (kayip() ? 'Çizgiyi ayarla, kâğıdı katla.' : 'Noktayı sürükle ya da kareli kâğıtta yerine dokun.'),
    denetim() {
      if (kayip()) { O.dugmeler('controls', [{ id: 'n0', ad: dikey() ? '← Sola' : '↓ Aşağı', is: () => kaydir(cizgi - 1) }, { id: 'n1', ad: dikey() ? 'Sağa →' : '↑ Yukarı', is: () => kaydir(cizgi + 1) }]); return; }
      O.dugmeler('cards', G.map((g, i) => ({ id: `n${i}`, ad: yer[i] ? `${g} ✓` : g, etiket: `${AD[i]} üssü noktasını seç`, basili: secili === i, is: () => { O.ses('tik'); secili = i; O.sync(); } })));
      O.dugmeler('controls', [['sol', '←', 'sola', -1, 0], ['yuk', '↑', 'yukarı', 0, 1], ['asg', '↓', 'aşağı', 0, -1], ['sag', '→', 'sağa', 1, 0]].map(([id, ad, y, dx, dy]) => ({ id, ad, etiket: `Seçili noktayı ${y} taşı`, is: () => git(dx, dy) })));
    },
    tus(e) {
      if (kayip()) {
        if (dikey() && e.key === 'ArrowLeft') { e.preventDefault(); kaydir(cizgi - 1); }
        else if (dikey() && e.key === 'ArrowRight') { e.preventDefault(); kaydir(cizgi + 1); }
        else if (!dikey() && e.key === 'ArrowUp') { e.preventDefault(); kaydir(cizgi + 1); }
        else if (!dikey() && e.key === 'ArrowDown') { e.preventDefault(); kaydir(cizgi - 1); }
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3') { O.ses('tik'); secili = Number(e.key) - 1; O.sync(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); git(-1, 0); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); git(1, 0); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); git(0, 1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); git(0, -1); }
    },
    eksik: () => (kayip() || !yer.includes(null) ? '' : 'Üç noktayı da tepsiden alıp yerleştir.'),
    dogru: () => (kayip() ? cizgi === O.d.m : cakisan() === 3),
    oynat(ok, bitti) { O.ses('katla'); O.anim(1200, (t) => { kat = t >= 1 ? 0 : Math.sin(Math.PI * t); }, () => { kat = 0; if (kayip()) sonuc = cizgi; O.draw(); bitti(); }); },
    yanlis() {
      if (kayip()) return `Katlayınca şekiller çakışmadı.${O.hint ? ` A aynaya ${Math.abs((dikey() ? O.d.n[0][0] : O.d.n[0][1]) - cizgi)} kare, A′ ${Math.abs((dikey() ? O.d.g[0][0] : O.d.g[0][1]) - cizgi)} kare uzakta.` : ' Kesikli şekil, morun düştüğü yer.'}`;
      const n = cakisan(), d = O.d, kaymis = yer.every((p, i) => p[0] - d.n[i][0] === yer[0][0] - d.n[0][0] && p[1] - d.n[i][1] === yer[0][1] - d.n[0][1]);
      if (kaymis) return 'Şekli çevirmeden kaydırdın. Ayna yönü de değiştirir.';
      return `Katlayınca ${n ? `${n} nokta çakıştı, ${3 - n} nokta açıkta kaldı` : 'hiçbir nokta çakışmadı'}.${O.hint ? ` ${d.tip === 'egik' ? 'Noktadan aynaya karelerin köşegeni boyunca git, öbür tarafta aynı kadar ilerle.' : 'Her nokta ile görüntüsü aynaya eşit uzaklıkta durur.'}` : ''}`;
    },
    tamam: () => (kayip() ? 'Ayna yerinde: her nokta ve görüntüsü çizgiye eşit uzaklıkta.' : 'Üç nokta da çakıştı.'),
    not: () => (kayip() ? 'Kayıp ayna.' : O.d.tip === 'egik' ? 'Aynanın üstündeki nokta yerinde kalır.' : 'Nokta ile görüntüsü aynaya eşit uzaklıktadır.'),
    ciz() {
      if (!O.RS.var('cember')) O.box(95, 62, 770, 462, '#f8f5ee', '#d4c6df');
      const d = O.d; ctx.globalAlpha = 0.45;
      for (let x = -9; x <= 9; x++) line(X0 + x * B, Y0 - 5 * B, X0 + x * B, Y0 + 5 * B, '#9b7f5b', 1);
      for (let y = -5; y <= 5; y++) line(X0 - 9 * B, Y0 + y * B, X0 + 9 * B, Y0 + y * B, '#9b7f5b', 1);
      ctx.globalAlpha = 1;
      const m = kayip() ? (O.locked() ? O.draft : cizgi) : d.m;
      const aynaCiz = () => { if (m === null) return; const [a, b] = uclar(d.tip, m); line(...a, ...b, '#fff', 9); line(...a, ...b, '#1d6fa3', 5); text('ayna', a[0] + (d.tip === 'dikey' ? 30 : 34), a[1] + (d.tip === 'dikey' ? 14 : -10), 17, '#17567f'); };
      if (!kat) aynaCiz();
      if (O.complete || kayip()) sekil(d.g, '#d9822b', G, 'rgba(240,160,70,.35)');
      if (sonuc !== null && !O.complete) { const p = d.n.map((q) => yansit(q, d.tip, sonuc)); ctx.setLineDash([8, 7]); O.poly(p.map(px), null, '#6b3fa0', 3); ctx.setLineDash([]); }
      sekil(d.n, '#6b3fa0', AD, 'rgba(123,91,176,.35)');
      const kuruluyor = !kayip() && !O.locked() && !O.complete;
      // Sürüklerken en yakın ızgara noktası hedef göstergesi
      if (kuruluyor && suruk) {
        const sn = [Math.round((suruk.x - X0) / B), Math.round((Y0 - suruk.y) / B)];
        if (kisim(sn)) { const [sx, sy] = px(sn); circle(sx, sy, 18, 'rgba(217,130,43,.75)', 3); }
      }
      // 2 nokta yerleştiğinde kesikli kenar önizlemesi, 3 nokta yerleştiğinde turuncu üçgen
      if (kuruluyor) {
        const konulan = yer.filter(Boolean);
        if (konulan.length === 3) O.poly(yer.map(px), 'rgba(240,160,70,.28)', '#d9822b', 3.5);
        else if (konulan.length === 2) { ctx.setLineDash([8, 6]); line(...px(konulan[0]), ...px(konulan[1]), 'rgba(217,130,43,.8)', 3); ctx.setLineDash([]); }
        // Alt tepsi çubuğu (daha yukarıda, kenara değmez)
        if (yer.includes(null)) O.box(255, 526, 450, 66, 'rgba(58,43,28,.45)', 'rgba(255,240,205,.45)');
        const pts = yer.filter(Boolean).map(px);
        const cx = pts.length ? pts.reduce((a, p) => a + p[0], 0) / pts.length : X0;
        const cy = pts.length ? pts.reduce((a, p) => a + p[1], 0) / pts.length : Y0;
        yer.forEach((p, i) => {
          const tepside = !p && suruk?.i !== i;
          const [x, y] = suruk?.i === i ? [suruk.x, suruk.y] : p ? px(p) : tepsi(i);
          if (tepside) circle(x, y, 25, 'rgba(255,240,205,.72)', 2.5);
          nokta(x, y, '#d9822b', G[i], secili === i, tepside, cx, cy);
        });
      }
      if (O.complete && !kayip()) {
        d.g.forEach((g) => { const [gx, gy] = px(g); circle(gx, gy, 22, '#2f7a45', 4); });
      }
      if (kat) katla(d.tip, m, kat);
      if (kat) aynaCiz();
    },
    tut(p) {
      if (kayip()) { this.tasi(p, 'ayna'); return 'ayna'; }
      const i = yer.map((q, n) => (q ? px(q) : tepsi(n))).findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < 36 * O.yk);
      if (i >= 0) { O.ses('tik'); secili = i; suruk = { i, x: p.x, y: p.y }; O.sync(); return 'nokta'; }
      // Boş ızgara noktasına tek dokunuşla seçili noktayı yerleştir
      const n = [Math.round((p.x - X0) / B), Math.round((Y0 - p.y) / B)];
      if (kisim(n) && p.y < 524) {
        yer[secili] = n.map((v) => v + 0); O.ses('otur');
        const bos = yer.indexOf(null); if (bos >= 0) secili = bos;
        O.sync();
      }
      return null;
    },
    tasi(p, ne) { if (ne === 'ayna') { const v = dikey() ? Math.round((p.x - X0) / B) : Math.round((Y0 - p.y) / B); if (v !== cizgi) kaydir(v); } else { suruk = { ...suruk, x: p.x, y: p.y }; O.draw(); } },
    birak(p, ne) { if (ne !== 'nokta') return; const n = [Math.round((p.x - X0) / B), Math.round((Y0 - p.y) / B)]; const i = suruk.i; suruk = null; yer[i] = kisim(n) ? n.map((v) => v + 0) : null; if (yer[i]) O.ses('otur'); const bos = yer.indexOf(null); if (yer[i] && bos >= 0) secili = bos; O.sync(); },
    tahminSurukle(p) { if (!kayip()) return; const s = sinir(), v = dikey() ? Math.round((p.x - X0) / B) : Math.round((Y0 - p.y) / B); O.setDraft(Math.max(-s, Math.min(s, v))); },
    sina: { coz() { if (kayip()) cizgi = O.d.m; else yer = O.d.g.map((p) => p.slice()); }, yanlis() { if (kayip()) cizgi = O.d.m + (O.d.m > 0 ? -1 : 1); else yer = O.d.n.map(([x, y]) => [x, y]); }, eksik() { if (kayip()) return false; yer = [null, null, null]; } },
  };
  function uclar(tip, m) { return tip === 'dikey' ? [[X0 + m * B, 70], [X0 + m * B, 516]] : tip === 'yatay' ? [[100, Y0 - m * B], [860, Y0 - m * B]] : [px([-5.4 - m, -5.4]), px([5.4 - m, 5.4])]; }
  // Nokta etiketi şeklin merkezinden ve aynadan uzağa yerleşir; kenarlara ve ayna çizgisine binmez.
  function nokta(x, y, r, ad, sec, icerde, cx, cy) {
    const n = icerde ? 18 : 13 * O.yk;
    if (sec) disk(x, y, n + 7, 'rgba(255,245,190,.85)');
    disk(x, y, n, r); circle(x, y, n, '#fff6e0', 2.5);
    if (icerde) { text(ad, x, y + 6, 17, '#fff', 'center', true); return; }
    let dx = x - (cx ?? x), dy = y - (cy ?? y);
    const d = O.d, m = kayip() ? (O.locked() ? O.draft : cizgi) : d.m;
    if (m !== null) {
      if (d.tip === 'dikey') { const mx = X0 + m * B; if (Math.abs(x - mx) < B * 1.4 && (x - mx) * dx <= 0) dx = (x >= mx ? 1 : -1) * Math.max(24, Math.abs(dx)); }
      else if (d.tip === 'yatay') { const my = Y0 - m * B; if (Math.abs(y - my) < B * 1.4 && (y - my) * dy <= 0) dy = (y >= my ? 1 : -1) * Math.max(24, Math.abs(dy)); }
    }
    const len = Math.hypot(dx, dy) || 1;
    const ox = Math.abs(dx) < 4 && Math.abs(dy) < 4 ? 22 : (dx / len) * (25 * Math.min(O.yk, 1.2));
    const oy = Math.abs(dx) < 4 && Math.abs(dy) < 4 ? -16 : (dy / len) * (23 * Math.min(O.yk, 1.2));
    text(ad, x + ox, y + oy + 6, 19, '#3a2b1c');
  }
  function sekil(p, r, ad, dolgu) {
    const pts = p.map(px);
    const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length;
    O.poly(pts, dolgu, r, 4);
    pts.forEach(([x, y], i) => nokta(x, y, r, ad[i], false, false, cx, cy));
  }
  // Kâğıdın mor şekilli yarısı ayna çizgisi çevresinde döner. Arkası boştur; doğru yeri göstermez.
  function katla(tip, m, t) {
    ctx.save(); ctx.beginPath(); ctx.rect(90, 62, 775, 462); ctx.clip();
    const a = tip === 'dikey' ? Math.PI / 2 : tip === 'yatay' ? 0 : -Math.PI / 4, [x, y] = tip === 'dikey' ? [X0 + m * B, Y0] : tip === 'yatay' ? [X0, Y0 - m * B] : px([-m / 2, m / 2]);
    // Yerel eksende ayna yataydır; mor şekil hangi yandaysa o yarı katlanır.
    ctx.translate(x, y); ctx.rotate(a); const q = px(O.d.n.find((p) => String(yansit(p, tip, m)) !== String(p)) || O.d.n[0]), ys = -(q[0] - x) * Math.sin(a) + (q[1] - y) * Math.cos(a), yan = Math.sign(ys) || -1;
    ctx.fillStyle = '#d9b98a'; ctx.fillRect(-900, yan > 0 ? 0 : -900, 1800, 900);
    ctx.scale(1, Math.cos(Math.PI * t)); ctx.fillStyle = t < 0.5 ? '#fbe3bd' : '#f3e6cf'; ctx.shadowBlur = 24; ctx.shadowColor = 'rgba(60,30,10,.5)'; ctx.fillRect(-900, yan > 0 ? 0 : -900, 1800, 900);
    ctx.restore();
  }
};

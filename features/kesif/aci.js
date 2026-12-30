/* Açı Ustası: yerleştir → oku → vur. İletkiyi öğrenci köşeye ve kola oturtur; ok yanlış açıda da uçar, izi kalır. */
(window.UfkoraModlar ||= {}).aci = (O) => {
  'use strict';
  const { $, ctx, text, line, disk, circle } = O, IR = 200;
  let ix = 0, iy = 0, idon = 0, yay = 90, izler = [], ucus = null, tut = null;
  const vur = () => O.d.tip === 'vur', KX = () => 480, KY = () => (vur() ? 481 : 400);
  const uc = (x, y, a, r) => [x + r * Math.cos(a * Math.PI / 180), y - r * Math.sin(a * Math.PI / 180)];
  const yon = () => O.d.kol + O.d.yon * O.d.a; // açının ikinci kolu (sahnedeki yön)
  const hassas = () => ({ easy: [36, 7], medium: [22, 4], hard: [0, 0] })[O.difficulty];
  const taban = () => (O.d.kol === 180 ? 0 : O.d.kol);
  function yapis() {
    const [u, a] = hassas();
    let kilit = false;
    if (Math.hypot(ix - KX(), iy - KY()) <= u) { ix = KX(); iy = KY(); kilit = true; }
    if (Math.abs(idon - taban()) <= a) { idon = taban(); kilit = true; }
    if (kilit) O.ses('otur');
  }
  function goster() { if ($('donus')) { $('donus').value = idon; $('donusYazi').textContent = `${idon}°`; } O.draw(); }
  const oturdu = () => ({ kose: Math.hypot(ix - KX(), iy - KY()) <= 7, kol: Math.abs(idon - taban()) <= 1.5 });
  const olcum = () => { const s = $('olcu')?.value.trim() || ''; return /^\d{1,3}$/.test(s) ? Number(s) : null; };
  function yayla(v) { yay = Math.max(0, Math.min(180, Math.round(v))); if ($('yay')) $('yay').value = yay; O.draw(); }
  function firlat(a, bitti) { O.ses('yay'); const f = { a, t: 0 }; ucus = f; O.anim(580, (t) => { f.t = t; }, () => { ucus = null; if (!izler.includes(a)) izler.push(a); O.draw(); bitti(); }); }
  const kolAdi = () => (O.d.kol === 180 ? 'soldaki' : 'sağdaki');
  return {
    surum: 1, sahne: 'cember', parca: ['aci'], renk: '#e9dfef', title: 'Açı Ustası', topic: 'Açılar', goal: 'İletkiyi koy, açıyı ölç; son turlarda hedefi vur.',
    help: 'Üç aşama var. İlk görevlerde iletkiyi köşeye ve başlangıç koluna oturtup açıyı ölç (üstteki mavi tutamaçtan döndürebilirsin). Son görevlerde sisin içindeki balona doğru açıyla ok at.',
    support: ['İletki yaklaşınca yerine oturur.', 'İletki iyice yaklaşınca yerine oturur.', 'İletkiyi tam yerine sen koyarsın.'],
    check: 'Ölçümü kontrol et', ilk: 'sol', next: { ad: 'Işık Rotası', url: 'kesif.html?oyun=isik' }, end: 'Ustalık belgesi senin!',
    soru: () => 'Arkadaşın dar bir açıya 130° dedi. Hangi hatayı yaptı, ona nasıl gösterirsin?',
    kutlaYer: () => (vur() ? uc(KX(), KY(), yon(), 340) : uc(KX(), KY(), (O.d.kol + yon()) / 2, 140)),
    info: (d) => (d.tip === 'vur' ? { tur: 'surgu', given: `Balon sisin içinde (${d.kol === 180 ? 'soldan' : 'sağdan'} ${d.a}°).`, ask: 'İlk oku gözünle at.', act: 'İletkiyle ölç, yayı çevir, oku at.', etiket: 'Yayın yönü', once: 'Yayı sahnede sürükle ya da kaydırıcıyı çevir.', kontrol: 'Oku at', min: 0, max: 180, base: 90, near: 12, answer: d.kol === 180 ? 180 - d.a : d.a, show: (v) => `${d.kol === 180 ? 180 - v : v}°` }
      : { given: 'Bu açı kaç derece?', ask: 'Dar mı, geniş mi? Tahminini yaz.', act: d.tip === 'oku' ? 'Doğru ölçekten oku, yaz.' : 'İletkiyi köşeye oturt, açıyı ölç.', answer: d.a, near: 15, unit: '°', base: 90, max: 180, show: (v) => `${v}°` }),
    kur() {
      yay = 90; izler = O.guess !== null && vur() ? [O.guess] : []; ucus = null;
      if (vur() || O.d.tip === 'oku') { ix = KX(); iy = KY(); idon = 0; } else { ix = 300; iy = 240; idon = O.d.kol === 0 ? -30 : 0; }
      if (O.locked()) return;
      if (vur()) {
        $('controls').innerHTML = '<label class="sl"><span>Yayın yönü</span><input id="yay" aria-label="Yayın yönü" type="range" min="0" max="180" value="90"></label><button type="button" id="ym" aria-label="Yayı sağa çevir">Sağa 1°</button><button type="button" id="yp" aria-label="Yayı sola çevir">Sola 1°</button>';
        $('yay').oninput = (e) => { if (!O.frozen()) yayla(+e.target.value); }; $('ym').onclick = () => { if (!O.frozen()) { O.ses('tik'); yayla(yay - 1); } }; $('yp').onclick = () => { if (!O.frozen()) { O.ses('tik', 1); yayla(yay + 1); } };
        return;
      }
      const yer = O.d.tip === 'yerlestir';
      $('controls').innerHTML = `${yer ? `<button type="button" id="sol" aria-label="İletkiyi sola taşı">←</button><button type="button" id="yuk" aria-label="İletkiyi yukarı taşı">↑</button><button type="button" id="asg" aria-label="İletkiyi aşağı taşı">↓</button><button type="button" id="sag" aria-label="İletkiyi sağa taşı">→</button><label class="sl"><span>İletkiyi döndür: <b id="donusYazi">0°</b></span><input id="donus" aria-label="İletkiyi döndür" type="range" min="-45" max="45" value="0"></label>` : ''}<label class="cevap">Ölçün <input id="olcu" type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Ölçtüğün açı, derece"> °</label>`;
      $('olcu').onkeydown = (e) => { if (e.key === 'Enter') $('check').click(); };
      if (!yer) return;
      const git = (dx, dy) => () => { if (O.frozen()) return; O.ses('tik'); ix = Math.max(120, Math.min(840, ix + dx)); iy = Math.max(200, Math.min(520, iy + dy)); yapis(); goster(); };
      $('sol').onclick = git(-10, 0); $('sag').onclick = git(10, 0); $('yuk').onclick = git(0, -10); $('asg').onclick = git(0, 10);
      $('donus').oninput = (e) => { if (O.frozen()) return; idon = +e.target.value; $('donusYazi').textContent = `${idon}°`; O.draw(); };
      goster();
    },
    tus(e) {
      if (vur()) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); O.ses('tik'); yayla(yay + (e.shiftKey ? 5 : 1)); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); O.ses('tik'); yayla(yay - (e.shiftKey ? 5 : 1)); }
      }
    },
    kilitle(bitti) { if (vur()) firlat(O.guess, bitti); else bitti(); },
    kilit: () => (vur() ? (Math.abs(O.guess - yon()) <= 1 ? 'Gözün keskin! Şimdi iletkiyle ölçüp aynı yere at.' : `İlk okun izi kaldı. Şimdi ${kolAdi()} koldan ölç.`) : O.d.tip === 'oku' ? 'İletki yerinde. Doğru ölçeği seç, oku.' : 'İletkiyi köşeye sürükle; sıfır çizgisi kola otursun.'),
    denetim() { for (const id of ['yay', 'ym', 'yp', 'sol', 'sag', 'yuk', 'asg', 'donus', 'olcu']) if ($(id)) $(id).disabled = O.frozen(); },
    eksik: () => (vur() || olcum() !== null ? '' : 'Ölçtüğün açıyı yaz.'),
    dogru() { if (vur()) return Math.abs(yay - yon()) <= 1; const o = oturdu(); return o.kose && o.kol && Math.abs(olcum() - O.d.a) <= 2; },
    oynat(ok, bitti) { if (vur()) firlat(yay, bitti); else bitti(); },
    yanlis() {
      const d = O.d;
      if (vur()) return Math.abs(yay - (180 - yon())) <= 2 ? `Ok öbür yana uçtu. Ölçmeye ${kolAdi()} koldan başlamalısın.` : `Ok ıskaladı, izi kaldı.${O.hint ? ` Sıfırı ${kolAdi()} kolda olan ölçeği izle.` : ' İletkiden yeniden ölç.'}`;
      const o = oturdu();
      if (!o.kose) return 'İletkinin merkezi köşede değil.';
      if (!o.kol) return 'Sıfır çizgisi kolun üstünde değil.';
      if (Math.abs(olcum() - (180 - d.a)) <= 2) return 'İletkide iki ölçek var, sen öbürünü okudun. Bu açı dar mı, geniş mi?';
      return O.hint ? 'Sıfırı kolun üstünde olan ölçekten başla, sayarak ilerle.' : 'İkinci kolun geçtiği çizgiye yeniden bak.';
    },
    tamam: () => (vur() ? `Balon patladı: ${O.d.a}°.` : `Açı ${O.d.a}°, ${O.d.a < 90 ? 'dar' : 'geniş'} açı.`),
    not: () => ({ yerlestir: 'Yerleştir ve ölç. 15° yakını da sayılır.', oku: 'Doğru ölçeği oku. 15° yakını da sayılır.', vur: 'Gözle atış. 12° yakını da sayılır.' })[O.d.tip],
    ciz() {
      const d = O.d, x = KX(), y = KY(), a2 = yon();
      if (vur()) {
        if (!O.RS.ciz(ctx, 'aci', 0, 0, 960, 620)) { O.box(0, 0, 960, 481, '#a3cfcf'); O.box(0, 481, 960, 139, '#7fa558'); }
        line(110, y, 850, y, '#5a3a22', 5); if (d.kol === 180) line(x, y, 110, y, '#c9452f', 8); else line(x, y, 850, y, '#c9452f', 8);
        if (!O.locked()) iletki(x, y, 0, 250, false);
        ctx.setLineDash([12, 8]); izler.forEach((a) => line(...uc(x, y, a, 60), ...uc(x, y, a, 420), 'rgba(122,47,28,.65)', 3)); ctx.setLineDash([]);
        if (O.complete) {
          const [bx, by] = uc(x, y, a2, 340);
          for (let i = 0; i < 8; i++) line(...uc(bx, by, i * 45, 16), ...uc(bx, by, i * 45, 42), '#d9443c', 6);
          disk(bx, by, 22, '#2f7a45'); text('✓', bx, by + 9, 26, '#fff');
        }
        const yy = O.locked() ? O.draft ?? 90 : yay; yayCiz(x, y, yy);
        if (ucus) okCiz(x, y, ucus.a, 60 + 370 * ucus.t);
        return;
      }
      if (!O.RS.var('cember')) O.box(95, 62, 770, 462, '#f8f5ee', '#d4c6df');
      const b1 = Math.min(d.kol, a2), b2 = Math.max(d.kol, a2);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 60, -b2 * Math.PI / 180, -b1 * Math.PI / 180); ctx.closePath(); ctx.fillStyle = 'rgba(224,86,75,.3)'; ctx.fill();
      const o = oturdu(), tamOturdu = o.kose && o.kol;
      // Köşe hedef halkası (yerleştirme aşamasında manyetik kılavuz)
      if (!O.locked() && d.tip === 'yerlestir' && !O.complete) {
        circle(x, y, tamOturdu ? 20 : 18, tamOturdu ? '#2f7a45' : 'rgba(242,185,42,.85)', tamOturdu ? 4 : 3);
      }
      if (!O.locked()) iletki(ix, iy, idon, IR, d.tip === 'yerlestir' && !O.complete, tamOturdu);
      line(x, y, ...uc(x, y, d.kol, 300), '#c9452f', 6); line(x, y, ...uc(x, y, a2, 300), '#3a4a8c', 6); disk(x, y, 9, tamOturdu && !O.locked() ? '#2f7a45' : '#22352c');
      const [lx, ly] = uc(x, y, d.kol, 225);
      O.box(lx - 46, ly + 12, 92, 26, 'rgba(255,248,236,.92)', '#c9452f');
      text('0° kolu', lx, ly + 30, 15, '#8d2f20', 'center', true);
      if (!O.locked() && d.tip === 'yerlestir' && !O.complete) {
        O.box(646, 76, 198, 34, 'rgba(255,250,240,.92)', tamOturdu ? '#2f7a45' : '#c8b8d6');
        text(`${o.kose ? '✓' : '○'} Köşe   ${o.kol ? '✓' : '○'} 0° kolu`, 745, 99, 15, tamOturdu ? '#2f7a45' : '#554776', 'center', true);
      }
      if (O.complete) { const [tx, ty] = uc(x, y, (d.kol + a2) / 2, 100); O.box(tx - 42, ty - 24, 84, 40, '#2f7a45'); text(`${d.a}°`, tx, ty + 5, 26); }
    },
    tahminSurukle(p) {
      if (!vur()) return;
      const a = Math.atan2(KY() - p.y, p.x - KX()) * 180 / Math.PI;
      if (a >= -10 && a <= 190) O.setDraft(Math.max(0, Math.min(180, Math.round(a))));
    },
    tut(p) {
      if (vur()) {
        const a = Math.atan2(KY() - p.y, p.x - KX()) * 180 / Math.PI;
        if (a >= -10 && a <= 190) { yayla(Math.max(0, Math.min(180, a))); return 'yay'; }
        return null;
      }
      if (O.d.tip !== 'yerlestir') return null;
      // Üst döndürme tutamacı
      const [rx, ry] = uc(ix, iy, 90 + idon, IR + 18);
      if (Math.hypot(p.x - rx, p.y - ry) < 28 * O.yk) return 'dondur';
      if (Math.hypot(p.x - ix, p.y - iy) > IR + 20) return null;
      tut = [p.x - ix, p.y - iy]; return 'iletki';
    },
    tasi(p, ne) {
      if (ne === 'yay') {
        const a = Math.atan2(KY() - p.y, p.x - KX()) * 180 / Math.PI;
        if (a >= -10 && a <= 190) yayla(Math.max(0, Math.min(180, a)));
        return;
      }
      if (ne === 'dondur') {
        const a = Math.atan2(iy - p.y, p.x - ix) * 180 / Math.PI - 90;
        idon = Math.max(-45, Math.min(45, Math.round(a))); goster(); return;
      }
      ix = Math.max(120, Math.min(840, p.x - tut[0])); iy = Math.max(200, Math.min(520, p.y - tut[1])); O.draw();
    },
    birak(_, ne) { if (ne === 'iletki' || ne === 'dondur') { yapis(); goster(); } },
    sina: {
      coz() { if (vur()) yay = yon(); else { ix = KX(); iy = KY(); idon = taban(); $('olcu').value = String(O.d.a); } },
      yanlis() { if (vur()) yay = 180 - yon(); else { ix = KX(); iy = KY(); idon = taban(); $('olcu').value = String(180 - O.d.a); } },
      eksik() { if (!vur()) $('olcu').value = ''; else return false; },
    },
  };
  // İki ölçekli iletki: iç ölçek sağdan (kırmızı), dış ölçek soldan (mavi) başlar.
  function iletki(x, y, don, r, tutamac = false, yesil = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-don * Math.PI / 180);
    ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.lineTo(r, 16); ctx.lineTo(-r, 16); ctx.closePath();
    ctx.fillStyle = yesil ? 'rgba(210,246,225,.66)' : 'rgba(214,240,246,.64)'; ctx.fill();
    ctx.strokeStyle = yesil ? '#2f7a45' : '#3f7f92'; ctx.lineWidth = yesil ? 4 : 3; ctx.stroke();
    const adim = O.yk > 1 ? 30 : 10, disB = r > 200 ? 15 : 12, icB = r > 200 ? 14 : 11;
    const disR = r - 24, icR = r - (r > 200 ? 60 : 50);
    for (let a = 0; a <= 180; a += 5) {
      line(...uc(0, 0, a, a % 10 ? r - 8 : r - 14), ...uc(0, 0, a, r), '#2c5c6b', a % 10 ? 1.5 : 2.4);
      if (a % adim === 0) {
        const kay = a % 180 ? 0 : -8;
        const [dx, dy] = uc(0, 0, a, disR), [ix_, iy_] = uc(0, 0, a, icR);
        text(180 - a, dx, dy + 4 + kay, disB, '#14495c', 'center', true);
        if (a % 20 === 0 || O.yk <= 1) text(a, ix_, iy_ + 4 + kay, icB, '#a3351f', 'center', true);
      }
    }
    line(-r, 0, r, 0, '#2c5c6b', 2); disk(0, 0, 6, yesil ? '#2f7a45' : '#c9452f');
    if (tutamac) {
      line(0, -r, 0, -r - 14, '#3f7f92', 3);
      disk(0, -r - 18, 15, '#3D7BE0'); circle(0, -r - 18, 15, '#fff', 2.5);
      text('↻', 0, -r - 12, 17, '#fff', 'center', true);
    }
    ctx.restore();
  }
  function yayCiz(x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-a * Math.PI / 180);
    ctx.strokeStyle = '#7a4520'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-18, 0, 62, -1.05, 1.05); ctx.stroke();
    const kx = -18 + 62 * Math.cos(1.05), ky = 62 * Math.sin(1.05); line(kx, -ky, -10, 0, '#fff6e0', 2.5); line(-10, 0, kx, ky, '#fff6e0', 2.5); ctx.lineCap = 'butt'; ctx.restore();
    if (!ucus) okCiz(x, y, a, 60);
  }
  function okCiz(x, y, a, r) { const [ux, uy] = uc(x, y, a, r), [kx, ky] = uc(x, y, a, r - 72); line(kx, ky, ux, uy, '#4a2c12', 5); O.poly([uc(ux, uy, a, 14), uc(ux, uy, a + 130, 12), uc(ux, uy, a - 130, 12)], '#c9452f'); }
};

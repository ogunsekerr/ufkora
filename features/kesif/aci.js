/* Açı Ustası: yerleştir → oku → vur. İletkiyi öğrenci köşeye ve kola oturtur; ok yanlış açıda da uçar, izi kalır. */
(window.UfkoraModlar ||= {}).aci = (O) => {
  'use strict';
  const { $, ctx, text, line, disk } = O, IR = 200;
  let ix = 0, iy = 0, idon = 0, yay = 90, izler = [], ucus = null, tut = null;
  const vur = () => O.d.tip === 'vur', KX = () => 480, KY = () => (vur() ? 481 : 400);
  const uc = (x, y, a, r) => [x + r * Math.cos(a * Math.PI / 180), y - r * Math.sin(a * Math.PI / 180)];
  const yon = () => O.d.kol + O.d.yon * O.d.a; // açının ikinci kolu (sahnedeki yön)
  const hassas = () => ({ easy: [32, 6], medium: [20, 4], hard: [0, 0] })[O.difficulty];
  const taban = () => (O.d.kol === 180 ? 0 : O.d.kol);
  function yapis() { const [u, a] = hassas(); if (Math.hypot(ix - KX(), iy - KY()) <= u) { ix = KX(); iy = KY(); } if (Math.abs(idon - taban()) <= a) idon = taban(); }
  function goster() { if ($('donus')) { $('donus').value = idon; $('donusYazi').textContent = `${idon}°`; } O.draw(); }
  const oturdu = () => ({ kose: Math.hypot(ix - KX(), iy - KY()) <= 7, kol: Math.abs(idon - taban()) <= 1.5 });
  const olcum = () => { const s = $('olcu')?.value.trim() || ''; return /^\d{1,3}$/.test(s) ? Number(s) : null; };
  function yayla(v) { yay = Math.max(0, Math.min(180, v)); $('yay').value = yay; O.draw(); }
  function firlat(a, bitti) { const f = { a, t: 0 }; ucus = f; O.anim(650, (t) => { f.t = t; }, () => { ucus = null; if (!izler.includes(a)) izler.push(a); O.draw(); bitti(); }); }
  const kolAdi = () => (O.d.kol === 180 ? 'soldaki' : 'sağdaki');
  return {
    surum: 1, sahne: 'cember', parca: ['aci'], renk: '#e9dfef', title: 'Açı Ustası', topic: 'Açılar', goal: 'İletkiyi yerleştir, açıyı oku, oku hedefe at.',
    help: 'Üç iş var. Önce iletkinin merkezini köşeye, sıfır çizgisini kola oturt ve açıyı ölç. Sonra doğru ölçekten oku. En son, sisin içindeki balona verilen açıyla ok at.',
    support: ['İletki yaklaşınca yerine oturur.', 'İletki iyice yaklaşınca yerine oturur.', 'İletkiyi tam yerine sen koyarsın.'],
    check: 'Ölçümü kontrol et', ilk: 'sol', next: { ad: 'Işık Rotası', url: 'kesif.html?oyun=isik' }, end: 'Ustalık belgesi senin!',
    soru: () => 'Arkadaşın dar bir açıya 130° dedi. Hangi hatayı yaptı, ona nasıl gösterirsin?',
    info: (d) => (d.tip === 'vur' ? { tur: 'surgu', given: `Balon sisin içinde. ${d.kol === 180 ? 'Soldaki' : 'Sağdaki'} kolla ${d.a}° açı yapıyor.`, ask: 'İlk oku iletkisiz, gözünle at.', act: 'İletkiyle ölç, yayı çevir, oku at.', etiket: 'Yayın yönü', once: 'Yayı kaydırıcıyla çevir.', kontrol: 'Oku at', min: 0, max: 180, base: 90, near: 12, answer: d.kol === 180 ? 180 - d.a : d.a, show: (v) => `${d.kol === 180 ? 180 - v : v}°` }
      : { given: 'Bu açı yaklaşık kaç derece?', ask: 'Dar mı, geniş mi? Tahminini yaz.', act: d.tip === 'oku' ? 'İletkiden oku, ölçünü yaz.' : 'İletkiyi köşeye ve kola oturt, ölç.', answer: d.a, near: 15, unit: 'derece', base: 90, max: 180, show: (v) => `${v}°` }),
    kur() {
      yay = 90; izler = O.guess !== null && vur() ? [O.guess] : []; ucus = null;
      if (vur() || O.d.tip === 'oku') { ix = KX(); iy = KY(); idon = 0; } else { ix = 300; iy = 240; idon = O.d.kol === 0 ? -30 : 0; }
      if (O.locked()) return;
      if (vur()) {
        $('controls').innerHTML = '<label class="sl"><span>Yayın yönü</span><input id="yay" aria-label="Yayın yönü" type="range" min="0" max="180" value="90"></label><button type="button" id="ym" aria-label="Yayı sağa çevir">Sağa 1°</button><button type="button" id="yp" aria-label="Yayı sola çevir">Sola 1°</button>';
        $('yay').oninput = (e) => { if (!O.frozen()) yayla(+e.target.value); }; $('ym').onclick = () => { if (!O.frozen()) yayla(yay - 1); }; $('yp').onclick = () => { if (!O.frozen()) yayla(yay + 1); };
        return;
      }
      const yer = O.d.tip === 'yerlestir';
      $('controls').innerHTML = `${yer ? `<button type="button" id="sol" aria-label="İletkiyi sola taşı">←</button><button type="button" id="yuk" aria-label="İletkiyi yukarı taşı">↑</button><button type="button" id="asg" aria-label="İletkiyi aşağı taşı">↓</button><button type="button" id="sag" aria-label="İletkiyi sağa taşı">→</button><label class="sl"><span>İletkiyi döndür: <b id="donusYazi">0°</b></span><input id="donus" aria-label="İletkiyi döndür" type="range" min="-45" max="45" value="0"></label>` : ''}<label class="cevap">Ölçün <input id="olcu" type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Ölçtüğün açı, derece"> derece</label>`;
      $('olcu').onkeydown = (e) => { if (e.key === 'Enter') $('check').click(); };
      if (!yer) return;
      const git = (dx, dy) => () => { if (O.frozen()) return; ix = Math.max(120, Math.min(840, ix + dx)); iy = Math.max(200, Math.min(520, iy + dy)); O.draw(); };
      $('sol').onclick = git(-10, 0); $('sag').onclick = git(10, 0); $('yuk').onclick = git(0, -10); $('asg').onclick = git(0, 10);
      $('donus').oninput = (e) => { if (O.frozen()) return; idon = +e.target.value; $('donusYazi').textContent = `${idon}°`; O.draw(); };
      goster();
    },
    kilitle(bitti) { if (vur()) firlat(O.guess, bitti); else bitti(); },
    kilit: () => (vur() ? (Math.abs(O.guess - yon()) <= 1 ? 'Gözün keskin! Şimdi iletkiyle ölçüp aynı yere at.' : `İlk okun izi kaldı. Şimdi ${kolAdi()} koldan ölç.`) : O.d.tip === 'oku' ? 'İletki yerinde. Doğru ölçeği seç, oku.' : 'İletkiyi sürükle: merkezi köşeye, sıfır çizgisi kola.'),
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
        if (!O.locked()) iletki(x, y, 0, 250);
        ctx.setLineDash([12, 8]); izler.forEach((a) => line(...uc(x, y, a, 60), ...uc(x, y, a, 420), 'rgba(122,47,28,.65)', 3)); ctx.setLineDash([]);
        if (O.complete) { const [bx, by] = uc(x, y, a2, 340); for (let i = 0; i < 8; i++) line(...uc(bx, by, i * 45, 16), ...uc(bx, by, i * 45, 40), '#d9443c', 6); text('✓', bx, by + 9, 26, '#2f7a45'); }
        const yy = O.locked() ? O.draft ?? 90 : yay; yayCiz(x, y, yy);
        if (ucus) okCiz(x, y, ucus.a, 60 + 370 * ucus.t);
        return;
      }
      if (!O.RS.var('cember')) O.box(95, 62, 770, 462, '#f8f5ee', '#d4c6df');
      const b1 = Math.min(d.kol, a2), b2 = Math.max(d.kol, a2);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 60, -b2 * Math.PI / 180, -b1 * Math.PI / 180); ctx.closePath(); ctx.fillStyle = 'rgba(224,86,75,.3)'; ctx.fill();
      if (!O.locked()) iletki(ix, iy, idon, IR);
      line(x, y, ...uc(x, y, d.kol, 300), '#c9452f', 6); line(x, y, ...uc(x, y, a2, 300), '#3a4a8c', 6); disk(x, y, 9, '#22352c');
      const [lx, ly] = uc(x, y, d.kol, 325); text('başlangıç', lx, ly + (d.kol === 180 ? -14 : 30), 17, '#8d2f20');
      if (O.complete) { const [tx, ty] = uc(x, y, (d.kol + a2) / 2, 100); O.box(tx - 42, ty - 24, 84, 40, '#2f7a45'); text(`${d.a}°`, tx, ty + 5, 26); }
    },
    tut(p) { if (O.d.tip !== 'yerlestir' || Math.hypot(p.x - ix, p.y - iy) > IR + 20) return null; tut = [p.x - ix, p.y - iy]; return 'iletki'; },
    tasi(p) { ix = Math.max(120, Math.min(840, p.x - tut[0])); iy = Math.max(200, Math.min(520, p.y - tut[1])); O.draw(); },
    birak() { yapis(); goster(); },
    sina: {
      coz() { if (vur()) yay = yon(); else { ix = KX(); iy = KY(); idon = taban(); $('olcu').value = String(O.d.a); } },
      yanlis() { if (vur()) yay = 180 - yon(); else { ix = KX(); iy = KY(); idon = taban(); $('olcu').value = String(180 - O.d.a); } },
      eksik() { if (!vur()) $('olcu').value = ''; else return false; },
    },
  };
  // İki ölçekli iletki: iç ölçek sağdan, dış ölçek soldan başlar.
  function iletki(x, y, don, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-don * Math.PI / 180);
    ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.lineTo(r, 16); ctx.lineTo(-r, 16); ctx.closePath(); ctx.fillStyle = 'rgba(214,240,246,.62)'; ctx.fill(); ctx.strokeStyle = '#3f7f92'; ctx.lineWidth = 3; ctx.stroke();
    for (let a = 0; a <= 180; a += 5) {
      line(...uc(0, 0, a, a % 10 ? r - 9 : r - 15), ...uc(0, 0, a, r), '#2c5c6b', a % 10 ? 1.5 : 2.5);
      if (a % (O.yk > 1 ? 30 : 10) === 0) { const kay = a % 180 ? 0 : -8, [ix_, iy_] = uc(0, 0, a, r - 28 - 30 * O.yk), [dx, dy] = uc(0, 0, a, r - 30); const b = r > 200 ? 16 : 13; text(180 - a, dx, dy + 5 + kay, b, '#1d4e5e'); text(a, ix_, iy_ + 5 + kay, b, '#9c3a26'); }
    }
    line(-r, 0, r, 0, '#2c5c6b', 2); disk(0, 0, 6, '#c9452f'); ctx.restore();
  }
  function yayCiz(x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-a * Math.PI / 180);
    ctx.strokeStyle = '#7a4520'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-18, 0, 62, -1.05, 1.05); ctx.stroke();
    const kx = -18 + 62 * Math.cos(1.05), ky = 62 * Math.sin(1.05); line(kx, -ky, -10, 0, '#fff6e0', 2.5); line(-10, 0, kx, ky, '#fff6e0', 2.5); ctx.lineCap = 'butt'; ctx.restore();
    if (!ucus) okCiz(x, y, a, 60);
  }
  function okCiz(x, y, a, r) { const [ux, uy] = uc(x, y, a, r), [kx, ky] = uc(x, y, a, r - 72); line(kx, ky, ux, uy, '#4a2c12', 5); O.poly([uc(ux, uy, a, 14), uc(ux, uy, a + 130, 12), uc(ux, uy, a - 130, 12)], '#c9452f'); }
};

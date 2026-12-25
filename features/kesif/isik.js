/* Işık Rotası: gözle atış → açıölçer → ışığı gönder; son iki görevde kesişen iki yoldan açıyı bul. */
(window.UfkoraModlar ||= {}).isik = (O) => {
  'use strict';
  const { $, ctx, text, line, circle } = O, X = 480, Y = 470, R = 310;
  let aci = 20, isin = false, acik = false, izler = [];
  const yol = () => O.no >= 3, verilen = () => (O.no === 3 ? 180 - O.d : O.d);
  const uc = (a, r) => [X + r * Math.cos(a * Math.PI / 180), Y - r * Math.sin(a * Math.PI / 180)];
  const taraf = (a) => (a < O.d ? 'sağına' : 'soluna');
  function ayarla(n) { aci = Math.max(0, Math.min(180, n)); isin = false; $('slider').value = aci; $('value').textContent = `${aci}°`; O.draw(); }
  // İki yolun yanılgıları: 90'a tamamlamak, komşu açıyı eşit saymak, ters açıyı 180'e tamamlamak.
  function yanilgi(a) {
    if (!yol()) return '';
    const v = verilen();
    if (O.no === 3) return a === 90 - v ? '90’a tamamladın. Bu iki açı bir doğru oluşturuyor.' : a === v ? 'Komşu açılar eşit olmak zorunda değil. İkisi birlikte bir doğru oluşturuyor.' : '';
    return a === 180 - v ? 'Bu iki açı yan yana değil, karşı karşıya. Ters açılar için ne biliyorsun?' : a === 90 - v ? '90’a tamamladın. Bu iki açı karşı karşıya duruyor.' : '';
  }
  return {
    surum: 2, sahne: 'isik', parca: ['namlu', 'ayak', 'hedef'], renk: '#142741', title: 'Işık Rotası', topic: 'Açılar', goal: 'Açıyı bul, ışığı hedefe gönder.',
    help: 'Önce hedefin açısını gözünle tahmin et. Işık senin tahminine gider ve izi kalır. Sonra açıölçer açılır; vericiyi hedefe çevir. Son iki görevde iki yol kesişir: bilinen açıdan hedefin açısını bul.',
    support: ['Açıölçerde her 10°, sayıyla yazar.', 'Açıölçerde her 30°, sayıyla yazar.', 'Açıölçer ilk yanlıştan sonra açılır.'],
    check: 'Işığı gönder', ilk: 'slider', next: { ad: 'Açı Ustası', url: 'kesif.html?oyun=aci' }, end: 'Bütün hedefler aydınlandı!',
    soru: () => 'İki doğru kesişince dört açı oluşur. Birini biliyorsan öteki üçünü ölçmeden nasıl bulursun?',
    info: (d, i) => (i < 3 ? { given: 'Hedefin açısı kaç derece?', ask: 'Gözünle tahmin et, yaz.', act: 'Vericiyi hedefe çevir, ışığı gönder.', answer: d, near: 10, unit: 'derece', base: 90, max: 180, show: (v) => `${v}°` }
      : { given: `İki yol kesişiyor. Sarı açı ${i === 3 ? 180 - d : d}°.`, ask: 'Hedefin açısı kaç derece? Hesapla, yaz.', act: 'Vericiyi hedefe çevir, ışığı gönder.', answer: d, unit: 'derece', base: 90, max: 180, show: (v) => `${v}°` }),
    kur() {
      aci = 20; isin = false; izler = O.guess === null ? [] : [O.guess];
      acik = !O.locked() && !yol() && (O.difficulty !== 'hard' || O.attempts > 0);
      if (O.locked()) return;
      $('controls').innerHTML = '<label class="sl"><span>Verici yönü: <b id="value">20°</b></span><input id="slider" aria-label="Verici açısı" type="range" min="0" max="180" value="20"></label><button type="button" id="minus">−1°</button><button type="button" id="plus">+1°</button>';
      $('slider').oninput = (e) => { if (!O.frozen()) ayarla(+e.target.value); };
      $('minus').onclick = () => { if (!O.frozen()) ayarla(aci - 1); };
      $('plus').onclick = () => { if (!O.frozen()) ayarla(aci + 1); };
    },
    kilit() {
      const f = Math.abs(O.guess - O.d);
      if (f === 0) return 'Işık hedefe değdi! Vericiyi çevir, ışığı gönder.';
      return `Işık hedefin ${taraf(O.guess)} gitti, izi kaldı. ${yanilgi(O.guess) || (yol() ? 'Vericiyi doğru açıya çevir.' : acik ? 'Şimdi açıölçerle ölç.' : 'Vericiyi hedefe çevir.')}`;
    },
    denetim() { for (const id of ['slider', 'minus', 'plus']) $(id).disabled = O.frozen(); },
    dogru: () => aci === O.d,
    oynat(ok, bitti) { isin = true; if (!ok) { if (!izler.includes(aci)) izler.push(aci); if (!yol()) acik = true; } O.draw(); bitti(); },
    yanlis: () => `Işık hedefin ${taraf(aci)} gitti. ${yanilgi(aci) || (yol() && O.hint ? (O.no === 3 ? 'İki açı yan yana. Birlikte kaç derece eder?' : 'İki açı karşı karşıya duruyor.') : '')}`.trim(),
    tamam() {
      const f = Math.abs(O.guess - O.d);
      return `${O.no === 3 ? `${verilen()}° + ${O.d}° = 180°.` : O.no === 4 ? `Ters açılar eşit: ${O.d}°.` : `Hedef ${O.d}° yönünde.`}${!yol() && f ? ` İlk ışığın ${f}° sapmıştı.` : ''}`;
    },
    not: () => (yol() ? `Verilen açı ${verilen()}°.` : '10° yakını da sayılır.'),
    ciz() {
      const [tx, ty] = uc(O.d, R);
      if (yol()) {
        const [ax, ay] = uc(O.d, 390), [bx, by] = uc(O.d + 180, 170);
        line(ax, ay, bx, by, 'rgba(185,214,221,.75)', 7); line(70, Y, 890, Y, 'rgba(185,214,221,.75)', 7);
        const [b, s] = O.no === 3 ? [O.d, 180] : [180, 180 + O.d], o = (b + s) / 2, r = O.no === 3 ? 92 : 108;
        ctx.beginPath(); ctx.moveTo(X, Y); ctx.arc(X, Y, r - 22, -s * Math.PI / 180, -b * Math.PI / 180); ctx.closePath(); ctx.fillStyle = 'rgba(255,214,97,.5)'; ctx.fill();
        const [lx, ly] = uc(o, r + 14); text(`${verilen()}°`, lx, ly + 9, 28, '#ffe194');
      } else line(140, Y, 820, Y, '#b9d6dd', 2);
      if (acik) {
        const adim = O.difficulty === 'medium' || O.yk > 1 ? 30 : 10;
        ctx.strokeStyle = '#8fb9c9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, R, Math.PI, Math.PI * 2); ctx.stroke();
        for (let d = 0; d <= 180; d += 5) { line(...uc(d, R - 10), ...uc(d, R), '#a9cfda', 2); if (d % adim === 0) { const [x, y] = uc(d, R - 28 - 8 * O.yk); text(d, x, y - (d % 180 ? 0 : 5), 17, '#dcf0f2'); } }
      }
      ctx.setLineDash([10, 9]); izler.forEach((a) => line(X, Y, ...uc(a, 400), 'rgba(255,170,150,.8)', 3)); ctx.setLineDash([]);
      if (O.complete) { ctx.shadowBlur = 30; ctx.shadowColor = '#ffe27a'; }
      if (!O.RS.ciz(ctx, 'hedef', tx - 26, ty - 27, 52, 54)) { circle(tx, ty, 24, O.complete ? '#fff58a' : '#f9ca5f', 5); circle(tx, ty, 10, '#ffda78', 3); }
      ctx.shadowBlur = 0; text('HEDEF', tx, ty - 37, 18, '#ffe194');
      const a = aci * Math.PI / 180;
      if (isin) { ctx.shadowBlur = 18; ctx.shadowColor = '#fce38b'; line(X, Y, ...uc(aci, 410), '#ffda61', 7); ctx.shadowBlur = 0; }
      if (O.RS.var('ayak') && O.RS.var('namlu')) {
        if (O.no !== 4) { O.RS.golge(ctx, X, Y + 62, 74, 13, 0.5); O.RS.ciz(ctx, 'ayak', X - 54, Y - 24, 108, 92); }
        // Namlu tam açı köşesinin çevresinde döner.
        ctx.save(); ctx.translate(X, Y); ctx.rotate(-a); O.RS.ciz(ctx, 'namlu', -42, -29, 122, 58); ctx.restore(); O.disk(X, Y, 8, '#e7b64a'); circle(X, Y, 8, '#8a5a16', 2);
      } else { line(X, Y, ...uc(aci, 75), '#a590dc', 17); circle(X, Y, 12, '#d9d1f1', 6); }
      if (!O.locked()) { const bx = O.no === 4 ? 700 : 428; O.box(bx, 562, 104, 46, 'rgba(16,26,52,.82)'); text(`${aci}°`, bx + 55, 598, 36, '#ffe194', 'center', true); }
    },
    sina: { coz: () => ayarla(O.d), yanlis: () => ayarla(10) },
  };
};

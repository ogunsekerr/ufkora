/* Sayı Kargo: kasaları rakamla doldur, makine kurulan sayıyı okur; son iki görevde kasaları sırala. */
(window.UfkoraModlar ||= {}).kargo = (O) => {
  'use strict';
  const { ctx, text } = O, BOLUK = ['Milyonlar', 'Binler', 'Birler'], K = window.UfkoraKesif;
  const yuva = (i) => 159 + i * 220, bant = (i) => 300 + i * 182;
  let yazi = ['', '', ''], sira = [null, null, null], secili = 0, okunan = '', suruk = null, kay = 0;
  const kur = () => O.d.tip === 'kur';
  const kutular = () => (kur() ? yazi : sira.map((i) => (i === null ? '' : O.d.crates[i])));
  function rakam(n) { if (yazi[secili].length > 2) return; O.ses('tik', Number(n) % 5); yazi[secili] += n; okunan = ''; if (yazi[secili].length === 3 && secili < 2) secili++; O.sync(); }
  function sil() { O.ses('tik'); okunan = ''; if (!yazi[secili] && secili) secili--; else yazi[secili] = yazi[secili].slice(0, -1); O.sync(); }
  function koy(i) { O.ses('kargo'); okunan = ''; if (secili === null) sira[i] = null; else { const e = sira.indexOf(secili); if (e >= 0) sira[e] = null; sira[i] = secili; secili = null; } O.sync(); }
  const yanlisYer = () => BOLUK.filter((_, i) => kutular()[i] !== O.d.groups[i]);
  // Uzun okunuş tabelaya iki satırda sığar.
  function tabela(s) {
    const k = s.split(' '), satir = ['']; const boy = 21 * Math.min(O.yk, 1.25); ctx.font = `700 ${boy}px "Nunito Sans", Arial, sans-serif`;
    k.forEach((w) => { const y = `${satir[satir.length - 1]} ${w}`.trim(); if (ctx.measureText && ctx.measureText(y)?.width > 440) satir.push(w); else satir[satir.length - 1] = y; });
    satir.forEach((x, i) => text(x, 478, (satir.length > 1 ? 99 : 112) + i * (boy + 5), boy, '#7a2f1c', 'center', true));
  }
  return {
    surum: 2, sahne: 'kargo', parca: ['kasa0', 'kasa1', 'kasa2'], renk: '#dfeddf', title: 'Sayı Kargo', topic: 'Bölükler', goal: 'Kasaları doldur, sayıyı oluştur.',
    help: 'Önce sayının kaç basamaklı olduğunu tahmin et. Sonra sahnedeki bir kasaya dokun ve rakamlarla doldur. Kargoyu gönderince makine sayıyı okur. Son iki görevde hazır kasaları sırala.',
    support: ['İlk yanlışta hangi bölüğe bakacağın yazar.', 'İkinci yanlışta hangi bölüğe bakacağın yazar.', 'Yalnız makinenin okuduğunu görürsün.'],
    check: 'Kargoyu gönder', ilk: 'rk1', next: { ad: 'Bahçe Mimarı', url: 'bahce.html' }, end: 'Bütün kargolar yola çıktı!',
    soru: () => `“${O.data[1].words}” sayısını yazarken sıfırları koymazsak ne olur?`,
    kutlaYer: () => [480, 300],
    info: (d) => ({ given: d.words, ask: d.tip === 'kur' ? 'Kaç basamaklı?' : 'Kuracağın sayı kaç basamaklı?', act: d.tip === 'kur' ? 'Kasaya dokun, rakamları yaz.' : 'Kasaları sürükle ya da dokun.', answer: String(Number(d.groups.join(''))).length, unit: 'basamak', base: 1, max: 12, show: (v) => `${v} basamak` }),
    kur() { yazi = ['', '', '']; sira = [null, null, null]; secili = kur() ? 0 : null; okunan = ''; suruk = null; kay = 0; },
    kilit: () => (kur() ? 'Rakamları Milyonlar kasasından başlayarak yaz.' : 'Kasayı seçip yuvasına sürükle ya da dokun.'),
    denetim() {
      O.$('cards').className = kur() ? 'cards rakam' : 'cards';
      if (kur()) {
        O.dugmeler('controls', [...BOLUK.map((b, i) => ({ id: `ks${i}`, ad: `${b}: ${yazi[i] || '?'}`, etiket: `${b} kasası: ${yazi[i] || 'boş'}`, basili: secili === i, is: () => { O.ses('tik'); secili = i; O.sync(); } })), { id: 'sil', ad: '⌫ Sil', etiket: 'Son rakamı sil', is: sil }]);
        O.dugmeler('cards', [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => ({ id: `rk${n}`, ad: n, is: () => rakam(n) })));
      } else {
        O.dugmeler('cards', O.d.crates.map((c, i) => ({ id: `rk${i + 1}`, ad: c, etiket: `${c} kasasını seç`, basili: secili === i, pasif: sira.includes(i), is: () => { O.ses('tik'); secili = i; O.sync(); } })));
        O.dugmeler('controls', BOLUK.map((b, i) => ({ id: `ks${i}`, ad: b, etiket: `${b} yuvasına yerleştir`, is: () => koy(i) })));
      }
    },
    tus(e) {
      if (!kur()) return;
      if (/^\d$/.test(e.key)) { e.preventDefault(); rakam(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); sil(); }
      else if (e.key === 'ArrowLeft' && secili > 0) { e.preventDefault(); O.ses('tik'); secili--; O.sync(); }
      else if (e.key === 'ArrowRight' && secili < 2) { e.preventDefault(); O.ses('tik'); secili++; O.sync(); }
    },
    eksik() {
      if (!kur()) return sira.includes(null) ? 'Üç yuvayı da doldur.' : '';
      if (yazi.every((x) => !x)) return 'Önce kasaları doldur.';
      return yazi.join('')[0] === '0' ? 'Bir sayının başına sıfır yazılmaz. Milyonlar kasasına bak.' : '';
    },
    dogru: () => !yanlisYer().length,
    oynat(ok, bitti) {
      O.ses('kargo'); okunan = K.makine(kutular());
      if (ok) O.anim(320, (t) => { kay = Math.sin(Math.PI * t) * 14; }, () => { kay = 0; bitti(); });
      else { O.draw(); bitti(); }
    },
    yanlis() {
      if (!kur()) return `Makine okudu: “${okunan}”. ${O.hint ? `${O.d.tip === 'buyuk' ? 'Daha büyük' : 'Daha küçük'} bir sayı kurulabiliyor. Önce Milyonlar kasasına bak.` : `Bu en ${O.d.tip === 'buyuk' ? 'büyük' : 'küçük'} sayı değil.`}`;
      const y = yanlisYer(), kisa = y.find((b) => b !== 'Milyonlar' && yazi[BOLUK.indexOf(b)].length < 3);
      return `Makine okudu: “${okunan}”. ${!O.hint ? 'İstenen sayıyla karşılaştır.' : kisa ? `${kisa} kasası üç basamak ister.` : `${y.join(' ve ')} ${y.length > 1 ? 'kasalarına' : 'kasasına'} yeniden bak.`}`;
    },
    tamam: () => `${O.d.groups.join(' ').replace(/^0+(?=\d)/, '')}.${O.d.tip === 'kucuk' ? ' Baştaki sıfırlar okunmaz.' : ''}`,
    not: () => `${O.d.tip === 'kur' ? '' : O.d.tip === 'buyuk' ? 'En büyük: ' : 'En küçük: '}${O.d.groups.join(' ').replace(/^0+(?=\d)/, '')}`,
    ciz() {
      const resim = O.RS.var('kargo'), k = kutular(), d = O.d;
      if (!resim) O.box(90, 170, 780, 265, '#faf2d8');
      if (okunan) tabela(okunan); else text('SAYI OKUMA MAKİNESİ', 478, 113, 26, '#3f5a35');
      BOLUK.forEach((l, i) => {
        const o = yuva(i) + 102 + kay;
        if (!resim) O.box(yuva(i) + kay, 242, 204, 142, '#e6e7dc', '#8baba0');
        text(l, o - 3, 216, 20, secili === i && kur() && !O.locked() && !O.complete ? '#4b2d86' : '#3f5a35');
        if (kur() && !O.locked()) {
          if (secili === i && !O.complete) { text('▼', o, 244, 18, '#4b2d86', 'center', true); }
          const ic = k[i] || (i > 0 ? '___' : '?');
          kasa(i, o, 384, 164, secili === i && !O.complete, ic, !k[i]);
        } else if (k[i]) kasa(sira[i], o, 384, 164, false, k[i], false);
        else text('?', o, 334, 48, '#fff3d6');
        if (O.complete) { O.disk(o + 76, 262, 17, '#2f7a45'); text('✓', o + 76, 270, 22); }
      });
      if (!kur()) d.crates.forEach((c, i) => { if (!sira.includes(i)) { O.RS.golge(ctx, bant(i), 480, 78, 8, 0.4); if (suruk && suruk.i === i) kasa(i, suruk.x, suruk.y + 50, 142, true, c, false); else kasa(i, bant(i), secili === i ? 470 : 482, 142, secili === i, c, false); } });
      if (O.complete) { O.box(305, 558, 350, 42, '#2f7a45', '#ffd64f'); text('✓ Kargo yola çıktı!', 480, 586, 21); }
    },
    tut({ x, y }) {
      const i = Math.floor((x - yuva(0) + 12) / 220), yuvada = y > 200 && y < 405 && i >= 0 && i < 3;
      if (kur()) { if (yuvada) { O.ses('tik'); secili = i; O.sync(); } return null; }
      const b = O.d.crates.findIndex((_, n) => !sira.includes(n) && Math.abs(x - bant(n)) <= 84 && y >= 355 && y <= 505);
      if (b >= 0 && !(yuvada && y < 385)) { O.ses('tik'); secili = b; O.sync(); return 'kasa'; }
      if (yuvada) koy(i);
      return null;
    },
    tasi({ x, y }) { if (secili !== null) { suruk = { i: secili, x, y }; O.draw(); } },
    birak({ x, y }) { suruk = null; const i = Math.floor((x - yuva(0) + 12) / 220); if (secili !== null && y > 200 && y < 410 && i >= 0 && i < 3) koy(i); else O.draw(); },
    sina: {
      coz() { if (kur()) yazi = O.d.groups.slice(); else { sira = []; O.d.groups.forEach((g) => sira.push(O.d.crates.findIndex((c, i) => c === g && !sira.includes(i)))); } },
      yanlis() { if (kur()) yazi = [O.d.groups[0], '', O.d.groups[2]]; else { this.coz(); sira.reverse(); } },
      eksik() { yazi = ['', '', '']; sira = [null, null, null]; },
    },
  };
  function kasa(id, x, taban, w, sec, s, soluk) {
    const h = w * 305 / 390, y = taban - h;
    if (sec) { ctx.shadowBlur = 24; ctx.shadowColor = '#fff3b0'; }
    if (!O.RS.ciz(ctx, `kasa${id % 3}`, x - w / 2, y, w, h)) O.box(x - w / 2, y, w, h, '#ebc276');
    ctx.shadowBlur = 0; if (sec) { ctx.strokeStyle = '#4b2d86'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x - w / 2 - 4, y - 4, w + 8, h + 8, 12); ctx.stroke(); }
    text(s, x, y + h * 0.57 + w * 0.095, w * (soluk && s.length > 1 ? 0.21 : 0.27), soluk ? 'rgba(58,43,28,.45)' : '#3a2b1c', 'center', true);
  }
};

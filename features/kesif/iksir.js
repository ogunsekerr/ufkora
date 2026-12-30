/* Simyacının İksiri: paydanın kabı kırık. Seviyeyi işaretle → başka kapla denk miktarı dök. */
(window.UfkoraModlar ||= {}).iksir = (O) => {
  'use strict';
  const { ctx, text, line, disk } = O, SX = (b) => 215 + b * 200, EN = 130, UST = 105, ALT = 437, BOY = ALT - UST;
  let kap = null, kez = 0, akan = 0; // akan: son dökümün ne kadarı silindirde
  const obeb = (a, b) => (b ? obeb(b, a % b) : a);
  // Litreyi tam sayılı kesirle yazar: 18/12 → 1 1/2 L
  const yaz = (n, d) => { const t = Math.floor(n / d), k = n % d, g = obeb(k, d) || 1; return `${[t || !k ? t : '', k ? `${k / g}/${d / g}` : ''].filter((x) => x !== '').join(' ')} L`; };
  const recete = (d) => (d.tam ? `${Math.floor(d.n / d.d)} tam ${d.n % d.d}/${d.d} litre` : `${d.n}/${d.d} litre`);
  const enCok = () => 3 * kap;
  function sec(k) {
    if (kap === k) { dok(1); return; }
    O.ses('tik', 1); kap = k; kez = 0; akan = 0; O.sync();
  }
  function dok(n) {
    if (kap === null) { O.ses('yanlis'); O.message('Önce bir kap seç.'); return; }
    if (kez + n < 0 || kez + n > enCok()) { O.ses('yanlis'); O.message(n > 0 ? 'Silindirler doldu.' : 'Silindirler zaten boş.'); return; }
    if (n < 0) { O.ses('tik'); kez += n; O.sync(); return; }
    kez += 1; O.ses('dok', kez);
    O.anim(260, (t) => { akan = 1 - t; }, () => { akan = 0; O.sync(); });
  }
  return {
    surum: 1, sahne: 'iksir', renk: '#94708c', title: 'Simyacının İksiri', topic: 'Kesirler', goal: 'Kırık kabın yerine sağlam kapla iksiri hazırla.',
    help: 'Reçetedeki kap kırık. Önce sarı çizgiyi silindirlerde sürükleyip seviyeyi işaretle. Sonra sağlam kabı seç ve dokunarak aynı miktarı dök. Her silindir 1 litredir.',
    support: ['Silindirde seçtiğin kabın çizgileri görünür.', 'Silindirde yalnız yarım litre çizgisi görünür.', 'Silindirde çizgi yoktur.'],
    check: 'İksiri tart', ilk: 'kap0', next: { ad: 'Sayı Kargo', url: 'kesif.html?oyun=kargo' }, end: 'Bütün iksirler hazır!',
    soru: () => `${recete(O.data[1])} iksiri başka hangi kesirlerle yazabiliriz? İki örnek ver.`,
    kutlaYer: () => [480, 260],
    info: (d) => ({ tur: 'surgu', given: `Reçete: ${recete(d)} (1/${d.d} L kırık).`, ask: 'İksir nereye kadar gelir?', act: 'Kabı seç, aynı miktarı dök.', etiket: 'Seviye işareti', once: 'Sarı oku silindirlerde sürükle ya da kaydırıcıyı kullan.', min: 0, max: 36, base: 0, near: 2, answer: 12 * d.n / d.d, show: (v) => yaz(v, 12) }),
    kur() { kap = null; kez = 0; akan = 0; },
    kilit: () => 'İşaretin kaldı. Sağlam bir kap seç; tekrar dokununca dökülür.',
    denetim() {
      O.dugmeler('cards', [{ id: 'kirik', ad: `<s>1/${O.d.d} L</s>`, etiket: `1/${O.d.d} litrelik kap kırık`, pasif: true, is() {} }, ...O.d.kap.map((k, i) => ({ id: `kap${i}`, ad: kap === k ? `1/${k} L +` : `1/${k} L`, etiket: `1/${k} litrelik kabı seç veya dök`, basili: kap === k, is: () => sec(k) }))]);
      O.dugmeler('controls', [{ id: 'dok', ad: '+1 Kap dök', is: () => dok(1) }, { id: 'geri', ad: '−1 Geri al', is: () => dok(-1) }]);
    },
    tus(e) {
      if (e.key === 'ArrowUp' || e.key === '+' || e.key === ' ') { e.preventDefault(); dok(1); }
      else if (e.key === 'ArrowDown' || e.key === '-' || e.key === 'Backspace') { e.preventDefault(); dok(-1); }
    },
    eksik: () => (kap === null ? 'Önce bir kap seç.' : kez ? '' : 'Önce iksiri dök.'),
    dogru: () => kez * O.d.d === kap * O.d.n,
    yanlis() {
      const fazla = kez / kap > O.d.n / O.d.d, olmaz = (O.d.n * kap) % O.d.d !== 0;
      return `İksir reçeteden ${fazla ? 'fazla' : 'az'}.${!O.hint ? '' : olmaz ? ` 1/${kap} L kapla bu miktar tam tutmuyor. Öbür kabı dene.` : ` 1 litre kaç tane 1/${kap} L eder?`}`;
    },
    tamam: () => `${kez} × 1/${kap} = ${kez}/${kap}. ${recete(O.d).replace(' litre', '')} ile aynı miktar.`,
    not: () => `${kez} kez 1/${kap} L`,
    ciz() {
      if (!O.RS.var('iksir')) O.box(0, 437, 960, 183, '#8a5530');
      const d = O.d, v = kap ? Math.max(0, (kez - akan) / kap) : 0;
      for (let b = 0; b < 3; b++) {
        const x = SX(b), dolu = Math.max(0, Math.min(1, v - b)), h = BOY * dolu;
        O.RS.golge(ctx, x + EN / 2, ALT + 8, EN * 0.62, 12, 0.4);
        ctx.fillStyle = 'rgba(245,250,255,.24)'; ctx.fillRect(x, UST - 16, EN, BOY + 16);
        if (h) {
          const g = ctx.createLinearGradient(x, 0, x + EN, 0);
          g.addColorStop(0, '#6a1f9e'); g.addColorStop(0.35, '#b24ce0'); g.addColorStop(1, '#5a1789');
          ctx.fillStyle = g; ctx.fillRect(x + 4, ALT - h, EN - 8, h);
          // Yüzey parlaklığı ve kabarcıklar
          ctx.fillStyle = 'rgba(255,235,255,.48)'; ctx.fillRect(x + 4, ALT - h, EN - 8, 6);
          if (h > 22) {
            ctx.fillStyle = 'rgba(255,245,255,.35)';
            disk(x + 34, ALT - h * 0.35, 5, 'rgba(255,245,255,.34)');
            disk(x + 88, ALT - h * 0.62, 7, 'rgba(255,245,255,.28)');
            if (h > 90) disk(x + 56, ALT - h * 0.78, 4, 'rgba(255,245,255,.32)');
          }
          // Dökülürken akan mor iksir şeridi
          if (akan > 0 && b === Math.min(2, Math.floor(v))) {
            ctx.fillStyle = 'rgba(218,136,255,.85)';
            ctx.fillRect(x + EN / 2 - 5, UST - 32, 10, BOY - h + 32);
            disk(x + EN / 2, ALT - h, 10 * akan + 5, 'rgba(240,190,255,.65)');
          }
        }
        const bol = O.locked() ? 0 : O.difficulty === 'easy' ? kap || 0 : O.difficulty === 'medium' ? 2 : 0;
        for (let i = 1; i < bol; i++) line(x + 4, ALT - BOY * i / bol, x + 44, ALT - BOY * i / bol, '#fff', 2.5);
        ctx.strokeStyle = akan > 0 && b === Math.min(2, Math.floor(v)) ? '#ffd64f' : 'rgba(255,255,255,.9)';
        ctx.lineWidth = akan > 0 && b === Math.min(2, Math.floor(v)) ? 5 : 4;
        ctx.beginPath(); ctx.moveTo(x, UST - 18); ctx.lineTo(x, ALT); ctx.lineTo(x + EN, ALT); ctx.lineTo(x + EN, UST - 18); ctx.stroke();
        line(x - 8, UST, x + EN + 8, UST, '#ffe9b8', 3); text(`${b + 1}. litre`, x + EN / 2, UST - 26, 22, '#fff3d6');
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + EN - 20, UST, 7, BOY - 30);
      }
      // İşaret çizgisi: tahmin başlangıcında bile (0 L'de) sürüklenebilir sarı tutamaç görünür
      const im = O.guess ?? O.draft ?? (O.locked() ? 0 : null);
      if (im !== null) {
        const b = Math.min(2, Math.max(0, Math.ceil(im / 12) - 1)), y = ALT - BOY * (im / 12 - b), x = SX(b);
        if (O.locked() && (O.draft !== null)) {
          ctx.fillStyle = 'rgba(196,120,232,.35)';
          for (let i = 0; i < b; i++) ctx.fillRect(SX(i) + 4, UST, EN - 8, BOY);
          ctx.fillRect(x + 4, y, EN - 8, ALT - y);
        }
        ctx.setLineDash([10, 6]); line(x - 14, y, x + EN + 14, y, '#ffcf53', 5); ctx.setLineDash([]);
        O.poly([[x - 12, y], [x - 36, y - 13], [x - 36, y + 13]], '#ffcf53', '#6b4700', 2);
        if (O.locked()) {
          O.box(x + EN + 14, y - 16, 78, 32, 'rgba(60,26,40,.86)', '#ffcf53');
          text(O.draft === null ? '↕ Çek' : yaz(im, 12), x + EN + 53, y + 5, 14, '#ffe6a8', 'center', true);
        }
      }
      if (kap) { O.box(310, 546, 340, 48, 'rgba(60,26,40,.88)', 'rgba(255,207,83,.45)'); text(`${kez} × 1/${kap} L = ${yaz(kez, kap)}`, 480, 579, 25, '#ffe6c0', 'center', true); }
      if (O.complete) { O.box(330, 455, 300, 44, '#2f7a45'); text(`✓ ${recete(d)}`, 480, 485, 22); }
    },
    tahminSurukle({ x, y }) { const b = Math.max(0, Math.min(2, Math.round((x - EN / 2 - SX(0)) / 200))); O.setDraft(Math.round(12 * (b + Math.max(0, Math.min(1, (ALT - y) / BOY))))); },
    sina: {
      coz() { kap = O.d.kap.find((k) => (O.d.n * k) % O.d.d === 0); kez = O.d.n * kap / O.d.d; }, yanlis() { this.coz(); kez += 1; }, eksik() { kap = null; kez = 0; },
    },
  };
};

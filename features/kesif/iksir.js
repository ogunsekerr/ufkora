/* Simyacının İksiri: paydanın kabı kırık. Seviyeyi işaretle → başka kapla denk miktarı dök. */
(window.UfkoraModlar ||= {}).iksir = (O) => {
  'use strict';
  const { ctx, text, line } = O, SX = (b) => 215 + b * 200, EN = 130, UST = 105, ALT = 437, BOY = ALT - UST;
  let kap = null, kez = 0, akan = 0; // akan: son dökümün ne kadarı silindirde
  const obeb = (a, b) => (b ? obeb(b, a % b) : a);
  // Litreyi tam sayılı kesirle yazar: 18/12 → 1 1/2 L
  const yaz = (n, d) => { const t = Math.floor(n / d), k = n % d, g = obeb(k, d) || 1; return `${[t || !k ? t : '', k ? `${k / g}/${d / g}` : ''].filter((x) => x !== '').join(' ')} L`; };
  const recete = (d) => (d.tam ? `${Math.floor(d.n / d.d)} tam ${d.n % d.d}/${d.d} litre` : `${d.n}/${d.d} litre`);
  const enCok = () => 3 * kap;
  function sec(k) {
    if (kap === k) return;
    if (kez) { O.message('Kap değiştirmek için önce silindirleri boşalt.'); return; }
    kap = k; akan = 0; O.sync(); O.message('Seçtiğin kapla iksiri hazırla.');
  }
  function bosalt() { kez = 0; akan = 0; O.sync(); O.message('Silindirler boş. Aynı kapla devam et veya başka kap seç.'); }
  function dok(n) {
    if (kap === null) { O.message('Önce bir kap seç.'); return; }
    if (kez + n < 0 || kez + n > enCok()) { O.message(n > 0 ? 'Silindirler doldu.' : 'Silindirler zaten boş.'); return; }
    const miktar = () => O.message(`Toplam: ${yaz(kez, kap)} · ${kez} döküm`);
    if (n < 0) { kez += n; O.sync(); miktar(); return; }
    kez += 1; akan = 1; O.anim(260, (t) => { akan = 1 - t; }, miktar);
  }
  return {
    surum: 2, sahne: 'iksir', renk: '#94708c', title: 'Simyacının İksiri', topic: 'Kesirler', goal: 'Kırık kabın yerine başka kapla iksiri hazırla.',
    help: 'Reçetedeki kap kırık. Önce iksirin nereye kadar geleceğini işaretle. Sağlam bir kap seç, aynı miktarı dök. Her silindir 1 litre alır. Kap değiştirmek için önce Boşalt düğmesine dokun.',
    support: ['Silindirde seçtiğin kabın çizgileri görünür.', 'Silindirde yalnız yarım litre çizgisi görünür.', 'Silindirde çizgi yoktur.'],
    check: 'İksiri tart', ilk: 'kap0', next: { ad: 'Sayı Kargo', url: 'kesif.html?oyun=kargo' }, end: 'Bütün iksirler hazır!',
    soru: () => `${recete(O.data[1])} iksiri başka hangi kesirlerle yazabiliriz? İki örnek ver.`,
    info: (d) => ({ tur: 'surgu', given: `Reçete: ${recete(d)}. 1/${d.d} L kap kırık.`, ask: 'İksir nereye kadar gelir? İşaretle.', act: 'Bir kap seç, aynı miktarı dök.', etiket: 'İşaretin yeri', once: 'Çizgiyi silindirlerin üstünde sürükle ya da kaydırıcıyı kullan.', min: 0, max: 36, base: 0, near: 1, answer: 12 * d.n / d.d, show: (v) => yaz(v, 12) }),
    kur() { kap = null; kez = 0; akan = 0; },
    kilit: () => 'İşaretin kaldı. Şimdi sağlam bir kap seç.',
    denetim() {
      O.dugmeler('cards', [{ id: 'kirik', ad: `<s>1/${O.d.d} L</s>`, etiket: `1/${O.d.d} litrelik kap kırık`, pasif: true, is() {} }, ...O.d.kap.map((k, i) => ({ id: `kap${i}`, ad: `1/${k} L`, etiket: `1/${k} litrelik kabı seç`, basili: kap === k, is: () => sec(k) }))]);
      O.dugmeler('controls', [{ id: 'dok', ad: 'Bir kap dök', pasif: kap === null || kez >= enCok(), is: () => dok(1) }, { id: 'geri', ad: 'Bir kap geri al', pasif: !kez, is: () => dok(-1) }, { id: 'bosalt', ad: 'Boşalt', pasif: !kez, is: bosalt }]);
    },
    eksik: () => (kap === null ? 'Önce bir kap seç.' : kez ? '' : 'Önce iksiri dök.'),
    dogru: () => kez * O.d.d === kap * O.d.n,
    yanlis() {
      const fazla = kez / kap > O.d.n / O.d.d, olmaz = (O.d.n * kap) % O.d.d !== 0;
      const fark = Math.abs(kez * O.d.d - kap * O.d.n);
      return `İksir ${yaz(kez, kap)}; reçeteden ${fazla ? 'fazla' : 'az'}.${!O.hint ? '' : olmaz ? ` 1/${kap} L kapla tam tutmaz. Boşaltıp diğer kabı dene.` : ` ${yaz(fark, kap * O.d.d)} ${fazla ? 'geri al' : 'ekle'}.`}`;
    },
    tamam: () => {
      const enAz = Math.min(...O.d.kap.filter(k => O.d.n*k % O.d.d === 0).map(k => O.d.n*k/O.d.d));
      return `${kez} × 1/${kap} = ${kez}/${kap} = ${yaz(kez, kap)}.${kez === enAz ? ' En az dökümle hazır!' : ` Diğer kapla ${enAz} döküm de yeterdi.`}`;
    },
    not: () => `${kez} kez 1/${kap} L`,
    ciz() {
      if (!O.RS.var('iksir')) O.box(0, 437, 960, 183, '#8a5530');
      const d = O.d, v = kap ? Math.max(0, (kez - akan) / kap) : 0;
      for (let b = 0; b < 3; b++) {
        const x = SX(b), dolu = Math.max(0, Math.min(1, v - b)), h = BOY * dolu;
        O.RS.golge(ctx, x + EN / 2, ALT + 8, EN * 0.62, 12, 0.4);
        ctx.fillStyle = 'rgba(245,250,255,.24)'; ctx.fillRect(x, UST - 16, EN, BOY + 16);
        if (h) { const g = ctx.createLinearGradient(x, 0, x + EN, 0); g.addColorStop(0, '#6a1f9e'); g.addColorStop(0.35, '#a63fd6'); g.addColorStop(1, '#5a1789'); ctx.fillStyle = g; ctx.fillRect(x + 4, ALT - h, EN - 8, h); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 4, ALT - h, EN - 8, 5); }
        const bol = O.locked() ? 0 : O.difficulty === 'easy' ? kap || 0 : O.difficulty === 'medium' ? 2 : 0;
        for (let i = 1; i < bol; i++) line(x + 4, ALT - BOY * i / bol, x + 38, ALT - BOY * i / bol, '#fff', 2.5);
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, UST - 18); ctx.lineTo(x, ALT); ctx.lineTo(x + EN, ALT); ctx.lineTo(x + EN, UST - 18); ctx.stroke();
        line(x - 8, UST, x + EN + 8, UST, '#ffe9b8', 3); text(`${b + 1}. litre`, x + EN / 2, UST - 26, 22, '#fff3d6');
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + EN - 20, UST, 7, BOY - 30);
      }
      const im = O.guess ?? O.draft;
      if (im !== null) {
        const b = Math.min(2, Math.max(0, Math.ceil(im / 12) - 1)), y = ALT - BOY * (im / 12 - b), x = SX(b);
        if (O.locked()) { ctx.fillStyle = 'rgba(196,120,232,.35)'; for (let i = 0; i < b; i++) ctx.fillRect(SX(i) + 4, UST, EN - 8, BOY); ctx.fillRect(x + 4, y, EN - 8, ALT - y); }
        ctx.setLineDash([10, 6]); line(x - 14, y, x + EN + 14, y, '#ffcf53', 5); ctx.setLineDash([]); O.poly([[x - 14, y], [x - 34, y - 12], [x - 34, y + 12]], '#ffcf53');
      }
      if (kap) { O.box(250, 548, 460, 48, 'rgba(60,26,40,.85)'); text(`${kez} × 1/${kap} L = ${yaz(kez, kap)}`, 480, 582, 25, '#ffe6c0', 'center', true); }
      if (O.complete) { O.box(330, 455, 300, 44, '#2f7a45'); text(`✓ ${recete(d)}`, 480, 485, 22); }
    },
    tahminSurukle({ x, y }) { const b = Math.max(0, Math.min(2, Math.round((x - EN / 2 - SX(0)) / 200))); O.setDraft(Math.round(12 * (b + Math.max(0, Math.min(1, (ALT - y) / BOY))))); },
    sina: {
      coz() { kap = O.d.kap.find((k) => (O.d.n * k) % O.d.d === 0); kez = O.d.n * kap / O.d.d; }, yanlis() { this.coz(); kez += 1; }, eksik() { kap = null; kez = 0; },
    },
  };
};


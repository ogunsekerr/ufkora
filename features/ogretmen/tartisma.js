/* Sınıf Tartışması ekranı: ilk oy → tartış → son oy → çözüm. Çözüm yalnız öğretmen düğmeye basınca açılır.
   Puan ve notlar bu bilgisayarda kalır, hiçbir yere gönderilmez. */
(() => {
  'use strict';
  const S = window.UfkoraTartisma, alan = document.getElementById('alan'), YER = 'ufkora-tartisma-v1';
  const ADIM = ['İlk oy', 'Tartış', 'Son oy', 'Çözüm'], TAKIM = ['Mavi takım', 'Sarı takım'];
  const el = (ad, oz, ...ic) => { const e = document.createElement(ad); for (const [k, v] of Object.entries(oz || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); } e.append(...ic.flat().filter((x) => x != null && x !== false)); return e; };
  let kayit = { tur: {}, not: {} };
  try { kayit = { ...kayit, ...JSON.parse(localStorage.getItem(YER) || '{}') }; } catch { /* bozuk kayıt: baştan */ }
  const yaz = () => { try { localStorage.setItem(YER, JSON.stringify(kayit)); } catch { /* depolama kapalı: ekranda sürer */ } };
  const puan = [0, 0];
  let s = null, q = null, faz = 0, oy = [[null, null], [null, null]], gerekce = [0, 0];

  function liste(odak) {
    s = null; document.body.classList.remove('t-acik'); history.replaceState(null, '', location.pathname);
    const grup = (ad, tur) => el('section', { class: 't-grup' }, el('h2', {}, ad), el('div', { class: 't-liste' }, S.filter((x) => x.tur === tur).map((x) => el('button', { type: 'button', 'data-id': x.id, onclick: () => ac(x) }, el('b', {}, x.ad), el('span', {}, x.konu), el('span', {}, `5. sınıf · ${x.kod}`)))));
    alan.replaceChildren(grup('Bir iddiayı tartışın', 'iddia'), grup('Bir karar verin', 'karar'));
    if (odak) alan.querySelector(`[data-id="${odak}"]`)?.focus();
  }
  function ac(x) { s = x; document.body.classList.add('t-acik'); history.replaceState(null, '', `#${x.id}`); yeni(); scrollTo(0, 0); }
  function yeni() {
    const t = kayit.tur[s.id] || 0; kayit.tur[s.id] = t + 1; yaz();
    q = s.uret(t); faz = 0; oy = [[null, null], [null, null]]; gerekce = [0, 0]; ciz(); alan.querySelector('h3').focus({ preventScroll: true });
  }
  function ilerle() {
    if (faz === 1) oy[1] = [...oy[0]];
    faz++;
    if (faz === 3) oy[1].forEach((o, i) => { if (o === q.dogru) puan[i]++; });
    ciz(); alan.querySelector('.t-alt .koyu').focus({ preventScroll: true });
  }
  const oylar = () => oy[faz < 2 ? 0 : 1];
  function takim(i) {
    const acik = faz === 0 || faz === 2, o = oylar()[i], ilk = oy[0][i];
    const not = faz === 2 ? `İlk oyunuz: ${q.secenek[ilk]}. Değiştirebilirsiniz.`
      : faz === 3 ? `${o === q.dogru ? '✓ Doğru, +1 puan.' : '✗ Tutmadı.'}${ilk !== o ? ` Fikir değişti: ${q.secenek[ilk]} → ${q.secenek[o]}.` : ''}` : '';
    return el('section', { class: 't-takim', 'aria-label': TAKIM[i] },
      el('header', {}, el('h4', {}, TAKIM[i]), el('b', {}, `${puan[i]} puan`)),
      el('div', { class: 't-oylar' }, q.secenek.map((ad, k) => el('button', { type: 'button', 'data-oy': `${i}-${k}`, 'aria-pressed': String(o === k), disabled: !acik, onclick: () => { oylar()[i] = k; ciz(); alan.querySelector(`[data-oy="${i}-${k}"]`).focus({ preventScroll: true }); } }, ad))),
      el('div', { class: 't-durum' }, el('p', {}, not), faz > 0 && el('button', { type: 'button', class: 'dugme kucuk', 'data-g': i, disabled: gerekce[i] > 0, onclick: () => { gerekce[i] = 1; puan[i]++; ciz(); } }, gerekce[i] ? 'Gerekçe puanı verildi' : 'Gerekçeye +1')));
  }
  function ciz() {
    const g = q.gorsel ? q.gorsel(faz === 3) : '', sahne = g && el('div', {});
    if (sahne) sahne.innerHTML = g; // yalnız tartisma-sorulari.js çizimleri
    const hazir = oylar().every((x) => x != null);
    const not = el('textarea', { 'aria-label': 'Öğretmen notu', placeholder: 'Örneğin: hangi gerekçe sınıfı ikna etti?', oninput: (e) => { kayit.not[s.id] = e.target.value; yaz(); } }); not.value = kayit.not[s.id] || '';
    const acik = alan.querySelector('.t-not')?.open;
    alan.replaceChildren(...[
      el('div', { class: 't-ust' }, el('h2', {}, s.ad), el('ol', { class: 't-adim' }, ADIM.map((a, i) => el('li', { 'aria-current': i === faz ? 'step' : null }, a)))),
      el('div', { class: `t-soru${sahne ? ' gorselli' : ''}` }, el('h3', { tabindex: '-1' }, q.soru), sahne),
      faz === 1 && el('p', { class: 't-tartis', role: 'status' }, q.tartis),
      faz === 3 && el('p', { class: 't-cozum', role: 'status' }, el('b', {}, q.secenek[q.dogru]), q.cozum),
      el('div', { class: 't-takimlar' }, takim(0), takim(1)),
      el('div', { class: 't-alt' },
        el('button', { type: 'button', class: 'dugme koyu', disabled: !hazir, onclick: faz === 3 ? yeni : ilerle }, ['Oyları kilitle, tartış', 'Yeniden oyla', 'Çözümü aç', 'Yeni soru'][faz]),
        !hazir && el('p', { class: 'soluk' }, 'Önce iki takım da oy versin.'),
        faz < 3 && el('button', { type: 'button', class: 'dugme sag', onclick: yeni }, 'Soruyu değiştir'),
        el('button', { type: 'button', class: `dugme${faz === 3 ? ' sag' : ''}`, onclick: () => liste(s.id) }, 'Listeye dön')),
      el('details', { class: 't-not', open: acik }, el('summary', {}, 'Öğretmen notu'), el('p', { class: 'soluk' }, 'Yalnız bu bilgisayarda durur. Öğrenci adı yazmayın.'), not)].filter(Boolean));
  }
  document.getElementById('tam').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {}));
  const x = S.find((y) => `#${y.id}` === location.hash); if (x) ac(x); else liste();
})();

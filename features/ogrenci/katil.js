/* katil.html: kod → numara → 4 rakamlı şifre → ödevler. Öğrenciden ad ve e-posta istenmez. */
(() => {
  'use strict';
  const { sor, el, dugme, form, gun } = window.UfkoraBag, O = window.UfkoraOgrenci, kartlar = window.UfkoraKartlar;
  const ana = document.querySelector('#icerik');
  const goster = (...ic) => { ana.replaceChildren(...ic.flat().filter(Boolean)); const i = ana.querySelector('input'); if (i) i.focus(); };
  const rakam = (n, oz) => ({ inputmode: 'numeric', autocomplete: 'off', required: true, maxlength: n, ...oz });

  function kodEkrani(kod, hata) {
    const f = form({}, async (v) => numaraEkrani(v.kod.replace(/\s/g, ''), await sor('sinifBak', { kod: v.kod })), el('label', { class: 'buyuk' }, 'Sınıf kodu', el('input', { name: 'kod', ...rakam(7), placeholder: '123 456', value: kod || null })), el('button', { class: 'dugme koyu' }, 'Devam et'));
    if (hata) f.querySelector('.form-hata').textContent = hata;
    goster(el('h1', {}, 'Sınıfına katıl'), el('p', {}, 'Öğretmeninin verdiği 6 rakamlı kodu yaz.'), f);
  }
  function numaraEkrani(kod, s) {
    goster(el('h1', {}, `${s.ad}: numaranı seç`), el('p', {}, s.katilim ? 'Sınıf listesindeki numarana bas.' : 'Yeni katılım kapalı. Daha önce katıldıysan numarana bas.'),
      el('div', { class: 'numara-sec' }, Array.from({ length: s.sayi }, (_, i) => i + 1).map((n) => { const dolu = s.dolu.includes(n); return dugme(String(n), () => sifreEkrani(kod, s, n, dolu), { class: `no${dolu ? ' dolu' : ''}`, disabled: !dolu && !s.katilim, 'aria-label': `${n} numara${dolu ? ', daha önce katılmış' : ''}` }); })),
      s.dolu.length > 0 && el('p', { class: 'soluk' }, 'Yeşil numaralar daha önce katıldı.'), dugme('Başka kod yaz', () => kodEkrani(), { class: 'baglanti' }));
  }
  function sifreEkrani(kod, s, no, dolu) {
    goster(el('h1', {}, `${s.ad}, ${no} numara`), el('p', {}, dolu ? 'Bu numara daha önce katıldı. Seninse 4 rakamlı şifreni yaz.' : '4 rakamlı bir şifre belirle ve unutma. Başka cihazda da bununla girersin.'),
      form({}, async (v) => { const r = await sor('katil', { kod, no, pin: v.pin }); O.tanit({ s: r.s, sinif: r.sinif, no: r.no }); history.replaceState(null, '', location.pathname); await sayfam(); },
        el('label', { class: 'buyuk' }, dolu ? 'Şifren' : 'Yeni şifren', el('input', { name: 'pin', ...rakam(4, { pattern: '[0-9]{4}', title: '4 rakam' }) })), el('button', { class: 'dugme koyu' }, dolu ? 'Gir' : 'Sınıfa katıl')),
      dolu && el('p', { class: 'soluk' }, 'Şifreni unuttuysan öğretmenin sıfırlayabilir.'), dugme('Numaram bu değil', () => numaraEkrani(kod, s), { class: 'baglanti' }));
  }
  const depo = () => { try { localStorage.setItem('ufkora-dene', '1'); localStorage.removeItem('ufkora-dene'); return true; } catch { return false; } };
  async function sayfam() {
    let d = await sor('ogrenciDurum');
    O.tanit({ s: d.s, sinif: d.sinif, no: d.no });
    if (O.bekleyenVar()) { await O.bosalt(); d = await sor('ogrenciDurum'); }
    const oynanan = [...new Set(d.sonuclar.map((x) => x.oyun))], bekleyen = d.odevler.filter((o) => !o.yapti).length;
    const oyunlar = Object.entries(kartlar).filter(([, k]) => !k.arac && (!d.duzey || k.sinif === d.duzey));
    const cik = dugme('Ben değilim, çık', async () => { try { await sor('ogrenciCikis'); O.unut(); kodEkrani(); } catch (h) { cik.textContent = h.message; } });
    goster(el('div', { class: 'kim' }, el('h1', {}, `${d.sinif}, ${d.no} numara`), cik), el('p', {}, bekleyen ? `${bekleyen} ödevin var. ${depo() ? 'Oyunu bitirince sonucun öğretmenine kendiliğinden gider.' : 'Oyunun sonunda çıkan kodu öğretmenine ver.'}` : d.odevler.length ? 'Bütün ödevlerini yaptın.' : 'Şu an ödevin yok. İstediğin oyunu oynayabilirsin.'),
      d.odevler.length > 0 && el('ul', { class: 'odevler' }, d.odevler.map((o) => { const k = kartlar[o.oyun];
        return el('li', {}, el('img', { src: k.gorsel, alt: '', width: 768, height: 512 }), el('div', {}, el('h3', {}, k.oyun), o.yapti ? el('p', { class: 'yapildi' }, '✓ Yaptın') : el('p', { class: 'soluk' }, o.gecti ? `Son günü geçti (${gun(o.son)}), yine de yapabilirsin` : o.son ? `Son gün ${gun(o.son)}` : 'Son gün yok')), el('a', { class: `dugme${o.yapti ? '' : ' koyu'}`, href: k.dosya }, o.yapti ? 'Yeniden oyna' : 'Oyna')); })),
      el('h2', {}, d.duzey ? `${d.duzey}. sınıf oyunları` : 'Bütün oyunlar'), oyunlar.length > 0 && el('ul', { class: 'sinif-listesi' }, oyunlar.map(([id, k]) => el('li', {}, el('div', {}, el('h3', {}, k.oyun), el('p', { class: 'soluk' }, `${k.sinif}. sınıf${oynanan.includes(id) ? ' · oynadın' : ''}`)), el('a', { class: 'dugme', href: k.dosya, 'aria-label': `${k.oyun} oyununu aç` }, 'Oyna')))),
      d.duzey && el('p', {}, el('a', { href: 'atolye.html' }, 'Öbür oyunlar'), ' da açık; onların sonucu öğretmenine gitmez.'));
  }
  async function basla() {
    const kod = new URLSearchParams(location.search).get('kod');
    // QR ile gelen her zaman katılma ekranını görür: ortak tablette önceki öğrenci açık kalmış olabilir.
    if (kod) { try { numaraEkrani(kod, await sor('sinifBak', { kod })); } catch (h) { kodEkrani(kod, h.message); } return; }
    try { await sayfam(); } catch (h) { if (h.durum === 401) O.birak(); kodEkrani(null, h.durum === 401 ? '' : h.message); }
  }
  basla();
})();

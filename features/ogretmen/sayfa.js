/* ogretmen.html ekranı: ders kartları ve sınıf sonuçları.
   Adresler: #kart/pide bir ders kartını, #sinif/<id> bir sınıfı açar; #sinif/ornek örnek sınıftır.
   Kullanıcının yazdığı her şey textContent ile basılır; HTML olarak yorumlanmaz. */
(() => {
  'use strict';
  const K = window.UfkoraKod, S = window.UfkoraSinif, kartlar = window.UfkoraKartlar;
  const $ = (s) => document.querySelector(s);
  // el('p', {class: 'x', onclick: fn}, 'metin', düğüm, ...)
  function el(ad, oz, ...ic) {
    const e = document.createElement(ad);
    for (const [k, v] of Object.entries(oz || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...ic.flat().filter((x) => x != null && x !== false));
    return e;
  }
  const dugme = (ad, is, oz) => el('button', { type: 'button', class: 'dugme', onclick: is, ...oz }, ad);
  const ORNEK_YAZI = 'Örnek sınıf, gerçek veri değil';
  const DURUM = [['bos', '–', 'Tahmin yok'], ['tuttu', '✓', 'Tuttu'], ['tutmadi', '✗', 'Tutmadı'], ['yanilgi', '!', 'Yanılgı']];

  let siniflar = S.oku(), ornek = S.ornek(), kayitli = true, bildirim = null;
  const secim = {}; // sınıf id -> {grup, bolum, sonGrup}
  const kaydet = () => { kayitli = S.yaz(siniflar); };
  const bul = (id) => (id === 'ornek' ? ornek : siniflar.find((s) => s.id === id));

  // ---- pencereler
  function pencere(sinif, basla) {
    const once = document.activeElement, d = el('dialog', { class: `pencere ${sinif}`, 'aria-labelledby': 'pencere-b' });
    const kapat = () => d.close();
    d.append(...basla(kapat));
    d.addEventListener('close', () => { d.remove(); if (!$('dialog.kart')) document.documentElement.classList.remove('kart-acik'); if (once && once.isConnected) once.focus({ preventScroll: true }); });
    d.addEventListener('click', (e) => { if (e.target === d) kapat(); });
    document.body.append(d);
    d.showModal();
    d.scrollTop = 0;
    return d;
  }

  // ---- ders kartları
  function dersKarti(id) {
    const k = kartlar[id], bolum = (ad, ic, sinif) => el('section', { class: sinif }, el('h3', {}, ad), Array.isArray(ic) ? el('ol', {}, ic.map((m) => el('li', {}, m))) : el('p', {}, ic));
    const d = pencere('kart', (kapat) => [
      el('header', {}, el('img', { src: k.gorsel, alt: '', width: 768, height: 512 }), el('div', {}, el('p', { class: 'sinif-adi' }, `${k.sinif}. sınıf ders kartı`), el('h2', { id: 'pencere-b', tabindex: '-1' }, k.oyun), el('p', {}, k.kazanim))),
      el('div', { class: 'dugmeler kart-dugme' }, el('a', { class: 'dugme koyu', href: k.dosya, target: '_blank', rel: 'noopener' }, 'Oyunu aç'), dugme('Yazdır', () => print()), dugme('Kapat', kapat, { class: 'dugme sag' })),
      el('div', { class: 'kart-govde' },
        bolum('Giriş sorusu', k.giris, 'one'), bolum('Dersin akışı', k.akis, 'genis'),
        bolum('Süre', k.sure), bolum('Hazırlık', k.hazirlik),
        bolum('Beklenen yanılgı', k.yanilgi), bolum(k.bakisAdi || 'Sınıfta neye bakılır', k.bakis),
        bolum('Kapanış sorusu', k.kapanis, 'one'), bolum('Beklenen cevap', k.cevap, 'genis'),
        el('section', { class: 'genis bolum-soru' }, el('h3', {}, 'Tahmin tutmadıysa sor'), el('dl', {}, k.bolumler.map((b) => el('div', {}, el('dt', {}, `${b.no}. ${b.ad}`.replace(/^(\d)\. \1\. /, '$1. ')), el('dd', {}, b.soru)))))),
      el('p', { class: 'kart-alt' }, 'ufkora.com/ogretmen.html'),
    ]);
    document.documentElement.classList.add('kart-acik');
    d.addEventListener('close', () => { if (location.hash === `#kart/${id}`) history.replaceState(null, '', acikSinif ? `#sinif/${acikSinif}` : '#hazirlik'); });
    d.querySelector('h2').focus({ preventScroll: true });
  }
  function oyunListesi() {
    const liste = [5, 6, 7].map((n) => {
      const hepsi = Object.entries(kartlar).filter(([, k]) => k.sinif === n);
      return el('section', { class: `sinif-grubu s${n}`, 'aria-labelledby': `s${n}` }, el('h3', { id: `s${n}`, class: 'sekme' }, `${n}. sınıf`),
        el('ul', {}, hepsi.map(([id, k]) => el('li', { class: 'oyun' }, el('img', { src: k.gorsel, alt: '', width: 768, height: 512, loading: 'lazy' }),
          el('div', {}, el('h4', {}, k.oyun), el('p', {}, k.kazanim), el('p', { class: 'soluk' }, k.sure.startsWith('Yaklaşık') ? '20 dk oyun, 10 dk konuşma' : `${k.ders} · 5 dk giriş, 25 dk oyun, 10 dk konuşma`)),
          el('div', { class: 'dugmeler' }, el('a', { class: 'dugme koyu', href: `#kart/${id}`, 'aria-label': `${k.oyun} ders kartını aç` }, 'Ders kartını aç'), el('a', { class: 'dugme', href: k.dosya, 'aria-label': `${k.oyun} oyununu aç` }, 'Oyunu aç'))))));
    });
    $('#oyunlar').replaceChildren(...liste);
  }

  // ---- sınıf listesi
  const saklama = () => el('p', { class: 'soluk saklama' }, kayitli ? 'Sınıflar ve sonuçlar yalnız bu bilgisayardaki bu tarayıcıda durur. Öğrenci adı yazılmaz; her öğrenciye bir kart numarası verirsin.' : 'Bu tarayıcı kayda izin vermiyor. Yazdıkların sayfayı kapatınca silinir.');
  function alanlar(s) {
    return [el('label', {}, 'Sınıfın adı', el('input', { name: 'ad', required: true, maxlength: S.AD_BOYU, placeholder: '6-A', autocomplete: 'off', value: s ? s.ad : null })),
      el('label', {}, 'Öğrenci sayısı', el('input', { name: 'sayi', type: 'number', inputmode: 'numeric', required: true, min: s ? Math.max(1, ...s.sonuclar.map((x) => x.kart)) : 1, max: S.EN_COK_KART, value: s ? s.sayi : 24 }))];
  }
  const formdan = (f) => { const ad = f.elements.ad.value.trim(), sayi = Number(f.elements.sayi.value); if (!ad) { f.elements.ad.value = ''; f.reportValidity(); return null; } return Number.isInteger(sayi) && sayi > 0 && sayi <= S.EN_COK_KART ? { ad, sayi } : null; };
  function listeCiz() {
    const yeni = el('form', { class: 'kagit yeni', onsubmit: (e) => {
      e.preventDefault();
      const a = formdan(e.target);
      if (!a) return;
      const s = { id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), ...a, sonuclar: [] };
      siniflar.push(s); kaydet(); location.hash = `sinif/${s.id}`;
    } }, el('h3', {}, 'Sınıf oluştur'), ...alanlar(), el('button', { class: 'dugme koyu' }, 'Sınıfı oluştur'));
    const satir = (s, adres) => { const n = new Set(s.sonuclar.map((x) => x.kart)).size, g = S.gruplar(s);
      return el('li', { class: s.ornek ? 'ornek' : null }, el('div', {}, el('h3', {}, s.ad, s.ornek && el('span', { class: 'rozet' }, ORNEK_YAZI)), el('p', { class: 'soluk' }, `${s.sayi} kart, ${n} kartın sonucu var`, g.length ? ` · ${[...new Set(g.map((x) => kartlar[x.oyun].oyun))].join(', ')}` : '')), el('a', { class: `dugme${s.ornek ? '' : ' koyu'}`, href: adres, 'aria-label': `${s.ad}${s.ornek ? ' örnek sınıfının' : ' sınıfının'} sonuçlarını aç` }, 'Sonuçları aç')); };
    return [el('h2', { id: 'siniflar-b', tabindex: '-1' }, 'Sınıf sonuçları'), el('p', { class: 'alt' }, 'Öğrenciler oyunu bitirince ekrandaki kodu okur. Sen kodu öğrencinin kart numarasına yazarsın.'),
      bildirim && el('p', { class: 'bilgi', role: 'status' }, bildirim),
      el('div', { class: 'iki' }, el('div', {}, el('ul', { class: 'sinif-listesi' }, siniflar.map((s) => satir(s, `#sinif/${s.id}`)), satir(ornek, '#sinif/ornek')), !siniflar.length && el('p', { class: 'soluk' }, 'Henüz sınıfın yok. Önce örnek sınıfa bakabilir ya da kendi sınıfını oluşturabilirsin.')), yeni), saklama()];
  }

  // ---- tek sınıf
  const kartListesi = (d) => `Kart ${d.join(', ')}`;
  const bolumAdi = (b) => (/^\d+\. /.test(b.ad) ? b.ad : `${b.no}. ${b.ad}`);
  const grupAdi = (g) => `${kartlar[g.oyun].oyun}, ${g.tur}. tur`;
  function sinifCiz(s) {
    const gr = S.gruplar(s), sec = secim[s.id] = secim[s.id] || {};
    const g = gr.find((x) => x.anahtar === sec.grup) || gr[0] || null;
    if (g) sec.grup = g.anahtar;
    const parca = [
      el('a', { class: 'geri', href: '#siniflar' }, '← Sınıflara dön'),
      s.ornek && el('p', { class: 'rozet buyuk' }, ORNEK_YAZI),
      el('div', { class: 'sinif-bas' }, el('div', {}, el('h2', { id: 'siniflar-b', tabindex: '-1' }, `${s.ad} sonuçları`), el('p', { class: 'soluk' }, `${s.sayi} kart, ${new Set(s.sonuclar.map((x) => x.kart)).size} kartın sonucu var`), el('p', { class: 'yalniz-baski' }, new Date().toLocaleDateString('tr-TR'))),
        el('div', { class: 'dugmeler' }, g && dugme('Özeti yazdır', () => print()), !s.ornek && dugme('Düzenle', () => duzenle(s)), !s.ornek && dugme('Sınıfı sil', () => sil(s), { class: 'dugme tehlike' }))),
      kodFormu(s, g, sec),
    ];
    if (!g) parca.push(el('div', { class: 'kagit bos-sinif' }, el('h3', {}, 'Henüz sonuç yok'), el('p', {}, 'Oyunun sonunda öğrencinin ekranında “Öğretmenine bu kodu ver” yazar. İlk kodu yukarıya yazınca tablo burada açılır.')));
    else {
      if (gr.length > 1) parca.push(el('div', { class: 'gruplar', role: 'group', 'aria-label': 'Gösterilen oyun' }, gr.map((x) => dugme(`${grupAdi(x)} (${x.satirlar.length} kart)`, () => { sec.grup = x.anahtar; sec.bolum = null; ciz(`[data-grup="${x.anahtar}"]`); }, { 'data-grup': x.anahtar, 'aria-pressed': String(x === g) }))));
      parca.push(...sonucCiz(s, g, sec, gr));
    }
    if (!s.ornek) parca.push(saklama());
    else parca.push(el('p', { class: 'soluk saklama' }, 'Buradaki sonuçlar uydurmadır. Ekleyip sildiklerin kaydedilmez, sayfayı yenileyince eski hâline döner.'));
    return parca;
  }

  function siradakiKart(s, oyun, tur, sonra) {
    const dolu = new Set(s.sonuclar.filter((x) => x.oyun === oyun && x.tur === tur).map((x) => x.kart));
    for (let i = 1; i <= s.sayi; i++) { const n = (sonra + i - 1) % s.sayi + 1; if (!dolu.has(n)) return n; }
    return null;
  }
  function kodFormu(s, g, sec) {
    const kart = sec.kart || (g ? siradakiKart(s, g.oyun, g.tur, 0) : 1) || 1;
    const durum = el('p', { class: `kod-durum ${sec.mesaj ? (sec.mesaj.hata ? 'hata' : 'tamam') : ''}`, id: 'kod-durum', role: 'status' }, sec.mesaj ? sec.mesaj.metin : '');
    if (sec.mesaj && sec.mesaj.geri) durum.append(' ', dugme('Geri al', () => { sec.mesaj.geri(); sec.mesaj = { metin: 'Geri alındı.' }; if (!s.ornek) kaydet(); ciz('#kod'); }, { class: 'dugme kucuk' }));
    return el('form', { class: 'kagit kod-form', novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      const f = e.target, n = Number(f.elements.kart.value), o = K.oku(f.elements.kod.value);
      sec.yazilan = f.elements.kod.value; sec.kart = f.elements.kart.value;
      const hata = (metin, alan) => { sec.mesaj = { hata: alan, metin }; ciz(alan === 'kart' ? '#kart-no' : '#kod', true); };
      if (!Number.isInteger(n) || n < 1 || n > s.sayi) return hata(`Kart numarası 1 ile ${s.sayi} arasında olmalı.`, 'kart');
      if (o.hata) return hata(o.hata, 'kod');
      const ayni = s.sonuclar.find((x) => x.kart !== n && x.kod === o.kod), eski = S.ekle(s, n, o), yeni = `${o.oyun}-${o.tur}`;
      if (!s.ornek) kaydet();
      const tahmin = o.durumlar.filter(Boolean).length, tuttu = o.durumlar.filter((x) => x === 1).length;
      if (sec.grup !== yeni) { sec.grup = yeni; }
      sec.bolum = null; sec.yazilan = ''; sec.kart = siradakiKart(s, o.oyun, o.tur, n) || n;
      sec.mesaj = { metin: `Kart ${n} yazıldı: ${grupAdi(o)}, ${tahmin} tahminden ${tuttu} tanesi tuttu.${eski ? ' Bu kartın önceki sonucu değişti.' : ''}${ayni ? ` Aynı kod kart ${ayni.kart} için de yazılmış; sonuçları aynıysa sorun yok.` : ''}`,
        geri: () => { S.cikar(s, n, o.oyun, o.tur); if (eski) S.ekle(s, n, eski); sec.kart = n; sec.grup = null; } };
      ciz('#kod');
    } }, el('label', {}, 'Kart', el('input', { id: 'kart-no', name: 'kart', type: 'number', inputmode: 'numeric', min: 1, max: s.sayi, value: kart, 'aria-describedby': 'kod-durum', 'aria-invalid': sec.mesaj && sec.mesaj.hata === 'kart' ? 'true' : null })),
    el('label', { class: 'kod-alani' }, 'Öğrencinin kodu', el('input', { id: 'kod', name: 'kod', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', enterkeyhint: 'done', maxlength: 24, placeholder: 'K7M 4RTA', value: sec.yazilan || null, 'aria-describedby': 'kod-durum', 'aria-invalid': sec.mesaj && sec.mesaj.hata === 'kod' ? 'true' : null })),
    el('button', { class: 'dugme koyu' }, 'Sonucu ekle'), durum,
    s.ornek && el('p', { class: 'soluk dene' }, 'Denemek için kart 10’a şu kodu yaz: ', el('b', {}, K.goster(K.yaz('pide', 1, [1, 1, 3, 1, 1, 3, 1])))));
  }

  function sonucCiz(s, g, sec, gr) {
    const o = S.ozet(g, s.sayi), b = o.bolumler.find((x) => x.no === sec.bolum) || o.enCok || o.bolumler[0], n = g.satirlar.length;
    const eksik = Array.from({ length: s.sayi }, (_, i) => i + 1).filter((x) => !g.satirlar.some((r) => r.kart === x));
    const e = o.enCok, y = o.yanilgilar[0];
    const baslik = !e ? 'Bütün tahminler tuttu' : o.cogu ? `Sınıfın çoğu burada yanıldı: ${bolumAdi(e)}` : `En çok yanılınan bölüm: ${bolumAdi(e)}`;
    const cubuk = (x) => el('span', { class: 'cubuk', 'aria-hidden': 'true' }, [['tuttu', x.tuttu], ['yanilgi', x.yanilgiSayisi], ['tutmadi', x.tutmadi - x.yanilgiSayisi]].filter((p) => p[1]).map(([c, v]) => el('i', { class: c, style: `flex-grow:${v}` })), x.bos ? el('i', { class: 'bos', style: `flex-grow:${x.bos}` }) : null);
    const satirYazi = (x) => (!x.tahmin ? 'Tahmin yok' : x.tutmadi ? `${x.tahmin} tahminden ${x.tutmadi} tanesi tutmadı` : 'Hepsi tuttu');
    const anahtar = el('p', { class: 'anahtar' }, [[1, 'Tuttu'], [3, 'Tutmadı, yanılgıya uyuyor'], [2, 'Tutmadı']].filter(([d]) => d !== 3 || o.bolumler.some((x) => x.yanilgi)).map(([d, ad]) => el('span', {}, el('i', { class: `isaret ${DURUM[d][0]}`, 'aria-hidden': 'true' }, DURUM[d][1]), ad)));
    const sorular = el('section', { class: 'sor', 'aria-labelledby': 'sor-b', id: 'sor' }, el('h3', { id: 'sor-b' }, 'Derste sor'),
      el('p', { class: 'nereden' }, `${bolumAdi(b)} · ${satirYazi(b)}`), el('p', { class: 'soru' }, b.soru),
      b.kartlar.length ? el('p', { class: 'kimler' }, `Tutmayan: ${kartListesi(b.kartlar).toLocaleLowerCase('tr')}`) : null,
      el('p', {}, el('a', { href: `#kart/${g.oyun}` }, 'Dersin tamamı için ders kartını aç')));
    return [
      el('div', { class: 'ozet-bas' }, el('h3', {}, baslik), el('p', {}, `${grupAdi(g)} · ${n} kart${e ? ` · Bu bölümde ${e.tahmin} tahminden ${e.tutmadi} tanesi tutmadı.` : ''}`)),
      el('div', { class: 'iki sonuc-iki' },
        el('section', { class: 'kagit', 'aria-labelledby': 'bolum-b' }, el('h3', { id: 'bolum-b' }, 'Bölüm bölüm'), el('p', { class: 'soluk ekran' }, 'Bir bölüme basınca sorusu yanda çıkar.'),
          el('ul', { class: 'bolumler' }, o.bolumler.map((x) => el('li', {}, el('button', { type: 'button', 'data-bolum': x.no, 'aria-pressed': String(x === b), onclick: () => { sec.bolum = x.no; ciz(`[data-bolum="${x.no}"]`); } }, el('b', {}, bolumAdi(x)), el('span', { class: 'sayi' }, satirYazi(x)), cubuk(x))))), anahtar),
        el('div', { class: 'yan' }, sorular,
          el('section', { class: 'kagit yanilgi-kutu', 'aria-labelledby': 'yan-b' }, el('h3', { id: 'yan-b' }, 'Yaygın yanılgı'),
            y ? [el('p', { class: 'yan-ad' }, y.ad), el('p', {}, `${y.kartlar.length} kartta görüldü: ${kartListesi(y.kartlar).toLocaleLowerCase('tr')}. ${y.acik}`), el('p', { class: 'yan-soru' }, y.soru), el('p', { class: 'soluk' }, 'İşaret, tahminin bu yanılgının vereceği cevapla aynı olduğunu gösterir. Nedenini öğrenciden dinle.')]
              : o.bolumler.some((x) => x.yanilgi) ? el('p', {}, 'Karttaki yanılgıya uyan tahmin yok.') : [el('p', {}, 'Bu oyunda tahminden yanılgı çıkarılamaz. Kartta beklenen yanılgı:'), el('p', {}, o.kart.yanilgi)]))),
      el('section', { class: 'kagit tablo-kutu', 'aria-labelledby': 'tablo-b' }, el('h3', { id: 'tablo-b' }, 'Kart kart sonuçlar'), s.ornek && el('p', { class: 'rozet ekran' }, ORNEK_YAZI),
        el('div', { class: 'kaydir', tabindex: '0', role: 'region', 'aria-label': 'Kart kart sonuç tablosu' }, el('table', {}, el('thead', {}, s.ornek && el('tr', { class: 'yalniz-baski' }, el('td', { colspan: o.bolumler.length + 2 }, ORNEK_YAZI)), el('tr', {}, el('th', { scope: 'col' }, 'Kart'), o.bolumler.map((x) => el('th', { scope: 'col', class: x === e ? 'en' : null }, bolumAdi(x))), el('th', { scope: 'col' }, 'Tutan'), el('td', { class: 'ekran' }))),
          el('tbody', {}, g.satirlar.map((r) => el('tr', {}, el('th', { scope: 'row' }, String(r.kart)), r.durumlar.map((d) => el('td', {}, el('span', { class: `hucre ${DURUM[d][0]}` }, el('i', { 'aria-hidden': 'true' }, DURUM[d][1]), ` ${DURUM[d][2]}`))), el('td', {}, `${r.durumlar.filter((d) => d === 1).length} / ${r.durumlar.filter(Boolean).length}`),
            el('td', { class: 'ekran' }, dugme('Sil', () => { const x = { ...r }; S.cikar(s, r.kart, r.oyun, r.tur); if (!s.ornek) kaydet(); sec.mesaj = { metin: `Kart ${r.kart} sonucu silindi.`, geri: () => { S.ekle(s, x.kart, x); sec.grup = g.anahtar; } }; ciz('#kod-durum button'); }, { class: 'dugme kucuk', 'aria-label': `Kart ${r.kart} sonucunu sil` }))))))),
        eksik.length ? el('p', { class: 'soluk' }, `Bu oyunda sonucu olmayan: ${kartListesi(eksik).toLocaleLowerCase('tr')}.`) : null,
        gr.some((x) => x !== g && x.oyun === g.oyun) ? el('p', { class: 'soluk' }, 'Aynı oyunun farklı turlarında sayılar farklıdır; bu yüzden turlar ayrı gösterilir.') : null),
    ];
  }

  function sil(s) {
    pencere('kucuk-pencere', (kapat) => [el('h2', { id: 'pencere-b' }, `${s.ad} silinsin mi?`), el('p', {}, `Sınıf ve ${s.sonuclar.length} sonuç bu tarayıcıdan silinir. Geri alınamaz.`),
      el('div', { class: 'dugmeler' }, dugme('Vazgeç', kapat, { autofocus: true }), dugme('Evet, sil', () => { kapat(); siniflar = siniflar.filter((x) => x.id !== s.id); kaydet(); bildirim = `${s.ad} silindi.`; location.hash = 'siniflar'; }, { class: 'dugme tehlike dolu' }))]);
  }
  function duzenle(s) {
    pencere('kucuk-pencere', (kapat) => [el('h2', { id: 'pencere-b' }, 'Sınıfı düzenle'), el('form', { class: 'yeni', onsubmit: (e) => { e.preventDefault(); const a = formdan(e.target); if (!a) return; Object.assign(s, a); kaydet(); kapat(); ciz(); } }, ...alanlar(s), el('div', { class: 'dugmeler' }, dugme('Vazgeç', kapat), el('button', { class: 'dugme koyu' }, 'Kaydet')))]);
  }

  // ---- çizim ve adres
  const adres = () => { const m = location.hash.match(/^#sinif\/([a-z0-9]+)$/); return m && bul(m[1]) ? m[1] : null; };
  let acikSinif = null;
  function ciz(odak, sec) {
    const s = acikSinif && bul(acikSinif);
    const kaydirma = $('.kaydir') && $('.kaydir').scrollLeft;
    $('#sinif-alani').replaceChildren(...(s ? sinifCiz(s) : listeCiz()).flat().filter(Boolean));
    document.documentElement.classList.toggle('sinif-acik', Boolean(s));
    if (kaydirma && $('.kaydir')) $('.kaydir').scrollLeft = kaydirma;
    if (odak && $(odak)) { $(odak).focus({ preventScroll: true }); if (sec) $(odak).select(); }
  }
  function git(ilk) {
    document.querySelectorAll('dialog').forEach((d) => d.close());
    const kart = location.hash.match(/^#kart\/([a-z]+)$/);
    if (kart && kartlar[kart[1]]) { if (ilk) ciz(); dersKarti(kart[1]); return; }
    const onceki = acikSinif, bilinmeyen = /^#sinif\//.test(location.hash) && !adres();
    if (/^#(sinif\/|siniflar)/.test(location.hash)) acikSinif = adres();
    if (bilinmeyen) bildirim = 'Bu sınıf bu tarayıcıda yok. Sınıflar yalnız oluşturuldukları tarayıcıda durur.';
    if (acikSinif && secim[acikSinif]) secim[acikSinif].mesaj = null;
    ciz();
    bildirim = null;
    if (/^#sinif/.test(location.hash) && (acikSinif || onceki || bilinmeyen || ilk)) { $('#siniflar').scrollIntoView(); $('#siniflar-b').focus({ preventScroll: true }); }
  }
  addEventListener('hashchange', () => git(false));
  // Başka sekmede yapılan değişiklik burada da görünür.
  addEventListener('storage', (e) => { if (e.key === S.ANAHTAR || e.key === null) { siniflar = S.oku(); if (acikSinif && !bul(acikSinif)) acikSinif = null; ciz(); } });

  $('#ornek-kod').textContent = K.goster(ornek.sonuclar[0].kod);
  oyunListesi();
  git(true);
})();

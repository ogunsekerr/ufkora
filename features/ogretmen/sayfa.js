/* ogretmen.html ekranı: hesap, sınıflar, davet, ödev, kazanım ve oyun sonuçları, ders kartları.
   Adresler: #kart/pide bir ders kartını, #sinif/<id> bir sınıfı açar; #sinif/ornek örnek sınıftır; #yenile/<anahtar> şifre yenilemedir.
   Hesap açmadan yalnız giriş ekranı görünür. Kullanıcının yazdığı her şey metin olarak basılır, HTML olarak yorumlanmaz. */
(() => {
  'use strict';
  const K = window.UfkoraKod, S = window.UfkoraSinif, kartlar = window.UfkoraKartlar, { sor, el, dugme, form, gun } = window.UfkoraBag;
  const $ = (s) => document.querySelector(s);
  const ORNEK_YAZI = 'Örnek sınıf, gerçek veri değil';
  const DURUM = [['bos', '–', 'Tahmin yok'], ['tuttu', '✓', 'Tuttu'], ['tutmadi', '✗', 'Tutmadı'], ['yanilgi', '!', 'Yanılgı']];
  const RENK = [['yesil', '0–2 hata'], ['sari', '3 hata'], ['turuncu', '4–5 hata'], ['kirmizi', '6 ve üzeri hata']], DUZEYLER = [5, 6, 7, 8];
  const oyunlari = (n) => Object.entries(kartlar).filter(([, k]) => k.sinif === n);

  const ornek = S.ornek(), secim = {}; // secim: sınıf id -> {sekme, grup, bolum}
  let ben = null, siniflar = [], ham = '', bildirim = null, acikSinif = null;
  const bul = (id) => (id === 'ornek' ? ornek : siniflar.find((s) => s.id === id));
  const noListesi = (d) => `${d.join(', ')} numara`;

  // Bütün sınıf verisi tek istekte gelir. Değişmediyse ekran yeniden çizilmez.
  async function yukle() {
    const d = await sor('durum'), yeni = JSON.stringify(d);
    if (yeni === ham) return false;
    if (ben && ben.eposta !== d.ogretmen.eposta) { location.reload(); return false; } // başka sekmede hesap değişti
    ham = yeni; ben = d.ogretmen; siniflar = d.siniflar.map(S.coz);
    return true;
  }
  const KAPANDI = 'Oturumun kapandı, yeniden giriş yap.';
  async function yap(islem, veri) {
    let r;
    try { r = await sor(islem, veri); } catch (h) { if (h.durum === 401) disari(KAPANDI); throw h; }
    // İşlem kaydedildi; yalnız listenin yenilenmesi aksarsa "olmadı" denmez, yoksa öğretmen aynı işi iki kez yapar.
    try { await yukle(); } catch (h) { if (h.durum === 401) disari(KAPANDI); else bildir('Kaydedildi ama liste yenilenemedi. Sayfayı yenile.', true); }
    return r;
  }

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
  function onay(baslik, metin, evet, islem, veri, sonra) {
    pencere('kucuk-pencere', (kapat) => [el('h2', { id: 'pencere-b' }, baslik),
      form({}, async () => { await yap(islem, veri); kapat(); if (sonra) sonra(); else ciz('#siniflar-b'); }, el('p', {}, metin), el('div', { class: 'dugmeler' }, dugme('Vazgeç', kapat, { autofocus: true }), el('button', { class: 'dugme tehlike dolu' }, evet)))]);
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
    const acik = acikSinif && bul(acikSinif), benim = new Set((acik ? [acik] : siniflar).map((s) => s.duzey).filter(Boolean));
    // Sınıf açıkken o sınıfın, listedeyken öğretmenin sınıflarının düzeyleri; henüz sınıf yoksa hepsi.
    const liste = DUZEYLER.filter((n) => (benim.size ? benim.has(n) : oyunlari(n).length)).map((n) => {
      const hepsi = oyunlari(n);
      return el('section', { class: `sinif-grubu s${n}`, 'aria-labelledby': `s${n}` }, el('h3', { id: `s${n}`, class: 'sekme' }, `${n}. sınıf`),
        !hepsi.length ? el('p', { class: 'soluk' }, `${n}. sınıf için henüz oyun yok.`) : el('ul', {}, hepsi.map(([id, k]) => el('li', { class: 'oyun' }, el('img', { src: k.gorsel, alt: '', width: 768, height: 512, loading: 'lazy' }),
          el('div', {}, el('h4', {}, k.oyun), el('p', {}, k.kazanim), el('p', { class: 'soluk' }, k.sure.startsWith('Yaklaşık') ? '20 dk oyun, 10 dk konuşma' : `${k.ders} · 5 dk giriş, 25 dk oyun, 10 dk konuşma`)),
          el('div', { class: 'dugmeler' }, el('a', { class: 'dugme koyu', href: `#kart/${id}`, 'aria-label': `${k.oyun} ders kartını aç` }, 'Ders kartını aç'), el('a', { class: 'dugme', href: k.dosya, 'aria-label': `${k.oyun} oyununu aç` }, 'Oyunu aç'))))));
    });
    $('#oyunlar').replaceChildren(...liste);
    document.querySelectorAll('#araclar [data-duzey]').forEach((x) => { x.hidden = benim.size > 0 && !benim.has(Number(x.dataset.duzey)); });
  }

  // ---- hesap
  const alan = (ad, oz, not) => el('label', {}, ad, el('input', { required: true, ...oz }), not && el('small', {}, not));
  const gonder = (ad) => el('button', { class: 'dugme koyu' }, ad);
  function girisCiz(tur) {
    const yenile = location.hash.match(/^#yenile\/([\w-]+)$/);
    const baska = (t, ad) => dugme(ad, () => girisCiz(t), { class: 'baglanti' });
    const eposta = () => alan('E-posta', { name: 'eposta', type: 'email', autocomplete: 'email', maxlength: 200 });
    const sifre = (yeni) => alan(yeni ? 'Şifre belirle' : 'Şifre', { name: 'sifre', type: 'password', autocomplete: yeni ? 'new-password' : 'current-password', minlength: yeni ? 8 : null, maxlength: 200 }, yeni && 'En az 8 karakter');
    const gir = (islem) => async (v) => { await sor(islem, { ...v, kalsin: Boolean(v.kalsin) }); haberVer(); await girildi(); };
    const kalsin = () => el('label', { class: 'kutucuk' }, el('input', { type: 'checkbox', name: 'kalsin' }), el('span', {}, 'Bu bilgisayarda açık kalsın', el('small', {}, 'Okulun ortak bilgisayarında işaretleme.')));
    const EKRAN = {
      yenile: () => [el('h2', {}, 'Yeni şifre belirle'), form({ class: 'yeni' }, async (v) => { await sor('sifreYenile', { ...v, anahtar: yenile[1] }); haberVer(); await girildi(); }, sifre(true), gonder('Şifreyi kaydet')), el('p', { class: 'alt-bag' }, dugme('Yeni bağlantı iste', () => { history.replaceState(null, '', location.pathname); girisCiz('unuttum'); }, { class: 'baglanti' }))],
      giris: () => [el('h2', {}, 'Giriş yap'), form({ class: 'yeni' }, gir('giris'), eposta(), sifre(false), kalsin(), gonder('Giriş yap')), el('p', { class: 'alt-bag' }, baska('unuttum', 'Şifremi unuttum'), baska('kayit', 'Hesabım yok, kayıt ol'))],
      unuttum: () => [el('h2', {}, 'Şifreni yenile'), form({ class: 'yeni' }, async (v, f) => { await sor('sifreIste', v); f.replaceWith(el('p', { role: 'status' }, 'Bu adresle bir hesap varsa bağlantı gönderdik. E-postanı aç; bağlantı bir saat geçerli.')); }, eposta(), gonder('Bağlantı gönder')), el('p', { class: 'alt-bag' }, baska('giris', 'Girişe dön'))],
      kayit: () => [el('h2', {}, 'Ücretsiz öğretmen hesabı aç'), form({ class: 'yeni' }, gir('kayit'), alan('Adın ve soyadın', { name: 'ad', autocomplete: 'name', minlength: 2, maxlength: 80 }), alan('Okulun (isteğe bağlı)', { name: 'okul', autocomplete: 'organization', maxlength: 120, required: false }), eposta(), sifre(true), kalsin(), gonder('Kayıt ol')), el('p', { class: 'soluk' }, 'Hangi bilgileri sakladığımızı ', el('a', { href: 'gizlilik.html' }, 'Gizlilik ve KVKK'), ' sayfasında okuyabilirsin.'), el('p', { class: 'alt-bag' }, baska('giris', 'Hesabım var, giriş yap'))],
    };
    $('#giris').replaceChildren(...EKRAN[tur || (yenile ? 'yenile' : 'kayit')]());
    if (tur) $('#giris input').focus();
  }
  function hesap() {
    pencere('kucuk-pencere', (kapat) => [el('h2', { id: 'pencere-b' }, 'Hesabım'), el('p', {}, el('b', {}, ben.ad), ben.okul && ` · ${ben.okul}`), el('p', { class: 'soluk' }, ben.eposta),
      el('details', {}, el('summary', {}, 'Hesabımı sil'), form({ class: 'yeni' }, async (v) => { await sor('hesapSil', v); haberVer(); disari(); }, el('p', {}, 'Hesabın, bütün sınıfların ve sonuçlar kalıcı olarak silinir.'), alan('Şifren', { name: 'sifre', type: 'password', autocomplete: 'current-password' }), el('button', { class: 'dugme tehlike dolu' }, 'Kalıcı olarak sil'))),
      el('div', { class: 'dugmeler' }, dugme('Kapat', kapat))]);
  }
  // Kapı: hesap yoksa öğretmen bölümleri hiç çizilmez.
  function ekran(cikti) {
    $('#main-nav').classList.remove('open'); $('.menu-toggle').setAttribute('aria-expanded', 'false');
    document.querySelectorAll('dialog').forEach((d) => d.close());
    document.documentElement.classList.toggle('iceride', Boolean(ben));
    document.documentElement.classList.remove('sinif-acik', 'bekliyor');
    $('#icerik').hidden = !ben; $('#ic-menu').hidden = !ben;
    if (ben) { $('#giris').replaceChildren(); $('#selam').textContent = `Merhaba ${ben.ad.split(' ')[0]}`; return; }
    $('#sinif-alani').replaceChildren(); $('#oyunlar').replaceChildren();
    girisCiz(cikti || /^#(giris$|sinif|kart)/.test(location.hash) ? 'giris' : null);
  }
  // Çıkış ya da hesap değişikliği öbür sekmelerdeki sınıfları da hemen kapatır; geri tuşu eski ekranı göstermez.
  const HABER = 'ufkora-ogretmen-oturum';
  function haberVer() { try { localStorage.setItem(HABER, String(Date.now())); } catch { /* depolama kapalı */ } }
  addEventListener('storage', (e) => { if (e.key === HABER) location.reload(); });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  function disari(neden) { ben = null; ham = ''; siniflar = []; acikSinif = null; history.replaceState(null, '', location.pathname); ekran(true); bildir(neden || ''); }
  async function girildi() { bildir(''); history.replaceState(null, '', /^#(sinif|kart)/.test(location.hash) ? location.hash : location.pathname); await iceri(); if (!location.hash) { scrollTo({ top: 0, behavior: 'instant' }); $('#siniflar-b').focus({ preventScroll: true }); } }
  async function iceri() { await yukle(); ekran(); git(true); }

  // ---- sınıf listesi
  const kodGoster = (k) => `${k.slice(0, 3)} ${k.slice(3)}`;
  const sinifAlanlari = (s) => [alan('Sınıfın adı', { name: 'ad', maxlength: S.AD_BOYU, placeholder: '6-A', autocomplete: 'off', value: s ? s.ad : null }), alan('Öğrenci sayısı', { name: 'sayi', type: 'number', inputmode: 'numeric', min: 1, max: S.EN_COK_KART, value: s ? s.sayi : 24 }),
    el('label', {}, 'Sınıf düzeyi', el('select', { name: 'duzey', required: true }, el('option', { value: '' }, 'Seç'), DUZEYLER.map((n) => el('option', { value: n, selected: Boolean(s && s.duzey === n) }, `${n}. sınıf`))), el('small', {}, 'Yalnız bu düzeyin oyunlarını görürsün.'))];
  const sayili = (v) => ({ ad: v.ad, sayi: Number(v.sayi), duzey: Number(v.duzey) });
  function listeCiz() {
    const yeni = form({ class: 'kagit yeni' }, async (v) => { const { id } = await yap('sinifAc', sayili(v)); secim[id] = { sekme: 'davet' }; location.hash = `sinif/${id}`; }, el('h3', {}, 'Sınıf aç'), ...sinifAlanlari(), gonder('Sınıfı aç'));
    const satir = (s) => el('li', {}, el('div', {}, el('h3', {}, s.ad, s.ornek && el('span', { class: 'rozet' }, ORNEK_YAZI)), el('p', { class: 'soluk' }, s.ornek ? 'Sonuçların nasıl görüneceğine bak.' : `${s.duzey ? `${s.duzey}. sınıf · ` : ''}${s.katilan.length} / ${s.sayi} öğrenci katıldı · ${s.odevler.length} ödev · katılım kodu ${kodGoster(s.kod)}`)),
      el('a', { class: `dugme${s.ornek ? '' : ' koyu'}`, href: `#sinif/${s.id}`, 'aria-label': `${s.ad}${s.ornek ? ' örnek sınıfını' : ' sınıfını'} aç` }, 'Aç'));
    return [el('h2', { id: 'siniflar-b', tabindex: '-1' }, 'Sınıflarım'), bildirim && el('p', { class: 'bilgi', role: 'status' }, bildirim),
      el('div', { class: 'iki' }, el('div', {}, !siniflar.length && el('p', { class: 'ilk-adim' }, 'Önce bir sınıf aç. Öğrencilerin QR kodla ya da 6 rakamlı kodla katılır.'), el('ul', { class: 'sinif-listesi' }, siniflar.map(satir), satir(ornek))), yeni)];
  }

  // ---- tek sınıf
  const bolumAdi = (b) => (/^\d+\. /.test(b.ad) ? b.ad : `${b.no}. ${b.ad}`);
  const grupAdi = (g) => `${kartlar[g.oyun].oyun}, ${g.tur}. tur`;
  function sinifCiz(s) {
    const sec = secim[s.id] = secim[s.id] || {}, sekmeler = [['kazanim', 'Rapor'], ['oyun', 'Oyun sonuçları'], ...(s.ornek ? [] : [['odev', 'Oyun gönder'], ['davet', 'Davet ve öğrenciler']])];
    if (!sec.sekme) sec.sekme = s.sonuclar.length ? 'kazanim' : 'davet';
    return [
      el('a', { class: 'geri', href: '#siniflar' }, '← Sınıflarıma dön'),
      s.ornek && el('p', { class: 'rozet buyuk' }, ORNEK_YAZI),
      el('div', { class: 'sinif-bas' }, el('div', {}, el('h2', { id: 'siniflar-b', tabindex: '-1' }, s.ad), el('p', { class: 'soluk' }, s.ornek ? `${s.sayi} öğrencilik uydurma bir sınıf` : `${s.duzey ? `${s.duzey}. sınıf · ` : ''}${s.katilan.length} / ${s.sayi} öğrenci katıldı`), el('p', { class: 'yalniz-baski' }, new Date().toLocaleDateString('tr-TR'))),
        el('div', { class: 'dugmeler' }, !s.ornek && dugme('QR kodu tahtada göster', () => tahta(s), { class: 'dugme koyu' }), ['kazanim', 'oyun'].includes(sec.sekme) && s.sonuclar.length > 0 && dugme('Yazdır', () => print()))),
      el('div', { class: 'gruplar sekmeler', role: 'group', 'aria-label': 'Sınıf bölümleri' }, sekmeler.map(([a, ad]) => dugme(ad, () => { sec.sekme = a; ciz(`[data-sekme="${a}"]`); }, { 'data-sekme': a, 'aria-pressed': String(sec.sekme === a) }))),
      ...{ kazanim: kazanimCiz, oyun: oyunCiz, odev: odevCiz, davet: davetCiz }[sec.sekme](s, sec),
    ];
  }
  const bos = (s) => el('div', { class: 'kagit bos-sinif' }, el('h3', {}, 'Henüz sonuç yok'), el('p', {}, 'Öğrencilerine oyun gönder ya da oyunu sınıfta açtır. Bir öğrenci oyunu bitirince sonucu kendiliğinden buraya düşer.'),
    el('div', { class: 'dugmeler' }, dugme('Oyun gönder', () => { secim[s.id].sekme = 'odev'; ciz('#odev-bas'); }, { class: 'dugme koyu' })));

  // ---- rapor: kazanım başına hata sayısı
  const hataEtiketi = (o) => (o.renk ? el('span', { class: `hata ${o.renk}` }, `${o.hata} hata`) : el('span', { class: 'soluk' }, 'Bilinmiyor'));
  function kazanimCiz(s) {
    const liste = S.kazanimlar(s);
    if (!liste.length) return [bos(s)];
    const nolar = [...new Set(liste.flatMap((z) => z.ogrenciler.map((o) => o.kart)))].sort((a, b) => a - b), sorular = liste.filter((z) => z.soru);
    return [
      el('section', { class: 'kagit tablo-kutu rapor', 'aria-labelledby': 'rapor-b' }, el('h3', { id: 'rapor-b' }, 'Öğrenci raporu'),
        el('p', { class: 'anahtar' }, RENK.map(([r, ad]) => el('span', {}, el('i', { class: `hata ${r}`, 'aria-hidden': 'true' }), ad))),
        el('div', { class: 'kaydir', tabindex: '0', role: 'region', 'aria-label': 'Öğrencilerin kazanım başına hata sayısı' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'No'), liste.map((z) => el('th', { scope: 'col' }, z.ad, el('small', {}, `${z.kod} · ${kartlar[z.oyun].oyun}`))))),
          el('tbody', {}, nolar.map((n) => el('tr', {}, el('th', { scope: 'row' }, String(n)), liste.map((z) => { const o = z.ogrenciler.find((x) => x.kart === n); return el('td', {}, o ? hataEtiketi(o) : el('span', { class: 'soluk' }, 'Oynamadı')); })))))),
        el('p', { class: 'soluk' }, 'Oyunu bitiren öğrenciler görünür. Hata, tutmayan tahmin ya da yanlış cevaptır; öğrencinin son oynadığı tur sayılır.')),
      sorular.length > 0 && el('section', { class: 'kagit rapor-soru', 'aria-labelledby': 'rs-b' }, el('h3', { id: 'rs-b' }, 'Derste sor'), el('ul', {}, sorular.map((z) => el('li', {}, el('b', {}, `${kartlar[z.oyun].oyun}: `), z.soru)))),
    ];
  }

  // ---- oyun sonuçları
  function oyunCiz(s, sec) {
    const gr = S.gruplar(s), g = gr.find((x) => x.anahtar === sec.grup) || gr[0] || null, parca = [];
    if (!g) parca.push(bos(s));
    else {
      sec.grup = g.anahtar;
      if (gr.length > 1) parca.push(el('div', { class: 'gruplar', role: 'group', 'aria-label': 'Gösterilen oyun' }, gr.map((x) => dugme(`${grupAdi(x)} (${x.satirlar.length} öğrenci)`, () => { sec.grup = x.anahtar; sec.bolum = null; ciz(`[data-grup="${x.anahtar}"]`); }, { 'data-grup': x.anahtar, 'aria-pressed': String(x === g) }))));
      parca.push(...sonucCiz(s, g, sec, gr));
    }
    if (!s.ornek) {
      parca.push(el('details', { class: 'kagit elle ekran' }, el('summary', {}, 'Katılmadan oynayan öğrencinin kodunu elle ekle'), form({ class: 'kod-form' }, async (v) => {
        const o = K.oku(v.kod);
        if (o.hata) throw new Error(o.hata);
        await yap('sonucYaz', { id: s.id, no: Number(v.no), kod: v.kod });
        sec.grup = `${o.oyun}-${o.tur}`; sec.bolum = null; ciz();
      }, alan('Numara', { name: 'no', type: 'number', inputmode: 'numeric', min: 1, max: s.sayi }), el('label', { class: 'kod-alani' }, 'Oyun sonundaki kod', el('input', { name: 'kod', required: true, autocomplete: 'off', spellcheck: 'false', maxlength: 24, placeholder: 'K7M 4RTA' })), gonder('Sonucu ekle'))));
    }
    return parca;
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
      b.kartlar.length ? el('p', { class: 'kimler' }, `Tutmayan: ${noListesi(b.kartlar)}`) : null,
      el('p', {}, el('a', { href: `#kart/${g.oyun}` }, 'Dersin tamamı için ders kartını aç')));
    return [
      el('div', { class: 'ozet-bas' }, el('h3', {}, baslik), el('p', {}, `${grupAdi(g)} · ${n} öğrenci${e ? ` · Bu bölümde ${e.tahmin} tahminden ${e.tutmadi} tanesi tutmadı.` : ''}`)),
      el('div', { class: 'iki sonuc-iki' },
        el('section', { class: 'kagit', 'aria-labelledby': 'bolum-b' }, el('h3', { id: 'bolum-b' }, 'Bölüm bölüm'), el('p', { class: 'soluk ekran' }, 'Bir bölüme basınca sorusu yanda çıkar.'),
          el('ul', { class: 'bolumler' }, o.bolumler.map((x) => el('li', {}, el('button', { type: 'button', 'data-bolum': x.no, 'aria-pressed': String(x === b), onclick: () => { sec.bolum = x.no; ciz(`[data-bolum="${x.no}"]`); } }, el('b', {}, bolumAdi(x)), el('span', { class: 'sayi' }, satirYazi(x)), cubuk(x))))), anahtar),
        el('div', { class: 'yan' }, sorular,
          el('section', { class: 'kagit yanilgi-kutu', 'aria-labelledby': 'yan-b' }, el('h3', { id: 'yan-b' }, 'Yaygın yanılgı'),
            y ? [el('p', { class: 'yan-ad' }, y.ad), el('p', {}, `${y.kartlar.length} öğrencide görüldü: ${noListesi(y.kartlar)}. ${y.acik}`), el('p', { class: 'yan-soru' }, y.soru), el('p', { class: 'soluk' }, 'İşaret, tahminin bu yanılgının vereceği cevapla aynı olduğunu gösterir. Nedenini öğrenciden dinle.')]
              : o.bolumler.some((x) => x.yanilgi) ? el('p', {}, 'Ders kartındaki yanılgıya uyan tahmin yok.') : [el('p', {}, 'Bu oyunda tahminden yanılgı çıkarılamaz. Ders kartında beklenen yanılgı:'), el('p', {}, o.kart.yanilgi)]))),
      el('section', { class: 'kagit tablo-kutu', 'aria-labelledby': 'tablo-b' }, el('h3', { id: 'tablo-b' }, 'Öğrenci öğrenci sonuçlar'), s.ornek && el('p', { class: 'rozet ekran' }, ORNEK_YAZI),
        el('div', { class: 'kaydir', tabindex: '0', role: 'region', 'aria-label': 'Öğrenci öğrenci sonuç tablosu' }, el('table', {}, el('thead', {}, s.ornek && el('tr', { class: 'yalniz-baski' }, el('td', { colspan: o.bolumler.length + 2 }, ORNEK_YAZI)), el('tr', {}, el('th', { scope: 'col' }, 'No'), o.bolumler.map((x) => el('th', { scope: 'col', class: x === e ? 'en' : null }, bolumAdi(x))), el('th', { scope: 'col' }, 'Tutan'), el('td', { class: 'ekran' }))),
          el('tbody', {}, g.satirlar.map((r) => el('tr', {}, el('th', { scope: 'row' }, String(r.kart)), r.durumlar.map((d) => el('td', {}, el('span', { class: `hucre ${DURUM[d][0]}` }, el('i', { 'aria-hidden': 'true' }, DURUM[d][1]), ` ${DURUM[d][2]}`))), el('td', {}, `${r.durumlar.filter((d) => d === 1).length} / ${r.durumlar.filter(Boolean).length}`),
            el('td', { class: 'ekran' }, !s.ornek && dugme('Sil', () => onay(`${r.kart} numaranın sonucu silinsin mi?`, `${grupAdi(g)} sonucu silinir.`, 'Evet, sil', 'sonucSil', { id: s.id, no: r.kart, oyun: r.oyun, tur: r.tur }), { class: 'dugme kucuk', 'aria-label': `${r.kart} numaranın sonucunu sil` }))))))),
        eksik.length ? el('p', { class: 'soluk' }, `Bu turda sonucu olmayan: ${noListesi(eksik)}.`) : null,
        gr.some((x) => x !== g && x.oyun === g.oyun) ? el('p', { class: 'soluk' }, 'Aynı oyunun farklı turlarında sayılar farklıdır; bu yüzden turlar ayrı gösterilir.') : null),
    ];
  }

  // ---- ödevler
  function odevCiz(s) {
    const bugun = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const hepsi = oyunlari(s.duzey).filter(([, k]) => !k.arac);
    const oyunlar = el('fieldset', { class: 'oyun-sec' }, el('legend', {}, `${s.duzey}. sınıf oyunları`), hepsi.map(([id, k]) => el('label', { class: 'kutucuk' }, el('input', { type: 'checkbox', name: 'oyun', value: id }), el('span', {}, k.oyun))));
    const kapali = (baslik, metin, ...ek) => el('div', { class: 'kagit' }, el('h3', { id: 'odev-bas', tabindex: '-1' }, baslik), el('p', {}, metin), ...ek);
    const satir = (o) => {
      const ad = kartlar[o.oyun].oyun, eksik = s.katilan.filter((n) => !o.yapan.includes(n));
      return el('li', {}, el('div', {}, el('h3', {}, ad), el('p', { class: 'soluk' }, o.son ? `Son gün ${gun(o.son)}` : 'Son gün yok'), el('p', {}, `${o.yapan.length} öğrenci yaptı${o.gec.length ? `, geç yapan: ${noListesi(o.gec)}` : ''}.`), eksik.length > 0 && el('p', {}, `Yapmayan: ${noListesi(eksik)}.`)),
        dugme('Sil', () => onay('Gönderilen oyun silinsin mi?', 'Oyun, öğrencilerin ödev listesinden kalkar. Öğrencilerin oyun sonuçları kalır.', 'Evet, sil', 'odevSil', { id: s.id, odev: o.id }), { class: 'dugme kucuk', 'aria-label': `${ad} ödevini sil` }));
    };
    return [el('div', { class: 'iki' }, s.odevler.length ? el('ul', { class: 'sinif-listesi' }, s.odevler.map(satir)) : el('p', { class: 'ilk-adim' }, 'Henüz oyun göndermedin. Gönderdiğin oyunlar, sınıfa katılan öğrencilerin sayfasında hemen görünür; evden de oynanabilir.'),
      !s.duzey ? kapali('Önce sınıfın düzeyini seç', 'Yalnız o düzeyin oyunları gelir.', el('div', { class: 'dugmeler' }, dugme('Düzeyi seç', () => duzenle(s), { class: 'dugme koyu' })))
      : !hepsi.length ? kapali(`${s.duzey}. sınıf için henüz oyun yok`, 'Eklendiğinde burada görünür.')
      : form({ class: 'kagit yeni' }, async (v, f) => { await yap('odevVer', { id: s.id, oyunlar: new FormData(f).getAll('oyun'), son: v.son || null }); ciz('#odev-bas'); }, el('h3', { id: 'odev-bas', tabindex: '-1' }, 'Öğrencilere oyun gönder'), el('p', { class: 'soluk' }, 'İstediğin kadar oyun seç.'), oyunlar, alan('Son gün (isteğe bağlı)', { name: 'son', type: 'date', min: bugun, required: false }), gonder('Seçilenleri gönder')))];
  }

  // ---- davet ve öğrenciler
  // Vercel önizlemesi korumalıdır: assets/site.js'in sakladığı ?paylas= anahtarı davete eklenir ki öğrenci Vercel girişine düşmesin.
  // Canlı adreste anahtar hiç okunmaz; davet yalnız /katil.html?kod=... olur.
  const paylas = (() => { try { return location.hostname.endsWith('.vercel.app') ? localStorage.getItem('ufkora-onizleme-paylas') || '' : ''; } catch { return ''; } })();
  const davetAdresi = (s) => `${location.origin}/katil.html?kod=${s.kod}${paylas && `&_vercel_share=${encodeURIComponent(paylas)}`}`;
  function qr(s) {
    const q = window.qrcode(0, 'M'), ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), yol = document.createElementNS(ns, 'path');
    q.addData(davetAdresi(s)); q.make();
    const n = q.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    for (const [k, v] of Object.entries({ viewBox: `0 0 ${n + 8} ${n + 8}`, class: 'qr', role: 'img', 'aria-label': `${s.ad} sınıfına katılma QR kodu`, 'shape-rendering': 'crispEdges' })) svg.setAttribute(k, v);
    yol.setAttribute('d', d); svg.append(yol);
    return svg;
  }
  function tahta(s) {
    pencere('tahta', (kapat) => [el('h2', { id: 'pencere-b' }, `${s.ad} sınıfına katıl`), el('div', { class: 'tahta-ic' }, qr(s), el('div', {}, el('p', {}, 'Kamerayla okut ya da bu adresi aç:'), el('p', { class: 'tahta-adres' }, `${location.host.replace(/^www\./, '')}/katil.html`), el('p', {}, 'Sınıf kodu'), el('p', { class: 'tahta-kod' }, kodGoster(s.kod)))), el('div', { class: 'dugmeler' }, dugme('Kapat', kapat))]);
  }
  function davetCiz(s) {
    const kopya = dugme('Bağlantıyı kopyala', async () => {
      let oldu = true;
      try { await navigator.clipboard.writeText(davetAdresi(s)); } catch { oldu = false; }
      kopya.textContent = oldu ? 'Kopyalandı' : 'Kopyalanamadı';
      setTimeout(() => { kopya.textContent = 'Bağlantıyı kopyala'; }, 2500);
    });
    const katilim = dugme(s.katilim ? 'Yeni katılımı kapat' : 'Katılımı aç', async () => { katilim.disabled = true; try { await yap('katilimAyarla', { id: s.id, acik: !s.katilim }); bildir(''); ciz(); } catch (h) { katilim.disabled = false; bildir(h.message, true); } });
    const kodDegis = dugme('Kodu değiştir', () => onay('Sınıf kodu değişsin mi?', 'Eski QR kod ve bağlantı çalışmaz. Katılmış öğrenciler sınıfta kalır.', 'Evet, değiştir', 'kodYenile', { id: s.id }));
    const numara = (n) => el('li', {}, s.katilan.includes(n) ? dugme(String(n), () => onay(`${n} numaranın şifresi sıfırlansın mı?`, 'Öğrenci sınıf koduyla yeniden girer ve yeni şifre belirler. Sonuçları silinmez.', 'Evet, sıfırla', 'numaraBosalt', { id: s.id, no: n }), { class: 'no dolu', 'aria-label': `${n} numara katıldı, şifresini sıfırla` }) : el('span', { class: 'no' }, String(n)));
    const sil = () => onay(`${s.ad} silinsin mi?`, `Sınıf, ödevler ve ${s.sonuclar.length} sonuç kalıcı olarak silinir.`, 'Evet, sil', 'sinifSil', { id: s.id }, () => { bildirim = `${s.ad} silindi.`; location.hash = 'siniflar'; });
    return [el('div', { class: 'iki davet-iki' },
      el('section', { class: 'kagit davet', 'aria-labelledby': 'davet-b' }, qr(s), el('div', {}, el('h3', { id: 'davet-b' }, 'Öğrencileri davet et'), el('p', {}, 'Sınıf kodu'), el('p', { class: 'davet-kod' }, kodGoster(s.kod)), el('p', { class: 'soluk' }, 'Uzaktaki öğrenciye bağlantıyı gönder. Öğrenci numarasını seçer ve 4 rakamlı bir şifre belirler; adı ve e-postası istenmez.'), !s.katilim && el('p', { class: 'bilgi' }, 'Yeni katılım kapalı. Katılmış öğrenciler girebilir.'), el('div', { class: 'dugmeler' }, kopya, katilim, kodDegis))),
      el('section', { class: 'kagit', 'aria-labelledby': 'ogr-b' }, el('h3', { id: 'ogr-b' }, 'Öğrenciler'), el('p', { class: 'soluk' }, 'Katılanlar yeşil. Şifresini unutan öğrencinin numarasına bas.'), el('ul', { class: 'numaralar' }, Array.from({ length: s.sayi }, (_, i) => numara(i + 1))), el('div', { class: 'dugmeler' }, dugme('Sınıfı düzenle', () => duzenle(s)), dugme('Sınıfı sil', sil, { class: 'dugme tehlike' }))))];
  }
  function duzenle(s) {
    pencere('kucuk-pencere', (kapat) => [el('h2', { id: 'pencere-b' }, 'Sınıfı düzenle'), form({ class: 'yeni' }, async (v) => { await yap('sinifDuzenle', { id: s.id, ...sayili(v) }); kapat(); ciz('#siniflar-b'); }, ...sinifAlanlari(s), el('div', { class: 'dugmeler' }, dugme('Vazgeç', kapat), gonder('Kaydet')))]);
  }

  // ---- çizim ve adres
  function bildir(m, goster) { const b = $('#uyari'); b.textContent = m; b.hidden = !m; if (m && goster) b.scrollIntoView({ block: 'center', behavior: 'instant' }); }
  const adres = () => { const m = location.hash.match(/^#sinif\/([a-z0-9]+)$/); return m && bul(m[1]) ? m[1] : null; };
  let kirli = false;
  function ciz(odak) {
    kirli = false;
    const s = acikSinif && bul(acikSinif), kaydirma = $('.kaydir') && $('.kaydir').scrollLeft;
    $('#sinif-alani').replaceChildren(...(s ? sinifCiz(s) : listeCiz()).flat().filter(Boolean));
    document.documentElement.classList.toggle('sinif-acik', Boolean(s));
    oyunListesi();
    if (kaydirma && $('.kaydir')) $('.kaydir').scrollLeft = kaydirma;
    if (odak && $(odak)) $(odak).focus({ preventScroll: true });
  }
  function git(ilk) {
    if (!ben) { if (/^#yenile\//.test(location.hash)) girisCiz(); else if (location.hash === '#giris') girisCiz('giris'); return; }
    if (/^#yenile\//.test(location.hash)) { location.reload(); return; }
    document.querySelectorAll('dialog').forEach((d) => d.close());
    const kart = location.hash.match(/^#kart\/([a-z]+)$/);
    if (kart && kartlar[kart[1]]) { if (ilk) ciz(); dersKarti(kart[1]); return; }
    const onceki = acikSinif, bilinmeyen = /^#sinif\//.test(location.hash) && !adres();
    if (/^#(sinif\/|siniflar)/.test(location.hash)) acikSinif = adres();
    if (bilinmeyen) bildirim = 'Bu sınıf senin hesabında yok.';
    ciz();
    bildirim = null;
    if (/^#sinif/.test(location.hash) && (acikSinif || onceki || bilinmeyen || ilk)) { $('#siniflar').scrollIntoView(); $('#siniflar-b').focus({ preventScroll: true }); }
  }
  addEventListener('hashchange', () => git(false));
  // Açık sayfa yarım dakikada bir yenilenir; öğretmen yazarken ya da pencere açıkken ekrana dokunulmaz.
  // Yarım kalmış form da (işaretlenmiş oyunlar gibi) korunur.
  $('#sinif-alani').addEventListener('input', () => { kirli = true; });
  const mesgul = () => kirli || document.hidden || !ben || $('dialog') || /^(INPUT|SELECT)$/.test(document.activeElement?.tagName);
  async function tazele() {
    if (mesgul()) return;
    try {
      const eski = ham;
      if (await yukle()) {
        if (mesgul()) { ham = eski; return; }
        const a = document.activeElement?.closest('[data-sekme],[data-grup],[data-bolum]'), d = a && Object.entries(a.dataset)[0];
        ciz(d && `[data-${d[0]}="${d[1]}"]`);
      }
      bildir('');
    } catch (h) { if (h.durum === 401) disari(KAPANDI); else bildir(h.message); }
  }
  setInterval(tazele, 30000);
  document.addEventListener('visibilitychange', tazele);
  $('#cikis').onclick = async () => { try { await sor('cikis'); haberVer(); disari(); } catch (h) { bildir(h.message); } };
  $('#hesap').onclick = hesap;

  // Şifre yenileme bağlantısı, bu tarayıcıda oturum açık olsa da yeni şifre formunu açar.
  if (/^#yenile\//.test(location.hash)) ekran();
  else iceri().catch((h) => { ekran(); if (h.durum !== 401) bildir(h.message); });
})();

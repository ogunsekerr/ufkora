/* Ufkora oyun parçaları: ilerleme kaydı, devam penceresi, oyun sonu, öğretmen kartı, tur sayıları.
   Oyun kabuğundan bağımsızdır; oyun-parcalari.css ile birlikte her oyunda çalışır.

   const kayit = UfkoraOyun.kayit('pide');  kayit.oku() / kayit.yaz(nesne) / kayit.sil()
   UfkoraOyun.devam({satir, devam: fn, bastan: fn})
   UfkoraOyun.bitis({yildiz, enCok, satirlar: [{ad, tahmin, gercek, tuttu, yildiz, not}], soru, tekrar: fn, siradaki: {ad, url}, atolye: url, ek: isteğe bağlı {ad, is} düğmesi, kod: isteğe bağlı sonuç kodu, hatalar: isteğe bağlı hata sayıları})
   const hata = UfkoraOyun.hata('pide', 8);  hata.ekle(tur, sıra) / hata.metin(tur) -> '0,2,…' / hata.sil()  (sıra 0'dan başlar)
   UfkoraOyun.kodSatiri('K7M4RTA', başlık) -> kod ve kopyalama düğmesi (kod yoksa null); kodun kendisi features/ogretmen/sonuc-kodu.js içinde üretilir
   UfkoraOyun.kart({oyun, kazanim, sure, hazirlik, giris, akis: [], yanilgi, bakis, kapanis, cevap})
   const r = UfkoraOyun.rng('pide', tur);  r() / r.tam(a, b) / r.sec(dizi) / r.karistir(dizi)
   Metin alanları düz metindir; HTML yorumlanmaz. */
(() => {
  'use strict';
  const ANAHTAR = 'ufkora-oyun-';
  const el = (ad, sinif, metin) => {
    const e = document.createElement(ad);
    if (sinif) e.className = sinif;
    if (metin != null) e.textContent = metin;
    return e;
  };

  // Kayıt yalnız bu tarayıcıda durur; depolama kapalıysa oyun kayıtsız sürer.
  const kayit = (id) => ({
    oku() {
      try {
        const k = JSON.parse(localStorage.getItem(ANAHTAR + id) || 'null');
        return k && k.v === 1 && k.veri && typeof k.veri === 'object' ? k.veri : null;
      } catch { return null; }
    },
    yaz(veri) {
      try { localStorage.setItem(ANAHTAR + id, JSON.stringify({ v: 1, veri })); return true; } catch { return false; }
    },
    sil() { try { localStorage.removeItem(ANAHTAR + id); } catch { /* depolama kapalı */ } },
  });

  // Aynı oyun ve tur her cihazda aynı sayıları verir; böylece sınıf aynı soruyu konuşur.
  function rng(id, tur) {
    let h = 2166136261;
    for (const c of `${id}#${tur}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const r = () => {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.tam = (a, b) => a + Math.floor(r() * (b - a + 1));
    r.sec = (d) => d[Math.floor(r() * d.length)];
    r.karistir = (d) => {
      const k = d.slice();
      for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; }
      return k;
    };
    return r;
  }

  let acik = null;
  function pencere({ sinif = '', baslik, govde, dugmeler, kapanir = false }) {
    kapat();
    const d = el('dialog', `uo-pencere ${sinif}`);
    const h = el('h2', '', baslik);
    h.id = 'uo-baslik';
    d.setAttribute('aria-labelledby', h.id);
    const alt = el('div', 'uo-dugmeler');
    dugmeler.forEach((b) => {
      const e = b.url ? el('a', b.ana ? 'uo-ana' : '', b.ad) : el('button', b.ana ? 'uo-ana' : '', b.ad);
      if (b.url) e.href = b.url;
      else { e.type = 'button'; e.onclick = () => { if (!b.kalsin) kapat(); if (b.is) b.is(); }; }
      alt.append(e);
    });
    d.append(h, ...govde, alt);
    d.addEventListener('cancel', (e) => { e.preventDefault(); if (kapanir) kapat(); });
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (kapanir) kapat(); } });
    document.body.append(d);
    acik = { d, once: document.activeElement };
    d.showModal();
    d.scrollTop = 0;
    const ilk = alt.querySelector('.uo-ana') || alt.firstElementChild;
    if (ilk) ilk.focus({ preventScroll: true });
    return d;
  }
  function kapat() {
    if (!acik) return;
    const { d, once } = acik;
    acik = null;
    d.close();
    d.remove();
    if (once && once.isConnected) once.focus({ preventScroll: true });
  }

  function devam(o) {
    pencere({
      baslik: 'Kaldığın yerden devam et',
      govde: [el('p', '', o.satir)],
      dugmeler: [{ ad: 'Devam et', ana: true, is: o.devam }, { ad: 'Baştan başla', is: o.bastan }],
    });
  }

  function yildizlar(n, max) {
    const s = el('span', 'uo-yildiz');
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', `${max} yıldızdan ${n}`);
    s.textContent = '★'.repeat(n) + '☆'.repeat(Math.max(0, max - n));
    return s;
  }

  // Tur içindeki hatalar, bölüm bölüm: tutmayan tahmin + yanlış cevap. Oyunun kaydından ayrı durur ki yarım bırakılan bölümdeki
  // hata sayfa yenilenince kaybolmasın. Öğretmenin raporu bunu kullanır; neyin hata sayıldığına her oyun kendisi karar verir.
  const hata = (id, adet) => {
    const k = kayit(`${id}-hata`);
    const al = (tur) => { const x = k.oku(); return x && x.tur === tur && Array.isArray(x.say) && x.say.length === adet ? x.say.map((n) => (Number.isInteger(n) && n > 0 ? Math.min(99, n) : 0)) : Array(adet).fill(0); };
    return {
      ekle(tur, sira, n = 1) { const say = al(tur); say[sira] = Math.min(99, say[sira] + n); k.yaz({ tur, say }); },
      metin: (tur) => al(tur).join(),
      sil: () => k.sil(),
    };
  };

  // Öğrencinin öğretmenine söyleyeceği sonuç kodu. Kod verilmezse satır hiç çıkmaz.
  let baglanti = null; // sınıf bağlantısı yüklenince çözülür; katılmamış öğrencide null
  function kodSatiri(kod, baslik = 'Öğretmenine bu kodu ver', hatalar = null) {
    if (!kod) return null;
    const yazi = kod.length > 7 ? `${kod.slice(0, 5)} ${kod.slice(5)}` : kod.length > 4 ? `${kod.slice(0, 3)} ${kod.slice(3)}` : kod;
    const kap = el('div', 'uo-kod'), k = el('output', '', yazi), b = el('button', '', 'Kopyala'), ad = el('span', '', baslik);
    ad.id = 'uo-kod-adi';
    k.setAttribute('aria-labelledby', ad.id);
    b.type = 'button';
    b.setAttribute('aria-label', 'Kodu kopyala');
    b.onclick = async () => {
      let oldu = false;
      try { await navigator.clipboard.writeText(yazi); oldu = true; } catch {
        const s = getSelection(), r = document.createRange();
        r.selectNodeContents(k); s.removeAllRanges(); s.addRange(r);
        try { oldu = document.execCommand('copy'); } catch { /* kod seçili kalır */ }
      }
      b.textContent = oldu ? 'Kopyalandı' : 'Kodu elle yaz';
      b.setAttribute('aria-label', oldu ? 'Kod kopyalandı' : 'Kopyalanamadı, kodu elle yaz');
      setTimeout(() => { b.textContent = 'Kopyala'; b.setAttribute('aria-label', 'Kodu kopyala'); }, 2500);
    };
    kap.append(ad, k, b);
    // Sınıfına katılmış öğrencide 7 karakterlik sonuç kodu kendiliğinden öğretmene gider (bulmaca kodları 10 karakterdir).
    if (kod.length === 7 && baglanti) baglanti.then(() => window.UfkoraOgrenci.gonder(kod, kap, hatalar), () => {});
    return kap;
  }

  function bitis(o) {
    const satirlar = o.satirlar || [];
    const tahminli = satirlar.filter((s) => typeof s.tuttu === 'boolean');
    const tutan = tahminli.filter((s) => s.tuttu).length;
    const ozet = el('div', 'uo-ozet');
    const y = el('p', 'uo-toplam');
    y.append(el('b', '', `★ ${o.yildiz}`), ` / ${o.enCok} yıldız`);
    ozet.append(y);
    if (tahminli.length) ozet.append(el('p', '', `${tahminli.length} tahminden ${tutan} tanesi tuttu.`));
    const govde = [ozet];
    const kod = kodSatiri(o.kod, undefined, o.hatalar);
    if (kod) govde.push(kod);
    if (satirlar.length) {
      const kap = el('div', 'uo-tablo');
      kap.tabIndex = 0;
      kap.setAttribute('role', 'region');
      kap.setAttribute('aria-label', 'Tahminlerin');
      const t = el('table');
      const bas = el('tr');
      ['Bölüm', 'Tahminin', 'Sonuç', ''].forEach((b) => { const th = el('th', '', b); th.scope = 'col'; bas.append(th); });
      bas.lastChild.setAttribute('aria-label', 'Tuttu mu');
      const thead = el('thead'); thead.append(bas);
      const tb = el('tbody');
      satirlar.forEach((s) => {
        const tr = el('tr');
        const ad = el('th', '', s.ad); ad.scope = 'row';
        if (s.not) ad.append(el('small', '', s.not));
        const son = el('td', 'uo-sonuc');
        if (typeof s.tuttu === 'boolean') son.append(el('span', s.tuttu ? 'uo-tuttu' : 'uo-olmadi', s.tuttu ? 'Tuttu' : 'Tutmadı'));
        if (s.yildizEnCok) son.append(yildizlar(s.yildiz || 0, s.yildizEnCok));
        tr.append(ad, el('td', '', s.tahmin ?? '–'), el('td', '', s.gercek ?? '–'), son);
        tb.append(tr);
      });
      t.append(thead, tb); kap.append(t); govde.push(kap);
    }
    if (o.soru) {
      const q = el('div', 'uo-soru');
      q.append(el('b', '', 'Sınıfça tartışın'), el('p', '', o.soru));
      govde.push(q);
    }
    const dugmeler = [{ ad: 'Yeni sayılarla oyna', ana: true, is: o.tekrar }];
    if (o.ek) dugmeler.push(o.ek);
    if (o.siradaki) dugmeler.push({ ad: `Sıradaki oyun: ${o.siradaki.ad}`, url: o.siradaki.url });
    dugmeler.push({ ad: 'Atölyeye dön', url: o.atolye });
    pencere({ sinif: 'uo-genis', baslik: o.baslik || 'Oyunu bitirdin!', govde, dugmeler });
  }

  function kart(k) {
    const dl = el('dl', 'uo-kart');
    const ekle = (ad, ic) => {
      if (!ic || (Array.isArray(ic) && !ic.length)) return;
      const dd = el('dd');
      if (Array.isArray(ic)) { const ol = el('ol'); ic.forEach((m) => ol.append(el('li', '', m))); dd.append(ol); } else dd.textContent = ic;
      dl.append(el('dt', '', ad), dd);
    };
    ekle('Kazanım', k.kazanim);
    ekle('Süre', k.sure);
    ekle('Hazırlık', k.hazirlik);
    ekle('Derse giriş sorusu', k.giris);
    ekle('Dersin akışı', k.akis);
    ekle('Beklenen yanılgı', k.yanilgi);
    ekle('Sınıfta neye bakılır', k.bakis);
    ekle('Kapanış sorusu', k.kapanis);
    ekle('Beklenen cevap', k.cevap);
    const yazdir = () => {
      const kok = document.documentElement;
      const bitti = () => kok.classList.remove('uo-yazdir');
      kok.classList.add('uo-yazdir');
      addEventListener('afterprint', bitti, { once: true });
      print();
    };
    pencere({
      sinif: 'uo-genis uo-ogretmen', baslik: `Öğretmen kartı: ${k.oyun}`, govde: [dl], kapanir: true,
      dugmeler: [{ ad: 'Kapat', ana: true }, { ad: 'Yazdır', kalsin: true, is: yazdir }],
    });
  }

  // Sınıf bağlantısı yalnız katil.html ile katılmış öğrencide yüklenir.
  try {
    const acilis = localStorage.getItem('ufkora-ogrenci');
    // Oyun açıkken cihaza başka öğrenci katılırsa sayfa yenilenir; eski oyun yeni öğrenciye kalmaz.
    addEventListener('storage', (e) => { if (e.key === 'ufkora-ogrenci' && e.newValue && e.newValue !== acilis) location.reload(); });
    addEventListener('pageshow', (e) => { if (e.persisted && localStorage.getItem('ufkora-ogrenci') !== acilis) location.reload(); });
    if (acilis) {
      const b = document.createElement('script');
      baglanti = new Promise((oldu, olmadi) => { b.onload = oldu; b.onerror = olmadi; });
      baglanti.catch(() => {});
      b.src = new URL('ogrenci-baglantisi.js?v=20261226-rapor', document.currentScript.src).href;
      document.head.append(b);
    }
  } catch { /* depolama kapalı ya da test ortamı: oyun sınıfsız sürer */ }

  window.UfkoraOyun = { kayit, hata, rng, devam, bitis, kodSatiri, kart, kapat };
})();

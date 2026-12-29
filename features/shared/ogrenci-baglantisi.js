/* Sınıfına katılmış öğrencinin oyun sonucunu öğretmenine gönderir. Katılmamış öğrencide oyun-parcalari.js bunu hiç yüklemez.
   Sonuç önce bu tarayıcıda sıraya girer; internet yoksa sonraki açılışta gider. Sıra, sonucu kazanan öğrenciye bağlıdır. */
(() => {
  'use strict';
  const BEN = 'ufkora-ogrenci', SIRA = 'ufkora-ogrenci-sira', SAHIP = 'ufkora-ogrenci-son'; // SAHIP: yarım oyunların sahibi
  const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch { return null; } };
  const yaz = (a, v) => { try { if (v == null) localStorage.removeItem(a); else localStorage.setItem(a, JSON.stringify(v)); } catch { /* depolama kapalı */ } };
  // Kimlik {s: sınıfın kimliği, sinif: adı, no}. Aynı adlı iki sınıf karışmasın diye karşılaştırma s ile yapılır.
  const kim = () => { const b = oku(BEN); return b && typeof b.s === 'string' && Number.isInteger(b.no) ? b : null; };
  const ayni = (a, b) => Boolean(a && b && a.s === b.s && a.no === b.no);
  const acilis = kim();
  // Oyunların kaldığı yer kimin oynadığını bilmez; cihaz el değiştirince silinir ki tahminler başkasının adına yazılmasın.
  function oyunlariSil() {
    try { Object.keys(localStorage).filter((a) => /^(ufkora-oyun-|bahce-mimari-v\d)/.test(a)).forEach((a) => localStorage.removeItem(a)); } catch { /* depolama kapalı */ }
  }
  function tanit(b) {
    if (!ayni(b, oku(SAHIP))) oyunlariSil();
    yaz(SAHIP, { s: b.s, no: b.no }); yaz(BEN, b);
  }
  // Oturum kapanınca yalnız kimlik gider: öğrenci yeniden girince oyunu ve bekleyen sonucu durur.
  const birak = () => yaz(BEN, null);

  // Döner: null gitti · 'disi' sınıfın oyunu değil · 'cikmis' oturum kapalı · 'bekliyor' sonra denenecek
  async function yolla({ kod, hata, s, no }) {
    try {
      const c = await fetch('/api/okul', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ islem: 'sonucGonder', kod, hata: hata || null, s, no }) });
      if (c.ok) return (await c.json().catch(() => ({}))).disi ? 'disi' : null; // disi: oyun sınıfın düzeyinde değil, kaydedilmedi
      if (c.status === 400) return null; // 400: kod bozuk, yeniden denemek işe yaramaz
      return c.status === 401 || c.status === 409 ? 'cikmis' : 'bekliyor'; // 409: oturum başka öğrencinin
    } catch { return 'bekliyor'; }
  }
  async function bosalt() {
    const b = kim();
    let son = null;
    for (const x of (oku(SIRA) || []).filter((y) => ayni(y, b))) {
      son = await yolla(x);
      if (son && son !== 'disi') break;
      yaz(SIRA, (oku(SIRA) || []).filter((y) => !(y.kod === x.kod && ayni(y, x))));
    }
    if (son === 'cikmis') birak();
    return son;
  }
  // kap: oyun sonundaki kod kutusu. Sonuç gidince kodun yerine kime yazıldığı görünür.
  let bekleyen = null;
  function yazdir(son) {
    const { b, kap, ad } = bekleyen;
    if (son === 'disi') { ad.textContent = `Bu oyun ${b.sinif} sınıfının düzeyinde değil; sonucu öğretmenine gitmedi`; kap.querySelectorAll('output,button').forEach((e) => e.remove()); bekleyen = null; }
    else if (!son) { ad.textContent = `Sonucun öğretmenine gitti. ${b.sinif}, ${b.no} numara`; kap.querySelectorAll('output,button').forEach((e) => e.remove()); bekleyen = null; }
    else ad.textContent = son === 'cikmis' ? 'Sınıfından çıkmışsın. Yeniden katılınca sonucun gider ya da öğretmenine bu kodu ver' : 'Sonucun şimdi gidemedi, sonra kendiliğinden gidecek. İstersen kodu öğretmenine ver';
  }
  async function gonder(kod, kap, hata) {
    const b = acilis; // sonuç, oyunu açan öğrencinindir
    if (!b) return;
    const ad = kap.querySelector('span');
    yaz(SIRA, [...(oku(SIRA) || []).filter((y) => !(y.kod === kod && ayni(y, b))), { ...b, kod, hata }].slice(-30));
    ad.textContent = 'Sonucun gönderiliyor…'; ad.setAttribute('role', 'status');
    bekleyen = { b, kap, ad };
    yazdir(ayni(b, kim()) ? await bosalt() : 'cikmis');
  }
  addEventListener('online', async () => { const son = await bosalt(); if (bekleyen && ayni(bekleyen.b, kim())) yazdir(son); });
  // Ortak bilgisayarda yanlış kişinin adına oynanmasın diye oyun açılırken kısa bir hatırlatma çıkar.
  function hatirlat() {
    const b = kim();
    if (!b || !document.querySelector('link[href*="oyun-parcalari.css"]')) return;
    const n = document.createElement('p'), a = document.createElement('a');
    n.className = 'uo-kim'; n.setAttribute('role', 'status'); n.textContent = `${b.sinif}, ${b.no} numara olarak oynuyorsun. `;
    a.href = '/katil.html'; a.textContent = 'Ben değilim'; n.append(a);
    (document.querySelector('dialog[open]') || document.body).append(n); // açık pencerenin arkasında kalırsa basılamaz
    setTimeout(() => n.remove(), 7000);
  }
  window.UfkoraOgrenci = { kim, tanit, birak, unut: () => { birak(); yaz(SAHIP, null); oyunlariSil(); }, gonder, bosalt, bekleyenVar: () => (oku(SIRA) || []).some((y) => ayni(y, kim())) };
  hatirlat();
  bosalt();
})();

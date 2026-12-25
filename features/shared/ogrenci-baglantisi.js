/* Sınıfına katılmış öğrencinin oyun sonucunu öğretmenine gönderir. Katılmamış öğrencide oyun-parcalari.js bunu hiç yüklemez.
   Sonuç önce bu tarayıcıda sıraya girer; internet yoksa sonraki açılışta gider. Sıra, sonucu kazanan öğrenciye bağlıdır. */
(() => {
  'use strict';
  const BEN = 'ufkora-ogrenci', SIRA = 'ufkora-ogrenci-sira';
  const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch { return null; } };
  const yaz = (a, v) => { try { if (v == null) localStorage.removeItem(a); else localStorage.setItem(a, JSON.stringify(v)); } catch { /* depolama kapalı */ } };
  const kim = () => { const b = oku(BEN); return b && typeof b.sinif === 'string' && Number.isInteger(b.no) ? b : null; };
  const ayni = (a, b) => a && b && a.sinif === b.sinif && a.no === b.no;
  function tanit(b) { if (!ayni(b, kim())) yaz(SIRA, null); yaz(BEN, b); }

  // Döner: null gitti · 'cikmis' oturum kapalı · 'bekliyor' sonra denenecek
  async function yolla(kod) {
    try {
      const c = await fetch('/api/okul', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ islem: 'sonucGonder', kod }) });
      if (c.ok || c.status === 400) return null; // 400: kod bozuk, yeniden denemek işe yaramaz
      return c.status === 401 ? 'cikmis' : 'bekliyor';
    } catch { return 'bekliyor'; }
  }
  async function bosalt() {
    const b = kim();
    let son = null;
    for (const x of (oku(SIRA) || []).filter((y) => ayni(y, b))) {
      son = await yolla(x.kod);
      if (son) break;
      yaz(SIRA, (oku(SIRA) || []).filter((y) => y.kod !== x.kod));
    }
    if (son === 'cikmis') yaz(BEN, null);
    return son;
  }
  // kap: oyun sonundaki kod kutusu. Sonuç gidince kodun yerine kime yazıldığı görünür.
  async function gonder(kod, kap) {
    const b = kim();
    if (!b) return;
    const ad = kap.querySelector('span');
    yaz(SIRA, [...(oku(SIRA) || []).filter((y) => y.kod !== kod), { ...b, kod }].slice(-30));
    ad.textContent = 'Sonucun gönderiliyor…'; ad.setAttribute('role', 'status');
    const son = await bosalt();
    if (!son) { ad.textContent = `Sonucun öğretmenine gitti. ${b.sinif}, ${b.no} numara`; kap.querySelectorAll('output,button').forEach((e) => e.remove()); }
    else ad.textContent = son === 'cikmis' ? 'Sınıfından çıkmışsın. Öğretmenine bu kodu ver' : 'İnternet yok, sonucun sonra gidecek. İstersen kodu öğretmenine ver';
  }
  // Ortak bilgisayarda yanlış kişinin adına oynanmasın diye oyun açılırken kısa bir hatırlatma çıkar.
  function hatirlat() {
    const b = kim();
    if (!b || !document.querySelector('link[href*="oyun-parcalari.css"]')) return;
    const n = document.createElement('p'), a = document.createElement('a');
    n.className = 'uo-kim'; n.setAttribute('role', 'status'); n.textContent = `${b.sinif}, ${b.no} numara olarak oynuyorsun. `;
    a.href = '/katil.html'; a.textContent = 'Ben değilim'; n.append(a);
    document.body.append(n);
    setTimeout(() => n.remove(), 7000);
  }
  window.UfkoraOgrenci = { kim, tanit, unut: () => { yaz(BEN, null); yaz(SIRA, null); }, gonder, bosalt };
  hatirlat();
  bosalt();
})();

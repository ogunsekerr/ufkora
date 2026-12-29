/* Sunucuyla tek konuşma yolu: UfkoraBag.sor('sinifAc', {ad, sayi}) -> sonuç nesnesi; olmazsa {message, durum} taşıyan hata.
   Öğretmen sayfası ve katil.html kullanır. durum 0: internet yok. */
(() => {
  'use strict';
  async function sor(islem, veri) {
    let c, s;
    try {
      c = await fetch('/api/okul', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...veri, islem }) });
      s = await c.json();
    } catch { throw Object.assign(new Error('Sunucuya ulaşılamadı. İnternetini kontrol edip yeniden dene.'), { durum: c ? c.status : 0 }); }
    if (!c.ok) throw Object.assign(new Error(s.hata || 'Bir sorun oldu.'), { durum: c.status });
    return s;
  }
  // el('p', {class: 'x', onclick: fn}, 'metin', düğüm, ...) — metinler hiçbir zaman HTML olarak yorumlanmaz.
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
  const gun = (g) => new Date(`${g}T12:00:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
  // Form gönderilirken düğme kilitlenir, hata formun içinde yazar.
  function form(oz, is, ...ic) {
    const durum = el('p', { class: 'form-hata', role: 'alert' });
    const f = el('form', { ...oz, onsubmit: async (e) => {
      e.preventDefault();
      const d = f.querySelector('button:not([type=button])');
      if (d.disabled) return;
      d.disabled = true; durum.textContent = '';
      try { await is(Object.fromEntries(new FormData(f)), f); } catch (h) { durum.textContent = h.message; } finally { d.disabled = false; }
    } }, ...ic);
    f.append(durum);
    return f;
  }
  window.UfkoraBag = { sor, el, dugme, form, gun };
})();

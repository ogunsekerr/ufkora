/* Ufkora resimli sahne: oyunların canvas görselleri için ortak yükleme ve çizim. Kullanım:
   const K = UfkoraSahne('../assets/oyun/pide/', ['firin', 'masa'], '20261224', draw);
   K.ciz(ctx, 'firin', x, y, w, h)           bütün görsel; {don, alfa} isteğe bağlı, don merkez çevresinde radyan
   K.bolum(ctx, 'firin', [x0, y0, x1, y1], x, y, w, h)   görselin 0–1 oranlarıyla verilen parçası
   K.kare(ctx, 'cocuk', sira, sutun, satir, x, y, w, h, don)   eş kareli tabakadan bir kare
   Görsel henüz gelmediyse false döner; çağıran düz renkle çizer, oyun beklemez. */
function UfkoraSahne(klasor, adlar, surum, hazir) {
  const R = {};
  let bekle = 0;
  const haber = () => { if (!bekle) bekle = requestAnimationFrame(() => { bekle = 0; hazir(); }); };
  adlar.forEach((a) => { const i = new Image(); i.onload = haber; i.src = `${klasor}${a}.webp?v=${surum}`; R[a] = i; });
  const var_ = (a) => R[a] && R[a].complete && R[a].naturalWidth > 0;
  function parca(c, i, sx, sy, sw, sh, x, y, w, h, don) {
    if (!don) { c.drawImage(i, sx, sy, sw, sh, x, y, w, h); return true; }
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(don); c.drawImage(i, sx, sy, sw, sh, -w / 2, -h / 2, w, h); c.restore();
    return true;
  }
  return {
    var: var_,
    oran: (a) => (var_(a) ? R[a].naturalWidth / R[a].naturalHeight : 0),
    ciz(c, a, x, y, w, h, { don = 0, alfa = 1 } = {}) {
      if (!var_(a)) return false;
      const once = c.globalAlpha; c.globalAlpha = once * alfa;
      parca(c, R[a], 0, 0, R[a].naturalWidth, R[a].naturalHeight, x, y, w, h, don);
      c.globalAlpha = once; return true;
    },
    bolum(c, a, [x0, y0, x1, y1], x, y, w, h) {
      if (!var_(a) || w <= 0 || h <= 0) return false;
      const W = R[a].naturalWidth, H = R[a].naturalHeight;
      return parca(c, R[a], x0 * W, y0 * H, (x1 - x0) * W, (y1 - y0) * H, x, y, w, h, 0);
    },
    kare(c, a, n, sutun, satir, x, y, w, h, don = 0) {
      if (!var_(a)) return false;
      const sw = R[a].naturalWidth / sutun, sh = R[a].naturalHeight / satir;
      return parca(c, R[a], (n % sutun) * sw, Math.floor(n / sutun) * sh, sw, sh, x, y, w, h, don);
    },
    golge(c, x, y, rx, ry, a = 0.3) {
      if (rx <= 0 || ry <= 0) return;
      c.save(); c.translate(x, y); c.scale(1, ry / rx);
      const g = c.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
      g.addColorStop(0, `rgba(50,24,8,${a})`); g.addColorStop(1, 'rgba(50,24,8,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore();
    },
  };
}

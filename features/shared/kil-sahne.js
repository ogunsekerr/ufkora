/* Ufkora kil sahnesi: oyunların canvas görselleri için ortak yükleme ve çizim.
   Görseller scripts/kil/ ile üretilir. Kullanım:
   const K = UfkoraKil('../assets/oyun/pide/', ['firin', 'makine'], '20261223', draw);
   K.ciz(ctx, 'makine', x, y, w, h)          bütün görsel; {don, alfa} isteğe bağlı, don merkez çevresinde radyan
   K.kare(ctx, 'cocuk', sira, sutun, satir, x, y, w, h, don)   eş kareli tabakadan bir kare
   K.arka(ctx, 'firin', W, H, ufuk, hedef)   zemini kaplar, görseldeki ufuk çizgisini hedef yüksekliğe getirir
   Görsel henüz gelmediyse false döner; çağıran düz renkle çizer, oyun beklemez. */
function UfkoraKil(klasor, adlar, surum, hazir) {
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
    // Görselin yatay bir dilimi: pideyi gerçekten kesmek için (bas ve son 0–1).
    dilim(c, a, bas, son, x, y, w, h) {
      if (!var_(a) || w <= 0) return false;
      const W = R[a].naturalWidth;
      return parca(c, R[a], bas * W, 0, (son - bas) * W, R[a].naturalHeight, x, y, w, h, 0);
    },
    kare(c, a, n, sutun, satir, x, y, w, h, don = 0) {
      if (!var_(a)) return false;
      const sw = R[a].naturalWidth / sutun, sh = R[a].naturalHeight / satir;
      return parca(c, R[a], (n % sutun) * sw, Math.floor(n / sutun) * sh, sw, sh, x, y, w, h, don);
    },
    arka(c, a, W, H, ufuk, hedef) {
      if (!var_(a)) return false;
      const iw = R[a].naturalWidth, ih = R[a].naturalHeight, o = Math.max(W / iw, hedef / (ufuk * ih), (H - hedef) / ((1 - ufuk) * ih));
      c.drawImage(R[a], (W - iw * o) / 2, hedef - ufuk * ih * o, iw * o, ih * o); return true;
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

/* Sonuç kodunu sunucuda da aynı dosya çözer; kural iki yerde yazılmaz. */
import './pencere.mjs';
import '../../features/ogretmen/sonuc-kodu.js';

export const Kod = globalThis.UfkoraKod;
export const oyunVar = (id) => Kod.oyunlar.some((o) => o.id === id);
// Aynı turun sonradan gelen kodu yalnız boş kalmış tahminleri doldurur; ilk tahmin değişmez.
export function birlestir(eski, yeni) {
  const a = Kod.oku(eski), b = Kod.oku(yeni);
  return Kod.yaz(a.oyun, a.tur, a.durumlar.map((d, i) => d || b.durumlar[i]));
}

/* Sonuç kodunu sunucuda da aynı dosya çözer; kural iki yerde yazılmaz. */
import './pencere.mjs';
import '../../features/ogretmen/sonuc-kodu.js';
import '../../features/ogretmen/kartlar.js';

export const Kod = globalThis.UfkoraKod;
export const oyunVar = (id) => Kod.oyunlar.some((o) => o.id === id);
export const gonderilir = (id) => oyunVar(id) && !globalThis.UfkoraKartlar[id].arac;
export const duzeyi = (id) => globalThis.UfkoraKartlar[id].sinif;
// Oyunun bölüm bölüm hata sayıları: '0,2,1,…'. Uymayan değer yok sayılır; o sonuçta yalnız tutmayan tahminler sayılır.
export const hataAl = (oyun, x) => (typeof x === 'string' && /^\d{1,2}(,\d{1,2})*$/.test(x) && x.split(',').length === Math.max(...Kod.oyunlar.find((o) => o.id === oyun).bolum) ? x : null);
// Aynı turun sonradan gelen kodu yalnız boş kalmış tahminleri doldurur; ilk tahmin değişmez.
export function birlestir(eski, yeni) {
  const a = Kod.oku(eski), b = Kod.oku(yeni);
  return Kod.yaz(a.oyun, a.tur, a.durumlar.map((d, i) => d || b.durumlar[i]));
}

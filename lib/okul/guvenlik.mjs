/* Şifre, oturum ve deneme sınırı. Şifreler scrypt ile, oturum anahtarları yalnız özetiyle saklanır. */
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { sorgu, tek } from './veritabani.mjs';

const turet = promisify(scrypt);
export class Hata extends Error { constructor(mesaj, durum = 400) { super(mesaj); this.durum = durum; } }

export const ozet = (m) => createHash('sha256').update(m).digest('hex');
export const anahtar = () => randomBytes(32).toString('base64url');
export const kisaKimlik = () => Array.from({ length: 12 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[randomInt(31)]).join('');
export const katilimKodu = () => String(randomInt(100000, 1000000));

export async function sifrele(sifre) {
  const tuz = randomBytes(16);
  return `${tuz.toString('hex')}:${(await turet(sifre, tuz, 32)).toString('hex')}`;
}
const BOS = `${'0'.repeat(32)}:${'0'.repeat(64)}`;
// Kayıt yoksa da aynı iş yapılır; süre farkından hesabın varlığı anlaşılmaz.
export async function sifreDogru(sifre, kayit) {
  const [tuz, beklenen] = (kayit || BOS).split(':').map((h) => Buffer.from(h, 'hex'));
  return timingSafeEqual(await turet(sifre, tuz, 32), beklenen) && Boolean(kayit);
}

// ---- oturum çerezi: sayfa betikleri okuyamaz, başka siteden gelen istekle gönderilmez
export const CEREZ = { ogretmen: 'ufkora_ogretmen', ogrenci: 'ufkora_ogrenci' };
const GUN = { ogretmen: 30, ogrenci: 90 };
export function cerezOku(istek, tur) {
  const ad = `${CEREZ[tur]}=`, p = (istek.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(ad));
  return p ? p.slice(ad.length) : null;
}
const guvenli = (istek) => (/^(localhost|127\.0\.0\.1)(:|$)/.test(istek.headers.get('host') || '') ? '' : '; Secure');
export const cerezSil = (istek, tur) => `${CEREZ[tur]}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${guvenli(istek)}`;
// kisa: ortak bilgisayar için; tarayıcı kapanınca çerez silinir, sunucuda da 12 saat sonra biter.
export async function oturumAc(istek, tur, id, kisa = false) {
  const a = anahtar();
  await sorgu('DELETE FROM {oturum} WHERE bitis < now()');
  await sorgu(`INSERT INTO {oturum} (ozet, ${tur}_id, bitis) VALUES ($1, $2, now() + make_interval(hours => $3))`, [ozet(a), id, kisa ? 12 : GUN[tur] * 24]);
  return `${CEREZ[tur]}=${a}; Path=/; HttpOnly; SameSite=Lax${kisa ? '' : `; Max-Age=${GUN[tur] * 86400}`}${guvenli(istek)}`;
}
export async function oturumKapat(istek, tur) {
  const a = cerezOku(istek, tur);
  if (a) await sorgu('DELETE FROM {oturum} WHERE ozet = $1', [ozet(a)]);
}

// ---- deneme sınırı: süre içinde enCok kez; aşılırsa 429
export async function sinirla(ad, enCok, dakika) {
  const r = await tek(`INSERT INTO {deneme} AS d (anahtar, sayi, bitis) VALUES ($1, 1, now() + make_interval(mins => $2))
    ON CONFLICT (anahtar) DO UPDATE SET sayi = CASE WHEN d.bitis < now() THEN 1 ELSE d.sayi + 1 END,
      bitis = CASE WHEN d.bitis < now() THEN excluded.bitis ELSE d.bitis END RETURNING sayi`, [ozet(ad), dakika]);
  if (r.sayi > enCok) throw new Hata(`Çok fazla deneme yapıldı. ${dakika} dakika sonra yeniden dene.`, 429);
  if (Math.random() < 0.02) await sorgu('DELETE FROM {deneme} WHERE bitis < now()');
}
export const sinirSil = (ad) => sorgu('DELETE FROM {deneme} WHERE anahtar = $1', [ozet(ad)]);
export const adresi = (istek) => istek.headers.get('x-real-ip') || (istek.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'yerel';

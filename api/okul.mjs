/* Öğretmen kaydı, sınıf, ödev ve sonuçların tek adresi: POST {islem, ...}. İşlemler lib/okul/islemler.mjs içindedir. */
import { islemler } from '../lib/okul/islemler.mjs';
import { Hata } from '../lib/okul/guvenlik.mjs';
import { varMi } from '../lib/okul/veritabani.mjs';

function yanit(govde, durum = 200, cerez = null) {
  const h = new Headers({ 'Cache-Control': 'no-store' });
  if (cerez) h.append('Set-Cookie', cerez);
  return Response.json(govde, { status: durum, headers: h });
}
export function GET() { return yanit({ hazir: varMi() }); }
export async function POST(istek) {
  // Yalnız sitenin kendi sayfaları yazabilir.
  const kaynak = istek.headers.get('origin'), ev = istek.headers.get('x-forwarded-host') || istek.headers.get('host');
  let kok = null;
  try { if (new URL(kaynak).host === ev) kok = kaynak; } catch { /* kaynak yok ya da bozuk */ }
  if (!kok) return yanit({ hata: 'İstek kaynağı doğrulanamadı.' }, 403);
  if (!istek.headers.get('content-type')?.startsWith('application/json')) return yanit({ hata: 'Geçersiz istek.' }, 415);
  if (!varMi()) return yanit({ hata: 'Kayıt sistemi henüz açılmadı.' }, 503);
  let v;
  try { const ham = await istek.text(); if (ham.length > 8000) return yanit({ hata: 'İstek çok uzun.' }, 413); v = JSON.parse(ham); } catch { return yanit({ hata: 'İstek okunamadı.' }, 400); }
  // Alanlar düz metin, sayı, evet/hayır ya da metin listesidir; Postgres boş karakter (\u0000) kabul etmez.
  const duz = (x) => x === null || typeof x !== 'object' || (Array.isArray(x) && x.every((y) => typeof y === 'string'));
  if (v && typeof v === 'object' && (!Object.values(v).every(duz) || JSON.stringify(v).includes('\\u0000'))) return yanit({ hata: 'Geçersiz istek.' }, 400);
  if (!v || typeof v !== 'object' || !Object.hasOwn(islemler, v.islem)) return yanit({ hata: 'Geçersiz istek.' }, 400);
  try {
    const { cerez, ...sonuc } = await islemler[v.islem]({ istek, kok }, v);
    return yanit({ tamam: true, ...sonuc }, 200, cerez);
  } catch (e) {
    if (e instanceof Hata) return yanit({ hata: e.message }, e.durum);
    console.error('okul', v.islem, e.code || '', e.message);
    return yanit({ hata: 'Bir sorun oldu. Biraz sonra yeniden dene.' }, 500);
  }
}

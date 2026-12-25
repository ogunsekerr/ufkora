// Öğretmen kaydı, sınıf, ödev ve sonuçlar: gerçek bir PostgreSQL üzerinde uçtan uca. DATABASE_URL yoksa atlanır.
import assert from 'node:assert/strict';

if (!process.env.DATABASE_URL) { console.log('SKIP okul-api: DATABASE_URL yok'); process.exit(0); }
if (process.env.VERCEL_ENV === 'production') throw new Error('Bu test canlı şemada çalıştırılmaz.');
process.env.RESEND_API_KEY = 'deneme';
const { POST } = await import('../api/okul.mjs');
const { sorgu, kapat } = await import('../lib/okul/veritabani.mjs');
const { Kod } = await import('../lib/okul/kod.mjs');
const mektuplar = [];
globalThis.fetch = async (u, o) => { mektuplar.push(JSON.parse(o.body)); return Response.json({ id: 'x' }); };

// ---- düzey ve hata sütunlarından önce kurulmuş tablolar tamamlanır, sınıflar kaybolmaz
{
  await sorgu('SELECT 1');
  const { default: pg } = await import('pg'), c = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  const { rows: [{ s }] } = await c.query("SELECT table_schema AS s FROM information_schema.columns WHERE column_name = 'duzey' AND table_schema LIKE 'ufkora%'");
  await c.query(`ALTER TABLE ${s}.sinif DROP COLUMN duzey; ALTER TABLE ${s}.sonuc DROP COLUMN hata; INSERT INTO ${s}.ogretmen (eposta, ad, sifre) VALUES ('eski@ornek.test', 'Eski', 'x');
    INSERT INTO ${s}.sinif (id, ogretmen_id, ad, sayi, kod) SELECT 'eski' || n, id, a, 5, 'k' || n FROM ${s}.ogretmen, (VALUES (1, '7-B'), (2, '56 A'), (3, 'Matematik')) x(n, a) WHERE eposta = 'eski@ornek.test'`);
  await kapat();
  assert.deepEqual((await sorgu("SELECT duzey FROM {sinif} WHERE id LIKE 'eski%' ORDER BY id")).map((x) => x.duzey), [7, null, null]);
  await sorgu("DELETE FROM {ogretmen} WHERE eposta = 'eski@ornek.test'"); await c.end();
}
const ek = Date.now().toString(36);
function kisi(ip) {
  let cerez = {}, kim = {};
  const f = async (islem, ham = {}, baslik = {}) => {
    const veri = islem === 'sonucGonder' ? { ...kim, ...ham } : ham; // oyun, sonucu kendi öğrencisinin kimliğiyle gönderir
    const c = await POST(new Request('http://yerel.test/api/okul', { method: 'POST', headers: { host: 'yerel.test', origin: 'http://yerel.test', 'content-type': 'application/json', 'x-real-ip': ip, cookie: Object.entries(cerez).map((x) => x.join('=')).join('; '), ...baslik }, body: JSON.stringify({ islem, ...veri }) }));
    const yeni = c.headers.get('set-cookie');
    if (yeni) { assert.match(yeni, /HttpOnly; SameSite=Lax/); assert.match(yeni, /; Secure/); const [a, d] = yeni.split(';')[0].split('='); if (d) cerez[a] = d; else delete cerez[a]; }
    const g = { durum: c.status, ...(await c.json()) };
    if (islem === 'katil' && g.s) kim = { s: g.s, no: g.no };
    return g;
  };
  f.cerez = () => cerez;
  return f;
}
const tamam = (r) => { assert.equal(r.durum, 200, JSON.stringify(r)); return r; };
const red = (r, d) => assert.equal(r.durum, d, JSON.stringify(r));

const ayse = kisi(`a-${ek}`), can = kisi(`b-${ek}`), eA = `ayse-${ek}@ornek.test`, eC = `can-${ek}@ornek.test`;
// ---- kapı: kayıtsız hiçbir şey görünmez
red(await ayse('durum'), 401); red(await ayse('sinifAc', { ad: '6-A', sayi: 24 }), 401);
red(await ayse('durum', {}, { origin: 'http://kotu.test' }), 403); red(await ayse('toString'), 400); red(await ayse('constructor'), 400);
// ---- kayıt ve giriş
red(await ayse('kayit', { ad: 'Ayşe', eposta: 'bozuk', sifre: 'uzunsifre1' }), 400);
red(await ayse('kayit', { ad: 'Ayşe', eposta: eA, sifre: 'kisa' }), 400);
tamam(await ayse('kayit', { ad: 'Ayşe Deneme', okul: 'Örnek Okul', eposta: eA.toUpperCase(), sifre: 'uzunsifre1' }));
red(await can('kayit', { ad: 'Can', eposta: eA, sifre: 'uzunsifre2' }), 409);
tamam(await can('kayit', { ad: 'Can Deneme', eposta: eC, sifre: 'uzunsifre2' }));
assert.equal(tamam(await ayse('durum')).ogretmen.eposta, eA);
const [satir] = await sorgu('SELECT sifre FROM {ogretmen} WHERE eposta = $1', [eA]);
assert.ok(!satir.sifre.includes('uzunsifre1'));
// ---- sınıf ve sahiplik
red(await ayse('sinifAc', { ad: ' ', sayi: 24, duzey: 6 }), 400); red(await ayse('sinifAc', { ad: '6-A', sayi: 61, duzey: 6 }), 400);
red(await ayse('sinifAc', { ad: '6-A', sayi: 5 }), 400); red(await ayse('sinifAc', { ad: '6-A', sayi: 5, duzey: 9 }), 400);
const { id } = tamam(await ayse('sinifAc', { ad: '6-A', sayi: 5, duzey: 6 }));
let s = tamam(await ayse('durum')).siniflar[0];
assert.match(s.kod, /^[1-9]\d{5}$/);
for (const [i, v] of Object.entries({ sinifDuzenle: { ad: 'x', sayi: 5, duzey: 6 }, sinifSil: {}, kodYenile: {}, katilimAyarla: { acik: false }, numaraBosalt: { no: 1 }, odevVer: { oyunlar: ['pide'] }, odevSil: { odev: '1' }, sonucYaz: { no: 1, kod: Kod.yaz('sera', 1, [1, 1, 1, 1, 1, 1, 1]) }, sonucSil: { no: 1, oyun: 'sera', tur: 1 } })) red(await can(i, { id, ...v }), 404);
assert.equal(tamam(await can('durum')).siniflar.length, 0);
// ---- katılım
const ali = kisi(`okul-${ek}`), ece = kisi(`okul-${ek}`), tablet = kisi(`okul-${ek}`);
red(await ali('sinifBak', { kod: '12' }), 400); red(await ali('sinifBak', { kod: '000000' }), 404);
assert.deepEqual(tamam(await ali('sinifBak', { kod: `${s.kod.slice(0, 3)} ${s.kod.slice(3)}` })).dolu, []);
red(await ali('katil', { kod: s.kod, no: 6, pin: '1234' }), 400); red(await ali('katil', { kod: s.kod, no: 1, pin: '12a4' }), 400);
tamam(await ali('katil', { kod: s.kod, no: 1, pin: '1234' })); tamam(await ece('katil', { kod: s.kod, no: 2, pin: '9876' }));
red(await tablet('katil', { kod: s.kod, no: 1, pin: '0000' }), 401);
assert.deepEqual(tamam(await tablet('sinifBak', { kod: s.kod })).dolu, [1, 2]);
red(await ali('durum'), 401); // öğrenci öğretmen ekranını göremez
red(await tablet('sonucGonder', { kod: Kod.yaz('sera', 1, [1, 1, 1, 1, 1, 1, 1]) }), 401);
// ---- ödev ve sonuç
red(await ayse('odevVer', { id, oyunlar: ['yok'] }), 400); red(await ayse('odevVer', { id, oyunlar: ['pide'], son: '2020-01-01' }), 400); red(await ayse('odevVer', { id, oyunlar: ['pide'], son: '2099-02-31' }), 400);
tamam(await ayse('odevVer', { id, oyunlar: ['pide'], son: '2099-01-31' }));
// birden çok oyun birlikte gider; biri geçersizse hiçbiri gitmez
red(await ayse('odevVer', { id, oyunlar: [] }), 400); red(await ayse('odevVer', { id, oyunlar: ['golge', 'yok'] }), 400);
{
  const { id: iki } = tamam(await ayse('sinifAc', { ad: 'Çoklu', sayi: 5, duzey: 7 }));
  tamam(await ayse('odevVer', { id: iki, oyunlar: ['golge', 'golge'] }));
  red(await ayse('odevVer', { id: iki, oyunlar: ['golge', 'isik'] }), 400); // yalnız sınıfın düzeyi
  red(await ayse('odevVer', { id: iki, oyunlar: ['boya'] }), 400); // öğretmen aracı gönderilmez
  assert.deepEqual(tamam(await ayse('durum')).siniflar.find((s) => s.id === iki).odevler.map((o) => o.oyun), ['golge']);
  // sahiplik: başka öğretmenin listesinde sınıf, ödev ya da kod görünmez
  const c = JSON.stringify(tamam(await can('durum')).siniflar);
  assert.ok(!c.includes(iki) && !c.includes(id) && !c.includes('Çoklu'));
  tamam(await ayse('sinifSil', { id: iki }));
}
assert.equal(tamam(await ali('ogrenciDurum')).odevler[0].yapti, false);
const ilk = Kod.yaz('pide', 1, [2, 1, 0, 1, 1, 0, 1]), sonra = Kod.yaz('pide', 1, [1, 1, 1, 1, 1, 3, 1]);
red(await ali('sonucGonder', { kod: 'AAAAAAA' }), 400);
// cihaz el değiştirdiyse eski oyunun sonucu yeni öğrenciye yazılmaz
red(await ali('sonucGonder', { kod: ilk, no: 59 }), 409); red(await ali('sonucGonder', { kod: ilk, s: 'baska' }), 409);
red(await ali('katil', { kod: { toString: 1 }, no: 1, pin: '1234' }), 400); red(await ayse('sinifAc', { ad: 'a\u0000b', sayi: 5, duzey: 6 }), 400);
// hata sayıları: bozuk değer sonucu durdurmaz; turun ilk oynanışındaki sayılar kalır
const hatasi = async () => tamam(await ayse('durum')).siniflar[0].sonuclar.find((x) => x.kart === 1 && Kod.oku(x.kod).tur === 1).hata;
tamam(await ali('sonucGonder', { kod: ilk, hata: '1,2,<b>' })); assert.equal(await hatasi(), null);
tamam(await ali('sonucGonder', { kod: ilk, hata: '1,2' })); assert.equal(await hatasi(), null);
tamam(await ali('sonucGonder', { kod: ilk, hata: '1,0,2,0,3,0,0,0' })); assert.equal(await hatasi(), '1,0,2,0,3,0,0,0');
tamam(await ali('sonucGonder', { kod: sonra, hata: '0,0,0,0,0,0,0,0' })); assert.equal(await hatasi(), '1,0,2,0,3,0,0,0');
// başka düzeyin oyunu öğretmene gitmez
assert.equal(tamam(await ali('sonucGonder', { kod: Kod.yaz('golge', 1, [1, 1, 1, 1, 1, 1]) })).disi, true);
red(await ayse('sonucYaz', { id, no: 1, kod: Kod.yaz('golge', 1, [1, 1, 1, 1, 1, 1]) }), 400);
tamam(await ali('sonucGonder', { kod: Kod.yaz('pide', 2, [1, 1, 1, 1, 1, 1, 1]) }));
const g = tamam(await ali('ogrenciDurum'));
assert.equal(g.odevler[0].yapti, true); assert.equal(g.sonuclar.length, 2); assert.equal(g.odevler[0].son, '2099-01-31');
s = tamam(await ayse('durum')).siniflar[0];
assert.deepEqual(Kod.oku(s.sonuclar.find((x) => Kod.oku(x.kod).tur === 1).kod).durumlar, [2, 1, 1, 1, 1, 3, 1], 'ilk tahmin kalır, boşlar dolar');
assert.deepEqual([s.odevler[0].yapan, s.odevler[0].gec, s.katilan], [[1], [], [1, 2]]);
await sorgu("UPDATE {odev} SET son_gun = '2020-01-01'"); tamam(await ece('sonucGonder', { kod: ilk }));
assert.deepEqual(tamam(await ayse('durum')).siniflar[0].odevler[0].gec, [1, 2], 'son günden sonrası geç sayılır');
// ---- öğretmenin elle yazdığı sonuç değiştirir; siler
tamam(await ayse('sonucYaz', { id, no: 2, kod: sonra }));
assert.ok(tamam(await ayse('durum')).siniflar[0].sonuclar.some((x) => x.kart === 2 && x.kod === sonra));
tamam(await ayse('sonucSil', { id, no: 2, oyun: 'pide', tur: 1 }));
assert.equal(tamam(await ayse('durum')).siniflar[0].sonuclar.length, 2);
red(await ayse('sinifDuzenle', { id, ad: '6-A', sayi: 1, duzey: 6 }), 400);
// ---- katılımı kapat, kodu yenile, numarayı boşalt
tamam(await ayse('katilimAyarla', { id, acik: false }));
red(await tablet('katil', { kod: s.kod, no: 3, pin: '1111' }), 403); tamam(await tablet('katil', { kod: s.kod, no: 1, pin: '1234' }));
tamam(await ayse('katilimAyarla', { id, acik: true })); tamam(await ayse('kodYenile', { id }));
red(await tablet('sinifBak', { kod: s.kod }), 404); assert.equal(tamam(await ali('ogrenciDurum')).no, 1, 'kod değişince katılmış öğrenci kalır');
s = tamam(await ayse('durum')).siniflar[0];
tamam(await ayse('numaraBosalt', { id, no: 1 })); red(await ali('ogrenciDurum'), 401);
tamam(await ali('katil', { kod: s.kod, no: 1, pin: '4321' })); assert.equal(tamam(await ali('ogrenciDurum')).sonuclar.length, 2, 'sonuçlar numarada kalır');
// ---- deneme sınırları
for (let i = 0; i < 6; i++) red(await tablet('katil', { kod: s.kod, no: 2, pin: '0000' }), 401);
red(await tablet('katil', { kod: s.kod, no: 2, pin: '9876' }), 429);
const hirsiz = kisi(`h-${ek}`);
for (let i = 0; i < 8; i++) red(await hirsiz('giris', { eposta: eA, sifre: 'yanlis' }), 401);
red(await hirsiz('giris', { eposta: eA, sifre: 'uzunsifre1' }), 429);
tamam(await kisi(`ev-${ek}`)('giris', { eposta: eA, sifre: 'uzunsifre1' }));
// ---- şifre yenileme
tamam(await can('sifreIste', { eposta: `yok-${ek}@ornek.test` })); assert.equal(mektuplar.length, 0);
tamam(await can('sifreIste', { eposta: eC })); assert.equal(mektuplar.length, 1);
const a = mektuplar[0].text.match(/#yenile\/([\w-]+)/)[1], eskiCerez = { ...can.cerez() };
red(await can('sifreYenile', { anahtar: 'x', sifre: 'yenisifre9' }), 400);
tamam(await can('sifreYenile', { anahtar: a, sifre: 'yenisifre9' })); red(await can('sifreYenile', { anahtar: a, sifre: 'yenisifre9' }), 400);
red(await kisi('z')('durum', {}, { cookie: `ufkora_ogretmen=${eskiCerez.ufkora_ogretmen}` }), 401);
tamam(await can('cikis')); red(await can('durum'), 401);
red(await can('giris', { eposta: eC, sifre: 'uzunsifre2' }), 401); tamam(await can('giris', { eposta: eC, sifre: 'yenisifre9' }));
// ---- silme: hesapla birlikte bütün sınıf verisi gider
red(await ayse('hesapSil', { sifre: 'yanlis' }), 401); tamam(await ayse('hesapSil', { sifre: 'uzunsifre1' }));
assert.equal((await sorgu('SELECT 1 FROM {sonuc} WHERE sinif_id = $1 UNION ALL SELECT 1 FROM {ogrenci} WHERE sinif_id = $1 UNION ALL SELECT 1 FROM {odev} WHERE sinif_id = $1', [id])).length, 0);
red(await ali('ogrenciDurum'), 401); tamam(await can('hesapSil', { sifre: 'yenisifre9' }));
await kapat();
console.log('PASS kayıt, giriş, sahiplik, katılım, ödev, sonuç, deneme sınırı, şifre yenileme ve silme');

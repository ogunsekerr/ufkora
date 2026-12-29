/* Öğretmen ve sınıf kayıtlarının veritabanı. Herhangi bir PostgreSQL sunucusu yeter; adres DATABASE_URL içindedir.
   Önizleme ve canlı site aynı veritabanına bağlansa bile ayrı şemalarda durur; deneme kayıtları canlıya karışmaz. */
import pg from 'pg';

export const SEMA = process.env.VERCEL_ENV === 'production' ? 'ufkora' : 'ufkora_onizleme';
let havuz = null, hazir = null;

const TABLOLAR = `
CREATE SCHEMA IF NOT EXISTS ${SEMA};
CREATE TABLE IF NOT EXISTS ${SEMA}.ogretmen (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  eposta text NOT NULL UNIQUE, ad text NOT NULL, okul text NOT NULL DEFAULT '',
  sifre text NOT NULL, olusturma timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS ${SEMA}.sinif (
  id text PRIMARY KEY, ogretmen_id bigint NOT NULL REFERENCES ${SEMA}.ogretmen ON DELETE CASCADE,
  ad text NOT NULL, sayi int NOT NULL, duzey int, kod text NOT NULL UNIQUE,
  katilim boolean NOT NULL DEFAULT true, olusturma timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS sinif_ogretmen ON ${SEMA}.sinif (ogretmen_id);
CREATE TABLE IF NOT EXISTS ${SEMA}.ogrenci (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sinif_id text NOT NULL REFERENCES ${SEMA}.sinif ON DELETE CASCADE,
  no int NOT NULL, sifre text NOT NULL, UNIQUE (sinif_id, no));
CREATE TABLE IF NOT EXISTS ${SEMA}.oturum (
  ozet text PRIMARY KEY, ogretmen_id bigint REFERENCES ${SEMA}.ogretmen ON DELETE CASCADE,
  ogrenci_id bigint REFERENCES ${SEMA}.ogrenci ON DELETE CASCADE, bitis timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS ${SEMA}.sifre_yenileme (
  ozet text PRIMARY KEY, ogretmen_id bigint NOT NULL REFERENCES ${SEMA}.ogretmen ON DELETE CASCADE, bitis timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS ${SEMA}.odev (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sinif_id text NOT NULL REFERENCES ${SEMA}.sinif ON DELETE CASCADE,
  oyun text NOT NULL, son_gun date, olusturma timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS odev_sinif ON ${SEMA}.odev (sinif_id);
CREATE TABLE IF NOT EXISTS ${SEMA}.teslim (
  odev_id bigint NOT NULL REFERENCES ${SEMA}.odev ON DELETE CASCADE,
  no int NOT NULL, zaman timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (odev_id, no));
CREATE TABLE IF NOT EXISTS ${SEMA}.sonuc (
  sinif_id text NOT NULL REFERENCES ${SEMA}.sinif ON DELETE CASCADE,
  no int NOT NULL, oyun text NOT NULL, tur int NOT NULL, kod text NOT NULL, hata text,
  zaman timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (sinif_id, no, oyun, tur));
CREATE TABLE IF NOT EXISTS ${SEMA}.deneme (
  anahtar text PRIMARY KEY, sayi int NOT NULL, bitis timestamptz NOT NULL);
-- Düzey ve hata sütunları gelmeden önce kurulmuş tablolar bir kez tamamlanır; düzey, sınıfın adındaki rakamdan bulunur.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = '${SEMA}' AND table_name = 'sinif' AND column_name = 'duzey') THEN
    ALTER TABLE ${SEMA}.sinif ADD COLUMN duzey int;
    UPDATE ${SEMA}.sinif SET duzey = substring(ad from '^\\s*([5-8])(?![0-9])')::int;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = '${SEMA}' AND table_name = 'sonuc' AND column_name = 'hata') THEN
    ALTER TABLE ${SEMA}.sonuc ADD COLUMN hata text;
  END IF;
END $$;
`;

export const varMi = () => Boolean(process.env.DATABASE_URL);

// Tablolar ilk istekte kurulur. Kilit, aynı anda açılan iki işlevin çakışmasını önler.
async function kur() {
  const c = await havuz.connect();
  try {
    await c.query('BEGIN');
    await c.query('SELECT pg_advisory_xact_lock(715104)');
    await c.query(TABLOLAR);
    await c.query('COMMIT');
  } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; } finally { c.release(); }
}
async function hazirla() {
  if (!havuz) {
    havuz = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 4, idleTimeoutMillis: 5000, connectionTimeoutMillis: 10000 });
    havuz.on('error', () => {}); // boşta kopan bağlantı işlevi durdurmaz; sıradaki sorgu yenisini açar
  }
  hazir = hazir || kur().catch((e) => { hazir = null; throw e; });
  await hazir;
}

// Sorgularda tablo adı {sinif} biçiminde yazılır, şema burada eklenir. Değerler her zaman $1, $2 ile verilir.
const adla = (metin) => metin.replace(/\{([a-z_]+)\}/g, `${SEMA}.$1`);
export async function sorgu(metin, degerler = []) {
  await hazirla();
  return (await havuz.query(adla(metin), degerler)).rows;
}
export async function tek(metin, degerler) { return (await sorgu(metin, degerler))[0] || null; }

// Birlikte olması gereken yazmalar: biri başarısızsa hiçbiri kalmaz.
export async function birlikte(is) {
  await hazirla();
  const c = await havuz.connect();
  try {
    await c.query('BEGIN');
    const s = await is(async (metin, degerler = []) => (await c.query(adla(metin), degerler)).rows);
    await c.query('COMMIT');
    return s;
  } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; } finally { c.release(); }
}
export async function kapat() { if (havuz) await havuz.end(); havuz = null; hazir = null; }

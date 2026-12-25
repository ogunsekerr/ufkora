/* Öğretmen ve öğrenci işlemleri. Her işlem (istek bağlamı, veri) alır; {…} ya da {cerez, …} döner.
   Öğrenciden ad, soyad ya da e-posta istenmez: sınıf kodu, sınıf numarası ve kendi seçtiği 4 rakam yeter. */
import { sorgu, tek, birlikte } from './veritabani.mjs';
import { Hata, adresi, anahtar, cerezOku, cerezSil, katilimKodu, kisaKimlik, oturumAc, oturumKapat, ozet, sifrele, sifreDogru, sinirla, sinirSil } from './guvenlik.mjs';
import { Kod, birlestir, gonderilir, duzeyi, hataAl, oyunVar } from './kod.mjs';
import { epostaHazir, sifreMektubu } from './eposta.mjs';

const EN_COK_KART = 60, EN_COK_SINIF = 40, EN_COK_ODEV = 100;
const metin = (x, enAz, enCok, hata) => {
  const m = typeof x === 'string' ? x.trim().replace(/\s+/g, ' ') : '';
  if (m.length < enAz || m.length > enCok) throw new Hata(hata);
  return m;
};
const tam = (x, a, b, hata) => { if (!Number.isInteger(x) || x < a || x > b) throw new Hata(hata); return x; };
const epostaAl = (x) => {
  const e = typeof x === 'string' ? x.trim().toLowerCase() : '';
  if (e.length > 200 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(e)) throw new Hata('Geçerli bir e-posta adresi yaz.');
  return e;
};
const sifreAl = (x) => { if (typeof x !== 'string' || x.length < 8 || x.length > 200) throw new Hata('Şifre en az 8 karakter olmalı.'); return x; };
const pinAl = (x) => { if (typeof x !== 'string' || !/^\d{4}$/.test(x)) throw new Hata('Şifre 4 rakam olmalı.'); return x; };
const kodAl = (x) => { const k = String(x ?? '').replace(/\s/g, ''); if (!/^\d{6}$/.test(k)) throw new Hata('Sınıf kodu 6 rakamdır.'); return k; };

// ---- kim soruyor?
async function ogretmenim({ istek }) {
  const a = cerezOku(istek, 'ogretmen');
  const o = a && await tek('SELECT o.id, o.ad, o.eposta, o.okul FROM {oturum} t JOIN {ogretmen} o ON o.id = t.ogretmen_id WHERE t.ozet = $1 AND t.bitis > now()', [ozet(a)]);
  if (!o) throw new Hata('Önce giriş yap.', 401);
  return o;
}
async function ogrenciyim({ istek }) {
  const a = cerezOku(istek, 'ogrenci');
  const o = a && await tek('SELECT g.id, g.no, g.sinif_id, s.ad, s.duzey FROM {oturum} t JOIN {ogrenci} g ON g.id = t.ogrenci_id JOIN {sinif} s ON s.id = g.sinif_id WHERE t.ozet = $1 AND t.bitis > now()', [ozet(a)]);
  if (!o) throw new Hata('Önce sınıfına katıl.', 401);
  return o;
}
async function sinifim(b, id) {
  const o = await ogretmenim(b);
  const s = typeof id === 'string' && await tek('SELECT id, ad, sayi, duzey, kod, katilim FROM {sinif} WHERE id = $1 AND ogretmen_id = $2', [id, o.id]);
  if (!s) throw new Hata('Bu sınıf bulunamadı.', 404);
  return s;
}

// ---- öğretmen hesabı
async function kayit(b, v) {
  const ad = metin(v.ad, 2, 80, 'Adını ve soyadını yaz.'), okul = metin(v.okul ?? '', 0, 120, 'Okul adı en çok 120 karakter olabilir.'), eposta = epostaAl(v.eposta), sifre = sifreAl(v.sifre);
  await sinirla(`kayit:${adresi(b.istek)}`, 20, 60);
  const o = await tek('INSERT INTO {ogretmen} (ad, okul, eposta, sifre) VALUES ($1, $2, $3, $4) ON CONFLICT (eposta) DO NOTHING RETURNING id', [ad, okul, eposta, await sifrele(sifre)]);
  if (!o) throw new Hata('Bu e-postayla bir hesap var. Giriş yap ya da şifreni yenile.', 409);
  return { cerez: await oturumAc(b.istek, 'ogretmen', o.id, !v.kalsin) };
}
async function giris(b, v) {
  const eposta = epostaAl(v.eposta), sifre = typeof v.sifre === 'string' ? v.sifre.slice(0, 200) : '', yer = `giris:${eposta}:${adresi(b.istek)}`;
  await sinirla(yer, 8, 15);
  await sinirla(`giris:${eposta}`, 60, 15);
  const o = await tek('SELECT id, sifre FROM {ogretmen} WHERE eposta = $1', [eposta]);
  if (!await sifreDogru(sifre, o && o.sifre)) throw new Hata('E-posta ya da şifre yanlış.', 401);
  await sinirSil(yer);
  return { cerez: await oturumAc(b.istek, 'ogretmen', o.id, !v.kalsin) };
}
async function cikis(b) { await oturumKapat(b.istek, 'ogretmen'); return { cerez: cerezSil(b.istek, 'ogretmen') }; }
async function sifreIste(b, v) {
  const eposta = epostaAl(v.eposta);
  if (!epostaHazir()) throw new Hata('Şifre yenileme e-postası bu adreste gönderilemiyor. Bize yazarsan yardım ederiz.', 503);
  await sinirla(`yenile:${adresi(b.istek)}`, 20, 60);
  await sinirla(`yenile:${eposta}`, 3, 60);
  const o = await tek('SELECT id, ad FROM {ogretmen} WHERE eposta = $1', [eposta]);
  if (o) {
    const a = anahtar();
    await sorgu('DELETE FROM {sifre_yenileme} WHERE ogretmen_id = $1 OR bitis < now()', [o.id]);
    await sorgu("INSERT INTO {sifre_yenileme} (ozet, ogretmen_id, bitis) VALUES ($1, $2, now() + interval '1 hour')", [ozet(a), o.id]);
    await sifreMektubu(eposta, o.ad, `${b.kok}/ogretmen.html#yenile/${a}`);
  }
  return {};
}
async function sifreYenile(b, v) {
  const sifre = await sifrele(sifreAl(v.sifre));
  const id = await birlikte(async (q) => {
    const [y] = await q('DELETE FROM {sifre_yenileme} WHERE ozet = $1 AND bitis > now() RETURNING ogretmen_id', [ozet(String(v.anahtar ?? ''))]);
    if (!y) throw new Hata('Bu bağlantının süresi dolmuş. Yeni bir bağlantı iste.');
    await q('UPDATE {ogretmen} SET sifre = $2 WHERE id = $1', [y.ogretmen_id, sifre]);
    await q('DELETE FROM {oturum} WHERE ogretmen_id = $1', [y.ogretmen_id]);
    return y.ogretmen_id;
  });
  return { cerez: await oturumAc(b.istek, 'ogretmen', id, true) };
}
async function hesapSil(b, v) {
  const o = await ogretmenim(b);
  await sinirla(`sil:${o.id}`, 8, 15);
  const k = await tek('SELECT sifre FROM {ogretmen} WHERE id = $1', [o.id]);
  if (!await sifreDogru(typeof v.sifre === 'string' ? v.sifre.slice(0, 200) : '', k.sifre)) throw new Hata('Şifre yanlış.', 401);
  await sorgu('DELETE FROM {ogretmen} WHERE id = $1', [o.id]);
  return { cerez: cerezSil(b.istek, 'ogretmen') };
}

// ---- öğretmenin bütün sınıfları
async function durum(b) {
  const o = await ogretmenim(b), bag = 'JOIN {sinif} s ON s.id = x.sinif_id WHERE s.ogretmen_id = $1';
  const [siniflar, sonuclar, ogrenciler, odevler, teslimler] = await Promise.all([
    sorgu('SELECT id, ad, sayi, duzey, kod, katilim FROM {sinif} WHERE ogretmen_id = $1 ORDER BY olusturma, id', [o.id]),
    sorgu(`SELECT x.sinif_id, x.no, x.kod, x.hata, x.zaman FROM {sonuc} x ${bag} ORDER BY x.zaman`, [o.id]),
    sorgu(`SELECT x.sinif_id, x.no FROM {ogrenci} x ${bag} ORDER BY x.no`, [o.id]),
    sorgu(`SELECT x.sinif_id, x.id::text, x.oyun, x.son_gun::text AS son, x.olusturma FROM {odev} x ${bag} ORDER BY x.id DESC`, [o.id]),
    sorgu(`SELECT x.id::text AS odev, t.no, x.son_gun IS NOT NULL AND (t.zaman AT TIME ZONE 'Europe/Istanbul')::date > x.son_gun AS gec FROM {teslim} t JOIN {odev} x ON x.id = t.odev_id ${bag} ORDER BY t.no`, [o.id]),
  ]);
  const m = new Map(siniflar.map((s) => [s.id, { ...s, sonuclar: [], katilan: [], odevler: [] }])), od = new Map();
  sonuclar.forEach((x) => m.get(x.sinif_id)?.sonuclar.push({ kart: x.no, kod: x.kod, hata: x.hata, zaman: x.zaman }));
  ogrenciler.forEach((x) => m.get(x.sinif_id)?.katilan.push(x.no));
  odevler.forEach((x) => { const y = { id: x.id, oyun: x.oyun, son: x.son, olusturma: x.olusturma, yapan: [], gec: [] }; od.set(x.id, y); m.get(x.sinif_id)?.odevler.push(y); });
  teslimler.forEach((x) => { const y = od.get(x.odev); if (y) { y.yapan.push(x.no); if (x.gec) y.gec.push(x.no); } });
  return { ogretmen: { ad: o.ad, eposta: o.eposta, okul: o.okul }, siniflar: [...m.values()] };
}

// ---- sınıf
const sinifBilgisi = (v) => ({ ad: metin(v.ad, 1, 24, 'Sınıfın adını yaz (en çok 24 karakter).'), sayi: tam(v.sayi, 1, EN_COK_KART, `Öğrenci sayısı 1 ile ${EN_COK_KART} arasında olmalı.`), duzey: tam(v.duzey, 5, 8, 'Sınıf düzeyini seç.') });
// Kod rastgele seçilir; doluysa yeniden denenir.
async function kodlaYaz(is) {
  for (let i = 0; i < 8; i++) {
    try { return await is(katilimKodu()); } catch (e) { if (e.code !== '23505') throw e; }
  }
  throw new Hata('Sınıf kodu üretilemedi. Yeniden dene.', 503);
}
async function sinifAc(b, v) {
  const o = await ogretmenim(b), { ad, sayi, duzey } = sinifBilgisi(v), id = kisaKimlik();
  const { n } = await tek('SELECT count(*)::int AS n FROM {sinif} WHERE ogretmen_id = $1', [o.id]);
  if (n >= EN_COK_SINIF) throw new Hata(`En çok ${EN_COK_SINIF} sınıf açılabilir.`);
  await kodlaYaz((kod) => sorgu('INSERT INTO {sinif} (id, ogretmen_id, ad, sayi, duzey, kod) VALUES ($1, $2, $3, $4, $5, $6)', [id, o.id, ad, sayi, duzey, kod]));
  return { id };
}
async function sinifDuzenle(b, v) {
  const s = await sinifim(b, v.id), { ad, sayi, duzey } = sinifBilgisi(v);
  await birlikte(async (q) => {
    await q('SELECT id FROM {sinif} WHERE id = $1 FOR UPDATE', [s.id]); // o sırada katılan öğrenci sınıfın dışında kalmasın
    const [{ n }] = await q('SELECT GREATEST((SELECT max(no) FROM {sonuc} WHERE sinif_id = $1), (SELECT max(no) FROM {ogrenci} WHERE sinif_id = $1), 0) AS n', [s.id]);
    if (sayi < n) throw new Hata(`${n} numaralı öğrencinin kaydı var. Öğrenci sayısı bundan az olamaz.`);
    await q('UPDATE {sinif} SET ad = $2, sayi = $3, duzey = $4 WHERE id = $1', [s.id, ad, sayi, duzey]);
  });
  return {};
}
async function sinifSil(b, v) { const s = await sinifim(b, v.id); await sorgu('DELETE FROM {sinif} WHERE id = $1', [s.id]); return {}; }
async function kodYenile(b, v) { const s = await sinifim(b, v.id); await kodlaYaz((kod) => sorgu('UPDATE {sinif} SET kod = $2 WHERE id = $1', [s.id, kod])); return {}; }
async function katilimAyarla(b, v) { const s = await sinifim(b, v.id); await sorgu('UPDATE {sinif} SET katilim = $2 WHERE id = $1', [s.id, v.acik === true]); return {}; }
// Öğrenci şifresini unutunca: açık oturumları kapanır, numara yeniden seçilebilir, sonuçları kalır.
async function numaraBosalt(b, v) {
  const s = await sinifim(b, v.id), no = tam(v.no, 1, EN_COK_KART, 'Numara geçersiz.');
  await sorgu('DELETE FROM {ogrenci} WHERE sinif_id = $1 AND no = $2', [s.id, no]);
  await sinirSil(`pin:${s.id}:${no}`);
  return {};
}

// ---- sonuç
async function teslimYaz(q, sinif, no, oyun) {
  await q('INSERT INTO {teslim} (odev_id, no) SELECT id, $2 FROM {odev} WHERE sinif_id = $1 AND oyun = $3 ON CONFLICT DO NOTHING', [sinif, no, oyun]);
}
const kodCoz = (x) => { const o = Kod.oku(typeof x === 'string' ? x.slice(0, 40) : ''); if (o.hata) throw new Hata(o.hata); return o; };
async function sonucGonder(b, v) {
  const g = await ogrenciyim(b), o = kodCoz(v.kod), hata = hataAl(o.oyun, v.hata);
  // Oyun açıldıktan sonra cihaz el değiştirdiyse sonuç yeni öğrenciye yazılmaz.
  if (v.s !== g.sinif_id || v.no !== g.no) throw new Hata('Bu sonuç başka bir öğrencinin.', 409);
  if (g.duzey && duzeyi(o.oyun) !== g.duzey) return { disi: true }; // öğrenci kendi isteğiyle başka düzeyin oyununu oynadı
  await sinirla(`sonuc:${g.id}`, 120, 60);
  await birlikte(async (q) => {
    const yeni = await q('INSERT INTO {sonuc} (sinif_id, no, oyun, tur, kod, hata) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING RETURNING no', [g.sinif_id, g.no, o.oyun, o.tur, o.kod, hata]);
    if (!yeni.length) {
      const [e] = await q('SELECT kod, hata FROM {sonuc} WHERE sinif_id = $1 AND no = $2 AND oyun = $3 AND tur = $4 FOR UPDATE', [g.sinif_id, g.no, o.oyun, o.tur]);
      const k = e && birlestir(e.kod, o.kod), h = e && (e.hata || (e.kod === o.kod ? hata : null)); // turun ilk oynanışındaki hatalar kalır
      if (k && (k !== e.kod || h !== e.hata)) await q('UPDATE {sonuc} SET kod = $5, hata = $6 WHERE sinif_id = $1 AND no = $2 AND oyun = $3 AND tur = $4', [g.sinif_id, g.no, o.oyun, o.tur, k, h]);
    }
    await teslimYaz(q, g.sinif_id, g.no, o.oyun);
  });
  return { sinif: g.ad, no: g.no };
}
// Öğretmenin elle yazdığı kod o turdaki sonucun yerine geçer.
async function sonucYaz(b, v) {
  const s = await sinifim(b, v.id), no = tam(v.no, 1, s.sayi, `Numara 1 ile ${s.sayi} arasında olmalı.`), o = kodCoz(v.kod);
  if (s.duzey && duzeyi(o.oyun) !== s.duzey) throw new Hata(`Bu kod ${duzeyi(o.oyun)}. sınıf oyununun. Bu sınıf ${s.duzey}. sınıf.`);
  await birlikte(async (q) => {
    await q('INSERT INTO {sonuc} (sinif_id, no, oyun, tur, kod) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (sinif_id, no, oyun, tur) DO UPDATE SET kod = excluded.kod, hata = CASE WHEN {sonuc}.kod = excluded.kod THEN {sonuc}.hata END', [s.id, no, o.oyun, o.tur, o.kod]);
    await teslimYaz(q, s.id, no, o.oyun);
  });
  return {};
}
async function sonucSil(b, v) {
  const s = await sinifim(b, v.id), no = tam(v.no, 1, EN_COK_KART, 'Numara geçersiz.'), tur = tam(v.tur, 1, 1000, 'Tur geçersiz.');
  if (!oyunVar(v.oyun)) throw new Hata('Oyun geçersiz.');
  await birlikte(async (q) => {
    await q('DELETE FROM {sonuc} WHERE sinif_id = $1 AND no = $2 AND oyun = $3 AND tur = $4', [s.id, no, v.oyun, tur]);
    // Oyundan başka sonucu kalmadıysa ödevi de yapılmamış sayılır.
    await q(`DELETE FROM {teslim} t USING {odev} o WHERE t.odev_id = o.id AND o.sinif_id = $1 AND o.oyun = $3 AND t.no = $2
      AND NOT EXISTS (SELECT 1 FROM {sonuc} WHERE sinif_id = $1 AND no = $2 AND oyun = $3)`, [s.id, no, v.oyun]);
  });
  return {};
}

// ---- ödev
async function odevVer(b, v) {
  const s = await sinifim(b, v.id);
  const oyunlar = Array.isArray(v.oyunlar) ? [...new Set(v.oyunlar)] : [];
  if (!oyunlar.length || !oyunlar.every(gonderilir)) throw new Hata('En az bir oyun seç.');
  if (!s.duzey) throw new Hata('Önce sınıfın düzeyini seç.');
  if (!oyunlar.every((x) => duzeyi(x) === s.duzey)) throw new Hata(`Yalnız ${s.duzey}. sınıf oyunları gönderilebilir.`);
  let son = null;
  if (v.son) {
    const t = typeof v.son === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.son) ? new Date(`${v.son}T12:00:00Z`) : null;
    if (!t || Number.isNaN(t.getTime()) || t.toISOString().slice(0, 10) !== v.son) throw new Hata('Son günü takvimden seç.');
    son = v.son;
    const { gecti } = await tek("SELECT $1::date < (now() AT TIME ZONE 'Europe/Istanbul')::date AS gecti", [son]);
    if (gecti) throw new Hata('Son gün geçmişte olamaz.');
  }
  const { n } = await tek('SELECT count(*)::int AS n FROM {odev} WHERE sinif_id = $1', [s.id]);
  if (n + oyunlar.length > EN_COK_ODEV) throw new Hata('Bu sınıfta çok fazla ödev var. Önce eskilerini sil.');
  await sorgu('INSERT INTO {odev} (sinif_id, oyun, son_gun) SELECT $1, x, $3 FROM unnest($2::text[]) x', [s.id, oyunlar, son]);
  return {};
}
async function odevSil(b, v) {
  const s = await sinifim(b, v.id);
  if (!/^\d{1,18}$/.test(String(v.odev))) throw new Hata('Ödev bulunamadı.', 404);
  await sorgu('DELETE FROM {odev} WHERE id = $1 AND sinif_id = $2', [String(v.odev), s.id]);
  return {};
}

// ---- öğrenci
async function kodlaSinif(b, x) {
  const kod = kodAl(x), yer = `sinifkodu:${adresi(b.istek)}`;
  const s = await tek('SELECT id, ad, sayi, katilim FROM {sinif} WHERE kod = $1', [kod]);
  // Okulda bütün sınıf aynı adresten gelir; bu yüzden yalnız yanlış kodlar sayılır.
  const d = await tek('SELECT sayi FROM {deneme} WHERE anahtar = $1 AND bitis > now()', [ozet(yer)]);
  if (d && d.sayi >= 60) throw new Hata('Çok fazla yanlış kod denendi. 10 dakika sonra yeniden dene.', 429);
  if (!s) { await sinirla(yer, 60, 10); throw new Hata('Bu kodla bir sınıf yok. Kodu öğretmeninden yeniden iste.', 404); }
  return s;
}
async function sinifBak(b, v) {
  const s = await kodlaSinif(b, v.kod);
  const dolu = await sorgu('SELECT no FROM {ogrenci} WHERE sinif_id = $1 ORDER BY no', [s.id]);
  return { ad: s.ad, sayi: s.sayi, katilim: s.katilim, dolu: dolu.map((x) => x.no) };
}
async function katil(b, v) {
  const s = await kodlaSinif(b, v.kod), no = tam(v.no, 1, s.sayi, 'Numaranı seç.'), pin = pinAl(v.pin), yer = `pin:${s.id}:${no}`;
  let g = await tek('SELECT id, sifre FROM {ogrenci} WHERE sinif_id = $1 AND no = $2', [s.id, no]);
  if (!g) {
    if (!s.katilim) throw new Hata('Bu sınıfa yeni katılım kapalı. Öğretmenine söyle.', 403);
    const sifre = await sifrele(pin);
    const yeni = await birlikte(async (q) => {
      const [k] = await q('SELECT sayi FROM {sinif} WHERE id = $1 FOR UPDATE', [s.id]);
      if (!k || no > k.sayi) throw new Hata('Numaranı seç.');
      return (await q('INSERT INTO {ogrenci} (sinif_id, no, sifre) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING id', [s.id, no, sifre]))[0];
    });
    if (yeni) return { cerez: await oturumAc(b.istek, 'ogrenci', yeni.id), s: s.id, sinif: s.ad, no };
    g = await tek('SELECT id, sifre FROM {ogrenci} WHERE sinif_id = $1 AND no = $2', [s.id, no]); // aynı anda başkası aldı
  }
  await sinirla(yer, 6, 10);
  if (!await sifreDogru(pin, g && g.sifre)) throw new Hata('Bu numara alınmış ve şifre tutmadı. Numaran doğruysa öğretmenin şifreni sıfırlayabilir.', 401);
  await sinirSil(yer);
  return { cerez: await oturumAc(b.istek, 'ogrenci', g.id), s: s.id, sinif: s.ad, no };
}
async function ogrenciDurum(b) {
  const g = await ogrenciyim(b);
  const [odevler, sonuclar] = await Promise.all([
    sorgu(`SELECT o.id::text, o.oyun, o.son_gun::text AS son, t.no IS NOT NULL AS yapti, o.son_gun < (now() AT TIME ZONE 'Europe/Istanbul')::date AS gecti
      FROM {odev} o LEFT JOIN {teslim} t ON t.odev_id = o.id AND t.no = $2 WHERE o.sinif_id = $1 ORDER BY t.no IS NOT NULL, o.son_gun NULLS LAST, o.id DESC`, [g.sinif_id, g.no]),
    sorgu('SELECT oyun, tur, kod FROM {sonuc} WHERE sinif_id = $1 AND no = $2 ORDER BY zaman DESC', [g.sinif_id, g.no]),
  ]);
  return { s: g.sinif_id, sinif: g.ad, duzey: g.duzey, no: g.no, odevler, sonuclar };
}
async function ogrenciCikis(b) { await oturumKapat(b.istek, 'ogrenci'); return { cerez: cerezSil(b.istek, 'ogrenci') }; }

export const islemler = { kayit, giris, cikis, sifreIste, sifreYenile, hesapSil, durum, sinifAc, sinifDuzenle, sinifSil, kodYenile, katilimAyarla, numaraBosalt, sonucYaz, sonucSil, odevVer, odevSil, sinifBak, katil, ogrenciDurum, ogrenciCikis, sonucGonder };

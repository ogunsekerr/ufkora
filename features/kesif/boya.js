/* Boya Hesabı: küp çıkınca boyanacak yüzey artar mı, azalır mı, aynı mı kalır? Tahmin et → küpü çıkar → say. */
(window.UfkoraModlar ||= {}).boya = (O) => {
  'use strict';
  const { $, ctx, text } = O, SON = ['Artar', 'Azalır', 'Aynı kalır'];
  let don = 0, kalk = 0;
  const degisim = (d) => (d.sonra > d.once ? 0 : d.sonra < d.once ? 1 : 2), cevap = () => { const s = $('kac')?.value.trim() || ''; return /^\d{1,3}$/.test(s) ? Number(s) : null; };
  const kupler = () => (O.d.cikan.length > 1 ? 'iki sarı küp' : 'sarı küp');
  return {
    surum: 1, sahne: 'cember', renk: '#e9dfef', title: 'Boya Hesabı', topic: 'Yüzey alanı', goal: 'Küp çıkınca boya artar mı, azalır mı?',
    help: 'Bloğun bütün dış yüzü boyanacak, alt yüzü de. Sarı küp çıkınca boyanacak yüzey artar mı, azalır mı, aynı mı kalır, tahmin et. Sonra küp çıkar; bloğu döndür ve yeni yüzeyi say.',
    support: ['İlk yanlışta ipucu gelir.', 'İkinci yanlışta ipucu gelir.', 'İpucu gelmez.'],
    check: 'Sayımı kontrol et', ilk: 'dondur', next: { ad: 'Gölge Müzesi', url: 'golge.html' }, end: 'Bütün bloklar boyandı!',
    soru: () => 'Köşedeki küp çıkınca boya neden değişmiyor? Ortadaki küp çıkınca neden artıyor?',
    info: (d) => ({ tur: 'secim', given: `${d.blok.join(' × ')} blok: ${d.once} birim kare boyanır.`, ask: `${d.cikan.length > 1 ? 'İki sarı küp' : 'Sarı küp'} çıkınca boya ne olur?`, act: 'Bloğu döndür, yeni yüzeyi say.', once: 'Alt yüz de boyanır.', max: 2, answer: degisim(d), secenek: [{ s: SON }], show: (v) => SON[v].toLocaleLowerCase('tr') }),
    kur() {
      don = 0; kalk = O.locked() ? 0 : 1; if (O.locked()) return;
      $('controls').innerHTML = '<button type="button" id="dondur">Bloğu döndür</button><label class="cevap">Yeni yüzey <input id="kac" type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Yeni yüzey, birim kare"> birim kare</label>';
      $('dondur').onclick = () => { if (O.frozen()) return; don = (don + 1) % 4; O.draw(); }; $('kac').onkeydown = (e) => { if (e.key === 'Enter') $('check').click(); };
    },
    kilitle(bitti) { kalk = 0; O.anim(900, (t) => { kalk = t; }, bitti); },
    kilit: () => `${O.d.cikan.length > 1 ? 'Küpler' : 'Küp'} çıktı. Hangi yüzler gitti, hangi yüzler açıldı?`,
    denetim() { for (const id of ['dondur', 'kac']) if ($(id)) $(id).disabled = O.frozen(); },
    eksik: () => (cevap() === null ? 'Saydığın yüzeyi yaz.' : ''),
    dogru: () => cevap() === O.d.sonra,
    yanlis: () => `Sayım tutmadı.${O.hint ? ` ${kupler().replace(/^./, (c) => c.toLocaleUpperCase('tr'))} çıkarken giden yüzleri ve boşlukta açılan yüzleri ayrı ayrı say.` : ' Boşluğun içindeki yüzleri de saydın mı?'}`,
    tamam: () => { const f = O.d.sonra - O.d.once; return `${O.d.once} → ${O.d.sonra}: ${f ? `${Math.abs(f)} birim kare ${f > 0 ? 'arttı' : 'azaldı'}` : 'aynı kaldı'}.`; },
    not: () => `${O.d.blok.join(' × ')} blok: ${O.d.once} → ${O.d.sonra}`,
    ciz() {
      if (!O.RS.var('cember')) O.box(95, 62, 770, 462, '#f8f5ee', '#d4c6df');
      const { blok: [a, b, c], cikan } = O.d, yok = new Set(cikan.map(String)), L = [];
      const s = Math.min(78, 330 / (Math.max(a, b) + c * 0.9)), don2 = ([x, y]) => (don === 0 ? [x, y] : don === 1 ? [b - y, x] : don === 2 ? [a - x, b - y] : [y, a - x]);
      const [gx, gy] = don % 2 ? [b, a] : [a, b], P = (x, y, z) => [480 + (x - gx / 2 - (y - gy / 2)) * s * 0.87, 330 + (x - gx / 2 + (y - gy / 2)) * s * 0.5 - (z - c / 2) * s];
      for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) {
        const cik = yok.has(`${x},${y},${z}`); if (cik && kalk >= 1) continue;
        const [u, v] = don2([x + 0.5, y + 0.5]).map((n) => n - 0.5); L.push({ u, v, z: z + (cik ? kalk * 2.2 : 0), cik, sira: u + v + z + (cik ? 0.01 : 0) });
      }
      L.sort((p, q) => p.sira - q.sira).forEach(({ u, v, z, cik }) => {
        const r = cik ? ['#ffe08a', '#eebf4c', '#d9a02d'] : ['#b9a2dd', '#8f74c0', '#7357a6']; ctx.globalAlpha = cik ? 1 - kalk * 0.7 : 1;
        O.poly([P(u, v, z + 1), P(u + 1, v, z + 1), P(u + 1, v + 1, z + 1), P(u, v + 1, z + 1)], r[0], '#46326e', 2);
        O.poly([P(u, v + 1, z + 1), P(u + 1, v + 1, z + 1), P(u + 1, v + 1, z), P(u, v + 1, z)], r[1], '#46326e', 2);
        O.poly([P(u + 1, v, z + 1), P(u + 1, v + 1, z + 1), P(u + 1, v + 1, z), P(u + 1, v, z)], r[2], '#46326e', 2); ctx.globalAlpha = 1;
      });
      if (O.complete) { O.box(330, 548, 300, 48, '#2f7a45'); text(`${O.d.once} → ${O.d.sonra}`, 480, 582, 28); }
    },
    sina: { coz() { $('kac').value = String(O.d.sonra); }, yanlis() { $('kac').value = String(O.d.sonra + 1); }, eksik() { $('kac').value = ''; } },
  };
};

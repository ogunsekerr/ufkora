# Ufkora: dosya rehberi

Önce sorunla ilgili modülü aç; tüm projeyi okumak gerekmez. Derleme adımı yok, HTML dosyaları doğrudan bu modülleri yükler.

| Sorun / değişiklik | İlk bakılacak dosyalar |
| --- | --- |
| Kapıdan geçiş, kaydırma, mobil performans | `features/entrance/transition.js`, `features/entrance/transition.css` |
| Ana sayfa atölye önizlemesi, sınıf / oyun sekmeleri | `features/home/workshop-preview.js` |
| Ana sayfa görünümü, boyutlar, tipografi | `features/home/home.css`, `index.html` |
| Matematik nesneleri / küçük kart hareketleri | `features/shared/clay-motifs.js`, `features/home/home.css` |
| Sınıf sayfası listesi / filtreler | `features/workshop/catalog.js`, `atolye.html` |
| İçerikler ve kazanım bilgileri | `catalog.js` |
| Ortak menü ve sayfa görünümü | `assets/site.js`, `assets/site.css` |
| Öğretmen sayfası: ekran, baskı | `ogretmen.html`, `features/ogretmen/sayfa.js`, `features/ogretmen/ogretmen.css` |
| Ders kartı metinleri ve “Derste sor” soruları (beş oyunun tek kaynağı) | `features/ogretmen/kartlar.js` |
| Oyun sonundaki sonuç kodu (yazma ve okuma) | `features/ogretmen/sonuc-kodu.js`, `tests/ogretmen-kod-contract.cjs` |
| Oyun özeti, kazanım kararı (tam anlaşıldı / az kaldı / tekrar gerekli) ve örnek sınıf | `features/ogretmen/sinif.js` |
| Öğretmen hesabı, sınıf, davet, ödev ve sonuç kaydı (sunucu) | `api/okul.mjs`, `lib/okul/`, `tests/okul-api-contract.mjs` |
| Öğrencinin sınıfa katılması ve ödev listesi | `katil.html`, `features/ogrenci/` |
| Oyun sonucunun öğretmene kendiliğinden gitmesi | `features/shared/ogrenci-baglantisi.js` |
| Siteyi `api/` ile birlikte yerelde açma | `scripts/yerel-sunucu.mjs` |
| İletişim | `assets/contact.js`, `api/` |
| Oyunların kendisi | `oyun-atolyesi/`, `etkinlikler/` |
| Işık Rotası, Çember Tamircisi, Sayı Kargo sayıları | `features/kesif/sayilar.js`, `oyun-atolyesi/kesif.html` |
| Yarış oyunları (iki takım / bilgisayara karşı): düzen, süre, rakip, rehber | `features/yaris/kabuk.*` |
| Keçi Geçidi, Çit Koşusu, Şerbetçi Yarışı, Rüzgâr Torbaları, Vinç Yarışı: matematik ve çizim | `features/yaris/<oyun>.*`, `assets/oyun/yaris/` |
| Yazı tipi, simge, Tailwind ve three.js yerel kopyaları | `assets/vendor/OKU.md` |
| Oyun içi resimli sahneler | `features/shared/oyun-sahne.*`, `assets/oyun/` |
| Görseller / logo | `assets/activities/`, `assets/*.webp` |

## Geçişi değiştirirken

1. Önce `features/entrance/` içindeki iki dosyayı incele.
2. Dar ekran veya dokunmatik cihazda `entrance-lite` yolu çalışır. Tam ekran maske, hareketli blur ve SVG filtreleri ekleme. Sadece transform / opacity kullan.
3. Masaüstünde altı köşeli açıklık kullanılır. İçerik gerçek HTML olarak kalır; WebGL gerekmez.
4. Kaydırma ölçüleri sadece yeniden boyutlandırmada alınır; her karede düzen ölçümü ekleme. İlerleme değişmediyse yeniden yazma.
5. Hem kaydırma hem “Atölyeyi keşfet” bağlantısını kontrol et. Geri kaydırma, oyun sekmesi ve azaltılmış hareket tercihini koru.
6. Değişen CSS / JS sürümünü HTML bağlantılarında güncelle.

Önizleme çıktıları `preview-public/` içindedir; kaynak veya yayın dosyası olarak commit edilmez.


Geçiş sırası: önce kapı yaklaşır (0.08–0.62), sonra panel hareket ederek belirir (0.68–0.94). Panel kapı geçilmeden gösterilmez.

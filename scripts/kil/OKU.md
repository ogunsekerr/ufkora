# Kil sahnesi görselleri

Oyun içi sahneler burada modellenir; site yalnız `assets/oyun/` altındaki WebP çıktısını kullanır, bu klasöre bağlı değildir.

1. Python 3.11 ortamı: `pip install bpy pillow`
2. Üret: `python pide_sahne.py CIKTI [parça ...]` ya da `python panayir_sahne.py CIKTI [parça ...]`. Parça adı verilirse yalnız o çizilir.
3. Paketle: `python paketle.py pide|panayir CIKTI ../../assets/oyun/pide|panayir`
4. Betiğin yazdırdığı `YER` değerleri (pencere, ekran, tezgâh üstü gibi yerler, 0–1) oyundaki `G` sabitine yazılır.

Yeni oyun için `kil.py` içindeki malzeme, şekil ve kişileri kullan; tarayıcı tarafı `features/shared/kil-sahne.js` ve `kil-sahne.css`.
Pide dilimleri ve çark bölmeleri görselden değil, oyunda ölçüyle çizilir.

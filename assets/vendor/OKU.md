# assets/vendor

Etkinlik sayfalarının dışarıdan aldığı dosyaların yerel kopyaları. Okul ağında dış adres kapalı olsa da sayfalar açılır.

| Klasör | Kaynak (npm) | Lisans |
| --- | --- | --- |
| `tailwind/etkinlikler.css` | tailwindcss 3.4.17 çıktısı | MIT, `tailwind/LICENSE` |
| `fontawesome/` | @fortawesome/fontawesome-free 6.4.0 (yalnız solid yazı tipi) | `fontawesome/LICENSE.txt` |
| `three/` | three 0.128.0 (r128) ve OrbitControls | MIT, `three/LICENSE` |
| `fonts/` | @fontsource-variable paketleri 5.3 (latin, latin-ext) | OFL, `fonts/*-OFL.txt` |

## Tailwind çıktısını yenilemek

`etkinlikler/*.html` veya `features/rollout/*.js` içinde yeni bir Tailwind sınıfı kullanınca depo kökünde çalıştır:

```sh
printf '@tailwind base;@tailwind components;@tailwind utilities;' > /tmp/tw.css
npx tailwindcss@3.4.17 -i /tmp/tw.css -o assets/vendor/tailwind/etkinlikler.css \
  --content './etkinlikler/*.html,./features/rollout/*.js' --minify
```

- Depoya `package.json` eklenmez; yalnız çıktı eklenir.
- Sınıf adını JS içinde parçalayarak yazma (`bg-${renk}-500`). Tarayıcı onu bulamaz; tam adı yaz.
- Bağlantı `<head>` sonunda kalmalı. Eski betik de stilini oraya ekliyordu.

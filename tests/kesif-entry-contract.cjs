// Keşif oyunları: tahmin kilidi, süre, yıldız, kayıt, devam ve oyun sonu. DOM benzetimi; tarayıcı testi değildir.
const assert=require('node:assert/strict'),boot=require('./kesif-ortam.js');
const OYUN=['isik','cember','kargo','iksir','aci','ayna','cokgen','boya'];
assert.equal(boot('').run('Object.keys(UfkoraModlar).join()'),OYUN.join());assert.equal(boot('?oyun=yok').run('mode'),'isik');
const BASKA=t=>{const a=t.answer(),i=t.run('info()');return a===i.min?Math.min(i.max,a+20):i.min};
for(const mode of OYUN){
 let t=boot(`?oyun=${mode}&difficulty=bad&duration=60x`);assert.equal(t.run('difficulty'),'easy');assert.equal(t.run('duration'),0);assert.equal(t.run('started'),false);t.advance(90000);assert.equal(t.run('expired'),false);
 t=boot(`?oyun=${mode}&difficulty=hard&difficulty=easy&duration=60&duration=120`);assert.equal(t.run('difficulty'),'easy');assert.equal(t.run('duration'),0);
 for(const d of ['easy','medium','hard']){
  t=boot(`?oyun=${mode}&difficulty=${d}&duration=120`);t.start();
  for(let r=0;r<5;r++){
   assert.equal(t.run('round'),r);assert.equal(t.run('remaining'),120000);
   // Tahmin boş başlar; yapılmadan hiçbir hamle yapılamaz.
   assert.equal(t.run('guess'),null);assert.equal(t.node('guess-value').value,'');assert.equal(t.node('lock').disabled,true);assert.equal(t.node('work').hidden,true);assert.equal(t.node('controls').innerHTML,'');
   t.run('lockGuess();check()');assert.equal(t.run('guess'),null);assert.equal(t.run('attempts'),0);
   const a=t.answer();t.guess(a);assert.equal(t.run('guess'),a);t.guess(a+1);assert.equal(t.run('guess'),a,'kilitlenen tahmin değişmez');
   // Eksik iş deneme sayılmaz.
   if(t.eksik()){assert.equal(t.run('attempts'),0,`${mode} ${r+1}`);assert.equal(t.run('complete'),false)}
   t.solve();assert.equal(t.run('complete'),true,`${mode} ${d} görev ${r+1}: ${t.node('status').textContent}`);assert.match(t.node('status').textContent,/^✓ Doğru\./);assert.equal(t.run('res[round]'),3);
   const left=t.run('remaining');t.advance(10000);assert.equal(t.run('remaining'),left);
   t.run('check();retry()');assert.equal(t.run('complete'),true);assert.equal(t.run('starsTotal()'),3*(r+1),'biten görev yeniden puan vermez');
   t.run('next()');
  }
  assert.equal(t.run('started'),false);assert.equal(t.ends.length,1);const e=t.ends[0];assert.equal(e.yildiz,15);assert.equal(e.enCok,15);assert.equal(e.satirlar.length,5);assert(e.satirlar.every(x=>x.tuttu===true&&x.tahmin&&x.gercek&&x.not));assert(e.soru&&e.siradaki.url&&e.atolye&&e.kod);
  // Aynı kayıtla sayfa yeniden açılınca sonuç ekranı gelir; "tekrar" 2. turu başlatır.
  const again=boot('?oyun='+mode,t.store);assert.equal(again.ends.length,1);assert.equal(again.ends[0].yildiz,15);const first=JSON.stringify(again.run('data'));again.ends[0].tekrar();assert.equal(again.run('tur'),2);assert.equal(again.run('starsTotal()'),0);assert.notEqual(JSON.stringify(again.run('data')),first);assert.equal(again.run('guess'),null);
 }
 // Her görevde yanlış hamle yanlış sayılır; ilk yanlışta cevap yazılmaz; "zor" düzeyde ipucu gelmez.
 for(const d of ['easy','medium','hard']){
  t=boot(`?oyun=${mode}&difficulty=${d}`);t.start();const ilk=[];
  for(let r=0;r<5;r++){t.guess(t.answer());t.wrong();const s=t.node('status').textContent;assert.equal(t.run('complete'),false,`${mode} ${r+1}`);assert.match(s,/^↻ Yeniden dene\./);ilk.push(s);t.solve();assert.equal(t.run('res[round]'),2);t.run('next()')}
  if(d==='easy')t.ipucu=ilk;
 }
 // Yanlış tahmin ve yanlış hamle yıldızı düşürür.
 t=boot('?oyun='+mode);t.start();t.guess(BASKA(t));t.wrong();t.solve();assert.equal(t.run('res[0]'),1);assert.equal(t.run('rows[0].tuttu'),false);
 // Yarıda kalan oyun: tahmin, deneme sayısı, görev ve yıldızlar geri gelir.
 t.run('next()');const b=t.answer();t.guess(b);t.wrong();
 let k=boot('?oyun='+mode,t.store);assert.equal(k.resumes.length,1);assert.equal(k.run('started'),false);k.resumes[0].devam();assert.equal(k.run('round'),1);assert.equal(k.run('guess'),b);assert.equal(k.run('attempts'),1);assert.equal(k.run('starsTotal()'),1);k.solve();assert.equal(k.run('res[1]'),2,'yeniden yükleme ilk deneme yıldızını geri vermez');
 // Biten görevden sonra yeniden yükleme sıradaki göreve gelir.
 k=boot('?oyun='+mode,k.store);k.resumes[0].devam();assert.equal(k.run('round'),2);assert.equal(k.run('guess'),null);
 k=boot('?oyun='+mode,k.store);k.resumes[0].bastan();k.start();assert.equal(k.run('round'),0);assert.equal(k.run('starsTotal()'),0);
 const s=boot('?oyun='+mode).run('def.surum');
 for(const bad of ['x','null','{"v":1,"veri":{"tur":0}}',`{"v":1,"veri":{"s":${s},"tur":1,"gorev":3,"res":[1],"rows":[]}}`,`{"v":1,"veri":{"s":${s},"tur":1,"gorev":1,"res":[9],"rows":[{}]}}`,'{"v":1,"veri":{"tur":1,"gorev":1,"res":[2],"rows":[{}],"guess":8}}']){const c=boot('?oyun='+mode,{['ufkora-oyun-'+mode]:bad});assert.equal(c.resumes.length,0,'bozuk ya da eski sürüm kayıt yok sayılır');c.start();assert.equal(c.run('round'),0)}
 // Süre
 for(const sn of [60,120,180]){
  t=boot(`?oyun=${mode}&duration=${sn}`);t.start();t.advance(2000);assert.equal(t.run('remaining'),sn*1000-2000);
  t.hide(true);t.advance(200000);assert.equal(t.run('remaining'),sn*1000-2000);t.hide(false);
  t.dialog(true);t.advance(5000);assert.equal(t.run('remaining'),sn*1000-2000);t.dialog(false);
  const a=t.answer();t.guess(a);t.advance(sn*1000);assert.equal(t.run('expired'),true);t.solve();assert.equal(t.run('complete'),false,'süre bitince hamle yapılamaz');
  t.run("$('retry').onclick()");assert.equal(t.run('remaining'),sn*1000);assert.equal(t.run('expired'),false);assert.equal(t.run('guess'),a);t.solve();assert.equal(t.run('complete'),true);
 }
 // Ayarlar: süre durur, dönünce aynı görev yeni ayarla sürer; biten görev yeniden oynanmaz.
 t=boot(`?oyun=${mode}&difficulty=hard&duration=60`);t.start();t.advance(1000);t.run('openEntry()');t.advance(120000);assert.equal(t.run('expired'),false);t.start();assert.equal(t.run('remaining'),60000);assert.equal(t.run('round'),0);
 t.guess(t.answer());t.solve();t.run('openEntry()');t.start();assert.equal(t.run('round'),1);assert.equal(t.run('starsTotal()'),3);assert.equal(t.run('guess'),null);
}
// Sayı Kargo: makine kurulan sayıyı okur; sıfır atlanırsa sayı küçülür.
let t=boot('?oyun=kargo');t.start();assert.equal(t.node('cards').innerHTML,'','tahminden önce kasa görünmez');t.guess(8);
for(const n of [2,4])t.node('rk'+n).onclick();t.node('ks1').onclick();t.node('rk6').onclick();t.node('ks2').onclick();for(const n of [3,0,5])t.node('rk'+n).onclick();t.run('check()');
assert.match(t.node('status').textContent,/“İki yüz kırk altı bin üç yüz beş”/);assert.match(t.node('status').textContent,/Binler kasası üç basamak ister/);
t.node('ks1').onclick();t.node('sil').onclick();for(const n of [6,0,0])t.node('rk'+n).onclick();t.run('check()');assert.match(t.node('status').textContent,/“Yirmi dört milyon altı yüz bin üç yüz beş”/);assert.equal(t.run('complete'),false);
t.node('ks1').onclick();for(let i=0;i<3;i++)t.node('sil').onclick();for(const n of [0,0,6])t.node('rk'+n).onclick();t.run('check()');assert.equal(t.run('complete'),true);
// Aynı sayıyı yanlış bölmek: sayı doğru okunur fakat kasaların sınırı düzeltilmeli.
t=boot('?oyun=kargo');t.start();t.guess(8);
for(const [i,g] of ['240','063','05'].entries()){t.node('ks'+i).onclick();for(const n of g)t.node('rk'+n).onclick()}
t.run('check()');assert.equal(t.run('complete'),false);assert.match(t.node('status').textContent,/Sayı doğru, bölük sınırları yanlış/);
// İksir: aynı kaba dokunmak miktarı değiştirmez; farklı kap boşaltmadan seçilemez.
t=boot('?oyun=iksir');t.start();t.guess(t.answer());
t.node('kap0').onclick();t.node('dok').onclick();assert.match(t.node('status').textContent,/Toplam: 1\/4 L/);
t.node('kap0').onclick();t.node('kap1').onclick();assert.match(t.node('status').textContent,/önce silindirleri boşalt/);
t.node('dok').onclick();t.run('check()');assert.equal(t.run('complete'),true);assert.match(t.node('status').textContent,/En az dökümle hazır/);
t.run('next()');t.guess(t.answer());t.node('kap0').onclick();t.node('dok').onclick();t.node('bosalt').onclick();t.node('kap1').onclick();
for(let i=0;i<6;i++)t.node('dok').onclick();t.run('check()');assert.equal(t.run('complete'),true);
// Işık Rotası: 90'a tamamlama yanılgısı adıyla söylenir.
t=boot('?oyun=isik');t.start();for(let i=0;i<3;i++){t.guess(t.answer());t.solve();t.run('next()')}t.guess(50);assert.match(t.node('status').textContent,/90’a tamamladın/);
// Açı Ustası: öbür ölçek okununca söylenir, doğru sayı yazılmaz.
t=boot('?oyun=aci');t.start();t.guess(50);t.wrong();assert.match(t.node('status').textContent,/iki ölçek var/);assert.doesNotMatch(t.node('status').textContent,/50/);
// Ayna: şekli olduğu gibi kaydırmak ayrı söylenir.
t=boot('?oyun=ayna');t.start();t.guess(t.answer());t.wrong();assert.match(t.node('status').textContent,/kaydırdın/);
console.log(`PASS ${OYUN.length} oyun × üç zorluk × beş görev: tahmin kilidi, yıldız, yanlış hamle, kayıt/devam, bozuk kayıt, süre, ayarlar, oyun sonu, 2. tur. DOM benzetimi.`);


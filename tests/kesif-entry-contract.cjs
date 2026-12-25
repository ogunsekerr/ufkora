// Üç keşif oyunu: tahmin kilidi, süre, yıldız, kayıt, devam ve oyun sonu. DOM benzetimi; tarayıcı testi değildir.
const assert=require('node:assert/strict'),boot=require('./kesif-ortam.js');
for(const mode of ['isik','cember','kargo']){
 let t=boot(`?oyun=${mode}&difficulty=bad&duration=60x`);assert.equal(t.run('difficulty'),'easy');assert.equal(t.run('duration'),0);assert.equal(t.run('started'),false);t.advance(90000);assert.equal(t.run('expired'),false);
 t=boot(`?oyun=${mode}&difficulty=hard&difficulty=easy&duration=60&duration=120`);assert.equal(t.run('difficulty'),'easy');assert.equal(t.run('duration'),0);
 for(const d of ['easy','medium','hard']){
  t=boot(`?oyun=${mode}&difficulty=${d}&duration=120`);t.start();
  for(let r=0;r<5;r++){
   assert.equal(t.run('round'),r);assert.equal(t.run('remaining'),120000);
   // Tahmin boş başlar; yazılmadan hiçbir hamle yapılamaz.
   assert.equal(t.run('guess'),null);assert.equal(t.node('guess-value').value,'');assert.equal(t.node('lock').disabled,true);assert.equal(t.node('work').hidden,true);
   t.run('lockGuess()');assert.equal(t.run('guess'),null);t.solve();assert.equal(t.run('complete'),false);assert.equal(t.run('attempts'),0);
   assert.equal(t.run('showProtractor'),false,'açıölçer tahminden önce kapalı');
   const a=t.answer();t.guess(a);assert.equal(t.run('guess'),a);t.guess(a+1);assert.equal(t.run('guess'),a,'kilitlenen tahmin değişmez');
   if(mode==='isik')assert.equal(t.run('showProtractor'),d==='easy'||r<3);
   // Eksik iş deneme sayılmaz.
   if(mode!=='isik'){t.run('drawn.clear();slots=[null,null,null];check()');assert.equal(t.run('attempts'),0);assert.equal(t.run('complete'),false)}
   t.solve();assert.equal(t.run('complete'),true);assert.match(t.node('status').textContent,/^✓ Doğru\./);assert.equal(t.run('res[round]'),3);
   const left=t.run('remaining');t.advance(10000);assert.equal(t.run('remaining'),left);
   t.run('check();retry()');assert.equal(t.run('complete'),true);assert.equal(t.run('starsTotal()'),3*(r+1),'biten görev yeniden puan vermez');
   t.run('next()');
  }
  assert.equal(t.run('started'),false);assert.equal(t.ends.length,1);const e=t.ends[0];assert.equal(e.yildiz,15);assert.equal(e.enCok,15);assert.equal(e.satirlar.length,5);assert(e.satirlar.every(x=>x.tuttu===true));assert(e.soru&&e.siradaki.url&&e.atolye);
  // Aynı kayıtla sayfa yeniden açılınca sonuç ekranı gelir; "tekrar" 2. turu başlatır.
  const again=boot('?oyun='+mode,t.store);assert.equal(again.ends.length,1);assert.equal(again.ends[0].yildiz,15);const first=JSON.stringify(again.run('data'));again.ends[0].tekrar();assert.equal(again.run('tur'),2);assert.equal(again.run('starsTotal()'),0);assert.notEqual(JSON.stringify(again.run('data')),first);assert.equal(again.run('guess'),null);
 }
 // Yanlış tahmin ve yanlış hamle yıldızı düşürür; ipucu düzeyi zorluğa bağlıdır.
 t=boot('?oyun='+mode);t.start();t.guess(0);t.wrong();assert.equal(t.run('complete'),false);assert.match(t.node('status').textContent,/^↻ Yeniden dene\./);t.solve();assert.equal(t.run('res[0]'),1);assert.equal(t.run('rows[0].tuttu'),false);
 // Yarıda kalan oyun: tahmin, deneme sayısı, görev ve yıldızlar geri gelir.
 t.run('next()');const b=t.answer();t.guess(b);t.wrong();
 let k=boot('?oyun='+mode,t.store);assert.equal(k.resumes.length,1);assert.equal(k.run('started'),false);k.resumes[0].devam();assert.equal(k.run('round'),1);assert.equal(k.run('guess'),b);assert.equal(k.run('attempts'),1);assert.equal(k.run('starsTotal()'),1);k.solve();assert.equal(k.run('res[1]'),2,'yeniden yükleme ilk deneme yıldızını geri vermez');
 // Biten görevden sonra yeniden yükleme sıradaki göreve gelir.
 k=boot('?oyun='+mode,k.store);k.resumes[0].devam();assert.equal(k.run('round'),2);assert.equal(k.run('guess'),null);
 k=boot('?oyun='+mode,k.store);k.resumes[0].bastan();k.start();assert.equal(k.run('round'),0);assert.equal(k.run('starsTotal()'),0);
 for(const bad of ['x','null','{"v":1,"veri":{"tur":0}}','{"v":1,"veri":{"tur":1,"gorev":3,"res":[1],"rows":[]}}','{"v":1,"veri":{"tur":1,"gorev":1,"res":[9],"rows":[{}]}}']){const c=boot('?oyun='+mode,{['ufkora-oyun-'+mode]:bad});assert.equal(c.resumes.length,0,'bozuk kayıt yok sayılır');c.start();assert.equal(c.run('round'),0)}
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
// Cevap ekranda yazmaz: kasalarda bölük adı yok, çember hedefi çizilmez.
let t=boot('?oyun=kargo');t.start();t.guess(8);assert(t.node('cards').children.every(b=>/^\d+$/.test(b.textContent)));t.wrong();assert(t.node('cards').children.every(b=>/^\d+$/.test(b.textContent)));
assert.match(t.node('status').textContent,/yuvasına yeniden bak/);
assert(!t.html.includes('setLineDash'),'hedef çember çizilmemeli');
t=boot('?oyun=kargo&difficulty=hard');t.start();t.guess(8);t.wrong();t.wrong();assert.doesNotMatch(t.node('status').textContent,/yuvasına/);
t=boot('?oyun=kargo&difficulty=medium');t.start();t.guess(8);t.wrong();assert.doesNotMatch(t.node('status').textContent,/yuvasına/);t.wrong();assert.match(t.node('status').textContent,/yuvasına/);
console.log('PASS üç oyun × üç zorluk × beş görev: tahmin kilidi, yıldız, kayıt/devam, bozuk kayıt, süre, ayarlar, oyun sonu, 2. tur. DOM benzetimi.');

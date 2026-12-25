// Keşif turları: her tur çözülebilir mi, zorluk sırası korunuyor mu, art arda turlar farklı mı, cevaplar doğru mu?
const assert=require('node:assert/strict'),boot=require('./kesif-ortam.js');
const J=JSON.stringify,N=200;
const {isik,cember,kargo,oku}=boot('?oyun=isik').run('UfkoraKesif');
assert.equal(J(isik(1)),J([40,115,70,55,125]));assert.equal(J(cember(1)),J([3,4,5,2,4]));
assert.equal(J(kargo(1).map(x=>x.words)),J(['Yirmi dört milyon altı bin üç yüz beş','Üç milyon seksen beş','Yüz iki milyon kırk bin yedi','Sekiz milyon sekiz bin sekiz','Yetmiş milyon dokuz yüz bin iki']));
assert.equal(oku(['1','001','100']),'Bir milyon bin yüz');assert.equal(oku(['110','011','000']),'Yüz on milyon on bir bin');
// Okunuştan sayıya bağımsız çözüm: üretilen her sayı okunuşundan tek türlü geri yazılır.
const D={bir:1,iki:2,üç:3,dört:4,beş:5,altı:6,yedi:7,sekiz:8,dokuz:9,on:10,yirmi:20,otuz:30,kırk:40,elli:50,altmış:60,yetmiş:70,seksen:80,doksan:90};
function geri(s){let top=0,ara=0;for(const w of s.toLocaleLowerCase('tr-TR').split(' ')){if(w==='yüz')ara=(ara||1)*100;else if(w==='bin'){top+=(ara||1)*1000;ara=0}else if(w==='milyon'){top+=ara*1e6;ara=0}else{assert(D[w],w);ara+=D[w]}}return top+ara}
for(let t=1;t<=N;t++){
 const a=isik(t),b=cember(t),c=kargo(t);
 assert.equal(J(isik(t)),J(a));assert.equal(J(cember(t)),J(b));assert.equal(J(kargo(t)),J(c),'aynı tur aynı sayıları vermeli');
 assert(a.length===5&&a.every(x=>Number.isInteger(x)&&x>=25&&x<=165&&x%5===0&&x!==90));assert.equal(new Set(a).size,5);
 assert(a[0]<90&&a[0]%10===0);assert(a[1]>90&&a[1]%10===5);assert(a[2]%10===0);assert(a[3]<90&&a[3]%10===5);assert(a[4]>90&&a[4]%10===5);
 assert(b.length===5&&b.every(x=>Number.isInteger(x)&&x>=2&&x<=6),'pergel 1–6 cm açılır');assert(b.every((x,i)=>!i||x!==b[i-1]));
 assert.equal(c.length,5);
 c.forEach((x,i)=>{
  const n=x.groups.join('');assert.match(n,/^[1-9]\d{6,8}$/);assert.equal(geri(x.words),Number(n));assert.equal(x.words[0],x.words[0].toLocaleUpperCase('tr-TR'));
  assert(x.groups.slice(1).every(g=>g.length===3)&&String(Number(x.groups[0]))===x.groups[0]);
  assert.equal(J([...x.crates].sort()),J([...x.groups].sort()));if(i!==3){assert.notEqual(J(x.crates),J(x.groups));assert.notEqual(J(x.crates),J([...x.groups].reverse()))}
 });
 assert.equal(J(c.map(x=>x.groups[0].length)),J([2,1,3,1,2]),'sayı uzunluğu sırası korunur');assert.equal(c[1].groups[1],'000');
 if(t>1){assert(isik(t-1).every((x,i)=>x!==a[i]));assert.notEqual(J(cember(t-1)),J(b));kargo(t-1).forEach((x,i)=>assert.notEqual(x.words,c[i].words,`tur ${t} görev ${i+1}`))}
}
// Üretilen turlar gerçek oyun akışında doğru cevapla biter.
for(const mode of ['isik','cember','kargo'])for(let tur=1;tur<=40;tur++){
 const t=boot('?oyun='+mode);t.start();t.run(`startRound(${tur})`);
 for(let i=0;i<5;i++){t.guess(t.answer());t.solve();assert.equal(t.run('res[round]'),3,`${mode} tur ${tur} görev ${i+1}`);t.run('next()')}
 assert.equal(t.ends[0].yildiz,15);
}
console.log(`PASS ${N} tur × 3 oyun: çözülebilir, zorluk sırası sabit, art arda turlar farklı; 40 tur baştan sona oynandı.`);

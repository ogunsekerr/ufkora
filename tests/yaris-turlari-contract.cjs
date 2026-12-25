// Yarış oyunlarının sayılarını oyundan bağımsız kurallarla yeniden çözer. Tarayıcı ya da cihaz kanıtı değildir.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const obeb=(a,b)=>b?obeb(b,a%b):a;
const rng=t=>()=>{t|=0;t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const Y={obeb,tam:(r,a,b)=>a+Math.floor(r()*(b-a+1)),sec:(r,d)=>d[Math.floor(r()*d.length)],karistir(r,d){d=[...d];for(let i=d.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d}};
const yukle=ad=>{const window={};vm.runInNewContext(fs.readFileSync(`features/yaris/${ad}.js`,'utf8'),{window,Y,Image:class{}});return window.OYUN};
const keci=yukle('keci-gecidi'),cit=yukle('cit-kosusu');let n=0;
for(let z=0;z<3;z++)for(let t=1;t<=100;t++){
 const k=keci.turlar(rng(t*31+z),z);assert.equal(k.length,5);
 for(const {N,canlar,yosun,en} of k){
  const iyi=[];for(let b=1;b<=12;b++)if(N%b===0&&canlar.every(c=>c%b===0)&&!(yosun&&yosun%b===0))iyi.push(b);
  assert.deepEqual([...keci._ic.gecenler({N,canlar,yosun})],iyi,`keçi ${N}/${canlar}/${yosun}`);
  assert.equal(en,Math.max(...iyi));assert(en>=3);n++}
 const c=cit.turlar(rng(t*31+z),z);assert.equal(c.length,5);
 for(const o of c){
  const dolu=(x,y)=>o.engel.some(e=>x>=e.x&&x<e.x+e.w&&y>=e.y&&y<e.y+e.h),iyi=new Set();
  for(let w=1;w<=12;w++)for(let h=1;h<=8;h++){const a=w*h,p=2*(w+h);
   if((o.p&&p!==o.p)||(o.enAz?a<o.a:a!==o.a))continue;
   for(let x=0;x+w<=12;x++)for(let y=0;y+h<=8;y++){let bos=true;for(let i=x;i<x+w&&bos;i++)for(let j=y;j<y+h;j++)if(dolu(i,j)){bos=false;break}if(bos)iyi.add(w+'x'+h)}}
  assert(iyi.size>0,'çözümsüz çit turu');assert.deepEqual(new Set(Array.from(cit._ic.gecerliler(o),q=>q.join('x'))),iyi);
  const cv=Array.from(cit._ic.gecerliler(o),q=>2*(q[0]+q[1]));assert.equal(cv[0],Math.min(...cv));n++}}
for(const ad of['keci-gecidi','cit-kosusu']){const js=fs.readFileSync(`features/yaris/${ad}.js`,'utf8'),h=fs.readFileSync(`oyun-atolyesi/${ad}.html`,'utf8');
 for(const g of js.match(/fromEntries\('([^']+)'/)[1].split(' '))assert(fs.existsSync(`assets/oyun/yaris/${g}.webp`),g);
 for(const m of h.matchAll(/(?:src|href)="(\.\.\/[^"?]+)/g))assert(fs.existsSync('oyun-atolyesi/'+m[1]),m[1]);assert(!/https?:/.test(h.replace(/<meta[^>]*>/g,'')))}
console.log(`PASS yarış: ${n} tur bağımsız çözüldü (Keçi Geçidi, Çit Koşusu), her turun çözümü var; görsel ve dosya yolları yerinde.`);

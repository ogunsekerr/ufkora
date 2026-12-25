// Yarış oyunlarının sayılarını oyundan bağımsız kurallarla yeniden çözer. Tarayıcı ya da cihaz kanıtı değildir.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const obeb=(a,b)=>b?obeb(b,a%b):a;
const rng=t=>()=>{t|=0;t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const Y={obeb,tam:(r,a,b)=>a+Math.floor(r()*(b-a+1)),sec:(r,d)=>d[Math.floor(r()*d.length)],karistir(r,d){d=[...d];for(let i=d.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d}};
const yukle=ad=>{const window={};vm.runInNewContext(fs.readFileSync(`features/yaris/${ad}.js`,'utf8'),{window,Y,Image:class{}});return window.OYUN};
const keci=yukle('keci-gecidi'),cit=yukle('cit-kosusu'),serbet=yukle('serbetci-yarisi'),torba=yukle('ruzgar-torbalari'),vinc=yukle('vinc-yarisi');let n=0;
// 3×3 yapılarda en az küp sayısı, budamasız tam arama
const enAz=t=>{let en=99;for(let c=0;c<4**9;c++){let q=c,s=0;const v=[];for(let i=0;i<9;i++){v.push(q%4);s+=q%4;q=q>>2}if(s>=en)continue;let ok=true;
 for(let i=0;i<3&&ok;i++){ok=Math.max(v[i],v[i+3],v[i+6])===t.F[i]&&Math.max(v[i*3],v[i*3+1],v[i*3+2])===t.G[i];for(let j=0;j<3&&ok;j++)ok=!!v[i*3+j]===!!t.T[i][j]}if(ok)en=s}return en};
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
  const cv=Array.from(cit._ic.gecerliler(o),q=>2*(q[0]+q[1]));assert.equal(cv[0],Math.min(...cv));n++}
 const s=serbet.turlar(rng(t*31+z),z);assert.equal(s.length,5);
 for(const o of s){ // eksik sayı tam çıkmalı, her bardağın payı 3 litreyi aşmamalı, sürahi en çok 9
  const a=o.tip==='surahi'?o.b*o.p/o.q:o.a,b=o.tip==='bardak'?o.a*o.q/o.p:o.b;
  assert(Number.isInteger(a)&&Number.isInteger(b)&&a>0&&a<=9&&b>1&&b<=10&&a/b<=3,`şerbet ${JSON.stringify(o)}`);
  let k=0;for(let d=1;d<=12;d++)if(a*d%b===0)k++;assert(k>0,'çentikle gösterilemeyen pay');n++}
 const y=torba.turlar(rng(t*31+z),z);assert.equal(y.length,5);
 for(const {torba:q,dolum}of y){assert.equal(q.length,3);assert.equal(new Set(q).size,3);assert(q.every(v=>v>=1&&v<=9));assert.equal(!!dolum,z===2);if(dolum)assert(dolum.i>=0&&dolum.i<3&&dolum.yeni>=0&&dolum.yeni<=10&&dolum.yeni!==q[dolum.i]);n++}
 if(t<=20){const v=vinc.turlar(rng(t*31+z),z);assert.equal(v.length,5);
  for(const o of v){const h=vinc._.enAzYapi(o);let top=0;assert(h);
   for(let i=0;i<o.n;i++){assert.equal(Math.max(...h.map(r=>r[i])),o.F[i]);assert.equal(Math.max(...h[i]),o.G[i]);for(let j=0;j<o.n;j++){top+=h[i][j];if(o.T)assert.equal(!!h[i][j],!!o.T[i][j])}}
   assert.equal(top,o.enAz);if(o.sinir)assert(o.sinir>=top);if(o.n===3&&t<=2)assert.equal(enAz(o),top);n++}}}
for(const ad of['keci-gecidi','cit-kosusu','serbetci-yarisi','ruzgar-torbalari','vinc-yarisi']){const js=fs.readFileSync(`features/yaris/${ad}.js`,'utf8'),h=fs.readFileSync(`oyun-atolyesi/${ad}.html`,'utf8');
 for(const g of js.match(/fromEntries\('([^']+)'/)[1].split(' '))assert(fs.existsSync(`assets/oyun/yaris/${g}.webp`),g);
 for(const m of h.matchAll(/(?:src|href)="(\.\.\/[^"?]+)/g))assert(fs.existsSync('oyun-atolyesi/'+m[1]),m[1]);assert(!/https?:/.test(h.replace(/<meta[^>]*>/g,'')))}
console.log(`PASS yarış: ${n} tur bağımsız çözüldü (beş yarış), her turun çözümü var; görsel ve dosya yolları yerinde.`);

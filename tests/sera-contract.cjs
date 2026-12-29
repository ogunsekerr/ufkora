// Sera Planlayıcısı: her turda sayıların matematiği ve zorluk sırası. Tarayıcı testi değildir.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('oyun-atolyesi/sera.html','utf8');
const w={},ctx=vm.createContext({window:w});
vm.runInContext(fs.readFileSync('features/shared/oyun-parcalari.js','utf8'),ctx);ctx.UfkoraOyun=w.UfkoraOyun;
const {levelsFor,EN_COK_SIRA}=vm.runInContext(`(()=>{${html.slice(html.indexOf('const POOL='),html.indexOf('let round=0'))};return{levelsFor,EN_COK_SIRA}})()`,ctx);
const ways=n=>{let k=0;for(let a=1;a*a<=n;a++)if(n%a===0)k++;return k};
assert.deepEqual([...levelsFor(0)].slice(0,6).map(l=>l.n),[12,18,16,13,36,24]);
for(let r=0;r<3;r++){
 const levels=levelsFor(r),n=levels.slice(0,6).map(l=>l.n),good=levels[6].pick.filter(x=>ways(x)>=levels[6].need);
 assert.equal(good.length,1,`round ${r}: exactly one cart works`);
 assert.equal(new Set([...n,...good]).size,7,`round ${r}: no repeated number`);
 assert.ok(Math.max(...n,...good)<=60);
 assert.deepEqual([ways(n[0]),ways(n[1]),ways(n[3]),ways(n[5])],[3,3,1,4]);
 assert.ok(Number.isInteger(Math.sqrt(n[2])));assert.ok(ways(n[4])>=5);
 if(r)n.forEach((x,i)=>assert.notEqual(x,levelsFor(r-1)[i].n));
}
assert.ok(html.includes("UfkoraOyun.kayit('sera')")&&html.includes('UfkoraOyun.bitis('));
// Usta turu: adaylar ipuçlarından bağımsız sayılır.
for(let r=3;r<203;r++){
 const lv=JSON.parse(JSON.stringify(levelsFor(r)));
 assert.deepEqual(JSON.parse(JSON.stringify(levelsFor(r))),lv,'aynı tur aynı sayıları vermeli');
 assert.equal(lv.length,7);assert.equal(new Set(lv.slice(0,6).map(l=>l.n)).size,6);
 assert.equal(lv[6].pick.filter(x=>ways(x)>=lv[6].need).length,1);
 lv.slice(0,6).forEach(({n,kapali:p},i)=>{
  const kural=[...p.tam.map(k=>x=>x%k===0),...p.artar.map(k=>x=>x%k!==0),...(p.kalan?[x=>x%p.kalan[0]===p.kalan[1]]:[])];
  const bul=k=>{const c=[];for(let x=20;x<=60;x++)if(k.every(f=>f(x)))c.push(x);return c},c=bul(kural);
  assert.ok(c.includes(n)&&c.length>=2&&c.length<=4,`tur ${r+1}, araba ${i+1}: ${c}`);
  assert.ok(!p.kalan||p.kalan[1]>0);
  kural.forEach((_,j)=>assert.ok(bul(kural.filter((_,t)=>t!==j)).length>c.length,`tur ${r+1}, araba ${i+1}: boşuna ipucu`));
  let ayirir=false;for(let k=2;k<=EN_COK_SIRA;k++)if(new Set(c.map(x=>x%k)).size===c.length)ayirir=true;
  assert.ok(ayirir,`tur ${r+1}, araba ${i+1}: tek deneme ayırmalı`);
 });
}
assert.ok(EN_COK_SIRA<20,'deneme sırası sayıyı doğrudan göstermemeli');
console.log('PASS sera: 3 open and 200 hidden rounds, one valid cart, stable difficulty order, saved progress and ending wired');

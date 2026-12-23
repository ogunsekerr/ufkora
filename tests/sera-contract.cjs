// Sera Planlayıcısı: her turda sayıların matematiği ve zorluk sırası. Tarayıcı testi değildir.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('oyun-atolyesi/sera.html','utf8');
const levelsFor=vm.runInNewContext(html.slice(html.indexOf('const POOL='),html.indexOf('let round=0'))+';levelsFor');
const ways=n=>{let k=0;for(let a=1;a*a<=n;a++)if(n%a===0)k++;return k};
assert.deepEqual([...levelsFor(0)].slice(0,6).map(l=>l.n),[12,18,16,13,36,24]);
for(let r=0;r<60;r++){
 const levels=levelsFor(r),n=levels.slice(0,6).map(l=>l.n),good=levels[6].pick.filter(x=>ways(x)>=levels[6].need);
 assert.equal(good.length,1,`round ${r}: exactly one cart works`);
 assert.equal(new Set([...n,...good]).size,7,`round ${r}: no repeated number`);
 assert.ok(Math.max(...n,...good)<=60);
 assert.deepEqual([ways(n[0]),ways(n[1]),ways(n[3]),ways(n[5])],[3,3,1,4]);
 assert.ok(Number.isInteger(Math.sqrt(n[2])));assert.ok(ways(n[4])>=5);
 if(r)n.forEach((x,i)=>assert.notEqual(x,levelsFor(r-1)[i].n));
}
assert.ok(html.includes("UfkoraOyun.kayit('sera')")&&html.includes('UfkoraOyun.bitis('));
console.log('PASS sera: 60 rounds, one valid cart, stable difficulty order, saved progress and ending wired');

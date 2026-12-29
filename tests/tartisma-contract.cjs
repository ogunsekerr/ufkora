// Sınıf Tartışması: her çalışma, her soru biçimi, rastgele sayılarla. Seçenekler farklı, doğru cevap geçerli, metin eksiksiz.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const kok=path.join(__dirname,'..'),oku=f=>fs.readFileSync(path.join(kok,f),'utf8');
const w={UfkoraOyun:{rng:()=>Math.random}};w.window=w;vm.createContext(w);
vm.runInContext(oku('features/kesif/sayilar.js'),w);vm.runInContext(oku('features/ogretmen/tartisma-sorulari.js'),w);
const S=w.UfkoraTartisma;assert.equal(S.length,10);assert.equal(new Set(S.map(s=>s.id)).size,10);
let n=0;
for(const s of S)for(let t=0;t<s.havuz.length;t++)for(let k=0;k<400;k++){
 const q=s.uret(t),ad=s.id+' '+q.soru;n++;
 assert(q.soru&&q.tartis&&q.cozum,ad);assert(!/undefined|NaN/.test(JSON.stringify(q)),ad);
 assert(q.secenek.length>=2&&new Set(q.secenek).size===q.secenek.length,ad+q.secenek);assert(q.dogru>=0&&q.dogru<q.secenek.length,ad);
 if(q.gorsel)for(const acik of [false,true])assert(!/undefined|NaN/.test(q.gorsel(acik)||''),ad);
 if(s.id==='mumkun')assert(!q.gorsel||!q.gorsel(false),'Mümkün mü çizimi cevabı önceden göstermez');
 const d=q.secenek[q.dogru],sayi=q.soru.match(/\d+/g)?.map(Number);
 if(s.id==='kalan'){const[a,b]=t===2?[sayi[0],sayi[1]]:[sayi[0],sayi[1]];assert.equal(Number(d),t===0?Math.ceil(a/b):t===1?Math.floor(a/b):a%b,ad)}
 if(s.id==='alisveris'){const a=sayi[2]*4,b=sayi[4]*3;assert.equal(d,a<b?'A paketi':a>b?'B paketi':'İkisi aynı',ad)}
 if(s.id==='curut'){const[a,b,c,e]=q.gorsel().match(/aria-label="([^"]+)"/)[1].match(/\d+/g).map(Number),C=a+b===c+e,A=a*b===c*e;assert.equal(d,(q.soru.includes('Çevreleri eşitse')?C&&!A:A&&!C)?'Çürütür':'Çürütmez',ad)}
 if(s.id==='spiker')assert.match(d.replace(/ /g,''),/^\d{8}$/,ad);
}
console.log(`PASS 10 çalışma, ${n} soru: seçenekler farklı, cevaplar bağımsız hesapla aynı.`);

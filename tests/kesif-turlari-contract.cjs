// Keşif turları: her tur çözülebilir mi, zorluk sırası korunuyor mu, art arda turlar farklı mı, cevaplar doğru mu?
const assert=require('node:assert/strict'),boot=require('./kesif-ortam.js');
const J=JSON.stringify,N=200;
const K=boot('?oyun=isik').run('UfkoraKesif'),{oku,makine,bolge,yuzey}=K;
const OYUN=['isik','cember','kargo','iksir','aci','ayna','cokgen','boya'];
assert.equal(J(K.isik(1)),J([40,115,70,140,65]));assert.equal(J(K.cember(1).map(x=>x.r)),J([3,4,5,2,4]));
assert.equal(J(K.kargo(1).slice(0,3).map(x=>x.words)),J(['Yirmi dört milyon altı bin üç yüz beş','Üç milyon seksen beş','Yüz iki milyon kırk bin yedi']));
assert.equal(J(K.kargo(1).slice(3).map(x=>x.groups.join(''))),J(['305240006','006240305']));
assert.equal(oku(['1','001','100']),'Bir milyon bin yüz');assert.equal(oku(['110','011','000']),'Yüz on milyon on bir bin');
assert.equal(makine(['24','6','305']),'İki yüz kırk altı bin üç yüz beş');assert.equal(makine(['3','','085']),'Üç bin seksen beş');assert.equal(makine(['006','240','305']),'Altı milyon iki yüz kırk bin üç yüz beş');
// Okunuştan sayıya bağımsız çözüm: üretilen her sayı okunuşundan tek türlü geri yazılır.
const D={bir:1,iki:2,üç:3,dört:4,beş:5,altı:6,yedi:7,sekiz:8,dokuz:9,on:10,yirmi:20,otuz:30,kırk:40,elli:50,altmış:60,yetmiş:70,seksen:80,doksan:90};
function geri(s){let top=0,ara=0;for(const w of s.toLocaleLowerCase('tr-TR').split(' ')){if(w==='yüz')ara=(ara||1)*100;else if(w==='bin'){top+=(ara||1)*1000;ara=0}else if(w==='milyon'){top+=ara*1e6;ara=0}else{assert(D[w],w);ara+=D[w]}}return top+ara}
// Doğruların kesişiminden bağımsız hesap: bölgenin her köşesi iki ayrı doğrunun üstünde ve kovayla aynı tarafta mı?
const uz=([x,y,a],[u,v])=>(u-x)*Math.sin(a*Math.PI/180)+(v-y)*Math.cos(a*Math.PI/180);
for(let t=1;t<=N;t++){
 const T=Object.fromEntries(OYUN.map(o=>[o,K[o](t)]));
 for(const o of OYUN){assert.equal(J(K[o](t)),J(T[o]),'aynı tur aynı sayıları vermeli');assert.equal(T[o].length,5);if(t>1)assert.notEqual(J(K[o](t-1)),J(T[o]),`${o} ${t}`)}
 const a=T.isik;assert(a.every(x=>Number.isInteger(x)&&x>=25&&x<=165&&x%5===0&&x!==90));
 assert(a[0]<90&&a[0]%10===0);assert(a[1]>90&&a[1]%10===5);assert(a[2]%10===0);assert(a[3]>90&&180-a[3]!==a[3]-90,'komşu açıda iki yanılgı ayrılabilir');assert(a[4]<90);
 T.cember.forEach((c,i)=>{
  assert(c.r>=2&&c.r<=6);assert.equal(c.tip,['yaricap','yaricap','cap','nokta','nokta'][i]);if(c.p)assert.equal(Math.hypot(...c.p),c.r);
  assert.equal(new Set([...c.vida,c.p].map(String)).size,4);assert(new Set(c.yer).size>1&&c.yer.includes(1));
  c.vida.forEach((v,k)=>{const u=Math.hypot(...v);assert.equal(c.yer[k],u<c.r?0:u===c.r?1:2);assert(u===c.r||Math.abs(u-c.r)>.17,'gözle ayırt edilir');assert(Math.abs(v[0])<=10&&Math.abs(v[1])<=6)});
 });
 T.kargo.forEach((x,i)=>{
  const n=x.groups.join('');
  if(i<3){assert.match(n,/^[1-9]\d{6,8}$/);assert.equal(geri(x.words),Number(n));assert.equal(makine(x.groups),x.words);assert(x.groups.slice(1).every(g=>g.length===3))}
  else{const p=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(o=>Number(o.map(k=>x.crates[k]).join('')));assert.equal(Number(n),i===3?Math.max(...p):Math.min(...p));assert.equal(new Set(p).size,6);assert.equal(J([...x.crates].sort()),J([...x.groups].sort()));assert.equal(geri(makine(x.groups)),Number(n))}
 });
 assert.equal(new Set(T.kargo.slice(0,3).map(x=>x.groups[0].length)).size,3);assert.equal(T.kargo[1].groups[1],'000');assert.equal(T.kargo[4].groups[0][0],'0');assert.equal(J(T.kargo[3].crates),J(T.kargo[4].crates));
 T.iksir.forEach(r=>{const olur=r.kap.filter(k=>r.n*k%r.d===0);assert(olur.length>=1&&!r.kap.includes(r.d)&&r.n>0&&r.n<3*r.d);assert(Number.isInteger(12*r.n/r.d));assert(Math.min(...olur.map(k=>r.n*k/r.d))<=12,'en çok 12 döküm')});
 T.aci.forEach((x,i)=>{assert.equal(x.tip,['yerlestir','yerlestir','oku','vur','vur'][i]);assert(x.a%5===0&&Math.abs(x.a-90)>=15);const y=x.kol+x.yon*x.a;assert(y>=0&&y<=180)});
 T.ayna.forEach((x,i)=>{
  assert.equal(x.tip,['dikey','yatay','dikey','yatay','egik'][i]);assert.equal(x.kayip,i===2||i===3);
  x.n.forEach((p,k)=>{const g=x.g[k];for(const q of [p,g])assert(Math.abs(q[0])<=9&&Math.abs(q[1])<=5);
   // Orta nokta aynanın üstünde, birleştiren doğru aynaya dik.
   const o=[(p[0]+g[0])/2,(p[1]+g[1])/2],f=[g[0]-p[0],g[1]-p[1]];
   if(x.tip==='dikey')assert(o[0]===x.m&&f[1]===0);else if(x.tip==='yatay')assert(o[1]===x.m&&f[0]===0);else assert(o[1]===o[0]+x.m&&f[0]===-f[1])});
  const sabit=x.n.map((p,k)=>String(p)===String(x.g[k]));if(i===4)assert.equal(J(sabit),J([0,1,2].map(k=>k===x.sabit)));else assert(!sabit.includes(true));
  assert.notEqual(J(x.n.map(p=>[p[0]-x.n[0][0],p[1]-x.n[0][1]])),J(x.g.map(p=>[p[0]-x.g[0][0],p[1]-x.g[0][1]])),'kaydırmayla çözülemez');
 });
 T.cokgen.forEach((c,i)=>{
  const b=bolge(c.d,c.kova);assert.equal(b.ustunde,false);assert(!(b.kapali&&b.kenar===c.hedef),'başta çözülü değil');assert.equal(c.d.length,c.hedef);
  // "Oluşur" denenlerde kovayı taşımak yeter; "oluşmaz" denenlerde hiçbir bölge hedef kenarı vermez.
  let var_=false;for(let x=95;x<=845;x+=12)for(let y=50;y<=525;y+=12){const q=bolge(c.d,[x,y]);if(q.kapali&&q.kenar===c.hedef){var_=true;
   q.nokta.forEach(p=>assert(c.d.filter(l=>Math.abs(uz(l,p))<1e-6).length>=2&&c.d.every(l=>uz(l,p)*Math.sign(uz(l,[x,y]))>-1e-6)))}}
  assert.equal(var_,c.kapali,`çokgen ${t}/${i+1}`);
 });
 T.boya.forEach(b=>{const h=b.blok[0]*b.blok[1]+b.blok[1]*b.blok[2]+b.blok[0]*b.blok[2];assert.equal(b.once,2*h);assert.equal(b.sonra,yuzey(b.blok,b.cikan))});
 assert.equal(J(T.boya.map(b=>Math.sign(b.sonra-b.once))),J([0,-1,1,1,-1]));
}
// Belgedeki örnekler: 2×2×2 köşe 24, iki üst küp 22; 3×3×3 yüz ortası 58.
assert.equal(yuzey([2,2,2],[[1,1,1]]),24);assert.equal(yuzey([2,2,2],[[1,1,1],[0,1,1]]),22);assert.equal(yuzey([3,3,3],[[1,1,2]]),58);
// Üretilen turlar gerçek oyun akışında doğru cevapla biter; yanlış hamle hiçbir turda doğru sayılmaz.
for(const mode of OYUN)for(let tur=1;tur<=40;tur++){
 const t=boot('?oyun='+mode);t.start();t.run(`startRound(${tur})`);
 for(let i=0;i<5;i++){t.guess(t.answer());t.wrong();assert.equal(t.run('complete'),false,`${mode} tur ${tur} görev ${i+1}`);t.solve();assert.equal(t.run('res[round]'),2,`${mode} tur ${tur} görev ${i+1}`);t.run('next()')}
 assert.equal(t.ends[0].yildiz,10);
}
console.log(`PASS ${N} tur × ${OYUN.length} oyun: çözülebilir, zorluk sırası sabit, art arda turlar farklı; 40 tur baştan sona oynandı.`);


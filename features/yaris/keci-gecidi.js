/* Keçi Geçidi: tek bir sıçrama boyu seç; boyun katları çanlara ve karşı kıyıya denk gelsin, yosuna gelmesin. */
(()=>{
const G=Object.fromEntries('dere tas1 tas2 altin yosun can ada kecK kecM kecuK kecuM'.split(' ').map(n=>[n,`../assets/oyun/yaris/${n}.webp?v=20261225`]));
for(const u of Object.values(G))new Image().src=u; // gizli pozlar da baştan yüklensin
const BOY=12, SICRA=850; // en büyük tuş; bir sıçramanın süresi (ms), boydan bağımsız
const IN=['','in','nin','ün','ün','in','nın','nin','in','un','un','in','nin'], nin=k=>`<span class="n">${k}</span>'${IN[k]}`;
const n=x=>`<span class="n">${x}</span>`;

/* ---- matematik: oyun, üretici ve bot aynı fonksiyonu kullanır ---- */
function yol(t,k){ // → {durak:[k,2k…], son:'gec'|'can'|'kiyi'|'yosun', a, b, tas}
 const durak=[];
 for(let a=0;;){const b=a+k,can=t.canlar.find(c=>c>a&&c<b);
  if(can)return{durak,son:'can',a,b,tas:can};
  if(b>t.N)return{durak,son:'kiyi',a,b,tas:t.N};
  durak.push(b);
  if(b===t.yosun)return{durak,son:'yosun',a,b,tas:b};
  if(b===t.N)return{durak,son:'gec',a,b};
  a=b}}
const boylar=Array.from({length:BOY},(_,i)=>i+1);
const gecenler=t=>boylar.filter(k=>yol(t,k).son==='gec');
/* tuzak: kıyıyı tam tutturan ama yolda bir çanı kaçıran, en iyiden büyük boylar */
const tuzaklar=t=>{const e=Math.max(0,...gecenler(t));return boylar.filter(k=>t.N%k===0&&k>e)};

function turUret(r,z,i,once){
 for(let d=0;d<20000;d++){
  const N=Y.tam(r,...[[18,40],[24,60],[30,60]][z]),canlar=[];
  while(canlar.length<(z?2:1)){const c=Y.tam(r,3,N-3);if(!canlar.includes(c))canlar.push(c)}
  canlar.sort((a,b)=>a-b);
  const obeb=canlar.reduce(Y.obeb,N),t={N,canlar,yosun:0};
  if(obeb<3||once.some(o=>o.N===N))continue;
  if(z===2){ // yosun obebin katı olursa hiçbir boy kalmaz; küçük boyları kapatır
   t.yosun=Y.tam(r,4,N-2);
   if(t.yosun%obeb===0||canlar.includes(t.yosun)||!boylar.some(k=>k>1&&obeb%k===0&&t.yosun%k===0))continue}
  const g=gecenler(t),en=Math.max(0,...g);
  if(en<3||(z<2&&g.length<3))continue;
  if((z===2&&i%2===1)?obeb<=BOY:obeb>BOY)continue; // zorda 2. ve 4. tur: obeb tuşlardan büyük, bir sonrakini bul
  if((z===1||(z===0&&i>2)||(z===2&&i%2===0))&&!tuzaklar(t).length)continue;
  if(once.length&&once[once.length-1].en===en||once.filter(o=>o.en===en).length>1)continue;
  if(canlar[0]===en&&once.some(o=>o.canlar[0]===o.en))continue; // cevap çanın numarası olmasın (en çok bir tur)
  return Object.assign(t,{en})}
 return null}
function turlar(r,z){for(;;){const l=[];for(let i=0;i<5;i++){const t=turUret(r,z,i,l);if(!t)break;l.push(t)}if(l.length===5)return l}}

/* ---- çizim ---- */
/* görseller G.* (assets/oyun/yaris); taş numaraları, izler ve konumlar kodla çizilir */
const resim=(ad,x,y,w,h,ek='')=>`<image href="${G[ad]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${ek}/>`;
const takim=renk=>renk==='#c8452f'?'K':'M';
/* ayak noktası (0,0), sağa bakar; o = 1 iken duran keçi 1 birim boyundadır */
const keciIc=(renk,o)=>resim('kec'+takim(renk),-.44*o,-o,.88*o,o,' class="dur"')+resim('kecu'+takim(renk),-.63*o,-.92*o,1.26*o,.88*o,' class="uc" style="display:none"');
/* düz yüzünün ortası (x,y) olan taş; g = genişlik */
const YUZ={tas1:[.7,.38],tas2:[.7,.38],altin:[.69,.38],yosun:[.68,.47],ada:[.79,.43]};
const tasCiz=(ad,x,y,g)=>{const[o,m]=YUZ[ad];return resim(ad,x-g/2,y-g*o*m,g,g*o)};
/* kıvrımlı satırlar; en iri taşı veren sütun sayısı seçilir. N+1. göz boş sudur (kıyıyı aşan oraya düşer) */
function duzen(W,H,N){let e={p:0};for(let c=5;c<=24;c++){if(Math.floor(N/c)!==Math.floor((N+1)/c))continue;const sat=Math.floor((N+1)/c)+1,p=Math.min((W-8)/c,H/(sat*1.16+1.05));if(p>e.p)e={c,sat,p}}
 const{c,sat,p}=e,px=Math.min((W-8)/c,p*1.5),py=Math.min((H-1.05*p)/sat,p*1.5),bx=(W-px*c)/2,ust=(H-py*sat-1.05*p)/2+.62*p;
 return{W,H,p,ust,alt:ust+py*sat,yer:i=>{const s=Math.floor(i/c),k=i%c;return[bx+((s%2?c-1-k:k)+.5)*px,ust+(sat-s-.5)*py+Math.sin(i*1.9)*.035*p]}}}

function kur(el,s){
 el.innerHTML=`<div class="gorev"></div><div class="sahne"></div><div class="kumanda kc"><div class="tuslar" role="group" aria-label="Sıçrama boyu">${boylar.map(k=>`<button class="n" data-k="${k}" aria-label="Sıçrama boyu ${k}">${k}</button>`).join('')}</div><button class="git" disabled><b>Sıçra</b><span>boy seç</span></button></div>`;
 const q=x=>el.querySelector(x),sahne=q('.sahne'),git=q('.git'),svg=Y.svg('svg',{role:'img'});sahne.append(svg);
 let D,konum,iz,alinan,kusur,keci,izG,canG,mesgul=false,is=Promise.resolve();

 const k={secili:0,deneme:0,bitti:false,yol,gecenler,
  basla(t){Object.assign(k,{t,deneme:0,bitti:false});mesgul=false;sifirla();
   el.querySelectorAll('[data-k]').forEach(b=>b.classList.remove('denendi'));sec(0);
   q('.gorev').innerHTML=`Tek boy seç. ${t.canlar.length>1?'Çanlar':'Çan'} ${t.canlar.map(n).join(', ')}.${t.yosun?` Yosun ${n(t.yosun)}.`:''} Kıyı ${n(t.N)}.`;
   svg.setAttribute('aria-label',`0 ile ${t.N} arası numaralı taşlar. Çan: ${t.canlar.join(', ')}.${t.yosun?` Yosunlu taş: ${t.yosun}.`:''}`);
   s.soyle('Keçi hep aynı boyda sıçrar. Kaçar kaçar gitsin?');ciz()},
  sec,git:x=>mesgul||k.bitti?is:(is=sicrat(x)),bos:()=>is,boyut:()=>k.t&&ciz(),
  async bot(t,z){
   const g=gecenler(t),en=g[g.length-1],yanlis=boylar.filter(b=>t.N%b===0&&!g.includes(b)&&b>1);
   const aday=()=>sec(Y.sec(Math.random,boylar.slice(1)));
   await s.dusun(6500,9000);aday();await s.dusun(5500,7500);aday();await s.dusun(4500,6500);
   if(yanlis.length&&s.yanilir()){sec(yanlis[yanlis.length-1]);await s.bekle(500);await k.git(k.secili);await s.dusun(5000,8000)}
   const x=g.length>1&&g[g.length-2]>1&&Math.random()<[.35,.2,.05][z]?g[g.length-2]:en;
   sec(x);await s.bekle(500);await k.git(x)}};

 function sec(x){k.secili=x;el.querySelectorAll('[data-k]').forEach(b=>{const v=+b.dataset.k===x;b.classList.toggle('secili',v);b.setAttribute('aria-pressed',v)});dugme()}
 function dugme(){git.disabled=!k.secili||mesgul||k.bitti;git.querySelector('span').textContent=k.secili?'boy '+k.secili:'boy seç'}
 function sifirla(){konum=0;iz=[];alinan=new Set();kusur=0}
 el.querySelectorAll('[data-k]').forEach(b=>s.bas(b,()=>{if(!k.bitti)sec(+b.dataset.k)}));
 s.bas(git,()=>k.secili&&k.git(k.secili));

 function ciz(){
  const W=sahne.clientWidth,H=sahne.clientHeight,{N,canlar,yosun}=k.t;if(!W||!H)return;
  D=duzen(W,H,N);const{p,yer}=D,yazi=Math.max(.35*p,Math.min(.46*p,13));svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  let h=`<image href="${G.dere}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/><path d="M${Array.from({length:N+1},(_,i)=>yer(i)).join('L')}" fill="none" stroke="#fffaf0" stroke-opacity=".85" stroke-width="${.09*p}" stroke-dasharray="0 ${.2*p}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const[xn,yn]=yer(N),bay=xn+.9*p>W?-1:1; // bayrak keçinin arkasında kalmasın
  let sayi='';for(let i=0;i<=N;i++){const[x,y]=yer(i),can=canlar.includes(i),yos=i>0&&i===yosun;
   h+=!i||i===N?tasCiz('ada',x,y,1.12*p):tasCiz(can?'altin':yos?'yosun':i*7%3?'tas1':'tas2',x,y,(can||yos?1.04:.96)*p);
   sayi+=`<text x="${x}" y="${y+(yos?.06*p:0)}" dy=".36em" text-anchor="middle" font-family="Outfit" font-weight="${can||yos||!i||i===N?700:500}" font-size="${i===N||!i||can?yazi*1.15:yazi}" fill="${yos?'#fffaf0':'#1d2f27'}" stroke="${yos?'#1c3a22':'#fffaf0'}" stroke-opacity=".75" stroke-width="${.09*yazi}" paint-order="stroke" stroke-linejoin="round">${i}</text>`}
  h+=`<path d="M${xn+bay*.5*p} ${yn+.12*p}V${yn-.86*p}" stroke="#6b4527" stroke-width="${.06*p}" stroke-linecap="round"/><path d="M${xn+bay*.5*p} ${yn-.84*p}l${bay*.42*p} ${.15*p}l${-bay*.42*p} ${.15*p}Z" fill="${s.renk}" stroke="#fffaf0" stroke-width="${.025*p}"/>`;
  svg.innerHTML=h+`<g class="iz"></g><g>${sayi}</g><g class="can"></g><g class="keci"><svg style="position:static;width:auto;height:auto" overflow="visible"><g class="bat"><g class="yon">${keciIc(s.renk,.84*p)}</g></g></svg><g class="halka"></g></g>`;
  izG=svg.querySelector('.iz');keci=svg.querySelector('.keci');canG=svg.querySelector('.can');izCiz();koy(...ayak(konum))}
 const ayak=i=>{const[x,y]=D.yer(i);return[x,y-.16*D.p]};
 const suya=(a,b)=>{if(b>k.t.N)return D.yer(k.t.N+1);const[x,y]=D.yer(b),p=D.p;return[Math.max(.65*p,Math.min(D.W-.65*p,x)),y+(y>D.alt-p?.52:.7)*p]};
 /* yay: tepe noktası sahnenin üstünden taşmaz */
 const tepe=(A,B)=>[(A[0]+B[0])/2,Math.max(Math.min(A[1],B[1])-.9*D.p-.12*Math.hypot(A[0]-B[0],A[1]-B[1]),1.4*D.p-(A[1]+B[1])/2)];
 function izCiz(){const p=D.p;
  izG.innerHTML=iz.map(([a,b,dus])=>{const A=ayak(a),B=dus?suya(a,b):ayak(b),C=tepe(A,B);return`<path d="M${A}Q${C} ${B}" fill="none" stroke="${s.renk}" stroke-width="${Math.max(2,.05*p)}" stroke-linecap="round" opacity=".8"${dus?` stroke-dasharray="${.1*p} ${.12*p}"`:''}/>`}).join('');
  canG.innerHTML=k.t.canlar.map(c=>{const[x,y]=D.yer(c),v=alinan.has(c);return`<g transform="translate(${Math.min(x+.38*p,D.W-.27*p)} ${y-.4*p}) scale(${p/50})"><circle r="13" fill="${v?'#2c7a4b':'#fffaf0'}" stroke="${v?'#fffaf0':'#8a5d0c'}" stroke-width="1.5"/>${v?'<path d="M-6 0L-1.5 5L6-5" fill="none" stroke="#fffaf0" stroke-width="3.5"/>':resim('can',-9,-11,18,21.5)}</g>`}).join('')
   +(kusur?(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="${.52*p}" ry="${.43*p}" fill="none" stroke="#b4381f" stroke-width="${.08*p}"/>`)(D.yer(kusur)):'')}
 /* resimler yerinde kalır, yalnız dönüşüm ve poz değişir; suda gövdenin altı kırpılır */
 function koy(x,y,yon=1,ucus=false,islak=0){const p=D.p,q=x=>keci.querySelector(x),su=q('svg');
  keci.setAttribute('transform',`translate(${x} ${y})`);q('.yon').setAttribute('transform',`scale(${yon} 1)`);
  q('.dur').style.display=ucus?'none':'';q('.uc').style.display=ucus?'':'none';
  for(const[a,v]of Object.entries({x:-p,y:-1.2*p,width:2*p,height:1.2*p}))su.setAttribute(a,v);
  su.setAttribute('overflow',islak?'hidden':'visible');q('.bat').setAttribute('transform',`translate(${p} ${1.2*p+islak*.34*p})`);
  q('.halka').innerHTML=islak?`<ellipse rx="${.4*p}" ry="${.11*p}" fill="none" stroke="#fffaf0" stroke-width="${.045*p}"/><ellipse rx="${.62*p}" ry="${.2*p}" fill="none" stroke="#fffaf0" stroke-width="${.025*p}"/>`:''}
 async function zipla(a,b,dus){
  iz.push([a,b,dus]);const yon=()=>{const f=(dus?suya(a,b):ayak(b))[0]-ayak(a)[0];return f<-1?-1:1};
  await s.oynat(SICRA,t=>{const u=Y.az?+(t>.5):Math.max(0,Math.min(1,(t-.12)/.76)),A=ayak(a),B=dus?suya(a,b):ayak(b),C=tepe(A,B),f=i=>(1-u)**2*A[i]+2*u*(1-u)*C[i]+u*u*B[i];
   koy(f(0),f(1),yon(),u>0&&u<1)});
  if(!dus){konum=b;if(k.t.canlar.includes(b))alinan.add(b)}izCiz();return yon()}
 async function sicrat(x){
  const t=k.t,y=yol(t,x);mesgul=true;sifirla();izCiz();dugme();s.ilerle(0);s.soyle(`Boy ${n(x)}`);let yon=1;
  for(const b of y.durak){yon=await zipla(konum,b);s.ilerle(konum/t.N);if(y.durak.length<9||b===t.N||b%(5*x)===0)s.soyle(`Boy ${n(x)}, taş ${n(b)}`)}
  if(y.son==='gec'){k.bitti=true;dugme();const en=Math.max(...gecenler(t)),adet=t.N/x;
   s.soyle(`${n(`${t.N} = ${x} × ${adet}`)}, ${n(adet)} sıçrama. `+(x===en?'En hızlı boy buydu.':`Daha hızlısı ${n(en)} idi: ${n(t.N/en)} sıçrama.`),'iyi');
   await s.bekle(1800);mesgul=false;s.bitti();return}
  if(y.son!=='yosun')yon=await zipla(y.a,y.b,true);
  kusur=y.tas;izCiz();k.deneme++;q(`[data-k="${x}"]`).classList.add('denendi');
  if(y.son==='yosun'){s.soyle(`${n(y.tas)}, ${nin(x)} katı: yosunlu taş kaydırdı.`,'kotu');s.hata(`boy ${x}, yosunlu ${y.tas} taşında kaydı`)}
  else{s.soyle(`${n(y.tas)}, ${nin(x)} katı değil: ${n(`${y.a} → ${y.b}`)}`,'kotu');s.hata(y.son==='can'?`boy ${x}, ${y.tas} çanını atladı`:`boy ${x}, ${y.tas} kıyısını tutmadı`)}
  await s.oynat(2500,z=>{const B=suya(y.a,y.b),A=y.son==='yosun'?ayak(y.b):B,u=Math.min(1,z*8);koy(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,yon,false,Math.max(.01,u)*(1+.12*Math.sin(z*18)*(Y.az?0:1)))});
  konum=0;mesgul=false;s.ilerle(0);koy(...ayak(0));if(k.secili===x)sec(0);else dugme()}
 new ResizeObserver(()=>k.t&&ciz()).observe(sahne);
 return k}

const REH={N:18,canlar:[12],yosun:0,en:6};
window.OYUN={id:'kervan',geri:'../atolye.html?sinif=6',kapak:'../assets/activities/keci-gecidi.webp?v=20261225',ad:'Keçi Geçidi',alt:'6. sınıf · MAT.6.1.1',
 slogan:'Keçine tek bir sıçrama boyu seç. Boy büyüdükçe yol kısalır, yeter ki çanlar geride kalmasın.',
 nasil:['1 ile 12 arasında bir sıçrama boyu seç ve Sıçra düğmesine bas. Keçi hep o boyda gider.',
  'Keçi her çana basmalı ve son taşta tam karşı kıyıya çıkmalı. Çanı atlarsa ya da kıyıyı aşarsa suya düşer, baştan başlar.',
  'Her sıçrama aynı süreyi alır. Az sıçrayan erken varır.','Zor yarışta yosunlu taş da var. Keçi ona basarsa kayar, küçük boylar artık güvenli değildir.'],
 tas:r=>`<svg viewBox="-.5 -1 1 1">${keciIc(r,1)}</svg>`,
 turlar,kur,_ic:{yol,gecenler},
 ogretmen:{kazanim:'Karşılaştığı problem durumlarında bir doğal sayının çarpan ve katlarına yönelik muhakeme yapabilme.',
  matematik:'Keçi, seçilen boyun katlarına basar. Boy; kıyı sayısının ve bütün çan sayılarının ortak çarpanı olmalı. En hızlı yol, bu ortak çarpanların tuşlarda bulunan en büyüğüdür.',
  yanilgi:'Yalnız kıyı sayısının çarpanını düşünüp çanları unutmak. Çarpan ile katı karıştırmak da görülür. Zor yarışta küçük boyun her zaman güvenli olduğu sanılır.',
  soru:'Kıyı 36, çan 24 olsaydı hangi boylar çalışırdı? En hızlısını bütün boyları denemeden nasıl bulursun?'},
 rehber:{tur:REH,adimlar:[
  {t:'Keçi 18 numaralı kıyıya çıkacak. Yolda 12 numaralı taştaki çana da basmalı.',el:'.sahne'},
  {t:'Önce şunu gör: 9 seç ve Sıçra düğmesine bas. 18, 9\'un katı. Peki ya çan?',el:'.kumanda',kontrol:k=>k.bitti||k.deneme>0,atla:async k=>{await k.bos();if(!k.deneme){k.sec(9);await k.git(9)}}},
  {t:'Çan geride kaldı. Şimdi hem 12\'yi hem 18\'i bölen bir boy seç.',el:'.tuslar',kontrol:k=>k.bitti||k.secili>1&&k.gecenler(k.t).includes(k.secili),atla:async k=>{await k.bos();if(!k.bitti)k.sec(6)}},
  {t:'Sıçra düğmesine bas. Büyük boy, az sıçrama demek.',el:'.git',kontrol:k=>k.bitti,atla:async k=>{await k.bos();if(!k.bitti){k.sec(6);await k.git(6)}}},
  {t:'Yarışta iki taraf aynı taşlarda koşar. Önce düşün, sonra en büyük uygun boyu seç.'}]}};
})();

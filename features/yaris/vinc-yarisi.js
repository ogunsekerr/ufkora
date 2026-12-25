/* Vinç Yarışı. Yapı: h[y][x] = sütundaki küp sayısı; y=0 ÖN sıra, x=0 önden bakınca SOL.
   Önden görünüm F[x]: soldan sağa x. Sağdan görünüm G[y]: soldan sağa y, çünkü sağdan bakan için ön taraf solda kalır. */
(()=>{
const G=Object.fromEntries('santiye kasa kanca direkvK direkvM kolK kolM kamyonK kamyonM'.split(' ').map(n=>[n,`../assets/oyun/yaris/${n}.webp?v=20261225`]));
const dizi=(n,f)=>Array.from({length:n},(_,i)=>f(i)), es=(a,b)=>JSON.stringify(a)===JSON.stringify(b), ters=a=>[...a].reverse();
const top=h=>h.flat().reduce((a,b)=>a+b,0), kopya=h=>h.map(r=>[...r]);
const gorunum=h=>({F:h[0].map((_,x)=>Math.max(...h.map(r=>r[x]))),G:h.map(r=>Math.max(...r)),T:h.map(r=>r.map(v=>v?1:0))});
const uyar=(t,h)=>{const g=gorunum(h);return es(g.F,t.F)&&es(g.G,t.G)&&(!t.T||es(g.T,t.T))};
/* En az küp, kesin arama: satır satır ilerle, hangi sütunların F yüksekliğine ulaştığını maske olarak taşı. */
function enAzYapi(t){const n=t.F.length,tam=(1<<n)-1;let D=new Map([[t.F.reduce((m,f,x)=>f?m:m|1<<x,0),{c:0,h:[]}]]);
 for(let y=0;y<n;y++){const satir=[];
  (function dal(x,r,c,m){if(x===n){if(Math.max(...r)===t.G[y])satir.push({r,c,m});return}
   const ust=Math.min(t.F[x],t.G[y]);let a=0,b=ust;if(t.T){if(t.T[y][x])a=1;else b=0}
   for(let v=a;v<=b;v++)dal(x+1,[...r,v],c+v,v===t.F[x]?m|1<<x:m)})(0,[],0,0);
  const E=new Map();for(const[m,d]of D)for(const q of satir){const k=m|q.m,c=d.c+q.c,o=E.get(k);if(!o||c<o.c)E.set(k,{c,h:[...d.h,q.r]})}D=E}
 return D.get(tam)?.h||null}
/* Her sütunda iki planın izin verdiği en büyük yükseklik */
const dolgu=(t,F=t.F,G=t.G)=>G.map((g,y)=>F.map((f,x)=>t.T&&!t.T[y][x]?0:Math.min(f,g)));
function yanlisYapi(t,r){const a=[dolgu(t,t.G,t.F),dolgu(t,t.F,ters(t.G))].filter(h=>!uyar(t,h)&&top(h));return a[Math.floor(r()*a.length)]}
function uret(r,o){const n=o.n;for(;;){const h=dizi(n,()=>Array(n).fill(0)),S=Y.tam(r,...o.taban);
  for(const i of Y.karistir(r,dizi(n*n,i=>i)).slice(0,S))h[Math.floor(i/n)][i%n]=1+Math.floor(r()**1.3*n);
  const{F,G,T}=gorunum(h);if(es(F,G)||es(F,ters(G))||es(F,ters(F))||es(G,ters(G))||Math.max(...F)<(o.kat||2)||(o.dolu&&[...F,...G].includes(0)))continue;
  const t={n,F,G,T:o.ustsuz?null:T,sinir:null},e=enAzYapi(t);t.enAz=top(e);
  if(t.enAz<o.az[0]||t.enAz>o.az[1]||(n===3&&top(h)>8))continue;
  if(!yanlisYapi(t,r))continue;
  if(o.pay!=null){if(top(dolgu(t))<t.enAz+o.pay+2)continue;t.sinir=t.enAz+o.pay}
  return t}}
const TARIF=[
 [{n:3,taban:[3,4],az:[5,6],dolu:1},{n:3,taban:[3,5],az:[5,7],dolu:1},{n:3,taban:[3,4],az:[5,7],kat:3},{n:3,taban:[4,5],az:[6,8],kat:3},{n:3,taban:[4,6],az:[7,8],kat:3,dolu:1}],
 [{n:4,taban:[4,6],az:[8,10],kat:3},{n:4,taban:[5,7],az:[8,11],kat:3,dolu:1},{n:4,taban:[4,6],az:[9,12],kat:4},{n:4,taban:[6,8],az:[10,13],kat:4,dolu:1},{n:4,taban:[6,9],az:[11,14],kat:4,dolu:1}],
 [{n:4,taban:[4,7],az:[6,9],kat:3,ustsuz:1},{n:4,taban:[5,8],az:[8,12],kat:3,pay:1},{n:4,taban:[4,8],az:[8,11],kat:4,ustsuz:1},{n:4,taban:[6,9],az:[10,14],kat:4,pay:0},{n:4,taban:[5,9],az:[8,12],kat:4,ustsuz:1,pay:0}]];
/* bakış: yaw/pitch. ön (0,0), sağ (-90°,0), üst (0,90°) */
const BAS=[-.62,.6],BAKIS=[[0,0],[-Math.PI/2,0],[0,Math.PI/2]],ISIK=['f','r','t'];
const AD=['Önden','Sağdan','Üstten'];
const YUZ={t:[0,0,1,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],f:[0,-1,0,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],b:[0,1,0,[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]],l:[-1,0,0,[[0,0,0],[0,1,0],[0,1,1],[0,0,1]]],r:[1,0,0,[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]]};
/* görseller G.* (assets/oyun/yaris); küplerin yeri, planlar ve sayılar kodla çizilir */
const takim=renk=>renk==='#c8452f'?'K':'M',resimler={},yuklendi=new Set();
for(const a in G){const r=resimler[a]=new Image();r.onload=()=>yuklendi.forEach(f=>f());r.src=G[a]}
const hazir=a=>resimler[a].complete&&resimler[a].naturalWidth?resimler[a]:null;
const GOLGE={t:'rgba(255,244,205,.22)',f:'rgba(80,40,0,.05)',b:'rgba(80,40,0,.05)',l:'rgba(70,32,0,.3)',r:'rgba(70,32,0,.3)'};
const RENK={t:'#f3d596',f:'#dba95c',b:'#dba95c',l:'#b9833c',r:'#b9833c'};

window.OYUN={id:'vinc',geri:'../atolye.html?sinif=7',kapak:'../assets/activities/vinc-yarisi.webp?v=20261225',ad:'Vinç Yarışı',alt:'7. sınıf · MAT.7.4.1',
slogan:'Planları oku, yapıyı kur. Az küple kuran hızlanır.',
nasil:['Planlar aynı yapının önden, sağdan ve üstten görünümüdür.','Kareye dokun, vinç oraya küp indirsin. "Küp al" üstteki küpü geri alır.','Yapıyı sürükleyip döndürebilirsin.','Planlara uyan her yapı kabul edilir. Az küp, az bekleme.'],
ogretmen:{kazanim:'Eş küplerle oluşturulan yapılar ile görünümleri arasındaki ilişkiyi çözümleyebilme.',
 matematik:'Bir sütunun yüksekliği hem önden hem sağdan görünümü etkiler. İkisini birden karşılayan sütun küp kazandırır.',
 yanilgi:'Önden ve sağdan görünümü karıştırmak ya da sağdan görünümü ters kurmak. Sağdan bakınca ön taraf solda kalır.',
 soru:'Aynı üç görünümü veren iki farklı yapı bulabilir misiniz?'},
tas:c=>`<svg viewBox="0 0 1 1"><image href="${G['kamyon'+takim(c)]}" width="1" height="1"/></svg>`,
turlar:(r,z)=>TARIF[z].map(o=>uret(r,o)),
_:{gorunum,uyar,enAzYapi,dolgu,yanlisYapi,top},

kur(el,s){
 el.innerHTML=`<div class="gorev"></div><div class="sahne vs"><div class="vd"><div class="planlar">${AD.map(a=>`<div class="plan"><h3>${a.toLocaleUpperCase('tr')}</h3><div class="kagit"></div><p></p></div>`).join('')}</div>
 <div class="alt2"><div class="tuval" style="background-image:url(${G.santiye})"><canvas role="img" aria-label="Kurulan yapı. Sürükleyerek döndür."></canvas><button class="basa">Başa dön</button></div><div class="kat"><div class="say"></div><div class="hucreler"></div><div class="yon sg">SAĞ</div><div class="yon">ÖN</div></div></div></div></div>
 <div class="kumanda"><button class="koy">Küp koy</button><button class="al">Küp al</button><button class="git">Teslim et</button></div>`;
 el.style.setProperty('--kasa',`url(${new URL(G.kasa,document.baseURI).href})`);
 const $=q=>el.querySelector(q),planlar=[...el.querySelectorAll('.plan')],cv=$('canvas'),C=cv.getContext('2d');
 let t,n,h,niyet,kuyruk,mesgul=false,teslimde=false,T_=takim(s.renk),almak=false,iz=false,hucre=[],kam=[...BAS],isik=null,yuk=null,kanca=[0,0],W=0,H=0,poli=[];

 /* ---- planlar ---- */
 const kareler=(g,i)=>i===2?ters(g.T).map(r=>r.map(Boolean)):dizi(n,k=>(i?g.G:g.F).map(v=>v>n-1-k));
 function planCiz(i,g,a=1){const p=planlar[i],kag=p.querySelector('.kagit'),yok=i===2&&!t.T;p.classList.toggle('kayip',yok);if(yok){kag.textContent='Üst plan yok';return[0,0]}
  const P=kareler(t,i),A=g&&kareler(g,i);let o='',ust='',eksik=0,fazla=0;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const x=c*20,y=r*20,d=P[r][c],v=A&&A[r][c];
   o+=`<rect x="${x}" y="${y}" width="20" height="20" fill="${d?'#5f7f93':'#fffdf6'}" stroke="#90a294" stroke-width=".7"/>`;
   if(!A)continue;
   if(a<1){if(v)ust+=`<rect x="${x+1}" y="${y+1-(1-a)*16}" width="18" height="18" fill="#f5dc89" stroke="#5a3d16" opacity="${.35+.5*a}"/>`;continue}
   if(d&&v)o+=`<rect x="${x+.6}" y="${y+.6}" width="18.8" height="18.8" fill="#6fae83"/><path d="M${x+6} ${y+10.5}l3 3 5.5-7" fill="none" stroke="#fff" stroke-width="1.8"/>`;
   else if(d){eksik++;ust+=`<rect x="${x+2}" y="${y+2}" width="16" height="16" fill="#fffdf6" stroke="#b4381f" stroke-width="2" stroke-dasharray="4 2.4"/>`}
   else if(v){fazla++;ust+=`<rect x="${x+.6}" y="${y+.6}" width="18.8" height="18.8" fill="#f0b49f"/><path d="M${x+5} ${y+5}l10 10m0-10l-10 10" stroke="#8c2410" stroke-width="2.8"/>`}}
  kag.innerHTML=`<svg viewBox="-1.5 -1.5 ${n*20+3} ${n*20+3}" role="img" aria-label="${AD[i]} görünüm planı">${o}${ust}${i<2?`<path d="M-1.5 ${n*20+.5}h${n*20+3}" stroke="#1d2f27" stroke-width="2"/>`:''}</svg>`;
  return[eksik,fazla]}
 const not=(i,m,c='')=>{const p=planlar[i].querySelector('p');p.textContent=m;p.className=c};

 /* ---- şantiye planı ---- */
 function katCiz(){for(let y=0;y<n;y++)for(let x=0;x<n;x++){const b=hucre[y][x],v=h[y][x],f=niyet[y][x]-v;
   b.className=v?'dolu':'';b.innerHTML=(v||'')+(f?`<i>${f>0?'+':'−'}${Math.abs(f)}</i>`:'');b.setAttribute('aria-label',`Önden ${y+1}. sıra, soldan ${x+1}. sütun: ${v} küp`)}
  const k=top(niyet);$('.say').innerHTML=t.sinir?`Kalan: <b>${t.sinir-k}</b>`:`Küp: <b>${k}</b>`}
 const kip=v=>{almak=v;$('.koy').classList.toggle('secili',!v);$('.al').classList.toggle('secili',v);$('.koy').setAttribute('aria-pressed',!v);$('.al').setAttribute('aria-pressed',v)};
 function iste(x,y,al=almak){if(teslimde||kuyruk.length>=6)return false;
  if(al){if(!niyet[y][x]){s.soyle('Bu sütunda alınacak küp yok.');return false}}
  else if(niyet[y][x]>=n){s.soyle(`Vinç en çok ${n} kat çıkar.`);return false}
  else if(t.sinir&&top(niyet)>=t.sinir){s.soyle('Küpler bitti. Birini başka yere taşı.');return false}
  if(iz){iz=false;planlar.forEach((_,i)=>(i<2||t.T)&&not(i,'son teslim'))}
  niyet[y][x]+=al?-1:1;kuyruk.push({x,y,al});katCiz();isle();return true}
 async function isle(){if(mesgul)return;mesgul=true;
  while(kuyruk.length){const{x,y,al}=kuyruk[0],[kx,ky]=kanca,ust=n+.1;if(al)h[y][x]--;const z=h[y][x];
   await s.oynat(450,a=>{const g=al?1-a:a,u=Math.min(1,g/.35),d=Math.max(0,(g-.35)/.65);
    yuk=al?{x,y,z:ust-(ust-z)*d*d}:{x:kx+(x-kx)*u,y:ky+(y-ky)*u,z:ust-(ust-z)*d*d};ciz()});
   if(!al)h[y][x]++;kanca=[x,y];yuk=null;kuyruk.shift();katCiz();ciz()}
  mesgul=false}

 /* ---- teslim ---- */
 async function don(th,ph,ms){const[a,b]=kam,f=((th-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;await s.oynat(ms,u=>{const e=Y.az?1:u*u*(3-2*u);kam=[a+f*e,b+(ph-b)*e];ciz()})}
 async function teslim(){if(teslimde||k.tamam)return;if(!top(niyet)){s.soyle('Önce şantiyeye küp koy.');return}
  teslimde=true;$('.git').disabled=true;while(mesgul)await s.bekle(40);
  const eski=[...kam],g=gorunum(h),kac=t.T?3:2,son=[];planlar.forEach((_,i)=>{planCiz(i);not(i,'')});s.soyle('Planlarla karşılaştırılıyor.');
  for(let i=0;i<kac;i++){planlar[i].classList.add('yanik');isik=null;await don(...BAKIS[i],300);isik=ISIK[i];ciz();await s.oynat(300,a=>planCiz(i,g,Math.min(.99,a)));
   const[e,f]=son[i]=planCiz(i,g);not(i,e||f?[e&&`${e} eksik`,f&&`${f} fazla`].filter(Boolean).join(', '):'uydu',e||f?'kotu':'iyi');await s.bekle(t.T?230:500);planlar[i].classList.remove('yanik')}
  isik=null;const tamam=son.every(([e,f])=>!e&&!f),kac2=top(h);
  if(tamam){k.tamam=true;s.soyle(kac2===t.enAz?`<span class="n">${kac2}</span> küple kurdun. Daha azıyla olmazdı.`:`<span class="n">${kac2}</span> küple kurdun, <span class="n">${t.enAz}</span> küp yeterdi.`,'iyi');await don(...eski,400);await s.bekle(1300);s.ilerle(1);s.bitti();return}
  const i=son.findIndex(([e,f])=>e||f),[e,f]=son[i];let m,kisa;
  if(es(g.F,t.G)&&es(g.G,t.F)){m='Önden ve sağdan planlar yer değiştirmiş.';kisa='önden ve sağdan karıştı'}
  else if(es(g.F,t.F)&&es(g.G,ters(t.G))){m='Sağdan görünüm ters. Sağdan bakınca ön taraf solda kalır.';kisa='sağdan görünüm ters kuruldu'}
  else{m=`${AD[i]} görünüm uymadı: ${[e&&`<span class="n">${e}</span> kare eksik`,f&&`<span class="n">${f}</span> kare fazla`].filter(Boolean).join(', ')}.`;kisa=`${AD[i].toLocaleLowerCase('tr')} görünüm uymadı`}
  s.hata(kisa);s.soyle(m,'kotu');s.ilerle(.8*son.filter(([a,b])=>!a&&!b).length/kac);await don(...eski,400);await s.bekle(500);teslimde=false;iz=true;$('.git').disabled=false}

 /* ---- 3B sahne: ortografik izdüşüm ---- */
 function boyut(){const r=cv.parentElement.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;C.setTransform(d,0,0,d,0,0);ciz()}
 function ciz(){if(!t||!W)return;const[th,ph]=kam,ct=Math.cos(th),sn=Math.sin(th),cp=Math.cos(ph),sp=Math.sin(ph),R=n/Math.SQRT2,yz=Math.max(13,Math.min(26,W/19)),jib=Math.max(12,H*.045);
  const alt=yz*1.7,yuks=2*R*sp+(n+1.25)*cp,SC=Math.min((W-Math.min(50,W*.2))/(2*R+.5),(H-jib-alt-14)/yuks),OY=H-alt-R*sp*SC-Math.max(0,H-jib-alt-14-yuks*SC)/2,OX=W/2+8;
  const pr=(x,y,z)=>{const a=x-n/2,b=y-n/2,v=a*sn+b*ct;return[OX+(a*ct-b*sn)*SC,OY-(v*sp+z*cp)*SC]},der=(x,y)=>(x-n/2)*sn+(y-n/2)*ct;
  const cok=(p,d,c,m,kl=1.5)=>{const q=p.map(v=>pr(...v));C.beginPath();q.forEach((v,i)=>i?C.lineTo(...v):C.moveTo(...v));C.closePath();C.fillStyle=d;C.fill();if(c){C.strokeStyle=c;C.lineWidth=kl;C.stroke()}if(m)poli.push([q,m])};
  const hat=(a,b,c,kl)=>{C.beginPath();C.moveTo(...a);C.lineTo(...b);C.strokeStyle=c;C.lineWidth=kl;C.stroke()};
  C.clearRect(0,0,W,H);poli=[];C.lineJoin=C.lineCap='round';
  /* vinç: kule ve kol sahnenin arkasında */
  const kl=Math.min(5,Math.max(2.5,W/130)),mx=Math.max(12,W*.04);
  const dir=hazir('direkv'+T_),kol=hazir('kol'+T_),kw=kl*6,kh=Math.max(14,jib*1.1);
  if(dir)for(let y=H-4;y>jib;y-=kw*3.06){const b=Math.min(kw*3.06,y-jib+4);C.drawImage(dir,0,dir.naturalHeight*(1-b/(kw*3.06)),dir.naturalWidth,dir.naturalHeight*b/(kw*3.06),mx-kw*.35,y-b,kw,b)}
  if(kol){const u=kh*5.08,a=mx-kw*.6,adet=Math.max(1,Math.round((W-8-a)/u)),g=(W-8-a)/adet;for(let i=0;i<adet;i++)C.drawImage(kol,a+i*g,jib-kh*.6,g+1,kh)}
  /* zemin ve yapışık kenarlar */
  cok([[-.15,-.15,0],[n+.15,-.15,0],[n+.15,n+.15,0],[-.15,n+.15,0]],'#a98a5c');
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)cok([[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]],'#fbf3df','#b59a6c',[x,y]);
  hat(pr(0,-.12,0),pr(n,-.12,0),s.renk,kl);hat(pr(n+.12,0,0),pr(n+.12,n,0),s.renk,kl);
  const yazi=(m,x,y)=>{const p=pr(x,y,0);C.font=`800 ${yz}px 'Bricolage Grotesque',sans-serif`;C.textAlign='center';C.textBaseline='middle';const g=C.measureText(m).width+10,yy=p[1]+(1-sp)*yz*.8;p[0]=Math.max(g/2+2,Math.min(W-g/2-2,p[0]));C.fillStyle='#fffaf0';C.fillRect(p[0]-g/2,yy-yz*.62,g,yz*1.24);C.fillStyle=s.renk;C.fillText(m,p[0],yy+1)};
  const pay=Math.max(.6,yz*1.35/SC),et=[['ÖN',n/2,-pay],['SAĞ',n+pay,n/2]];const arka=q=>der(q[1],q[2])>0;et.filter(arka).forEach(q=>yazi(...q));
  /* küpler: arkadaki sütundan öndekine, sütun içinde aşağıdan yukarı */
  const d=[sn*cp,ct*cp,-sp];
  const kup=(x,y,z,sabit)=>{for(const f in YUZ){const[a,b,c,p]=YUZ[f];if(a*d[0]+b*d[1]+c*d[2]>-1e-6)continue;if(sabit&&(h[y+b]?.[x+a]??0)>z+c&&z+c>=0)continue;
   cok(p.map(v=>[x+v[0],y+v[1],z+v[2]]),RENK[f],null,sabit?[x,y]:null);const q=p.map(v=>pr(x+v[0],y+v[1],z+v[2])),im=hazir('kasa');
   if(im){C.save();C.transform(q[1][0]-q[0][0],q[1][1]-q[0][1],q[0][0]-q[3][0],q[0][1]-q[3][1],q[3][0],q[3][1]);C.drawImage(im,0,0,1,1);C.restore()}
   cok(p.map(v=>[x+v[0],y+v[1],z+v[2]]),isik===f?'rgba(255,236,120,.62)':GOLGE[f],'#5a3416',null,Math.max(1.5,SC/32))}};
  const ip=(x,y,z)=>{const p=pr(x+.5,y+.5,z),kn=hazir('kanca'),b=kl*9;hat([p[0],jib+kh*.3],[p[0],Math.max(jib+kh*.3,p[1]-b)],'#3a332b',2);C.fillStyle='#3a332b';C.fillRect(p[0]-kl*2.5,jib-kl,kl*5,kl*2);if(kn)C.drawImage(kn,p[0]-b*.217,p[1]-b,b*.435,b)};
  const sut=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)sut.push([der(x+.5,y+.5),()=>{for(let z=0;z<h[y][x];z++)kup(x,y,z,true)}]);
  if(yuk)sut.push([yuk.z>=n?-99:der(yuk.x+.5,yuk.y+.5)-1e-4,()=>{kup(yuk.x,yuk.y,yuk.z);ip(yuk.x,yuk.y,yuk.z+1)}]);
  sut.sort((a,b)=>b[0]-a[0]).forEach(q=>q[1]());if(!yuk&&!teslimde&&!k.tamam)ip(...kanca,n+1.1);
  et.filter(q=>!arka(q)).forEach(q=>yazi(...q))}
 yuklendi.add(()=>ciz());
 const icinde=(px,py,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[i],[e,f]=q[j];if((b>py)!==(f>py)&&px<(e-a)*(py-b)/(f-b)+a)c=!c}return c};
 let bs=null;
 s.surukle(cv,{bas:v=>{if(teslimde)return false;bs={x:v.clientX,y:v.clientY,k:[...kam],o:false}},
  tasi:v=>{const dx=v.clientX-bs.x,dy=v.clientY-bs.y;if(!bs.o&&Math.hypot(dx,dy)<8)return;bs.o=true;if(teslimde)return;const q=4/Math.max(260,W);kam=[bs.k[0]+dx*q,Math.max(0,Math.min(1.48,bs.k[1]+dy*q))];k.dondu=true;ciz()},
  birak:(v,iptal)=>{if(bs.o||iptal)return;const r=cv.getBoundingClientRect(),p=poli.findLast(q=>icinde(v.clientX-r.left,v.clientY-r.top,q[0]));if(p)iste(...p[1])}});
 s.bas($('.basa'),()=>{if(!teslimde)don(...BAS,300)});s.bas($('.koy'),()=>kip(false));s.bas($('.al'),()=>kip(true));s.bas($('.git'),teslim);

 /* ---- bilgisayar ve rehber aynı yoldan kurar ---- */
 async function yap(hedef,dusun){for(const al of[true,false])for(let y=0;y<n;y++)for(let x=0;x<n;x++){let f=al?niyet[y][x]-hedef[y][x]:hedef[y][x]-niyet[y][x];if(f<=0)continue;if(dusun)await dusun();
   while(f-->0){while(kuyruk.length>=6)await s.bekle(60);if(!iste(x,y,al))break;await s.bekle(180)}}
  while(mesgul)await s.bekle(40)}
 const k={boyut,yap,teslim,iste,tamam:false,dondu:false,durum:()=>({h:kopya(h),niyet:kopya(niyet),kuyruk:kuyruk.length,mesgul,teslimde,kam:[...kam]}),cozum:()=>enAzYapi(t),uyum:()=>uyar(t,h),
  taban:()=>h.every((r,y)=>r.every((v,x)=>!t.T[y][x]||v)),cevir:async()=>{await don(-1.5,.45,500);k.dondu=true;await don(...BAS,400)},
  basla(tur){t=tur;n=t.n;h=dizi(n,()=>Array(n).fill(0));niyet=kopya(h);kuyruk=[];mesgul=teslimde=iz=false;k.tamam=k.dondu=false;kam=[...BAS];isik=yuk=null;kanca=[(n-1)/2,(n-1)/2];
   $('.gorev').innerHTML=t.sinir?`En çok <span class="n">${t.sinir}</span> küple planlara uyan yapıyı kur.`:t.T?'Üç plana da uyan yapıyı kur.':'Önden ve sağdan planlara uyan yapıyı kur.';
   const g=$('.hucreler');$('.kat').style.setProperty('--n',n);g.innerHTML='';hucre=dizi(n,()=>[]);
   for(let y=n-1;y>=0;y--)for(let x=0;x<n;x++){const b=document.createElement('button');b.dataset.x=x;b.dataset.y=y;s.bas(b,()=>iste(x,y));g.append(b);hucre[y][x]=b}
   planlar.forEach((_,i)=>{planCiz(i);not(i,'')});$('.git').disabled=false;kip(false);katCiz();s.soyle('Planlara bak, kareye dokun.');boyut()},
  async bot(tur,z){const dogru=enAzYapi(t),bol=dolgu(t);let ek=t.sinir?0:[3,1,0][z];for(let y=0;y<n;y++)for(let x=0;x<n;x++)while(ek&&dogru[y][x]&&dogru[y][x]<bol[y][x]){dogru[y][x]++;ek--}
   const dus=()=>s.dusun(1000,2000);await s.dusun(5000,8000);if(s.yanilir()){await yap(yanlisYapi(t,Math.random),dus);await s.dusun(900,1800);await teslim();await s.dusun(2200,4000)}
   while(!k.tamam){await yap(dogru,dus);await s.dusun(1500,2600);await teslim()}}};
 return k},

rehber:{tur:{n:3,F:[0,2,1],G:[2,1,0],T:[[0,1,0],[0,1,1],[0,0,0]],sinir:null,enAz:4},adimlar:[
 {t:'Aynı yapının önden, sağdan ve üstten görünümü.',el:'.planlar'},
 {t:'Üstten görünümde dolu olan üç kareye birer küp koy.',el:'.kat',kontrol:k=>k.taban(),atla:k=>k.yap([[0,1,0],[0,1,1],[0,0,0]])},
 {t:'Yapıyı sürükleyip döndür. Sağdan bakınca ön taraf solda kalır.',el:'.tuval',kontrol:k=>k.dondu,atla:k=>k.cevir()},
 {t:'Bir sütun 2 katlı olmalı. İkinci küpü koy, Teslim et.',el:'.kat',kontrol:k=>k.tamam,atla:async k=>{while(!k.tamam){await k.yap([[0,2,0],[0,1,1],[0,0,0]]);await k.teslim();await new Promise(r=>setTimeout(r,50))}}},
 {t:'Planlara uyan her yapı olur. Az küp daha hızlıdır.',el:'.tuval'}]}};
})();

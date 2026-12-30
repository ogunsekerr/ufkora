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
const AD=['Önden','Sağdan','Üstten'],KISA=['Ön','Sağ','Üst'],SEVIYE=['Kolay','Orta','Zor'];
const KONFETI=['#f5dc89','#388e56','#c8452f','#1f6fb5','#e89b2d','#fffaf0'];
const YUZ={t:[0,0,1,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],f:[0,-1,0,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],b:[0,1,0,[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]],l:[-1,0,0,[[0,0,0],[0,1,0],[0,1,1],[0,0,1]]],r:[1,0,0,[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]]};
/* görseller G.* (assets/oyun/yaris); küplerin yeri, planlar ve sayılar kodla çizilir */
const takim=renk=>renk==='#c8452f'?'K':'M',resimler={},yuklendi=new Set();
for(const a in G){const r=resimler[a]=new Image();r.onload=()=>yuklendi.forEach(f=>f());r.src=G[a]}
const hazir=a=>resimler[a].complete&&resimler[a].naturalWidth?resimler[a]:null;
const GOLGE={t:'rgba(255,244,205,.22)',f:'rgba(80,40,0,.05)',b:'rgba(80,40,0,.05)',l:'rgba(70,32,0,.3)',r:'rgba(70,32,0,.3)'};
const RENK={t:'#f3d596',f:'#dba95c',b:'#dba95c',l:'#b9833c',r:'#b9833c'};

/* ---- Web Audio vinç ses motoru (Y.ayar.ses && !s.bot ile senkron) ---- */
let sesK=null;
const hizliMi=()=>{try{return typeof location!=='undefined'&&(+(new URLSearchParams(location.search).get('hiz'))||1)>1}catch(_){return false}};
const sesAcik=()=>typeof window!=='undefined'&&window.Y&&Y.ayar&&Y.ayar.ses&&!hizliMi();
const sesCtx=()=>{if(!sesAcik())return null;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;sesK=sesK||new AC();if(sesK.state==='suspended')sesK.resume();return sesK}catch(_){return null}};
const ton=(tip,f1,f2,sure,vol=.085,gecik=0)=>{const c=sesCtx();if(!c)return;try{const b=c.currentTime+gecik,o=c.createOscillator(),g=c.createGain();o.type=tip;o.frequency.setValueAtTime(f1,b);if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),b+sure);g.gain.setValueAtTime(.0001,b);g.gain.linearRampToValueAtTime(vol,b+.012);g.gain.exponentialRampToValueAtTime(.0001,b+sure);o.connect(g).connect(c.destination);o.start(b);o.stop(b+sure+.025)}catch(_){}};
const gurultu=(sure=.06,vol=.055,gecik=0)=>{const c=sesCtx();if(!c)return;try{const n=Math.max(1,Math.floor(c.sampleRate*sure)),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=c.createBufferSource(),flt=c.createBiquadFilter(),g=c.createGain(),b=c.currentTime+gecik;src.buffer=buf;flt.type='lowpass';flt.frequency.value=620;g.gain.setValueAtTime(vol,b);g.gain.exponentialRampToValueAtTime(.0001,b+sure);src.connect(flt).connect(g).connect(c.destination);src.start(b)}catch(_){}};
const SES={
 kablo:()=>{ton('triangle',250,335,.075,.04);ton('sine',510,590,.045,.022,.025)},
 kut:(kat=1)=>{ton('sine',148+kat*14,66,.11,.12);gurultu(.06,.06)},
 al:()=>{ton('triangle',310,510,.085,.055)},
 planUydu:(i=0)=>{const n=[523.25,659.25,783.99][i%3];ton('triangle',n,n*1.01,.16,.08);ton('sine',n*2,n*2,.12,.038,.035)},
 korna:()=>{ton('sawtooth',370,370,.1,.04);ton('sawtooth',466,466,.1,.04);ton('sawtooth',370,370,.15,.045,.13);ton('sawtooth',466,466,.15,.045,.13)},
 zafer:(enAz)=>{[523.25,659.25,783.99,1046.5].forEach((f,i)=>ton('triangle',f,f,.19,.085,i*.07));if(enAz)[1318.5,1568].forEach((f,i)=>ton('sine',f,f,.25,.06,.3+i*.075))},
 hata:()=>{ton('triangle',190,132,.13,.075)},
 tik:()=>{ton('sine',640,710,.038,.038)}
};

/* ---- genel kabuk destekleri: duraklat kalkanı, rehber konumlama, tekli etiket, klavye ---- */
let genelKuruldu=false,aktifSol=null;
function kurGenel(){
 if(genelKuruldu||typeof document==='undefined')return;genelKuruldu=true;
 /* 1. Duraklat gizlilik kalkanı */
 const alan=document.querySelector('.alan'),durdur=document.getElementById('durdur'),ekran=document.getElementById('ekran');
 let kalkan=document.getElementById('vinc-durak');
 if(!kalkan&&alan){
  kalkan=document.createElement('div');kalkan.id='vinc-durak';kalkan.setAttribute('role','dialog');kalkan.setAttribute('aria-modal','true');
  kalkan.innerHTML='<div class="durak-kart"><span class="durak-ikon" aria-hidden="true">⏸</span><h2>Oyun Duraklatıldı</h2><p>Planlar gizlendi. Hazır olunca devam et!</p><button class="devam-btn">Devam et</button></div>';
  document.body.append(kalkan);
  kalkan.querySelector('.devam-btn').addEventListener('click',()=>{durdur&&durdur.click()});
 }
 const kalkanGuncelle=()=>{if(!kalkan||!durdur)return;const durdu=durdur.textContent.trim()==='Devam et'&&!(ekran&&ekran.classList.contains('acik'));kalkan.classList.toggle('acik',durdu)};
 if(durdur)new MutationObserver(kalkanGuncelle).observe(durdur,{childList:true,characterData:true,subtree:true});

 /* 2. Lobi tekil/çoğul takım etiketi düzeltmesi */
 const lobiDuzelt=()=>{
  if(!ekran||!ekran.classList.contains('acik'))return;
  const ad1=ekran.querySelector('#ad1'),bas=ekran.querySelector('#ad0')?.closest('.grup')?.querySelector(':scope > span');
  if(!ad1||!bas)return;
  const hedef=ad1.style.display==='none'?'Takım adı (istersen değiştir)':'Takım adları (istersen değiştir)';
  if(bas.textContent!==hedef)bas.textContent=hedef;
 };
 if(ekran){
  new MutationObserver(()=>{kalkanGuncelle();lobiDuzelt()}).observe(ekran,{attributes:true,attributeFilter:['class'],childList:true});
  ekran.addEventListener('click',()=>setTimeout(lobiDuzelt,0));
  lobiDuzelt();
 }

 /* 3. Rehber çakışmasız akıllı yerleşim */
 const rehberYerlestir=()=>{
  const b=document.getElementById('rehber');if(!b)return;
  requestAnimationFrame(()=>{
   if(!b.isConnected)return;
   const dar=innerWidth<760,isaret=document.querySelector('.isaret');
   b.classList.add('vinc-rehber');
   b.style.top='auto';b.style.bottom=dar?'8px':'14px';
   if(dar){b.style.left='12px';b.style.right='12px'}
   else if(isaret&&isaret.classList.contains('tuval')){b.style.left='auto';b.style.right='16px'}
   else{b.style.right='auto';b.style.left='16px'}
  });
 };
 new MutationObserver(muts=>{
  for(const m of muts){
   for(const node of m.addedNodes){
    if(node.id==='rehber'){
     rehberYerlestir();
     new MutationObserver(rehberYerlestir).observe(node,{childList:true});
    }
   }
  }
 }).observe(document.body,{childList:true});
 addEventListener('resize',rehberYerlestir);

 /* 4. Tek kişilik / bot / rehber modunda klavye kısayolları */
 addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const tag=document.activeElement?.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA')return;
  if(ekran&&ekran.classList.contains('acik'))return;
  const sayac=document.getElementById('sayac');if(sayac&&sayac.classList.contains('acik'))return;
  if((e.key==='p'||e.key==='P'||e.key==='Escape')&&durdur&&window.__kosu&&window.__kosu.taraflar.length){e.preventDefault();durdur.click();return}
  if(kalkan&&kalkan.classList.contains('acik'))return;
  const tekli=document.body.classList.contains('botlu')||document.body.classList.contains('deneme');
  if(!tekli||!aktifSol||!aktifSol.klavye)return;
  aktifSol.klavye(e);
 });
}

window.OYUN={id:'vinc',geri:'../atolye.html?sinif=7',kapak:'../assets/activities/vinc-yarisi.webp?v=20261225',ad:'Vinç Yarışı',alt:'7. sınıf · MAT.7.4.1',
slogan:'Planları eşle, az küple kazan!',
nasil:['Üç plan aynı yapıyı önden, sağdan ve üstten gösterir.','Kareye dokun, vinç küp indirsin. Sağ tık veya "Küp al" küpü alır.','3B yapıyı sürükle ya da Ön / Sağ / Üst düğmeleriyle çevir.','Planlar yeşil olunca "Teslim et"e bas. Az küp = daha hızlı zafer!'],
ogretmen:{kazanim:'Eş küplerle oluşturulan yapılar ile görünümleri arasındaki ilişkiyi çözümleyebilme.',
 matematik:'Bir sütunun yüksekliği hem önden hem sağdan görünümü etkiler. İkisini birden karşılayan sütun küp kazandırır.',
 yanilgi:'Önden ve sağdan görünümü karıştırmak ya da sağdan görünümü ters kurmak. Sağdan bakınca ön taraf solda kalır.',
 soru:'Aynı üç görünümü veren iki farklı yapı bulabilir misiniz?'},
tas:c=>`<svg viewBox="0 0 1 1"><image href="${G['kamyon'+takim(c)]}" width="1" height="1"/></svg>`,
turlar:(r,z)=>TARIF[z].map(o=>uret(r,o)),
_:{gorunum,uyar,enAzYapi,dolgu,yanlisYapi,top},

kur(el,s){
 kurGenel();
 el.innerHTML=`<div class="gorev"><div class="g-sol"><span class="sev-rozet"></span><span class="hedef-hap"></span></div><div class="uyum-rozetler" aria-label="Plan uyumu">${KISA.map((a,i)=>`<span class="ur" data-i="${i}"><i></i>${a}</span>`).join('')}</div></div>
 <div class="sahne vs"><div class="vd"><div class="planlar">${AD.map((a,i)=>`<div class="plan" data-p="${i}"><div class="p-bas"><h3>${a.toLocaleUpperCase('tr')}</h3><span class="p-tik" aria-hidden="true">✓</span></div><div class="kagit"></div><p></p></div>`).join('')}</div>
 <div class="alt2"><div class="tuval" style="background-image:url(${G.santiye})"><canvas role="img" aria-label="Kurulan yapı. Sürükleyerek döndür."></canvas><div class="bakis-cubuk" role="group" aria-label="Bakış açısı"><button class="basa secili" data-bak="-1" title="3B açı (R)">3B</button><button class="bak" data-bak="0" title="Önden bak">Ön</button><button class="bak" data-bak="1" title="Sağdan bak">Sağ</button><button class="bak" data-bak="2" title="Üstten bak">Üst</button></div></div><div class="kat"><div class="say"></div><div class="hucreler"></div><div class="yon sg">SAĞ</div><div class="yon on">ÖN</div></div></div></div><div class="kutlama" aria-live="polite"></div></div>
 <div class="kumanda"><button class="koy" data-tus="1">＋ Küp koy</button><button class="al" data-tus="2">− Küp al</button><button class="temiz" title="Tüm küpleri temizle" aria-label="Tüm küpleri temizle">↺</button><button class="git" data-tus="T">Teslim et</button></div>`;
 el.style.setProperty('--kasa',`url(${new URL(G.kasa,document.baseURI).href})`);
 const $=q=>el.querySelector(q),planlar=[...el.querySelectorAll('.plan')],rozetler=[...el.querySelectorAll('.ur')],bakButonlar=[...el.querySelectorAll('.bakis-cubuk button')],kutlama=$('.kutlama'),cv=$('canvas'),C=cv.getContext('2d');
 let t,n,h,niyet,kuyruk,mesgul=false,teslimde=false,T_=takim(s.renk),almak=false,iz=false,hucre=[],kam=[...BAS],isik=null,yuk=null,kanca=[0,0],W=0,H=0,poli=[],odak=null,eskiUyum=[false,false,false],aktifBak=-1,sonFark=null,silJeton=0,sars=null,toz=[],konfeti=[],kancaZ=0,imlec=[0,0];

 const calSes=(fn,...a)=>{if(!s.bot&&fn)fn(...a)};

 /* ---- bot kontrollerini tam kilitle ---- */
 function botKilitle(){if(!s.bot)return;el.querySelectorAll('button').forEach(b=>{b.disabled=true;b.tabIndex=-1;b.setAttribute('aria-disabled','true')})}

 /* ---- bakış açısı düğmesi vurgusu ---- */
 function bakisIsaret(idx){aktifBak=idx;bakButonlar.forEach(b=>{const a=+b.dataset.bak===idx;b.classList.toggle('secili',a);b.setAttribute('aria-pressed',a)})}

 /* ---- kutlama kartı ve konfeti ---- */
 function kutlamaGoster(enIyi,kac2){
  kutlama.className='kutlama acik'+(enIyi&&!s.bot?' en-iyi':'')+(s.bot?' bot-kut':'');
  if(s.bot)kutlama.innerHTML=`<div class="kut-ic"><b>${s.ad} tamamladı!</b><span>${kac2} küp</span></div>`;
  else if(enIyi)kutlama.innerHTML=`<div class="kut-ic"><span class="yildiz">★ En az küp!</span><b>${kac2} küple kusursuz!</b></div>`;
  else kutlama.innerHTML=`<div class="kut-ic"><span class="tamam-etiket">✓ Tur tamam!</span><b>${kac2} küple kurdun</b><em>En az ${t.enAz} küple olurdu</em></div>`;
  const tas=document.querySelector(`.serit.${s.id} .tas`);
  if(tas&&!Y.az){tas.classList.remove('vinc-zipla');void tas.offsetWidth;tas.classList.add('vinc-zipla')}
  if(Y.az||s.bot)return;
  const adet=enIyi?42:20,j=silJeton;
  konfeti=dizi(adet,()=>({x:W*(.2+Math.random()*.6),y:H*(.2+Math.random()*.25),vx:(Math.random()-.5)*W*.7,vy:-H*(.25+Math.random()*.45),r:Math.random()*6.28,vr:(Math.random()-.5)*12,s:5+Math.random()*6,c:KONFETI[Math.floor(Math.random()*KONFETI.length)]}));
  s.oynat(1150,u=>{if(j!==silJeton)return;konfeti.t=u;ciz()}).then(()=>{if(j===silJeton){konfeti=[];ciz()}});
 }

 /* ---- küp düşüş sekmesi + toz bulutu (Y.az güvenli) ---- */
 function dususEfekti(x,y,z){
  if(Y.az)return;
  const j=silJeton;
  sars={x,y,z,a:0};
  toz=dizi(7,i=>{const aci=(i/7)*Math.PI*2+Math.random()*.4;return{x:x+.5,y:y+.5,z,dx:Math.cos(aci)*(.42+Math.random()*.28),dy:Math.sin(aci)*(.42+Math.random()*.28),dz:.1+Math.random()*.18,r:4+Math.random()*4}});
  s.oynat(280,u=>{if(j!==silJeton)return;sars={x,y,z,a:u};toz.t=u;kancaZ=Math.sin(u*Math.PI)*.22;ciz()}).then(()=>{if(j===silJeton){sars=null;toz=[];kancaZ=0;ciz()}});
 }

 /* ---- planlar + sütun/satır çapraz vurgusu ---- */
 const kareler=(g,i)=>i===2?ters(g.T).map(r=>r.map(Boolean)):dizi(n,k=>(i?g.G:g.F).map(v=>v>n-1-k));
 function planCiz(i,g,a=1){const p=planlar[i],kag=p.querySelector('.kagit'),yok=i===2&&!t.T;p.classList.toggle('kayip',yok);if(yok){kag.textContent='Üst plan yok';return[0,0]}
  const P=kareler(t,i),A=g&&kareler(g,i),sz=n*20;let o='',ust='',eksik=0,fazla=0;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const x=c*20,y=r*20,d=P[r][c],v=A&&A[r][c];
   o+=`<rect x="${x}" y="${y}" width="20" height="20" fill="${d?'#527387':'#fffdf6'}" stroke="#90a294" stroke-width=".75"/>`;
   if(!A)continue;
   if(a<1){if(v)ust+=`<rect x="${x+1}" y="${y+1-(1-a)*16}" width="18" height="18" fill="#f5dc89" stroke="#5a3d16" opacity="${.35+.5*a}"/>`;continue}
   if(d&&v)o+=`<rect x="${x+.6}" y="${y+.6}" width="18.8" height="18.8" fill="#5da674"/><path d="M${x+6} ${y+10.5}l3 3 5.5-7" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`;
   else if(d){eksik++;ust+=`<rect x="${x+2}" y="${y+2}" width="16" height="16" fill="#fffdf6" stroke="#b4381f" stroke-width="2" stroke-dasharray="4 2.4"/>`}
   else if(v){fazla++;ust+=`<rect x="${x+.6}" y="${y+.6}" width="18.8" height="18.8" fill="#f0b49f"/><path d="M${x+5} ${y+5}l10 10m0-10l-10 10" stroke="#8c2410" stroke-width="2.7" stroke-linecap="round"/>`}}
  let vurgu='';
  if(odak&&odak.x!=null&&!teslimde){
   if(i===0){const cx=odak.x*20;vurgu=`<rect x="${cx+.8}" y=".8" width="18.4" height="${sz-1.6}" fill="rgba(217,154,28,.26)" stroke="#c7850a" stroke-width="1.8" rx="1.5"/>`}
   else if(i===1){const cy=odak.y*20;vurgu=`<rect x="${cy+.8}" y=".8" width="18.4" height="${sz-1.6}" fill="rgba(217,154,28,.26)" stroke="#c7850a" stroke-width="1.8" rx="1.5"/>`}
   else if(i===2){const cx=odak.x*20,cr=(n-1-odak.y)*20;vurgu=`<rect x="${cx+1}" y="${cr+1}" width="18" height="18" fill="rgba(217,154,28,.34)" stroke="#c7850a" stroke-width="2" rx="2"/>`}}
  let ipucu='';
  if(i===0)ipucu=`<path d="M-1.5 ${sz+.6}h${sz+3}" stroke="${s.renk}" stroke-width="2.2"/><text x="${sz/2}" y="${sz+9.2}" text-anchor="middle" font-size="7.5" font-weight="800" fill="${s.renk}" font-family="sans-serif">ÖN</text>`;
  else if(i===1)ipucu=`<path d="M-1.5 ${sz+.6}h${sz+3}" stroke="${s.renk}" stroke-width="2.2"/><text x="1" y="${sz+9.2}" text-anchor="start" font-size="7.4" font-weight="800" fill="${s.renk}" font-family="sans-serif">← ÖN</text><text x="${sz-1}" y="${sz+9.2}" text-anchor="end" font-size="6.8" font-weight="700" fill="#6d7c72" font-family="sans-serif">ARKA</text>`;
  else ipucu=`<path d="M0 ${sz+.8}h${sz}" stroke="${s.renk}" stroke-width="2"/><path d="M${sz+.8} 0v${sz}" stroke="${s.renk}" stroke-width="2"/><text x="${sz/2}" y="${sz+9.2}" text-anchor="middle" font-size="7.4" font-weight="800" fill="${s.renk}" font-family="sans-serif">ÖN</text>`;
  kag.innerHTML=`<svg viewBox="-2 -2 ${sz+5} ${sz+12.5}" role="img" aria-label="${AD[i]} görünüm planı">${o}${ust}${vurgu}${ipucu}</svg>`;
  return[eksik,fazla]}
 const not=(i,m,c='')=>{const p=planlar[i].querySelector('p');p.textContent=m;p.className=c};

 /* ---- canlı görünüm uyum rozetleri (Ön ✓ · Sağ ✓ · Üst ✓) ---- */
 function uyumGuncelle(sessiz=false){if(!t)return;const g=gorunum(h),kac=top(h),u=[es(g.F,t.F),es(g.G,t.G),t.T?es(g.T,t.T):true];
  for(let i=0;i<3;i++){const yok=i===2&&!t.T,r=rozetler[i],p=planlar[i];
   r.classList.toggle('yok',yok);r.classList.toggle('tamam',!yok&&u[i]);
   p.classList.toggle('eslesti',!yok&&u[i]);
   if(!sessiz&&!yok&&u[i]&&!eskiUyum[i]&&!teslimde){calSes(SES.planUydu,i);r.classList.remove('pop');void r.offsetWidth;r.classList.add('pop')}}
  eskiUyum=u;
  const hepsi=u[0]&&u[1]&&u[2]&&kac>0&&(!t.sinir||kac<=t.sinir);
  $('.git').classList.toggle('hazir',hepsi&&!teslimde&&!k.tamam&&!s.bot);
  if(!sessiz&&hepsi&&!teslimde&&!k.tamam&&!s.bot)s.soyle('Tüm planlar uydu! Teslim et →')}

 /* ---- çapraz odak yönetimi ---- */
 function odakAyarla(yeni){const degisti=JSON.stringify(odak)!==JSON.stringify(yeni);if(!degisti)return;odak=yeni;
  if(yeni&&yeni.x!=null)imlec=[yeni.x,yeni.y];
  if(t&&!teslimde){for(let i=0;i<3;i++)planCiz(i,sonFark);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){const b=hucre[y][x];
    b.classList.toggle('odak',!!(odak&&odak.x===x&&odak.y===y));
    b.classList.toggle('eksen',!!(odak&&odak.x!=null&&(odak.x===x||odak.y===y)&&!(odak.x===x&&odak.y===y)))}}
  ciz()}

 /* ---- şantiye planı ---- */
 function katCiz(){for(let y=0;y<n;y++)for(let x=0;x<n;x++){const b=hucre[y][x],v=h[y][x],f=niyet[y][x]-v;
   b.classList.toggle('dolu',!!v);b.dataset.kat=v;
   b.innerHTML=(v?`<span>${v}</span>`:'')+(f?`<i>${f>0?'+':'−'}${Math.abs(f)}</i>`:'');
   b.setAttribute('aria-label',`Önden ${y+1}. sıra, soldan ${x+1}. sütun: ${v} küp`)}
  const k=top(niyet),lim=t.sinir,bitti=lim&&k>=lim;
  $('.say').innerHTML=lim?`Kalan: <b class="${bitti?'uyari':''}">${lim-k}</b>/${lim}`:`Küp: <b>${k}</b>`;
  const temiz=$('.temiz');if(temiz&&!s.bot)temiz.disabled=teslimde||k===0}
 const kip=v=>{almak=v;$('.koy').classList.toggle('secili',!v);$('.al').classList.toggle('secili',v);$('.koy').setAttribute('aria-pressed',!v);$('.al').setAttribute('aria-pressed',v)};
 function iste(x,y,al=almak){if(teslimde||kuyruk.length>=6)return false;
  if(al){if(!niyet[y][x]){calSes(SES.hata);if(!s.bot)s.soyle('Bu kare boş.');return false}}
  else if(niyet[y][x]>=n){calSes(SES.hata);if(!s.bot)s.soyle(`En çok ${n} kat!`);return false}
  else if(t.sinir&&top(niyet)>=t.sinir){calSes(SES.hata);if(!s.bot)s.soyle('Küp bitti — birini çıkar.');return false}
  if(iz){iz=false;sonFark=null;planlar.forEach((_,i)=>{planCiz(i);not(i,'')});if(!s.bot)s.soyle('Planları eşle, Teslim et.')}
  niyet[y][x]+=al?-1:1;kuyruk.push({x,y,al});katCiz();isle();return true}
 function hepsiniSil(){if(teslimde||k.tamam||(!top(niyet)&&!top(h)&&!kuyruk.length))return;
  calSes(SES.al);silJeton++;kuyruk=[];mesgul=false;yuk=null;sars=null;toz=[];kancaZ=0;
  h=dizi(n,()=>Array(n).fill(0));niyet=kopya(h);iz=false;sonFark=null;
  planlar.forEach((_,i)=>{planCiz(i);not(i,'')});katCiz();uyumGuncelle(true);ciz();if(!s.bot)s.soyle('Alan temizlendi.')}
 async function isle(){if(mesgul)return;mesgul=true;const j=silJeton;
  while(kuyruk.length&&j===silJeton){const{x,y,al}=kuyruk[0],[kx,ky]=kanca,ust=n+.1;if(al){h[y][x]--;calSes(SES.al)}else calSes(SES.kablo);const z=h[y][x];
   await s.oynat(420,a=>{if(j!==silJeton)return;const g=al?1-a:a,u=Math.min(1,g/.35),d=Math.max(0,(g-.35)/.65);
    const sal=Y.az?0:Math.sin(u*Math.PI)*.09;
    yuk=al?{x,y,z:ust-(ust-z)*d*d,sal:0}:{x:kx+(x-kx)*u+sal*(x-kx),y:ky+(y-ky)*u+sal*(y-ky),z:ust-(ust-z)*d*d,sal};ciz()});
   if(j!==silJeton){mesgul=false;return}
   if(!al){h[y][x]++;calSes(SES.kut,h[y][x]);dususEfekti(x,y,z)}
   kanca=[x,y];yuk=null;kuyruk.shift();katCiz();uyumGuncelle();ciz()}
  if(j===silJeton)mesgul=false}

 /* ---- teslim ---- */
 async function don(th,ph,ms){const[a,b]=kam,f=((th-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;await s.oynat(ms,u=>{const e=Y.az?1:u*u*(3-2*u);kam=[a+f*e,b+(ph-b)*e];ciz()})}
 async function teslim(){if(teslimde||k.tamam)return;if(!top(niyet)){calSes(SES.hata);if(!s.bot)s.soyle('Önce kareye küp koy.');return}
  teslimde=true;odak=null;sonFark=null;$('.git').disabled=true;$('.git').classList.remove('hazir');const tz=$('.temiz');if(tz)tz.disabled=true;
  while(mesgul)await s.bekle(40);
  const eski=[...kam],g=gorunum(h),kac=t.T?3:2,son=[];planlar.forEach((_,i)=>{planCiz(i);not(i,'')});
  calSes(SES.korna);s.soyle(s.bot?`${s.ad} kontrol ediyor...`:'Kontrol ediliyor...');
  for(let i=0;i<kac;i++){planlar[i].classList.add('yanik');isik=null;await don(...BAKIS[i],280);isik=ISIK[i];ciz();await s.oynat(280,a=>planCiz(i,g,Math.min(.99,a)));
   const[e,f]=son[i]=planCiz(i,g);not(i,e||f?[e&&`−${e}`,f&&`+${f}`].filter(Boolean).join(' '):'✓',e||f?'kotu':'iyi');
   if(!e&&!f)calSes(SES.planUydu,i);
   await s.bekle(t.T?220:460);planlar[i].classList.remove('yanik')}
  isik=null;const tamam=son.every(([e,f])=>!e&&!f),kac2=top(h);
  if(tamam){k.tamam=true;const enIyi=kac2===t.enAz;calSes(SES.zafer,enIyi);kutlamaGoster(enIyi,kac2);
   const msj=s.bot
    ?(enIyi?`${s.ad} <span class="n">${kac2}</span> küple en azda kurdu!`:`${s.ad} <span class="n">${kac2}</span> küple kurdu.`)
    :(enIyi?`★ En az küp! <span class="n">${kac2}</span> küple kusursuz!`:`<span class="n">${kac2}</span> küple tamam! (<span class="n">${t.enAz}</span> küple de olurdu)`);
   s.soyle(msj,'iyi');await don(...eski,360);await s.bekle(1250);s.ilerle(1);s.bitti();return}
  sonFark=g;const i=son.findIndex(([e,f])=>e||f),[e,f]=son[i];let m,kisa;
  if(es(g.F,t.G)&&es(g.G,t.F)){m=s.bot?`${s.ad} ön ve sağı karıştırdı.`:'Ön ve Sağ yer değiştirmiş!';kisa='önden ve sağdan karıştı'}
  else if(es(g.F,t.F)&&es(g.G,ters(t.G))){m=s.bot?`${s.ad} sağ planı ters kurdu.`:'Sağ plan ters! Ön taraf solda kalır.';kisa='sağdan görünüm ters kuruldu'}
  else{m=s.bot?`${s.ad} ${AD[i].toLocaleLowerCase('tr')} planda yanıldı.`:`${AD[i]} uymadı: ${[e&&`<span class="n">${e}</span> eksik`,f&&`<span class="n">${f}</span> fazla`].filter(Boolean).join(', ')}.`;kisa=`${AD[i].toLocaleLowerCase('tr')} görünüm uymadı`}
  s.hata(kisa);s.soyle(m,'kotu');s.ilerle(.8*son.filter(([a,b])=>!a&&!b).length/kac);await don(...eski,360);await s.bekle(450);teslimde=false;iz=true;
  if(!s.bot){$('.git').disabled=false;katCiz()}else botKilitle()}

 /* ---- 3B sahne: ortografik izdüşüm ---- */
 function boyut(){const r=cv.parentElement.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;C.setTransform(d,0,0,d,0,0);ciz()}
 function ciz(){if(!t||!W)return;const[th,ph]=kam,ct=Math.cos(th),sn=Math.sin(th),cp=Math.cos(ph),sp=Math.sin(ph),R=n/Math.SQRT2,yz=Math.max(12,Math.min(24,W/20)),jib=Math.max(12,H*.045);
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
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const sec=odak&&odak.x===x&&odak.y===y;
   cok([[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]],sec?'#fde8a6':'#fbf3df',sec?'#c7850a':'#b59a6c',[x,y],sec?2.5:1.5)}
  hat(pr(0,-.12,0),pr(n,-.12,0),s.renk,kl);hat(pr(n+.12,0,0),pr(n+.12,n,0),s.renk,kl);
  const yazi=(m,x,y)=>{const p=pr(x,y,0);C.font=`800 ${yz}px 'Bricolage Grotesque',sans-serif`;C.textAlign='center';C.textBaseline='middle';const g=C.measureText(m).width+10,yy=p[1]+(1-sp)*yz*.8;p[0]=Math.max(g/2+2,Math.min(W-g/2-2,p[0]));C.fillStyle='#fffaf0';C.fillRect(p[0]-g/2,yy-yz*.62,g,yz*1.24);C.fillStyle=s.renk;C.fillText(m,p[0],yy+1)};
  const pay=Math.max(.6,yz*1.35/SC),et=[['ÖN',n/2,-pay],['SAĞ',n+pay,n/2]];const arka=q=>der(q[1],q[2])>0;et.filter(arka).forEach(q=>yazi(...q));
  /* küpler: arkadaki sütundan öndekine, sütun içinde aşağıdan yukarı */
  const d=[sn*cp,ct*cp,-sp];
  const kup=(x,y,z,sabit)=>{const sec=sabit&&odak&&odak.x===x&&odak.y===y;
   const esnek=sabit&&sars&&sars.x===x&&sars.y===y&&sars.z===z?1-.16*Math.sin(sars.a*Math.PI)*(1-sars.a):1;
   const ez=v=>[x+v[0],y+v[1],z+v[2]*esnek];
   for(const f in YUZ){const[a,b,c,p]=YUZ[f];if(a*d[0]+b*d[1]+c*d[2]>-1e-6)continue;if(sabit&&esnek===1&&(h[y+b]?.[x+a]??0)>z+c&&z+c>=0)continue;
   cok(p.map(ez),RENK[f],null,sabit?[x,y]:null);const q=p.map(v=>pr(...ez(v))),im=hazir('kasa');
   if(im){C.save();C.transform(q[1][0]-q[0][0],q[1][1]-q[0][1],q[0][0]-q[3][0],q[0][1]-q[3][1],q[3][0],q[3][1]);C.drawImage(im,0,0,1,1);C.restore()}
   cok(p.map(ez),isik===f?'rgba(255,236,120,.62)':sec?'rgba(255,222,120,.26)':GOLGE[f],sec?'#b87306':'#5a3416',null,sec?Math.max(2.2,SC/24):Math.max(1.5,SC/32))}};
  const ip=(x,y,z)=>{const p=pr(x+.5,y+.5,z),kn=hazir('kanca'),b=kl*9;hat([p[0],jib+kh*.3],[p[0],Math.max(jib+kh*.3,p[1]-b)],'#3a332b',2);C.fillStyle='#3a332b';C.fillRect(p[0]-kl*2.5,jib-kl,kl*5,kl*2);if(kn)C.drawImage(kn,p[0]-b*.217,p[1]-b,b*.435,b)};
  const sut=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)sut.push([der(x+.5,y+.5),()=>{for(let z=0;z<h[y][x];z++)kup(x,y,z,true)}]);
  if(yuk)sut.push([yuk.z>=n?-99:der(yuk.x+.5,yuk.y+.5)-1e-4,()=>{kup(yuk.x,yuk.y,yuk.z);ip(yuk.x,yuk.y,yuk.z+1)}]);
  sut.sort((a,b)=>b[0]-a[0]).forEach(q=>q[1]());if(!yuk&&!teslimde&&!k.tamam)ip(...kanca,n+1.1+kancaZ);
  /* toz bulutları */
  if(toz.length){const u=toz.t||0;C.save();for(const p of toz){const q=pr(p.x+p.dx*u,p.y+p.dy*u,p.z+p.dz*u);C.fillStyle=`rgba(246,232,196,${(.7*(1-u)).toFixed(2)})`;C.beginPath();C.arc(q[0],q[1],p.r*(.6+u*1.2),0,Math.PI*2);C.fill()}C.restore()}
  et.filter(q=>!arka(q)).forEach(q=>yazi(...q));
  /* zafer konfetisi */
  if(konfeti.length){const u=konfeti.t||0,dt=u*1.15;C.save();for(const p of konfeti){const px=p.x+p.vx*dt,py=p.y+p.vy*dt+H*.95*dt*dt;C.save();C.translate(px,py);C.rotate(p.r+p.vr*dt);C.globalAlpha=Math.max(0,1-u*u);C.fillStyle=p.c;C.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6);C.restore()}C.restore()}}
 yuklendi.add(()=>ciz());
 const icinde=(px,py,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[i],[e,f]=q[j];if((b>py)!==(f>py)&&px<(e-a)*(py-b)/(f-b)+a)c=!c}return c};
 let bs=null;
 s.surukle(cv,{bas:v=>{if(teslimde)return false;bs={x:v.clientX,y:v.clientY,k:[...kam],o:false}},
  tasi:v=>{const dx=v.clientX-bs.x,dy=v.clientY-bs.y;if(!bs.o&&Math.hypot(dx,dy)<8)return;bs.o=true;if(teslimde)return;const q=4/Math.max(260,W);kam=[bs.k[0]+dx*q,Math.max(0,Math.min(1.48,bs.k[1]+dy*q))];k.dondu=true;bakisIsaret(-2);ciz()},
  birak:(v,iptal)=>{if(bs.o||iptal)return;const r=cv.getBoundingClientRect(),p=poli.findLast(q=>icinde(v.clientX-r.left,v.clientY-r.top,q[0]));if(p)iste(...p[1])}});
 if(!s.bot){
  cv.addEventListener('pointerdown',v=>{if(v.button===2&&s.uygun()&&!teslimde){v.preventDefault();const r=cv.getBoundingClientRect(),p=poli.findLast(q=>icinde(v.clientX-r.left,v.clientY-r.top,q[0]));if(p)iste(p[1][0],p[1][1],true)}});
  cv.addEventListener('pointermove',v=>{if(bs||teslimde||v.pointerType!=='mouse')return;const r=cv.getBoundingClientRect(),p=poli.findLast(q=>icinde(v.clientX-r.left,v.clientY-r.top,q[0]));odakAyarla(p?{x:p[1][0],y:p[1][1]}:null)});
  cv.addEventListener('pointerleave',()=>odakAyarla(null));
 }
 const bakisSec=idx=>{if(teslimde)return;calSes(SES.tik);bakisIsaret(idx);if(idx<0)don(...BAS,280);else{k.dondu=true;don(...BAKIS[idx],280)}};
 bakButonlar.forEach(b=>s.bas(b,()=>bakisSec(+b.dataset.bak)));
 s.bas($('.koy'),()=>{calSes(SES.tik);kip(false)});s.bas($('.al'),()=>{calSes(SES.tik);kip(true)});s.bas($('.temiz'),hepsiniSil);s.bas($('.git'),teslim);
 botKilitle();

 /* ---- tek kişilik / bot klavye kontrolü ---- */
 function klavye(e){
  if(!s.uygun()||teslimde||k.tamam)return;
  const tus=e.key,butonda=!!e.target?.closest?.('button');
  if(tus==='ArrowLeft'||tus==='ArrowRight'||tus==='ArrowUp'||tus==='ArrowDown'){
   e.preventDefault();
   let[x,y]=imlec;
   if(tus==='ArrowLeft')x=Math.max(0,x-1);
   else if(tus==='ArrowRight')x=Math.min(n-1,x+1);
   else if(tus==='ArrowUp')y=Math.min(n-1,y+1);
   else if(tus==='ArrowDown')y=Math.max(0,y-1);
   imlec=[x,y];odakAyarla({x,y});hucre[y]?.[x]?.focus({preventScroll:true});
  }else if(tus==='1'){e.preventDefault();calSes(SES.tik);kip(false)}
  else if(tus==='2'){e.preventDefault();calSes(SES.tik);kip(true)}
  else if(tus==='Backspace'||tus==='Delete'){e.preventDefault();iste(imlec[0],imlec[1],true)}
  else if(tus===' '||tus==='Spacebar'){if(!butonda){e.preventDefault();odakAyarla({x:imlec[0],y:imlec[1]});iste(imlec[0],imlec[1])}}
  else if(tus==='t'||tus==='T'){e.preventDefault();teslim()}
  else if(tus==='r'||tus==='R'){e.preventDefault();bakisSec(-1)}
  else if(tus==='v'||tus==='V'){e.preventDefault();const sira=[-1,0,1,2];bakisSec(sira[(sira.indexOf(aktifBak)+1)%sira.length])}
 }

 /* ---- bilgisayar ve rehber aynı yoldan kurar ---- */
 async function yap(hedef,dusun){for(const al of[true,false])for(let y=0;y<n;y++)for(let x=0;x<n;x++){let f=al?niyet[y][x]-hedef[y][x]:hedef[y][x]-niyet[y][x];if(f<=0)continue;if(dusun)await dusun();
   while(f-->0){while(kuyruk.length>=6)await s.bekle(60);if(!iste(x,y,al))break;await s.bekle(180)}}
  while(mesgul)await s.bekle(40)}
 const k={boyut,yap,teslim,iste,klavye,tamam:false,dondu:false,durum:()=>({h:kopya(h),niyet:kopya(niyet),kuyruk:kuyruk.length,mesgul,teslimde,kam:[...kam]}),cozum:()=>enAzYapi(t),uyum:()=>uyar(t,h),
  taban:()=>h.every((r,y)=>r.every((v,x)=>!t.T[y][x]||v)),cevir:async()=>{k.dondu=true;await don(-1.5,.45,260);await don(...BAS,220)},
  basla(tur){silJeton++;t=tur;n=t.n;h=dizi(n,()=>Array(n).fill(0));niyet=kopya(h);kuyruk=[];mesgul=teslimde=iz=false;k.tamam=k.dondu=false;kam=[...BAS];isik=yuk=sars=null;toz=[];konfeti=[];kancaZ=0;odak=sonFark=null;eskiUyum=[false,false,false];kanca=[(n-1)/2,(n-1)/2];imlec=[0,0];bakisIsaret(-1);
   kutlama.className='kutlama';kutlama.innerHTML='';
   const sev=(window.Y&&Y.ayar&&SEVIYE[Y.ayar.seviye])||(n===3?'Kolay':'Orta');
   $('.sev-rozet').textContent=`${sev} · ${n}×${n}`;
   const hh=$('.hedef-hap');
   if(t.sinir){hh.innerHTML=`En çok <b class="n">${t.sinir}</b> küp`;hh.classList.add('sinirli')}
   else{hh.textContent=t.T?'3 planı eşle':'Ön + Sağ eşle';hh.classList.remove('sinirli')}
   const g=$('.hucreler');$('.kat').style.setProperty('--n',n);g.innerHTML='';hucre=dizi(n,()=>[]);
   for(let y=n-1;y>=0;y--)for(let x=0;x<n;x++){const b=document.createElement('button');b.dataset.x=x;b.dataset.y=y;
    if(!s.bot){s.bas(b,()=>iste(x,y));b.addEventListener('pointerdown',v=>{if(v.button===2&&s.uygun()&&!teslimde){v.preventDefault();iste(x,y,true)}});
     b.addEventListener('pointerenter',v=>{if(v.pointerType==='mouse')odakAyarla({x,y})});b.addEventListener('focus',()=>odakAyarla({x,y}));b.addEventListener('blur',()=>odakAyarla(null))}
    g.append(b);hucre[y][x]=b}
   if(!s.bot)g.onpointerleave=()=>odakAyarla(null);
   planlar.forEach((_,i)=>{planCiz(i);not(i,'')});$('.git').classList.remove('hazir');
   if(!s.bot){$('.git').disabled=false;kip(false)}else{kip(false);botKilitle()}
   katCiz();uyumGuncelle(true);s.soyle(s.bot?`${s.ad} planları inceliyor...`:'Kareye dokun, planları yeşile çevir!');boyut()},
  async bot(tur,z){const dogru=enAzYapi(t),bol=dolgu(t);let ek=t.sinir?0:[3,1,0][z];for(let y=0;y<n;y++)for(let x=0;x<n;x++)while(ek&&dogru[y][x]&&dogru[y][x]<bol[y][x]){dogru[y][x]++;ek--}
   const dus=()=>s.dusun(1000,2000);await s.dusun(5000,8000);if(s.yanilir()){await yap(yanlisYapi(t,Math.random),dus);await s.dusun(900,1800);await teslim();await s.dusun(2200,4000)}
   while(!k.tamam){await yap(dogru,dus);await s.dusun(1500,2600);await teslim()}}};
 if(s.id==='sol'&&!s.bot)aktifSol=k;
 return k},

rehber:{tur:{n:3,F:[0,2,1],G:[2,1,0],T:[[0,1,0],[0,1,1],[0,0,0]],sinir:null,enAz:4},adimlar:[
 {t:'3 plan aynı yapıyı gösterir: Ön, Sağ, Üst.',el:'.planlar'},
 {t:'Üst plandaki 3 dolu kareye 1’er küp koy.',el:'.kat',kontrol:k=>k.taban(),atla:k=>k.yap([[0,1,0],[0,1,1],[0,0,0]])},
 {t:'Yapıyı sürükle veya "Sağ" düğmesine bas. Sağdan bakınca ÖN solda kalır.',el:'.tuval',kontrol:k=>k.dondu,atla:k=>k.cevir()},
 {t:'Bir sütun 2 katlı olmalı. İkinci küpü koy, Teslim et!',el:'.kat',kontrol:k=>k.tamam,atla:async k=>{if(k.tamam)return;await k.yap([[0,2,0],[0,1,1],[0,0,0]]);if(!k.tamam)await k.teslim()}},
 {t:'Süper! Tüm planlar yeşil olunca kazanırsın. Az küp = hız!',el:'.tuval'}]}};

if(typeof document!=='undefined'&&typeof window!=='undefined'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kurGenel);
 else setTimeout(kurGenel,0);
}
})();

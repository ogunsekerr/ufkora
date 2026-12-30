/* Keçi Geçidi: tek bir sıçrama boyu seç; boyun katları çanlara ve karşı kıyıya denk gelsin, yosuna gelmesin. */
(()=>{
const G=Object.fromEntries('dere tas1 tas2 altin yosun can ada kecK kecM kecuK kecuM'.split(' ').map(n=>[n,`../assets/oyun/yaris/${n}.webp?v=20261225`]));
for(const u of Object.values(G))new Image().src=u; // gizli pozlar da baştan yüklensin
const BOY=12; // en büyük tuş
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

/* ---- prosedürel Web Audio (yalnız tarayıcıda ve Y.ayar.ses && !s.bot iken) ---- */
let sesCtx=null;
function sesAc(s){
 if(!s||s.bot||!Y||!Y.ayar||!Y.ayar.ses)return null;
 const AC=typeof AudioContext!=='undefined'?AudioContext:(typeof webkitAudioContext!=='undefined'?webkitAudioContext:null);
 if(!AC)return null;
 try{sesCtx=sesCtx||new AC();if(sesCtx.state==='suspended')sesCtx.resume();return sesCtx}catch(_){return null}
}
function sesSec(s,k){
 const c=sesAc(s);if(!c)return;
 try{const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type='triangle';o.frequency.setValueAtTime(320+k*26,t);
  g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.065);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+.075)}catch(_){}
}
function sesZipla(s,adim){
 const c=sesAc(s);if(!c)return;
 try{const t=c.currentTime,o=c.createOscillator(),g=c.createGain(),f=250+Math.min(adim,10)*24;
  o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.58,t+.085);
  g.gain.setValueAtTime(.075,t);g.gain.exponentialRampToValueAtTime(.001,t+.095);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+.1)}catch(_){}
}
function sesInis(s){
 const c=sesAc(s);if(!c)return;
 try{const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type='triangle';o.frequency.setValueAtTime(195,t);o.frequency.exponentialRampToValueAtTime(102,t+.045);
  g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+.055)}catch(_){}
}
function sesCan(s){
 const c=sesAc(s);if(!c)return;
 try{const t=c.currentTime;
  [[1046.5,.12,.42],[1568,.065,.34],[2093,.045,.26]].forEach(([f,v,d])=>{
   const o=c.createOscillator(),g=c.createGain();
   o.type='sine';o.frequency.setValueAtTime(f,t);
   g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
   o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02)})}catch(_){}
}
function sesYosun(s){
 const c=sesAc(s);if(!c)return;
 try{const t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(540,t);o.frequency.exponentialRampToValueAtTime(135,t+.24);
  const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=920;
  g.gain.setValueAtTime(.095,t);g.gain.exponentialRampToValueAtTime(.001,t+.26);
  o.connect(fl).connect(g).connect(c.destination);o.start(t);o.stop(t+.28)}catch(_){}
}
function sesSu(s){
 const c=sesAc(s);if(!c)return;
 try{const t=c.currentTime,len=Math.floor(c.sampleRate*.22),buf=c.createBuffer(1,len,c.sampleRate),ch=buf.getChannelData(0);
  for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len);
  const src=c.createBufferSource();src.buffer=buf;
  const fl=c.createBiquadFilter();fl.type='bandpass';fl.frequency.setValueAtTime(980,t);fl.frequency.exponentialRampToValueAtTime(320,t+.2);fl.Q.value=1.2;
  const g=c.createGain();g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);
  src.connect(fl).connect(g).connect(c.destination);src.start(t);
  const b=c.createOscillator(),bg=c.createGain();
  b.type='sine';b.frequency.setValueAtTime(210,t+.06);b.frequency.exponentialRampToValueAtTime(480,t+.16);
  bg.gain.setValueAtTime(.065,t+.06);bg.gain.exponentialRampToValueAtTime(.001,t+.17);
  b.connect(bg).connect(c.destination);b.start(t+.06);b.stop(t+.18)}catch(_){}
}
function sesGec(s,enMi){
 const c=sesAc(s);if(!c)return;
 try{const t=c.currentTime+.14,notalar=enMi?[659.25,783.99,1046.5,1318.5,1568]:[587.33,783.99,1046.5];
  notalar.forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),b=t+i*.07;
   o.type='triangle';o.frequency.setValueAtTime(f,b);
   g.gain.setValueAtTime(.085,b);g.gain.exponentialRampToValueAtTime(.001,b+.26);
   o.connect(g).connect(c.destination);o.start(b);o.stop(b+.28)})}catch(_){}
}

/* ---- duraklatma kalkanı + klavye kısayolları (kabuk.js'e dokunmadan) ---- */
let durduIzleyici=false;
function durduIzle(){
 if(durduIzleyici||typeof document==='undefined')return;
 const btn=document.getElementById('durdur');if(!btn)return;
 durduIzleyici=true;
 const guncelle=()=>{const acik=btn.textContent.trim()==='Devam et'&&!document.querySelector('#ekran.acik');document.body.classList.toggle('kc-durdu',acik)};
 new MutationObserver(guncelle).observe(btn,{childList:true,characterData:true,subtree:true});
 const ek=document.getElementById('ekran');
 if(ek)new MutationObserver(guncelle).observe(ek,{attributes:true,attributeFilter:['class']});
 guncelle();
}

let aktifKlavye=null,klavyeBagli=false;
function klavyeKur(fn){
 aktifKlavye=fn;
 if(klavyeBagli||typeof addEventListener==='undefined')return;
 klavyeBagli=true;
 addEventListener('keydown',e=>{
  if(typeof document==='undefined')return;
  const tag=e.target&&e.target.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA'||e.metaKey||e.ctrlKey||e.altKey)return;
  if(document.querySelector('#ekran.acik'))return;
  const k=e.key;
  if(k==='p'||k==='P'||k==='Escape'){
   const d=document.getElementById('durdur');
   if(d&&window.__kosu&&window.__kosu.taraflar&&window.__kosu.taraflar.length){e.preventDefault();d.click()}
   return;
  }
  if(document.body.classList.contains('kc-durdu'))return;
  if(aktifKlavye)aktifKlavye(e);
 });
}

/* ---- çizim ---- */
/* görseller G.* (assets/oyun/yaris); taş numaraları, izler ve konumlar kodla çizilir */
const resim=(ad,x,y,w,h,ek='')=>`<image href="${G[ad]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${ek}/>`;
const takim=renk=>renk==='#c8452f'?'K':'M';
/* ayak noktası (0,0), sağa bakar; o = 1 iken duran keçi 1 birim boyundadır */
const keciIc=(renk,o)=>resim('kec'+takim(renk),-.44*o,-o,.88*o,o,' class="dur"')+resim('kecu'+takim(renk),-.63*o,-.92*o,1.26*o,.88*o,' class="uc" style="display:none"');
/* düz yüzünün ortası (x,y) olan taş; g = genişlik */
const YUZ={tas1:[.7,.38],tas2:[.7,.38],altin:[.69,.38],yosun:[.68,.47],ada:[.79,.43]};
const tasCiz=(ad,x,y,g)=>{const[o,m]=YUZ[ad];return resim(ad,x-g/2,y-g*o*m,g,g*o)};
/* kıvrımlı satırlar; kenar payı taş/çan rozetlerinin kırpılmasını önler */
function duzen(W,H,N){
 const padX=Math.max(12,Math.min(26,W*.035)),padTop=Math.max(10,H*.04),padBot=Math.max(10,H*.04);
 const iw=Math.max(80,W-padX*2),ih=Math.max(80,H-padTop-padBot);
 let e={p:0,c:6,sat:3};
 for(let c=5;c<=20;c++){
  if(Math.floor(N/c)!==Math.floor((N+1)/c))continue;
  const sat=Math.floor((N+1)/c)+1;
  const p=Math.min(iw/(c+.35),ih/(sat*1.16+1.1));
  if(p>e.p)e={c,sat,p}}
 const{c,sat,p}=e;
 const px=Math.min(iw/c,p*1.48),py=Math.min((ih-1.08*p)/sat,p*1.48);
 const bx=(W-px*c)/2,ust=padTop+(ih-py*sat-1.08*p)/2+.66*p;
 return{W,H,c,sat,p,ust,alt:ust+py*sat,yer:i=>{
  const s=Math.floor(i/c),k=i%c;
  return[bx+((s%2?c-1-k:k)+.5)*px,ust+(sat-s-.5)*py+Math.sin(i*1.9)*.03*p]}}}

/* toplam geçiş süresi sıçrama sayısı arttıkça kesin olarak büyür, ama küçük boylarda bekletmez */
function ziplaSuresi(adet){
 const toplam=430+adet*230+Math.min(adet,6)*100;
 return Math.round(toplam/Math.max(1,adet));
}

function kur(el,s){
 durduIzle();
 const botAttr=s.bot?' disabled tabindex="-1" aria-disabled="true"':'';
 el.innerHTML=`<div class="gorev"></div><div class="bot-ozet" aria-hidden="${!s.bot}"></div><div class="sahne"></div><div class="kumanda kc${s.bot?' kc-bot':''}"><div class="tuslar" role="group" aria-label="Sıçrama boyu">${boylar.map(k=>`<button class="n" data-k="${k}" aria-label="Sıçrama boyu ${k}"${botAttr}>${k}</button>`).join('')}</div><button class="git" disabled${botAttr}><b>Sıçra</b><span>${s.bot?'rakip':'boy seç'}</span></button></div>`;
 const q=x=>el.querySelector(x),sahne=q('.sahne'),git=q('.git'),botOzet=q('.bot-ozet'),svg=Y.svg('svg',{role:'img'});sahne.append(svg);
 let D,konum,iz,alinan,kusur,hataBilgi,keci,izG,onizG,canG,efektG,afisG,bayrakG,mesgul=false,enHizliSayi=0,is=Promise.resolve();
 let tusTampon='',tusZaman=0;

 function botOzetCiz(durum){
  if(!s.bot||!k.t)return;
  const pct=Math.round((konum/k.t.N)*100);
  const yazi=durum||(k.secili?`Boy ${k.secili}`:'Düşünüyor...');
  botOzet.innerHTML=`<div class="bo-ust"><span>Taş <b>${konum}</b> / ${k.t.N}</span><span class="bo-durum">${yazi}</span></div><div class="bo-bar"><i style="width:${pct}%"></i></div>`;
 }

 function gorevCiz(){
  const t=k.t;if(!t)return;
  const canEtiket=`<span class="etiket e-can">🔔 ${t.canlar.map(n).join(', ')}</span>`;
  const yosEtiket=t.yosun?`<span class="etiket e-yos">⚠ ${n(t.yosun)}</span>`:'';
  const kiyiEtiket=`<span class="etiket e-kiyi">🏁 ${n(t.N)}</span>`;
  const yildizEtiket=!s.bot&&enHizliSayi>0?`<span class="etiket e-yildiz" title="En hızlı boy (EBOB) sayısı">⭐ ${enHizliSayi}</span>`:'';
  q('.gorev').innerHTML=`<div class="etiketler">${canEtiket}${yosEtiket}${kiyiEtiket}${yildizEtiket}</div>`;
 }

 const k={secili:0,deneme:0,bitti:false,yol,gecenler,
  basla(t){Object.assign(k,{t,deneme:0,bitti:false});mesgul=false;sifirla();
   el.querySelectorAll('[data-k]').forEach(b=>b.classList.remove('denendi'));sec(0);
   gorevCiz();
   svg.setAttribute('aria-label',`0 ile ${t.N} arası numaralı taşlar. Çan: ${t.canlar.join(', ')}.${t.yosun?` Yosunlu taş: ${t.yosun}.`:''}`);
   s.soyle(s.bot?'Düşünüyor...':'Boy seç, Sıçra!');
   botOzetCiz('Düşünüyor...');ciz()},
  sec,git:x=>mesgul||k.bitti?is:(is=sicrat(x)),bos:()=>is,boyut:()=>k.t&&ciz(),
  async bot(t,z){
   const g=gecenler(t),en=g[g.length-1],yanlis=boylar.filter(b=>t.N%b===0&&!g.includes(b)&&b>1);
   const aday=()=>{sec(Y.sec(Math.random,boylar.slice(1)));botOzetCiz(`Boy ${k.secili}`)};
   await s.dusun(6000,8500);aday();await s.dusun(5000,7000);aday();await s.dusun(4200,6200);
   if(yanlis.length&&s.yanilir()){sec(yanlis[yanlis.length-1]);botOzetCiz(`Boy ${k.secili} sıçrıyor`);await s.bekle(450);await k.git(k.secili);await s.dusun(4800,7400)}
   const x=g.length>1&&g[g.length-2]>1&&Math.random()<[.35,.2,.05][z]?g[g.length-2]:en;
   sec(x);botOzetCiz(`Boy ${x} sıçrıyor`);await s.bekle(450);await k.git(x)}};

 function sec(x){
  k.secili=x;
  el.querySelectorAll('[data-k]').forEach(b=>{const v=+b.dataset.k===x;b.classList.toggle('secili',v);b.setAttribute('aria-pressed',v)});
  if(x&&!mesgul&&hataBilgi){hataBilgi=null;kusur=0;if(afisG)afisG.innerHTML='';if(D)izCiz()}
  dugme();
  if(D&&!mesgul)onizCiz();
 }
 function dugme(){
  git.disabled=s.bot||!k.secili||mesgul||k.bitti;
  git.querySelector('span').textContent=s.bot?(k.secili?`+${k.secili}`:'rakip'):(k.secili?`+${k.secili} atla`:'boy seç');
 }
 function sifirla(){konum=0;iz=[];alinan=new Set();kusur=0;hataBilgi=null}
 if(!s.bot){
  el.querySelectorAll('[data-k]').forEach(b=>s.bas(b,()=>{if(!k.bitti){const val=+b.dataset.k;sec(val);sesSec(s,val)}}));
  s.bas(git,()=>k.secili&&k.git(k.secili));
  if(s.id==='sol'){
   klavyeKur(e=>{
    if(!s.uygun()||mesgul||k.bitti)return;
    const solo=document.body.classList.contains('botlu')||document.body.classList.contains('deneme');
    if(!solo)return;
    const key=e.key;
    if(key>='0'&&key<='9'){
     e.preventDefault();
     const simdi=Date.now();
     let val=0;
     if(tusTampon==='1'&&simdi-tusZaman<650&&(key==='0'||key==='1'||key==='2')){
      val=10+Number(key);tusTampon='';
     }else if(key==='0'){
      val=10;tusTampon='';
     }else{
      val=Number(key);tusTampon=key==='1'?'1':'';tusZaman=simdi;
     }
     if(val>=1&&val<=BOY){sec(val);sesSec(s,val)}
     return;
    }
    if(key==='-'){e.preventDefault();sec(11);sesSec(s,11);return}
    if(key==='='){e.preventDefault();sec(12);sesSec(s,12);return}
    if(key==='ArrowRight'||key==='ArrowLeft'||key==='ArrowUp'||key==='ArrowDown'){
     e.preventDefault();
     const adim=key==='ArrowRight'?1:key==='ArrowLeft'?-1:key==='ArrowDown'?6:-6;
     const cur=k.secili||1;
     const nxt=Math.max(1,Math.min(BOY,k.secili?cur+adim:1));
     sec(nxt);sesSec(s,nxt);return;
    }
    if((key==='Enter'||key===' ')&&k.secili){e.preventDefault();k.git(k.secili)}
   });
  }
 }

 /* taş numaralarının üstüne binmeyen en temiz etiket koordinatını seçer */
 function bosYer(adaylar){
  if(!D||!k.t)return adaylar[0];
  let enIyi=adaylar[0],enUzak=-1;
  for(const pt of adaylar){
   const cx=Math.max(.55*D.p,Math.min(D.W-.55*D.p,pt[0]));
   const cy=Math.max(.34*D.p,Math.min(D.H-.34*D.p,pt[1]));
   let minD=1e9;
   for(let i=0;i<=k.t.N;i++){
    const[tx,ty]=D.yer(i),d=Math.hypot(cx-tx,cy-ty);
    if(d<minD)minD=d;
   }
   if(minD>enUzak){enUzak=minD;enIyi=[cx,cy]}
  }
  return enIyi;
 }

 function ciz(){
  const W=sahne.clientWidth,H=sahne.clientHeight,{N,canlar,yosun}=k.t;if(!W||!H)return;
  D=duzen(W,H,N);const{p,yer,c}=D,yazi=Math.max(.34*p,Math.min(.46*p,14));svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  let h=`<image href="${G.dere}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`;
  h+=`<path d="M${Array.from({length:N+1},(_,i)=>yer(i)).join('L')}" fill="none" stroke="#fffaf0" stroke-opacity=".82" stroke-width="${.085*p}" stroke-dasharray="0 ${.19*p}" stroke-linejoin="round" stroke-linecap="round"/>`;
  for(let i=0;i<N;i++){
   if(i>0&&i%c===c-1&&i+1<=N){
    const[x1,y1]=yer(i),[x2,y2]=yer(i+1),mx=(x1+x2)/2,my=(y1+y2)/2;
    h+=`<path d="M${mx-.11*p} ${my+.05*p}L${mx} ${my-.09*p}L${mx+.11*p} ${my+.05*p}" fill="none" stroke="#fffaf0" stroke-opacity=".88" stroke-width="${.055*p}" stroke-linecap="round" stroke-linejoin="round"/>`;
   }
  }
  const[xn,yn]=yer(N),bay=xn+.9*p>W?-1:1;
  let sayi='';
  for(let i=0;i<=N;i++){
   const[x,y]=yer(i),can=canlar.includes(i),yos=i>0&&i===yosun;
   if(can){
    h+=`<ellipse cx="${x}" cy="${y+.03*p}" rx="${.58*p}" ry="${.4*p}" fill="#f5dc89" fill-opacity=".34" stroke="#f5dc89" stroke-opacity=".75" stroke-width="${.042*p}"/>`;
   }
   if(yos){
    h+=`<ellipse cx="${x}" cy="${y+.04*p}" rx="${.62*p}" ry="${.44*p}" fill="#4d1935" fill-opacity=".34" stroke="#d9381e" stroke-width="${.062*p}" stroke-dasharray="${.12*p} ${.08*p}"/>`;
   }
   h+=!i||i===N?tasCiz('ada',x,y,1.12*p):tasCiz(can?'altin':yos?'yosun':i*7%3?'tas1':'tas2',x,y,(can||yos?1.04:.95)*p);
   if(yos){
    const rx=Math.min(x+.36*p,W-.26*p),ry=Math.max(.28*p,y-.38*p);
    h+=`<g transform="translate(${rx} ${ry}) scale(${p/50})"><circle r="12" fill="#c8371e" stroke="#fffaf0" stroke-width="1.8"/><path d="M0-6.5V1.2" stroke="#fffaf0" stroke-width="2.8" stroke-linecap="round"/><circle cy="5.2" r="1.6" fill="#fffaf0"/></g>`;
   }
   sayi+=`<text x="${x}" y="${y+(yos?.06*p:0)}" dy=".36em" text-anchor="middle" font-family="Outfit" font-weight="${can||yos||!i||i===N?800:600}" font-size="${i===N||!i||can||yos?yazi*1.16:yazi}" fill="${yos?'#fffaf0':'#1d2f27'}" stroke="${yos?'#2b0d14':'#fffaf0'}" stroke-opacity="${yos?.92:.84}" stroke-width="${.11*yazi}" paint-order="stroke" stroke-linejoin="round">${i}</text>`;
  }
  const bayrak=`<g class="bayrak-g" transform="translate(${xn+bay*.48*p} ${yn+.12*p})"><path d="M0 0V${-.96*p}" stroke="#6b4527" stroke-width="${.06*p}" stroke-linecap="round"/><path class="bayrak-bez" d="M0 ${-.94*p}l${bay*.44*p} ${.15*p}l${-bay*.44*p} ${.15*p}Z" fill="${s.renk}" stroke="#fffaf0" stroke-width="${.025*p}"/></g>`;
  svg.innerHTML=h+bayrak+`<g class="oniz"></g><g class="iz"></g><g>${sayi}</g><g class="can"></g><g class="efekt"></g><g class="keci"><svg style="position:static;width:auto;height:auto" overflow="visible"><g class="bat"><g class="yon"><g class="esne">${keciIc(s.renk,.84*p)}</g></g></g></svg><g class="halka"></g></g><g class="afis"></g>`;
  onizG=svg.querySelector('.oniz');izG=svg.querySelector('.iz');keci=svg.querySelector('.keci');canG=svg.querySelector('.can');efektG=svg.querySelector('.efekt');afisG=svg.querySelector('.afis');bayrakG=svg.querySelector('.bayrak-g');
  izCiz();onizCiz();if(hataBilgi)hataAfisCiz(hataBilgi);koy(...ayak(konum))}

 const ayak=i=>{const[x,y]=D.yer(i);return[x,y-.16*D.p]};
 const suya=(a,b)=>{if(b>k.t.N)return D.yer(k.t.N+1);const[x,y]=D.yer(b),p=D.p;return[Math.max(.65*p,Math.min(D.W-.65*p,x)),y+(y>D.alt-p?.52:.7)*p]};
 /* yay: tepe noktası sahnenin üstünden taşmaz */
 const tepe=(A,B)=>[(A[0]+B[0])/2,Math.max(Math.min(A[1],B[1])-.88*D.p-.1*Math.hypot(A[0]-B[0],A[1]-B[1]),1.3*D.p-(A[1]+B[1])/2)];

 /* cevabı bozmadan ilk 1-2 sıçrama önizlemesi; +k etiketi taş numaralarından kaçar */
 function onizCiz(){
  if(!onizG||!D)return;
  if(s.bot||mesgul||k.bitti||!k.secili){onizG.innerHTML='';return}
  const p=D.p,x=k.secili,N=k.t.N;
  if(x>N){onizG.innerHTML='';return}
  const A=ayak(0),B=ayak(x),C=tepe(A,B);
  const mx=.25*A[0]+.5*C[0]+.25*B[0],my=.25*A[1]+.5*C[1]+.25*B[1];
  const[bx,by]=D.yer(x),[ax,ay]=D.yer(0);
  const[lx,ly]=bosYer([[mx,my+.28*p],[mx,my-.26*p],[bx,by+.52*p],[ax,ay+.52*p],[(ax+bx)/2,(ay+by)/2+.45*p]]);
  let out=`<path d="M${A}Q${C} ${B}" fill="none" stroke="${s.renk}" stroke-width="${Math.max(2.5,.06*p)}" stroke-dasharray="${.14*p} ${.1*p}" stroke-linecap="round" opacity=".9"/>`;
  out+=`<ellipse cx="${bx}" cy="${by}" rx="${.48*p}" ry="${.34*p}" fill="none" stroke="${s.renk}" stroke-width="${.065*p}" opacity=".88"/>`;
  out+=`<g transform="translate(${lx} ${ly})"><rect x="${-.36*p}" y="${-.22*p}" width="${.72*p}" height="${.4*p}" rx="${.2*p}" fill="${s.renk}" stroke="#fffaf0" stroke-width="${.03*p}"/><text dy=".06em" text-anchor="middle" font-family="Outfit" font-weight="800" font-size="${Math.max(10,.26*p)}" fill="#fffaf0">+${x}</text></g>`;
  if(2*x<=N){
   const B2=ayak(2*x),C2=tepe(B,B2),[bx2,by2]=D.yer(2*x);
   out+=`<path d="M${B}Q${C2} ${B2}" fill="none" stroke="${s.renk}" stroke-width="${Math.max(2,.045*p)}" stroke-dasharray="${.11*p} ${.12*p}" stroke-linecap="round" opacity=".45"/>`;
   out+=`<ellipse cx="${bx2}" cy="${by2}" rx="${.42*p}" ry="${.29*p}" fill="none" stroke="${s.renk}" stroke-width="${.045*p}" stroke-dasharray="${.1*p} ${.08*p}" opacity=".55"/>`;
  }
  onizG.innerHTML=out;
 }

 /* anlık görsel efektler: adım katı, çan ışıltısı, yosun/su sıçraması, zafer konfetisi */
 function efektEkle(html,ms=900){
  if(!efektG||!D)return;
  const g=Y.svg('g',{},html);
  efektG.append(g);
  if(ms>0)setTimeout(()=>{if(g.parentNode)g.remove()},ms);
 }
 function adimPop(tas,adim,canMi){
  if(!D||Y.az)return;
  const[x,y]=D.yer(tas),p=D.p;
  const yazi=canMi?`🔔 ×${adim}`:`×${adim}`;
  const dolgu=canMi?'#d99a1c':s.renk;
  const gen=canMi?1.15*p:.76*p;
  efektEkle(`<g transform="translate(${x} ${Math.max(.5*p,y-.52*p)})"><g class="kc-pop"><rect x="${-gen/2}" y="${-.24*p}" width="${gen}" height="${.42*p}" rx="${.21*p}" fill="${dolgu}" stroke="#fffaf0" stroke-width="${.03*p}"/><text dy=".06em" text-anchor="middle" font-family="Outfit" font-weight="800" font-size="${Math.max(10,.26*p)}" fill="#fffaf0">${yazi}</text></g></g>`,780);
 }
 function canEfekt(tas){
  if(!D)return;
  const[x,y]=D.yer(tas),p=D.p;
  let parca=`<circle class="kc-dalga" cx="${x}" cy="${y-.1*p}" r="${.38*p}" fill="none" stroke="#f5dc89" stroke-width="${.08*p}"/>`;
  if(!Y.az){
   for(let i=0;i<6;i++){
    const aci=i*Math.PI/3,dx=Math.cos(aci)*.8*p,dy=Math.sin(aci)*.65*p;
    parca+=`<circle class="kc-parca" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px" cx="${x}" cy="${y-.15*p}" r="${.09*p}" fill="${i%2?'#fffaf0':'#f5dc89'}"/>`;
   }
  }
  efektEkle(parca,720);
 }
 function sicramaEfekt(pt,yosunMu){
  if(!D)return;
  const[x,y]=pt,p=D.p;
  const renk1=yosunMu?'#86c73a':'#ffffff',renk2=yosunMu?'#c8371e':'#bfe8ff';
  let parca=`<ellipse class="kc-dalga" cx="${x}" cy="${y}" rx="${.35*p}" ry="${.14*p}" fill="none" stroke="${renk1}" stroke-width="${.065*p}"/>`;
  if(!Y.az){
   for(let i=0;i<8;i++){
    const aci=-Math.PI*(.12+i*.11),uz=(.45+(i%3)*.22)*p;
    const dx=Math.cos(aci)*uz,dy=Math.sin(aci)*uz;
    parca+=`<circle class="kc-parca" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px" cx="${x}" cy="${y}" r="${(.07+(i%2)*.035)*p}" fill="${i%2?renk1:renk2}"/>`;
   }
  }
  efektEkle(parca,760);
 }
 function zaferEfekt(enMi){
  if(!D)return;
  const[xn,yn]=D.yer(k.t.N),p=D.p;
  if(bayrakG&&!Y.az)bayrakG.classList.add('kc-salla');
  const renkler=enMi?['#f5dc89','#ffba08','#fffaf0','#2c7a4b','#ff6b4a']:['#f5dc89','#fffaf0',s.renk,'#5cc484'];
  let parca=`<circle class="kc-dalga" cx="${xn}" cy="${yn-.1*p}" r="${.45*p}" fill="none" stroke="${enMi?'#f5dc89':'#fffaf0'}" stroke-width="${.09*p}"/>`;
  if(!Y.az){
   const adet=enMi?16:9;
   for(let i=0;i<adet;i++){
    const aci=(Math.PI*2*i)/adet-.3,uz=(.75+(i%3)*.42)*p;
    const dx=Math.cos(aci)*uz,dy=Math.sin(aci)*uz-.35*p;
    const r=(.085+(i%2)*.04)*p,col=renkler[i%renkler.length];
    parca+=i%2
     ?`<rect class="kc-konfeti" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px" x="${xn-r}" y="${yn-.3*p-r}" width="${r*2}" height="${r*1.3}" rx="${r*.3}" fill="${col}"/>`
     :`<circle class="kc-konfeti" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px" cx="${xn}" cy="${yn-.3*p}" r="${r*.85}" fill="${col}"/>`;
   }
  }
  efektEkle(parca,1350);
  if(afisG){
   const metin=enMi?'⭐ EN HIZLI BOY!':'🏁 VARDIN!';
   const w=Math.min(D.W-20,Math.max(150,p*3.9)),hh=Math.max(32,.68*p);
   afisG.innerHTML=`<g transform="translate(${D.W/2} ${Math.max(hh*.75,D.H*.22)})"><g class="kc-afis-g"><rect x="${-w/2}" y="${-hh/2}" width="${w}" height="${hh}" rx="${hh/2}" fill="${enMi?'#024332':'#2c7a4b'}" stroke="#f5dc89" stroke-width="2.5"/><text dy=".08em" text-anchor="middle" font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="${Math.max(14,Math.min(24,.38*p))}" fill="#f5dc89">${metin}</text></g></g>`;
  }
 }
 function hataAfisCiz(y){
  if(!afisG||!D||!y)return;
  const[tx,ty]=D.yer(y.tas),p=D.p;
  const metin=y.son==='yosun'?`⚠ ${y.tas} kaydı!`:y.son==='can'?`🔔 ${y.tas} atlandı!`:`🌊 ${y.tas} aşıldı!`;
  const w=Math.max(104,Math.min(D.W-16,p*2.65)),hh=Math.max(26,.54*p);
  const cx=Math.max(w/2+8,Math.min(D.W-w/2-8,tx));
  const cy=ty-.82*p>hh?ty-.82*p:Math.min(D.H-hh/2-6,ty+.82*p);
  afisG.innerHTML=`<g transform="translate(${cx} ${cy})"><g class="kc-afis-g"><rect x="${-w/2}" y="${-hh/2}" width="${w}" height="${hh}" rx="${hh/2}" fill="#8a1d11" stroke="#fffaf0" stroke-width="2"/><text dy=".07em" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="800" font-size="${Math.max(12,Math.min(18,.31*p))}" fill="#fffaf0">${metin}</text></g></g>`;
 }

 function izCiz(){
  const p=D.p,sonIdx=iz.length-1;
  izG.innerHTML=iz.map(([a,b,dus],idx)=>{
   const A=ayak(a),B=dus?suya(a,b):ayak(b),C=tepe(A,B),aktif=idx===sonIdx;
   const renk=dus?'#c8371e':s.renk;
   const op=dus?.92:(aktif?.88:.4);
   const w=aktif?Math.max(2.5,.06*p):Math.max(1.8,.038*p);
   return`<path d="M${A}Q${C} ${B}" fill="none" stroke="${renk}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"${dus?` stroke-dasharray="${.11*p} ${.1*p}"`:''}/>`
  }).join('');
  canG.innerHTML=k.t.canlar.map(c=>{
   const[x,y]=D.yer(c),v=alinan.has(c);
   const cx=Math.min(x+.38*p,D.W-.28*p),cy=Math.max(.3*p,y-.4*p);
   return`<g transform="translate(${cx} ${cy}) scale(${p/50})"><circle r="13" fill="${v?'#2c7a4b':'#fffaf0'}" stroke="${v?'#fffaf0':'#8a5d0c'}" stroke-width="1.6"/>${v?'<path d="M-6 0L-1.5 5L6-5" fill="none" stroke="#fffaf0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>':resim('can',-9,-11,18,21.5)}</g>`
  }).join('')
   +(kusur?(([x,y])=>`<ellipse class="kc-hata-halka" cx="${x}" cy="${y}" rx="${.58*p}" ry="${.45*p}" fill="none" stroke="#c8371e" stroke-width="${.09*p}"/>`)(D.yer(kusur)):'');
 }

 /* resimler yerinde kalır, yalnız dönüşüm ve poz değişir; yaylı sıçrama + suda kırpma */
 function koy(x,y,yon=1,ucus=false,islak=0,sx=1,sy=1,egim=0){const p=D.p,q=x=>keci.querySelector(x),su=q('svg');
  keci.setAttribute('transform',`translate(${x} ${y})`);
  q('.yon').setAttribute('transform',`scale(${yon} 1)`);
  const esne=q('.esne');
  if(esne)esne.setAttribute('transform',egim||sx!==1||sy!==1?`rotate(${egim.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`:'');
  q('.dur').style.display=ucus?'none':'';q('.uc').style.display=ucus?'':'none';
  for(const[a,v]of Object.entries({x:-p,y:-1.2*p,width:2*p,height:1.2*p}))su.setAttribute(a,v);
  su.setAttribute('overflow',islak?'hidden':'visible');q('.bat').setAttribute('transform',`translate(${p} ${1.2*p+islak*.34*p})`);
  q('.halka').innerHTML=islak?`<ellipse rx="${.42*p}" ry="${.12*p}" fill="none" stroke="#fffaf0" stroke-width="${.048*p}"/><ellipse rx="${.68*p}" ry="${.22*p}" fill="none" stroke="#fffaf0" stroke-width="${.028*p}"/>`:''}

 async function zipla(a,b,dus,sure,adim){
  iz.push([a,b,dus]);izCiz();
  const yon=()=>{const f=(dus?suya(a,b):ayak(b))[0]-ayak(a)[0];return f<-1?-1:1};
  sesZipla(s,adim);
  await s.oynat(sure,t=>{
   const u=Y.az?+(t>.5):Math.max(0,Math.min(1,(t-.1)/.8));
   const A=ayak(a),B=dus?suya(a,b):ayak(b),C=tepe(A,B);
   const f=i=>(1-u)**2*A[i]+2*u*(1-u)*C[i]+u*u*B[i];
   let sx=1,sy=1,egim=0;
   if(!Y.az){
    if(t<.1){const q=Math.sin(t/.1*Math.PI);sx=1+.13*q;sy=1-.13*q}
    else if(t>.9){const q=Math.sin((t-.9)/.1*Math.PI);sx=1+.15*q;sy=1-.14*q}
    else{const h=Math.sin(u*Math.PI);sx=1-.06*h;sy=1+.08*h;egim=(u-.5)*22}
   }
   koy(f(0),f(1),yon(),u>0&&u<1,0,sx,sy,egim)});
  if(!dus){
   konum=b;
   const canMi=k.t.canlar.includes(b);
   if(canMi){alinan.add(b);sesCan(s);canEfekt(b)}else sesInis(s);
   if(!s.bot&&b!==k.t.yosun)adimPop(b,adim,canMi);
   botOzetCiz(`+${k.secili} · taş ${b}`);
  }
  izCiz();return yon()}

 async function sicrat(x){
  const t=k.t,y=yol(t,x);mesgul=true;sifirla();if(onizG)onizG.innerHTML='';if(efektG)efektG.innerHTML='';if(afisG)afisG.innerHTML='';if(bayrakG)bayrakG.classList.remove('kc-salla');izCiz();dugme();s.ilerle(0);s.soyle(`+${n(x)} sıçrıyor...`);
  const toplamAdim=y.durak.length+(y.son==='gec'||y.son==='yosun'?0:1);
  const sure=ziplaSuresi(toplamAdim);
  let yon=1,adim=0;
  for(const b of y.durak){
   adim++;
   yon=await zipla(konum,b,false,sure,adim);
   s.ilerle(konum/t.N);
   if(y.durak.length<9||b===t.N||t.canlar.includes(b)||b%(4*x)===0)s.soyle(`+${n(x)} → ${n(b)}${t.canlar.includes(b)?' 🔔':''}`);
  }
  if(y.son==='gec'){
   k.bitti=true;dugme();
   const en=Math.max(...gecenler(t)),adet=t.N/x,enMi=x===en;
   if(enMi&&!s.bot){enHizliSayi++;gorevCiz()}
   sesGec(s,enMi);zaferEfekt(enMi);
   botOzetCiz(`Vardı! (${adet} sıçrama)`);
   s.soyle(`${n(`${t.N} = ${x} × ${adet}`)} · `+(enMi?'⭐ En hızlı!':`En hızlısı: ${n(en)}`),'iyi');
   await s.bekle(1450);mesgul=false;s.bitti();return}
  if(y.son!=='yosun')yon=await zipla(y.a,y.b,true,Math.min(440,sure+50),adim+1);
  if(y.son==='yosun')sesYosun(s);
  sesSu(s);
  sicramaEfekt(suya(y.a,y.b),y.son==='yosun');
  kusur=y.tas;hataBilgi=y;izCiz();hataAfisCiz(y);k.deneme++;q(`[data-k="${x}"]`).classList.add('denendi');
  if(y.son==='yosun'){
   s.soyle(`⚠ ${n(y.tas)} yosun! (${nin(x)} katı)`,'kotu');
   s.hata(`boy ${x}, yosunlu ${y.tas} taşında kaydı`);
   botOzetCiz(`${y.tas} yosununda kaydı`);
  }else if(y.son==='can'){
   s.soyle(`🔔 ${n(y.tas)} atlandı! (${n(`${y.a} → ${y.b}`)})`,'kotu');
   s.hata(`boy ${x}, ${y.tas} çanını atladı`);
   botOzetCiz(`${y.tas} çanını atladı`);
  }else{
   s.soyle(`🌊 Kıyı ${n(y.tas)} aşıldı! (${n(`${y.a} → ${y.b}`)})`,'kotu');
   s.hata(`boy ${x}, ${y.tas} kıyısını tutmadı`);
   botOzetCiz(`kıyı ${y.tas} tutmadı`);
  }
  const basOran=konum/t.N;
  await s.oynat(1450,z=>{
   const B=suya(y.a,y.b),A=y.son==='yosun'?ayak(y.b):B,u=Math.min(1,z*6);
   const kaymaEgim=y.son==='yosun'&&!Y.az?Math.min(1,z*5)*28*yon:0;
   koy(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,yon,false,Math.max(.01,u)*(1+.12*Math.sin(z*18)*(Y.az?0:1)),1,1,kaymaEgim);
   s.ilerle(basOran*(1-Math.min(1,z*1.4)));
  });
  konum=0;mesgul=false;s.ilerle(0);koy(...ayak(0));botOzetCiz('Yeni boy seçiyor...');
  if(k.secili===x)sec(0);else{dugme();onizCiz()}}
 new ResizeObserver(()=>k.t&&ciz()).observe(sahne);
 return k}

const REH={N:18,canlar:[12],yosun:0,en:6};
window.OYUN={id:'kervan',geri:'../atolye.html?sinif=6',kapak:'../assets/activities/keci-gecidi.webp?v=20261225',ad:'Keçi Geçidi',alt:'6. sınıf · MAT.6.1.1',
 slogan:'Tek boy seç. Çanlara bas, kıyıya en az sıçramayla var!',
 nasil:['1–12 arası bir boy seç, Sıçra\'ya bas.',
  'Tüm 🔔 çanlara bas ve 🏁 kıyıya tam in.',
  '⚠ Yosunlu taşa basan suya kayar.',
  'Büyük boy = az sıçrama = hızlı varış!'],
 tas:r=>`<svg viewBox="-.5 -1 1 1">${keciIc(r,1)}</svg>`,
 turlar,kur,_ic:{yol,gecenler},
 ogretmen:{kazanim:'Karşılaştığı problem durumlarında bir doğal sayının çarpan ve katlarına yönelik muhakeme yapabilme.',
  matematik:'Keçi boyun katlarına basar. Boy, kıyı ve çan sayılarının ortak çarpanı olmalı. En hızlısı, tuşlardaki en büyük ortak çarpan.',
  yanilgi:'Yalnız kıyı sayısını düşünüp çanları unutmak, çarpan ile katı karıştırmak.',
  soru:'Kıyı 36, çan 24 olsaydı en hızlı boy kaç olurdu? Nasıl buldun?'},
 rehber:{tur:REH,adimlar:[
  {t:'🏁 18\'e var, yolda 12\'deki 🔔 çana bas!',el:'.sahne'},
  {t:'9 seç ve Sıçra\'ya bas.',el:'.kumanda',kontrol:k=>k.bitti||k.deneme>0,atla:async k=>{await k.bos();if(!k.deneme){k.sec(9);await k.git(9)}}},
  {t:'🔔 12\'yi atladı! 12 ve 18\'i tam bölen boy seç.',el:'.tuslar',kontrol:k=>k.bitti||k.secili>1&&k.gecenler(k.t).includes(k.secili),atla:async k=>{await k.bos();if(!k.bitti)k.sec(6)}},
  {t:'Şimdi Sıçra\'ya bas!',el:'.git',kontrol:k=>k.bitti,atla:async k=>{await k.bos();if(!k.bitti){k.sec(6);await k.git(6)}}},
  {t:'⭐ Süper! En büyük uygun boy (EBOB) en hızlı kazandırır.'}]}};
})();

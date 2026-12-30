/* Çit Koşusu: köpek dikdörtgenin kenarını sabit hızla koşar; çevre = süre. Birim = 1 kare kenarı, svg birimi de 1 kare. */
(()=>{
const G=Object.fromEntries('cayir kuzu kaya golet goletG direk ray kopK kopM kopaK kopaM koptK koptM'.split(' ').map(n=>[n,`../assets/oyun/yaris/${n}.webp?v=20261225`]));
for(const u of Object.values(G))new Image().src=u; // gizli pozlar da baştan yüklensin
const EN=12,BOY=8,BIRIM=260; // çayır ölçüsü, bir birim çitin koşu süresi (ms)
/* ---------- matematik ---------- */
const dolu=e=>{const g=Array(EN*BOY).fill(false);for(const o of e)for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)g[y*EN+x]=true;return g};
const bos=(g,{x,y,w,h})=>{if(x<0||y<0||x+w>EN||y+h>BOY)return false;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(g[j*EN+i])return false;return true};
const yerler=(g,w,h)=>{const c=[];for(let y=0;y+h<=BOY;y++)for(let x=0;x+w<=EN;x++)if(bos(g,{x,y,w,h}))c.push({x,y,w,h});return c};
const cevre=(w,h)=>2*(w+h);
/* t.p: eldeki çit (yoksa sınırsız) · t.a: istenen alan · t.enAz: alan bundan büyük olabilir */
const sonuc=(t,w,h)=>{const c=cevre(w,h),a=w*h;
 if(t.p&&c>t.p)return{ad:'acik',n:c-t.p};if(t.p&&c<t.p)return{ad:'artti',n:t.p-c};
 if(a<t.a)return{ad:'eksik',n:t.a-a};if(a>t.a&&!t.enAz)return{ad:'fazla',n:a-t.a};return{ad:'tamam',n:0}};
const OLCULER=[];for(let w=1;w<=EN;w++)for(let h=1;h<=BOY;h++)OLCULER.push([w,h]);
const sigan=(t,sart)=>{const g=dolu(t.engel);return OLCULER.filter(([w,h])=>sart(w,h)&&yerler(g,w,h).length)};
const gecerliler=t=>sigan(t,(w,h)=>sonuc(t,w,h).ad==='tamam').sort((a,b)=>cevre(...a)-cevre(...b)||b[0]*b[1]-a[0]*a[1]);
const cesit=l=>new Set(l.map(([w,h])=>Math.min(w,h)+'x'+Math.max(w,h))).size;
/* ---------- tur üretimi ---------- */
const golet=r=>{const [w,h]=Y.sec(r,[[2,1],[1,2],[2,2]]);return{x:Y.tam(r,0,EN-w),y:Y.tam(r,0,BOY-h),w,h,tip:'golet'}};
const kaya=(x,y)=>({x,y,w:1,h:1,tip:'kaya'});
function serp(r,n){const e=[golet(r)];for(let i=0;e.length<n&&i<60;i++){const o=kaya(Y.tam(r,0,EN-1),Y.tam(r,0,BOY-1));if(bos(dolu(e),o))e.push(o)}return e}
/* verilen ölçülerin sığdığı her yere kaya koyar; olmazsa null */
function kapat(r,e,olculer,enCok){e=[...e];for(;;){const g=dolu(e),y=olculer.flatMap(([w,h])=>yerler(g,w,h));if(!y.length)return e;if(e.length>=enCok)return null;
  const adaylar=Array.from({length:8},()=>{const o=Y.sec(r,y),x=Y.tam(r,o.x,o.x+o.w-1),j=Y.tam(r,o.y,o.y+o.h-1);return{x,y:j,n:y.filter(q=>x>=q.x&&x<q.x+q.w&&j>=q.y&&j<q.y+q.h).length}}).sort((a,b)=>b.n-a.n);
  e.push(kaya(adaylar[0].x,adaylar[0].y))}}
const iki=(w,h)=>[[w,h],[h,w]].filter(([a,b])=>a<=EN&&b<=BOY);
function dene(fn){for(let i=0;i<3000;i++){const t=fn();if(t)return t}throw Error('tur üretilemedi')}
/* A: alan siparişi. engelli=true ise en kısa çevreli ölçü kapatılır */
const alanTuru=(r,a,engelli,n)=>dene(()=>{let e=serp(r,n);const ideal=OLCULER.filter(([w,h])=>w*h===a).sort((p,q)=>cevre(...p)-cevre(...q))[0];
 if(engelli)e=kapat(r,e,iki(...ideal),9);if(!e)return null;const t={tip:'A',a,engel:e},g=gecerliler(t);if(cesit(g)<2)return null;
 return engelli===(cevre(...g[0])>cevre(...ideal))?t:null});
/* B: çit topu. a verilmezse engelli çayırda sığan en büyük alan istenir */
const citTuru=(r,p,a,n)=>dene(()=>{let e=serp(r,n);if(!a){const k=Math.floor(p/4);e=kapat(r,e,iki(k,p/2-k),9);if(!e)return null}
 const t={tip:'B',p,enAz:true,engel:e};t.a=a||Math.max(0,...sigan(t,(w,h)=>cevre(w,h)===p).map(([w,h])=>w*h));
 return(a||t.a>=p)&&gecerliler(t).length?t:null});
/* C: alan ve çevre birlikte */
const ciftTuru=(r,[a,p],n)=>dene(()=>{const t={tip:'C',a,p,engel:serp(r,n)},g=dolu(t.engel),y=gecerliler(t).flatMap(([w,h])=>yerler(g,w,h)).length;return y>=1&&y<=12?t:null});
function turlar(r,z){
 if(z===0){const a=Y.karistir(r,[12,16,18,20]),b=Y.karistir(r,[[14,10],[16,15],[18,18],[12,8]]);
  return[alanTuru(r,a[0],false,3),citTuru(r,...b[0],3),alanTuru(r,a[1],false,3),citTuru(r,...b[1],3),alanTuru(r,a[2],false,4)]}
 if(z===1){const a=Y.karistir(r,[24,36]),p=Y.karistir(r,[18,20,22,24]);
  return[alanTuru(r,a[0],true,2),citTuru(r,p[0],0,2),alanTuru(r,Y.sec(r,[18,20,30,40]),false,5),citTuru(r,p[1],0,2),alanTuru(r,a[1],true,2)]}
 const c=Y.karistir(r,[[24,22],[36,26],[36,30],[24,28],[18,22],[20,24],[30,26],[40,28],[48,28],[28,22],[32,24],[27,24],[21,20]]);
 return[ciftTuru(r,c[0],6),alanTuru(r,Y.sec(r,[24,36]),true,3),ciftTuru(r,c[1],7),citTuru(r,Y.sec(r,[22,24,26,28]),0,3),ciftTuru(r,c[2],7)]}

/* ---------- ses motoru (lazy Web Audio, Y.ayar.ses && !s.bot ile senkron) ---------- */
let sesC=null;
function sesAc(s){
 if(s.bot||!Y.ayar||!Y.ayar.ses)return null;
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  sesC=sesC||new C();if(sesC.state==='suspended')sesC.resume();
  return sesC;
 }catch(_){return null}
}
function ton(s,f,ms=.08,tip='triangle',vol=.1,gecik=0,f2=null){
 const c=sesAc(s);if(!c)return;
 try{
  const t0=c.currentTime+gecik,o=c.createOscillator(),g=c.createGain();
  o.type=tip;o.frequency.setValueAtTime(f,t0);
  if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+ms);
  g.gain.setValueAtTime(.0001,t0);
  g.gain.linearRampToValueAtTime(vol,t0+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t0+ms);
  o.connect(g).connect(c.destination);o.start(t0);o.stop(t0+ms+.02);
 }catch(_){}
}
const SES={
 tik:(s,alan=1)=>ton(s,340+Math.min(28,alan)*11,.055,'triangle',.07),
 engel:s=>{ton(s,165,.11,'sawtooth',.08,0,95);ton(s,110,.12,'triangle',.08,.05,78)},
 adim:(s,i)=>{const f=310+(i%4)*32;ton(s,f,.045,'triangle',.065,0,f*.72)},
 kose:s=>ton(s,660,.07,'sine',.075,0,880),
 hav:s=>{ton(s,520,.07,'triangle',.09,0,760);ton(s,620,.09,'triangle',.085,.085,900)},
 kuzu:(s,i)=>ton(s,520+Math.min(18,i)*26,.065,'sine',.07),
 enKisa:s=>{[523,659,784,1047,1319].forEach((f,i)=>ton(s,f,i===4?.26:.11,'triangle',.11,i*.075))},
 tamam:s=>{[440,554,659].forEach((f,i)=>ton(s,f,.14,'triangle',.09,i*.07))},
 hata:s=>{ton(s,260,.16,'triangle',.095,0,190);ton(s,185,.22,'triangle',.09,.12,135)}
};

/* ---------- duraklat kalkanı & rehber konumu (kabuk.js'e dokunmadan güvenli) ---------- */
function kabukGuvenlikBagla(){
 if(typeof document==='undefined'||window.__citGuvenlik)return;
 window.__citGuvenlik=true;
 const durBtn=document.getElementById('durdur');
 const cikBtn=document.getElementById('cik');
 let kalkan=document.getElementById('cit-duraklat');
 if(!kalkan){
  kalkan=document.createElement('div');
  kalkan.id='cit-duraklat';
  kalkan.setAttribute('role','dialog');
  kalkan.setAttribute('aria-modal','true');
  kalkan.innerHTML='<div class="dur-kart"><div class="dur-ikon" aria-hidden="true">⏸</div><h2>Oyun duraklatıldı</h2><p>Hazır olduğunda yarışa kaldığın yerden devam et.</p><button type="button" class="dur-devam">Devam et</button></div>';
  document.body.append(kalkan);
  kalkan.querySelector('.dur-devam').addEventListener('click',()=>{if(durBtn)durBtn.click()});
 }
 const senkron=()=>{
  const acik=!!durBtn&&durBtn.textContent.trim()==='Devam et'&&!document.getElementById('ekran')?.classList.contains('acik');
  document.body.classList.toggle('cit-duraklat',acik);
 };
 if(durBtn)durBtn.addEventListener('click',()=>setTimeout(senkron,0));
 if(cikBtn)cikBtn.addEventListener('click',()=>document.body.classList.remove('cit-duraklat'));
 /* Rehber balonunun 12x8 ızgara engellerini kapatmasını önle (masaüstünde sağ boşluğa yasla) */
 const rehberHizala=()=>{
  const b=document.getElementById('rehber');
  if(!b||!document.body.classList.contains('deneme')||window.innerWidth<=760)return;
  const zemin=document.querySelector('#sol .zemin');
  if(!zemin)return;
  const br=b.getBoundingClientRect(),zr=zemin.getBoundingClientRect();
  const cakis=!(br.right<zr.left+6||br.left>zr.right-6||br.bottom<zr.top+6||br.top>zr.bottom-6);
  if(!cakis)return;
  const w=b.offsetWidth,H=b.offsetHeight;
  if(window.innerWidth-zr.right>=w+20){b.style.left=Math.round(zr.right+12)+'px';b.style.top=Math.max(64,Math.round(zr.top))+'px'}
  else if(zr.left>=w+20){b.style.left=Math.max(10,Math.round(zr.left-w-12))+'px';b.style.top=Math.max(64,Math.round(zr.top))+'px'}
  else{b.style.left=Math.max(10,window.innerWidth-w-14)+'px';b.style.top=Math.max(62,window.innerHeight-H-12)+'px'}
 };
 const obs=new MutationObserver(()=>setTimeout(rehberHizala,20));
 obs.observe(document.body,{childList:true,subtree:true});
 window.addEventListener('resize',rehberHizala);
}

/* ---------- çizim parçaları ---------- */
const KOYU='#26332c',AHSAP='#8a5a30';
const IK_ALAN='<svg class="ik" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" fill="currentColor" opacity=".88"/><rect x="9" y="1.5" width="5.5" height="5.5" rx="1" fill="currentColor" opacity=".55"/><rect x="1.5" y="9" width="5.5" height="5.5" rx="1" fill="currentColor" opacity=".55"/><rect x="9" y="9" width="5.5" height="5.5" rx="1" fill="currentColor" opacity=".88"/></svg>';
const IK_CIT='<svg class="ik" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5.5H14M2 10.5H14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4 2.5V13.5M8 2.5V13.5M12 2.5V13.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>';
const IK_HIZ='<svg class="ik" viewBox="0 0 16 16" aria-hidden="true"><path d="M9.4 1.4 3.5 9h4.2l-1.1 5.6L12.5 7H8.3l1.1-5.6Z" fill="currentColor"/></svg>';
/* görseller G.* (assets/oyun/yaris); ızgara, çit konumu ve sayılar kodla çizilir */
const resim=(ad,x,y,w,h,ek='')=>`<image href="${G[ad]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${ek}/>`;
/* ayak noktası (0,0), sağa bakar. üç poz: duran, uzanmış koşu, toplanmış koşu */
const kopek=renk=>{const t=renk==='#c8452f'?'K':'M';return resim('kop'+t,-.66,-1.2,1.3,1.2,' class="p0"')+resim('kopa'+t,-.78,-1,1.56,.94,' class="p1" style="display:none"')+resim('kopt'+t,-.66,-1.06,1.32,1.05,' class="p2" style="display:none"')};
const kuzu=(x,y,cls='kuzu-g')=>`<g class="${cls}" style="transform-origin:${x+.5}px ${y+.55}px">${resim('kuzu',x+.1,y+.04,.8,.9)}</g>`;
const engelCiz=o=>{
 if(o.tip==='kaya'){
  return `<g class="eng-kaya"><rect x="${o.x+.04}" y="${o.y+.04}" width=".92" height=".92" rx=".16" fill="#3a4c28" fill-opacity=".14"/>`
   +`<ellipse cx="${o.x+.5}" cy="${o.y+.82}" rx=".36" ry=".11" fill="#1d2f27" fill-opacity=".24"/>`
   +resim('kaya',o.x+.08,o.y+.1,.84,.76)+'</g>';
 }
 const taban=`<rect x="${o.x+.04}" y="${o.y+.04}" width="${o.w-.08}" height="${o.h-.08}" rx=".24" fill="#1e6a8a" fill-opacity=".14"/>`;
 if(o.w===o.h)return `<g class="eng-golet">${taban}${resim('golet',o.x+.1,o.y+.1,o.w-.2,o.h-.2)}</g>`;
 if(o.w>o.h)return `<g class="eng-golet">${taban}${resim('goletG',o.x+.06,o.y+.06,1.88,.88)}</g>`;
 return `<g class="eng-golet">${taban}<g transform="translate(${o.x+1} ${o.y}) rotate(90)">${resim('goletG',.06,.06,1.88,.88)}</g></g>`;
};
/* dikdörtgen kenarında, sol üstten saat yönünde d birim ötedeki nokta */
const nokta=({x,y,w,h},d)=>d<=w?[x+d,y,1]:d<=w+h?[x+w,y+d-w,1]:d<=2*w+h?[x+w-(d-w-h),y+h,-1]:[x,y+h-(d-2*w-h),-1];
const direk=(x,y,yeni=false)=>yeni?`<g class="direk-yeni" style="transform-origin:${x}px ${y}px">${resim('direk',x-.095,y-.29,.19,.43)}</g>`:resim('direk',x-.095,y-.29,.19,.43);
function citCiz(r,a,b,sonPop=false){let ray='';const d=new Map(),sonP=b>a?nokta(r,b):null,sonK=sonP?sonP[0]+','+sonP[1]:'';
 for(let i=a;i<b;i++){const p=nokta(r,i),q=nokta(r,i+1),sol=Math.min(p[0],q[0]),ust=Math.min(p[1],q[1]);
  ray+=p[0]===q[0]?`<g transform="translate(${p[0]+.07} ${ust}) rotate(90)">${resim('ray',0,0,1,.14)}</g>`:resim('ray',sol,p[1]-.2,1,.13)+resim('ray',sol,p[1]-.03,1,.13);
  for(const u of[p,q])d.set(u[0]+','+u[1],u)}
 return ray+[...d.values()].sort((u,v)=>u[1]-v[1]).map(u=>direk(u[0],u[1],sonPop&&u[0]+','+u[1]===sonK)).join('')}
const n=x=>`<span class="n">${x}</span>`;
const gorevRozet=t=>t.tip==='A'
 ?`<span class="rozet alan">${IK_ALAN}<span>Alan <b>${t.a}</b></span></span><span class="rozet hiz">${IK_HIZ}<span>En kısa çit</span></span>`
 :t.tip==='B'
 ?`<span class="rozet cit">${IK_CIT}<span>Çit <b>${t.p}</b></span></span><span class="rozet alan">${IK_ALAN}<span>Alan ≥ <b>${t.a}</b></span></span>`
 :`<span class="rozet alan">${IK_ALAN}<span>Alan <b>${t.a}</b></span></span><span class="rozet cit">${IK_CIT}<span>Çit <b>${t.p}</b></span></span>`;

const KONFETI_RENK=['#f4c430','#e0533c','#2e86de','#2ecc71','#fff3de','#ff9f43'];
function kutlamaCiz(R,metin,yildiz){
 const cx=Math.max(2.6,Math.min(EN-2.6,R.x+R.w/2)),cy=Math.max(1.2,Math.min(BOY-1.2,R.y+R.h/2));
 let h='';
 if(!Y.az&&yildiz){
  for(let i=0;i<18;i++){
   const ac=(Math.PI*2*i)/18+(i%3)*.12,mes=1.4+(i%4)*.55,dx=(Math.cos(ac)*mes).toFixed(2),dy=(Math.sin(ac)*mes-.45).toFixed(2),renk=KONFETI_RENK[i%KONFETI_RENK.length],gec=(i%5)*.035;
   const sekil=i%3===0
    ?`<polygon points="0,-.18 .06,-.06 .19,-.06 .09,.03 .13,.16 0,.08 -.13,.16 -.09,.03 -.19,-.06 -.06,-.06" fill="${renk}"/>`
    :`<rect x="-.13" y="-.08" width=".26" height=".16" rx=".04" fill="${renk}"/>`;
   h+=`<g transform="translate(${cx} ${cy})"><g class="konfeti" style="--dx:${dx}px;--dy:${dy}px;--rot:${(i%2?1:-1)*(160+i*24)}deg;animation-delay:${gec}s">${sekil}</g></g>`;
  }
 }
 const bw=Math.max(4.4,metin.length*.34+.9),by=R.y>1.3?R.y-.72:Math.min(BOY-.55,R.y+R.h+.72);
 h+=`<g class="kutlama-rozet" style="transform-origin:${cx}px ${by}px"><rect x="${cx-bw/2}" y="${by-.42}" width="${bw}" height=".84" rx=".42" fill="${yildiz?'#f5c542':'#2c7a4b'}" stroke="#fffaf0" stroke-width=".07"/><text x="${cx}" y="${by+.03}" font-size=".46" style="fill:${yildiz?'#26332c':'#fffaf0'}">${metin}</text></g>`;
 return h;
}

function kur(el,s){
 kabukGuvenlikBagla();
 const kumHtml=s.bot
  ?`<div class="bot-durum" aria-live="polite"><span class="bot-nokta" aria-hidden="true"></span><span class="bot-yazi">Bilgisayar · Hazırlanıyor</span></div>`
  :`${[['En −',-1,0,'Eni bir kare azalt'],['En +',1,0,'Eni bir kare artır'],['Boy −',0,-1,'Boyu bir kare azalt'],['Boy +',0,1,'Boyu bir kare artır']].map(([a,w,h,l])=>`<button class="olcu" data-w="${w}" data-h="${h}" aria-label="${l}">${a}</button>`).join('')}<button class="temizle" aria-label="Seçimi temizle" title="Seçimi temizle">↺</button><button class="git">Koş!</button>`;
 el.innerHTML=`<div class="gorev"><div class="gorev-hedef"></div><div class="gorev-canli"></div></div><div class="sahne"></div><div class="kumanda">${kumHtml}</div>`;
 const q=x=>el.querySelector(x),sahne=q('.sahne'),git=q('.git'),temiz=q('.temizle'),hedefEl=q('.gorev-hedef'),canliEl=q('.gorev-canli'),botYazi=q('.bot-yazi'),id='cit-'+s.id;
 const svgAttr={class:'cit-svg',role:'application','aria-label':'Çayır, 12 sütun 8 satır. Oklar köşeyi, Shift ile oklar dikdörtgeni taşır. Enter koşuyu başlatır.'};
 if(!s.bot)svgAttr.tabindex=0;
 const svg=Y.svg('svg',svgAttr,
  `<defs><clipPath id="${id}-c"><circle class="mc"/></clipPath></defs><image class="cayir" href="${G.cayir}" preserveAspectRatio="xMidYMid slice"/><g class="dunya"><g id="${id}"><g class="zemin"></g><g class="secim"></g><g class="izgara"></g><g class="engel"></g><g class="engel-uyari"></g><g class="suru"></g><g class="cit"></g></g><g class="olcu-etiket"></g><g class="efekt"></g><g class="etiket"></g><g class="serit2"></g><g class="kopek">${kopek(s.renk)}</g><g class="kutlama"></g><g class="buyutec" style="display:none"><circle class="mz" fill="#eef2e8"/><g clip-path="url(#${id}-c)"><use href="#${id}"/></g><circle class="mk" fill="none" stroke="${s.renk}" stroke-width=".1"/></g></g>`);
 sahne.append(svg);const g=x=>svg.querySelector('.'+x);
 let izg='';for(let x=0;x<=EN;x++)izg+=`M${x} 0V${BOY}`;for(let y=0;y<=BOY;y++)izg+=`M0 ${y}H${EN}`;
 g('zemin').innerHTML=`<rect width="${EN}" height="${BOY}" fill="#f3f7d2" fill-opacity=".46" rx=".12"/>`;
 g('izgara').innerHTML=`<path d="${izg}" stroke="#4f6d20" stroke-opacity=".55" stroke-width=".032" fill="none"/>`;
 let px=50,ox=0,oy=0,t=null,izgara=[],r=null,bas=null,mesgul=false,bitti=false,sonKopek=null,sonSerit=null,etiketler=[],uyariTimer=null,sonSecimKey='';
 const EV=[.3,9,1];
 const botDurum=(m,aktif=false)=>{if(!botYazi)return;botYazi.textContent=m;q('.bot-durum')?.classList.toggle('aktif',aktif)};
 function boyut(){const W=sahne.clientWidth,H=sahne.clientHeight;if(!W||!H)return;px=Math.min(W/13.2,H/10.3);ox=(W/px-EN)/2;oy=(H/px-10.3)/2+.86;
  svg.setAttribute('viewBox',`0 0 ${W/px} ${H/px}`);g('cayir').setAttribute('width',W/px);g('cayir').setAttribute('height',H/px);g('dunya').setAttribute('transform',`translate(${ox} ${oy})`);if(sonSerit)seritCiz(...sonSerit);etiketCiz()}
 const yazi=()=>Math.max(.46,12/px);
 function kopekKoy([x,y,yon],adim=0){sonKopek=[x,y,yon];g('kopek').setAttribute('transform',`translate(${x} ${y+.2}) scale(${yon*.86} .86)`);
  const poz=!adim?0:Y.az||Math.sin(adim*.9)>0?1:2;[0,1,2].forEach(i=>g('p'+i).style.display=i===poz?'':'none')}
 function efektEkle(html){
  if(Y.az)return;
  const kat=g('efekt');
  const tmp=Y.svg('g',{},html);
  kat.append(tmp);
  while(kat.childNodes.length>16)kat.removeChild(kat.firstChild);
  setTimeout(()=>{if(tmp.parentNode===kat)kat.removeChild(tmp)},560);
 }
 function tozEkle(x,y,yon,koseMi=false){
  if(Y.az)return;
  let h=`<circle class="toz-puf" cx="${x-yon*.2}" cy="${y+.05}" r=".16" fill="#fffaf0" fill-opacity=".82"/><circle class="toz-puf" cx="${x-yon*.34}" cy="${y-.04}" r=".1" fill="#e6edd6" fill-opacity=".75" style="animation-delay:.05s"/>`;
  if(koseMi){
   for(let i=0;i<4;i++){
    const a=Math.PI/4+i*Math.PI/2,dx=(Math.cos(a)*.55).toFixed(2),dy=(Math.sin(a)*.55).toFixed(2);
    h+=`<g transform="translate(${x} ${y})"><circle class="parilti" r=".1" fill="#f5c542" style="--dx:${dx}px;--dy:${dy}px"/></g>`;
   }
  }
  efektEkle(h);
 }
 /* alttaki şerit: A'da koşulan birimler birikir, B ve C'de eldeki çit azalır */
 function seritCiz(a,b,vurguBas=99,sayi=''){sonSerit=[a,b,vurguBas,sayi];const X=i=>2.55+i*.22,f=yazi();let h=`<rect x="1.08" y="8.47" width="11.32" height=".96" rx=".3" fill="#fffaf0" fill-opacity=".95" stroke="#cbd5c3" stroke-width=".03"/><text x="1.78" y="8.95" font-size="${f}">${t.p?'Çit':'Koşu'}</text><path d="M2.5 9.2H11.4" stroke="#b3c3a8" stroke-width=".045"/>`;
  for(let i=a;i<b;i++){const v=i>=vurguBas;h+=`<rect x="${X(i)}" y="${v?8.62:8.76}" width=".13" height="${v?.56:.42}" rx=".03" fill="${v?'#d99a1c':AHSAP}"/>`}
  g('serit2').innerHTML=h+`<text x="11.95" y="8.95" font-size="${f}">${sayi}</text>`}
 function etiketCiz(){const f=yazi();g('etiket').innerHTML=etiketler.map(([x,y,m])=>{const w=f*(.62*String(m).length+.7);return`<rect x="${x-w/2}" y="${y-f*.65}" width="${w}" height="${f*1.3}" rx="${f*.4}" fill="#fffaf0" stroke="${KOYU}" stroke-width=".035"/><text x="${x}" y="${y+f*.05}" font-size="${f}">${m}</text>`}).join('')}
 const uygunMu=()=>!!r&&bos(izgara,r);
 function canliGuncelle(){
  if(s.bot||!canliEl)return;
  if(!r){canliEl.innerHTML='';return}
  const ok=uygunMu(),a=r.w*r.h,c=cevre(r.w,r.h);
  if(!ok){canliEl.innerHTML=`<span class="canli engel">✕ Engel var</span>`;return}
  const alanOk=t.enAz?a>=t.a:a===t.a;
  const citOk=!!t.p&&c===t.p;
  canliEl.innerHTML=`<span class="canli olcu-chip">${r.w}×${r.h}</span><span class="canli ${alanOk?'tam':''}">Alan ${a}</span><span class="canli ${citOk?'tam':''}">Çit ${c}</span>`;
 }
 function cakisanHucreler(rect){
  const list=[];
  for(let j=rect.y;j<rect.y+rect.h;j++)for(let i=rect.x;i<rect.x+rect.w;i++)if(izgara[j*EN+i])list.push([i,j]);
  return list;
 }
 function engelVurgu(cx,cy){
  clearTimeout(uyariTimer);
  g('engel-uyari').innerHTML=`<rect class="eng-flas" x="${cx+.03}" y="${cy+.03}" width=".94" height=".94" rx=".16" fill="#d93829" fill-opacity=".38" stroke="#b4381f" stroke-width=".09"/><path d="M${cx+.24} ${cy+.24}L${cx+.76} ${cy+.76}M${cx+.76} ${cy+.24}L${cx+.24} ${cy+.76}" stroke="#fffaf0" stroke-width=".09" stroke-linecap="round"/>`;
  uyariTimer=setTimeout(()=>{uyariTimer=null;if(!r||uygunMu())g('engel-uyari').innerHTML=''},450);
 }
 function secimCiz(uc){
  let h='',uy='',ol='';
  if(r){
   const ok=uygunMu(),c=ok?s.renk:'#b4381f';
   h=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx=".08" fill="${ok?s.acik:'#f1b9a8'}" fill-opacity=".72" stroke="${c}" stroke-width=".11" ${ok?'':'stroke-dasharray=".22 .16"'}/>`;
   if(!ok){
    h+=`<path d="M${r.x} ${r.y}L${r.x+r.w} ${r.y+r.h}M${r.x+r.w} ${r.y}L${r.x} ${r.y+r.h}" stroke="${c}" stroke-width=".045" stroke-opacity=".55"/>`;
    uy=cakisanHucreler(r).map(([i,j])=>`<rect x="${i+.04}" y="${j+.04}" width=".92" height=".92" rx=".14" fill="#d93829" fill-opacity=".35" stroke="#b4381f" stroke-width=".08"/><path d="M${i+.28} ${j+.28}L${i+.72} ${j+.72}M${i+.72} ${j+.28}L${i+.28} ${j+.72}" stroke="#fffaf0" stroke-width=".08" stroke-linecap="round"/>`).join('');
   }
   if(uc)h+=`<rect x="${uc.x+.08}" y="${uc.y+.08}" width=".84" height=".84" rx=".08" fill="none" stroke="${c}" stroke-width=".07"/>`;
   if(bas&&!mesgul&&!s.bot)h+=`<circle cx="${bas.x+.5}" cy="${bas.y+.5}" r=".22" fill="${c}"/><circle cx="${bas.x+.5}" cy="${bas.y+.5}" r=".09" fill="#fffaf0"/>`;
   /* canlı kenar etiketi (engel ve ızgaranın üst katmanında, koşmuyorken) */
   if(!mesgul&&!bitti&&!s.bot){
    const f=.42,tx=r.x+r.w/2,ty=r.y>.65?r.y-.34:r.y+r.h+.36,lx=r.x>.75?r.x-.38:r.x+r.w+.38,ly=r.y+r.h/2;
    ol=`<rect x="${tx-.4}" y="${ty-.27}" width=".8" height=".54" rx=".2" fill="${c}" stroke="#fffaf0" stroke-width=".045"/><text x="${tx}" y="${ty+.02}" font-size="${f}" style="fill:#fffaf0">${r.w}</text>`
      +`<rect x="${lx-.4}" y="${ly-.27}" width=".8" height=".54" rx=".2" fill="${c}" stroke="#fffaf0" stroke-width=".045"/><text x="${lx}" y="${ly+.02}" font-size="${f}" style="fill:#fffaf0">${r.h}</text>`;
   }
  }
  g('secim').innerHTML=h;
  g('olcu-etiket').innerHTML=ol;
  if(r&&!uygunMu()){clearTimeout(uyariTimer);uyariTimer=null;g('engel-uyari').innerHTML=uy}
  else if(!uyariTimer)g('engel-uyari').innerHTML='';
  if(git)git.disabled=s.bot||mesgul||!uygunMu();
  if(temiz)temiz.disabled=s.bot||mesgul||!r;
  el.querySelectorAll('.olcu').forEach(b=>b.disabled=s.bot||mesgul);
  canliGuncelle();
 }
 const kose=(a,b)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.y-b.y)+1});
 const karsi=()=>({x:bas.x===r.x?r.x+r.w-1:r.x,y:bas.y===r.y?r.y+r.h-1:r.y});
 function bilgi(){
  if(s.bot)return;
  if(!r)return s.soyle('Sürükle, ağılı çiz!');
  if(!uygunMu()){SES.engel(s);return s.soyle('Kaya veya gölet içeride kaldı!','kotu')}
  const son=sonuc(t,r.w,r.h);
  if(son.ad==='tamam')return s.soyle('Hazır! Koş\'a bas!');
  return s.soyle(`${n(`${r.w} × ${r.h}`)} seçildi · Ayarla ya da Koş'a bas.`);
 }
 function temizleSecim(){
  if(mesgul||bitti||s.bot||!r)return;
  r=bas=null;sonSecimKey='';g('engel-uyari').innerHTML='';SES.tik(s,1);secimCiz();bilgi();
 }
 function ciz(yeni){r={...yeni};bas={x:r.x,y:r.y};secimCiz()}
 const ilkBos=()=>{const i=izgara.findIndex((d,i)=>!d&&i%EN>0&&i>EN);return{x:i%EN,y:Math.floor(i/EN)}};
 function olcu(dw,dh){if(mesgul||bitti||s.bot)return;if(!r){ciz({...ilkBos(),w:1,h:1});SES.tik(s,1);return bilgi()}
  const w=r.w+dw,h=r.h+dh,a=[{x:r.x,y:r.y,w,h},{x:r.x-Math.max(0,dw),y:r.y-Math.max(0,dh),w,h}].filter(o=>w>0&&h>0&&o.x>=0&&o.y>=0&&o.x+w<=EN&&o.y+h<=BOY);
  if(!a.length)return;ciz(a.find(o=>bos(izgara,o))||a[0]);if(uygunMu())SES.tik(s,r.w*r.h);bilgi()}
 /* ---------- koşu ---------- */
 async function kos(){if(mesgul||bitti||!uygunMu())return;mesgul=true;secimCiz();
  const R={...r},{w,h}=R,c=cevre(w,h),alan=w*h,son=sonuc(t,w,h),D=t.p?Math.min(c,t.p):c;
  s.soyle(s.bot?'Çiti kuruyor!':'Köpek çiti kuruyor!');botDurum('Bilgisayar · Koşuyor!',true);SES.hav(s);
  const e0=sonKopek;await s.oynat(350,u=>kopekKoy([e0[0]+(R.x-e0[0])*u,e0[1]+(R.y-e0[1])*u,R.x<e0[0]?-1:1],u*9));
  let cizili=-1;const kenar=[[w,R.x+w/2,R.y,w],[w+h,R.x+w,R.y+h/2,h],[2*w+h,R.x+w/2,R.y+h,w],[c,R.x,R.y+h/2,h]];
  const koseler=new Set([w,w+h,2*w+h,c]);
  await s.oynat(D*BIRIM,u=>{const d=u*D,k=Math.floor(d+1e-6),pt=nokta(R,d);kopekKoy(pt,d*5);if(k===cizili)return;cizili=k;
   g('cit').innerHTML=citCiz(R,0,k,k>0);
   if(k>0){const kp=nokta(R,k),koseMi=koseler.has(k);tozEkle(kp[0],kp[1],kp[2],koseMi);koseMi?SES.kose(s):SES.adim(s,k)}
   t.p?seritCiz(k,t.p,99,t.p-k):seritCiz(0,k,99,k);etiketler=kenar.filter(q=>q[0]<=k).map(q=>q.slice(1));etiketCiz();s.ilerle(.8*u)});
  kopekKoy(sonKopek);
  if(son.ad==='acik'){let y='';for(let i=D;i<c;i++){const p=nokta(R,i),z=nokta(R,i+1);y+=`M${p[0]} ${p[1]}L${z[0]} ${z[1]}`}g('cit').innerHTML+=`<path d="${y}" stroke="#b4381f" stroke-width=".14" stroke-dasharray=".2 .14" fill="none"/>`;
   SES.hata(s);return ceza(`Çit yetmedi! ${n(son.n)} birim açık kaldı.`,`çevre ${c}, ${son.n} birim açık kaldı`)}
  if(son.ad==='artti'){seritCiz(D,t.p,D,son.n);SES.hata(s);return ceza(`${n(son.n)} birim çit arttı!`,`çevre ${c}, ${son.n} birim çit arttı`)}
  /* her kareye bir kuzu */
  const ic=Array.from({length:alan},(_,i)=>[R.x+i%w,R.y+Math.floor(i/w)]),sayilan=t.enAz?alan:Math.min(alan,t.a),kenarlar=etiketler;let sy=0;
  await s.oynat(1000,u=>{const k=Math.ceil(u*alan);if(k===sy)return;sy=k;if(k<=sayilan&&(k<=8||k%2===0))SES.kuzu(s,k);
   g('suru').innerHTML=ic.slice(0,Math.min(k,sayilan)).map((p,idx)=>kuzu(p[0],p[1],idx===k-1?'kuzu-g':'kuzu-s')).join('')
    +ic.slice(sayilan,k).map(([x,y])=>`<rect x="${x+.14}" y="${y+.14}" width=".72" height=".72" fill="none" stroke="#b4381f" stroke-width=".07" stroke-dasharray=".14 .1"/>`).join('');
   etiketler=[...kenarlar,[R.x+(h<2?w*.25:w/2),R.y+(w<2?h*.25:h/2),k]];etiketCiz()});
  if(son.ad==='eksik'){const kb=dolu([...t.engel,R]),uz=i=>Math.max(R.x-i%EN,i%EN-R.x-w+1,0)+Math.max(R.y-Math.floor(i/EN),Math.floor(i/EN)-R.y-h+1,0);
   const dis=[...kb.keys()].filter(i=>!kb[i]).sort((a,b)=>uz(a)-uz(b)).slice(0,son.n);g('suru').innerHTML+=dis.map(i=>kuzu(i%EN,Math.floor(i/EN),'kuzu-dis')).join('');
   SES.hata(s);return ceza(`${n(son.n)} kuzu dışarıda! Alan ${n(`${w} × ${h} = ${alan}`)}.`,`${w} × ${h} = ${alan}, ${son.n} kare eksik`)}
  if(son.ad==='fazla'){SES.hata(s);return ceza(`${n(son.n)} kare fazla! Alan ${n(`${w} × ${h} = ${alan}`)}.`,`${w} × ${h} = ${alan}, ${son.n} kare fazla`)}
  bitti=true;s.ilerle(.95);botDurum('Bilgisayar · Tur tamam!',false);
  const [bw,bh]=gecerliler(t)[0],bc=cevre(bw,bh),enKisa=(t.tip==='A'&&bc===c)||t.tip!=='A';
  if(enKisa){
   SES.enKisa(s);
   g('kutlama').innerHTML=kutlamaCiz(R,t.tip==='A'?'★ En kısa çit!':'★ Harika ağıl!',true);
   s.soyle(t.tip==='A'?`★ En kısa çit! ${n(`${w}×${h}`)} · Çevre ${n(c)}`:`★ Süper ağıl! ${n(`${w}×${h}`)} · Alan ${n(alan)}`,'iyi');
  }else{
   SES.tamam(s);
   g('kutlama').innerHTML=kutlamaCiz(R,'✓ Geçtin!',false);
   s.soyle(`✓ Tamam! ${n(`${w}×${h}`)} · Çevre ${n(c)}`,'iyi');
  }
  await s.bekle(1450);
  if(t.tip==='A'&&bc<c){seritCiz(0,c,bc,c);s.soyle(`Daha kısası vardı: ${n(`${bw} × ${bh}`)} (${n(bc)} birim)`);await s.bekle(1650)}
  s.bitti()}
 async function ceza(yazi,not){s.hata(not);s.soyle(yazi,'kotu');botDurum('Bilgisayar · Tekrar deniyor',false);await s.bekle(1600);
  const D=Math.min(cevre(r.w,r.h),t.p||99),e0=sonKopek;g('suru').innerHTML='';g('kutlama').innerHTML='';etiketler=[];etiketCiz();let son=-1;
  await s.oynat(1000,u=>{const k=Math.round(D*(1-u));kopekKoy([e0[0]+(EV[0]-e0[0])*u,e0[1]+(EV[1]-e0[1])*u,-1],u*20);if(k!==son){son=k;g('cit').innerHTML=citCiz(r,0,k);seritSifir()}});
  kopekKoy(EV);s.ilerle(0);mesgul=false;secimCiz()}
 const seritSifir=()=>t.p?seritCiz(0,t.p,99,t.p):seritCiz(0,0);
 /* ---------- giriş: sürükleme, düğme, klavye ---------- */
 const yer=v=>{const b=svg.getBoundingClientRect();return[(v.clientX-b.left)/px-ox,(v.clientY-b.top)/px-oy]};
 const kare=([x,y])=>({x:Math.max(0,Math.min(EN-1,Math.floor(x))),y:Math.max(0,Math.min(BOY-1,Math.floor(y)))});
 let tut=null;
 function buyutec(v,[x,y]){const b=g('buyutec');if(!v||v.pointerType!=='touch'){b.style.display='none';return}
  const R=Math.max(1.5,44/px),K=1.8,ust=y-R-1.1-R>-oy,cx=ust?Math.max(R,Math.min(EN-R,x)):x>EN/2?x-R*2-.6:x+R*2+.6,cy=ust?y-R-1.1:Math.max(R-.3,y);b.style.display='';
  for(const c of ['mc','mz','mk']){const e=g(c);e.setAttribute('cx',cx);e.setAttribute('cy',cy);e.setAttribute('r',R)}
  b.querySelector('use').setAttribute('transform',`translate(${cx-x*K} ${cy-y*K}) scale(${K})`)}
 s.surukle(svg,{bas:v=>{const p=yer(v);if(mesgul||bitti||p[0]<-.5||p[1]<-.5||p[0]>EN+.5||p[1]>BOY+.4)return false;const c=kare(p);
   if(izgara[c.y*EN+c.x]){engelVurgu(c.x,c.y);SES.engel(s);s.soyle('Engel var! Boş kareden başla.','kotu');return false}
   tut=c;bas=c;r=kose(c,c);sonSecimKey=`${r.x},${r.y},${r.w},${r.h}`;SES.tik(s,1);s.soyle('Karşı köşeye sürükle!');secimCiz(c);buyutec(v,p)},
  tasi:v=>{if(!tut||mesgul)return;const p=yer(v),c=kare(p);r=kose(tut,c);
   const k2=`${r.x},${r.y},${r.w},${r.h}`;if(k2!==sonSecimKey){sonSecimKey=k2;uygunMu()?SES.tik(s,r.w*r.h):SES.engel(s)}
   secimCiz(c);buyutec(v,p)},
  birak:()=>{tut=null;buyutec(null,[0,0]);if(mesgul)return;secimCiz();bilgi()}});
 el.querySelectorAll('.olcu').forEach(b=>s.bas(b,()=>olcu(+b.dataset.w,+b.dataset.h)));
 if(temiz)s.bas(temiz,temizleSecim);
 if(git)s.bas(git,kos);
 function klavyeIsle(v,wasd=false){
  if(!s.uygun()||mesgul||bitti||tut)return;
  if(v.key==='Enter'||(wasd&&v.key===' ')){v.preventDefault();return void kos()}
  if(v.key==='Backspace'||v.key==='Escape'||(wasd&&(v.key==='r'||v.key==='R'))){v.preventDefault();return void temizleSecim()}
  const k=wasd?v.key.toLowerCase():v.key;
  const harita={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
  if(wasd){harita.a=[-1,0];harita.d=[1,0];harita.w=[0,-1];harita.s=[0,1]}
  const o=harita[k];if(!o)return;v.preventDefault();
  if(!r){ciz({...ilkBos(),w:1,h:1});SES.tik(s,1);return bilgi()}
  const ic=c=>c.x>=0&&c.y>=0&&c.x<EN&&c.y<BOY,u=karsi(),yu={x:u.x+o[0],y:u.y+o[1]};if(!ic(yu))return;
  if(v.shiftKey){const yb={x:bas.x+o[0],y:bas.y+o[1]};if(!ic(yb))return;bas=yb}
  r=kose(bas,yu);if(uygunMu())SES.tik(s,r.w*r.h);secimCiz(yu);bilgi();
 }
 svg.addEventListener('keydown',v=>klavyeIsle(v,false));
 if(!s.bot&&typeof window!=='undefined'){
  const tekKlavye=v=>{
   if(!s.canli()){window.removeEventListener('keydown',tekKlavye);return}
   if(v.target===svg||document.body.classList.contains('cit-duraklat'))return;
   if(!document.body.classList.contains('botlu')&&!document.body.classList.contains('deneme'))return;
   if(document.getElementById('ekran')?.classList.contains('acik'))return;
   const tag=v.target&&v.target.tagName;
   if(tag==='INPUT'||tag==='TEXTAREA'||tag==='BUTTON'||tag==='A')return;
   klavyeIsle(v,true);
  };
  window.addEventListener('keydown',tekKlavye);
 }
 /* ---------- bilgisayar ---------- */
 async function botCiz(hedef){botDurum('Bilgisayar · Çiziyor',true);s.soyle('Ağılı çiziyor...');await s.oynat(900,u=>ciz({x:hedef.x,y:hedef.y,w:Math.round(1+(hedef.w-1)*u),h:Math.round(1+(hedef.h-1)*u)}))}
 const yerSec=([w,h])=>Y.sec(Math.random,yerler(izgara,w,h));
 function yanlisOlcu(){const sig=f=>sigan(t,(w,h)=>f(w,h)&&sonuc(t,w,h).ad!=='tamam');
  /* yanılgı 1: alan ile çevre karışır · 2: çevre tamam ama ince uzun · 3: bir sıra eksik */
  const l=[t.p?sig((w,h)=>w*h===t.p):sig((w,h)=>cevre(w,h)===t.a),t.p?sig((w,h)=>cevre(w,h)===t.p):[],sig((w,h)=>Math.abs(w*h-t.a)<=6&&w*h>=6)].filter(x=>x.length);return l.length?Y.sec(Math.random,l.slice(0,2)):null}
 async function bot(tur){const tamam=()=>{const l=gecerliler(t);return Math.random()<.25+.25*(2-Y.ayar.bot)/2?Y.sec(Math.random,l):l[0]};
  let dogru=false,f=.85;while(!dogru){const y=s.yanilir()?yanlisOlcu():null,hedef=y?Y.sec(Math.random,y):tamam();dogru=!y;
   s.soyle('Ağıl planlıyor...');botDurum('Bilgisayar · Hazırlanıyor',false);await s.dusun(5000*f,8000*f);const tas=yanlisOlcu();if(tas)await botCiz(yerSec(Y.sec(Math.random,tas)));await s.dusun(5000*f,9000*f);
   await botCiz(yerSec(hedef));await s.dusun(1500,3000);await kos();f=.35}}
 const k={basla(tur){t=tur;izgara=dolu(t.engel);r=bas=tut=null;mesgul=bitti=false;etiketler=[];sonSecimKey='';clearTimeout(uyariTimer);uyariTimer=null;
   if(typeof document!=='undefined')document.body.classList.remove('cit-duraklat');
   hedefEl.innerHTML=gorevRozet(t);g('engel').innerHTML=t.engel.map(engelCiz).join('');
   g('engel-uyari').innerHTML=g('suru').innerHTML=g('cit').innerHTML=g('efekt').innerHTML=g('kutlama').innerHTML='';
   buyutec(null,[0,0]);etiketCiz();seritSifir();kopekKoy(EV);secimCiz();botDurum('Bilgisayar · Hazırlanıyor',false);s.soyle(s.bot?'Ağıl planlıyor...':'Sürükle, ağılı çiz!')},
  bot,boyut,ciz,kos,gecerliler:()=>gecerliler(t),yer:(w,h)=>yerler(izgara,w,h)[0],
  /* karenin ekrandaki ortası (test için) */
  ekran:(x,y)=>{const b=svg.getBoundingClientRect();return{x:b.left+(x+.5+ox)*px,y:b.top+(y+.5+oy)*px}},
  get durum(){return{r,tut,mesgul,bitti,px,uygun:uygunMu(),t}}};
 t={engel:[]};new ResizeObserver(boyut).observe(sahne);boyut();return k}

window.OYUN={id:'cit',geri:'../atolye.html?sinif=5',kapak:'../assets/activities/cit-kosusu.webp?v=20261225',ad:'Çit Koşusu',alt:'5. sınıf · MAT.5.4.3',
 slogan:'Ağılı çiz, köpek çiti kursun! En kısa çit yarışı kazandırır.',
 nasil:[
  '<span class="adim-etiket">1 · Çiz</span> Boş kareden karşı köşeye sürükle. Kaya ve gölet dışarıda kalsın!',
  '<span class="adim-etiket">2 · Koş</span> <b>Koş!</b> tuşuna bas. Çevre ne kadar kısaysa köpek o kadar hızlı biter!',
  '<span class="adim-etiket">3 · Kazan</span> Çit sayısı verilmişse hepsini kullan, en kısa çiti bul!'
 ],
 tas:renk=>`<svg viewBox="-.68 -1.24 1.36 1.28">${kopek(renk)}</svg>`,turlar,kur,
 ogretmen:{kazanim:'Kenar uzunlukları doğal sayı olan bir dikdörtgenin alanı verildiğinde çevresini, çevresi verildiğinde alanını yorumlar.',
  matematik:'Aynı alan farklı çevrelerle kurulabilir. Kenarlar birbirine yaklaştıkça çevre kısalır. Koşu süresi çevreyle orantılıdır.',
  yanilgi:'Alan ile çevreyi karıştırmak ya da alan aynıysa çevrenin de aynı olduğunu sanmak.',
  soru:'24 karelik ağılı 2 × 12 ve 4 × 6 kuran iki köpekten hangisi önce bitirir? Neden?'},
 rehber:{tur:{tip:'A',a:12,engel:[kaya(8,1),kaya(2,6),{x:9,y:5,w:2,h:1,tip:'golet'}]},adimlar:[
  {t:'Hedef: 12 karelik ağıl, en kısa çit!',el:'.gorev-hedef'},
  {t:'Boş kareden sürükle: içinde 12 kare olsun.',el:'.gorev-hedef',kontrol:k=>k.durum.bitti||k.durum.mesgul||!k.durum.tut&&k.durum.uygun&&k.durum.r.w*k.durum.r.h===12,atla:async k=>{if(!k.durum.mesgul)k.ciz({x:3,y:2,w:4,h:3})}},
  {t:'Şimdi Koş! tuşuna bas.',el:'.git',kontrol:k=>k.durum.bitti,atla:async k=>{if(k.durum.bitti||k.durum.mesgul)return;k.ciz({x:3,y:2,w:4,h:3});await k.kos()}},
  {t:'Süper! Kısa çevre = hızlı koşu. Yarışa hazırsın!',el:'.gorev-hedef'}]},
 _ic:{gecerliler,cesit,sonuc,dolu,yerler,cevre,OLCULER}};
})();

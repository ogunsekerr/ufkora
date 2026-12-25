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
/* ---------- çizim parçaları ---------- */
const KOYU='#26332c',AHSAP='#8a5a30';
/* görseller G.* (assets/oyun/yaris); ızgara, çit konumu ve sayılar kodla çizilir */
const resim=(ad,x,y,w,h,ek='')=>`<image href="${G[ad]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${ek}/>`;
/* ayak noktası (0,0), sağa bakar. üç poz: duran, uzanmış koşu, toplanmış koşu */
const kopek=renk=>{const t=renk==='#c8452f'?'K':'M';return resim('kop'+t,-.66,-1.2,1.3,1.2,' class="p0"')+resim('kopa'+t,-.78,-1,1.56,.94,' class="p1" style="display:none"')+resim('kopt'+t,-.66,-1.06,1.32,1.05,' class="p2" style="display:none"')};
const kuzu=(x,y)=>resim('kuzu',x+.1,y+.04,.8,.9);
const engelCiz=o=>o.tip==='kaya'?resim('kaya',o.x+.01,o.y+.07,.98,.84):o.w===o.h?resim('golet',o.x+.04,o.y+.06,o.w-.08,o.h-.12)
 :o.w>o.h?resim('goletG',o.x+.03,o.y+.03,1.94,.94):`<g transform="translate(${o.x+1} ${o.y}) rotate(90)">${resim('goletG',.03,.03,1.94,.94)}</g>`;
/* dikdörtgen kenarında, sol üstten saat yönünde d birim ötedeki nokta */
const nokta=({x,y,w,h},d)=>d<=w?[x+d,y,1]:d<=w+h?[x+w,y+d-w,1]:d<=2*w+h?[x+w-(d-w-h),y+h,-1]:[x,y+h-(d-2*w-h),-1];
const direk=(x,y)=>resim('direk',x-.095,y-.29,.19,.43);
function citCiz(r,a,b){let ray='';const d=new Map();for(let i=a;i<b;i++){const p=nokta(r,i),q=nokta(r,i+1),sol=Math.min(p[0],q[0]),ust=Math.min(p[1],q[1]);
  ray+=p[0]===q[0]?`<g transform="translate(${p[0]+.07} ${ust}) rotate(90)">${resim('ray',0,0,1,.14)}</g>`:resim('ray',sol,p[1]-.2,1,.13)+resim('ray',sol,p[1]-.03,1,.13);
  for(const u of[p,q])d.set(u[0]+','+u[1],u)}
 return ray+[...d.values()].sort((u,v)=>u[1]-v[1]).map(u=>direk(u[0],u[1])).join('')}
const n=x=>`<span class="n">${x}</span>`;
const gorev=t=>t.tip==='A'?`${n(t.a)} karelik ağıl çevir, koşu kısa olsun.`:t.tip==='B'?`${n(t.p)} birim çitin hepsini kullan, en az ${n(t.a)} kare kapla.`:`Alan ${n(t.a)} kare, çevre ${n(t.p)} birim olsun.`;

function kur(el,s){
 el.innerHTML=`<div class="gorev"></div><div class="sahne"></div><div class="kumanda">${[['En −',-1,0,'Eni bir kare azalt'],['En +',1,0,'Eni bir kare artır'],['Boy −',0,-1,'Boyu bir kare azalt'],['Boy +',0,1,'Boyu bir kare artır']].map(([a,w,h,l])=>`<button class="olcu" data-w="${w}" data-h="${h}" aria-label="${l}">${a}</button>`).join('')}<button class="git">Koş</button></div>`;
 const q=x=>el.querySelector(x),sahne=q('.sahne'),git=q('.git'),id='cit-'+s.id;
 const svg=Y.svg('svg',{class:'cit-svg',tabindex:0,role:'application','aria-label':'Çayır, 12 sütun 8 satır. Oklar köşeyi, Shift ile oklar dikdörtgeni taşır. Enter koşuyu başlatır.'},
  `<defs><clipPath id="${id}-c"><circle class="mc"/></clipPath></defs><image class="cayir" href="${G.cayir}" preserveAspectRatio="xMidYMid slice"/><g class="dunya"><g id="${id}"><g class="zemin"></g><g class="secim"></g><g class="izgara"></g><g class="engel"></g><g class="suru"></g><g class="cit"></g></g><g class="etiket"></g><g class="serit2"></g><g class="kopek">${kopek(s.renk)}</g><g class="buyutec" style="display:none"><circle class="mz" fill="#eef2e8"/><g clip-path="url(#${id}-c)"><use href="#${id}"/></g><circle class="mk" fill="none" stroke="${s.renk}" stroke-width=".1"/></g></g>`);
 sahne.append(svg);const g=x=>svg.querySelector('.'+x);
 let izg='';for(let x=0;x<=EN;x++)izg+=`M${x} 0V${BOY}`;for(let y=0;y<=BOY;y++)izg+=`M0 ${y}H${EN}`;
 g('zemin').innerHTML=`<rect width="${EN}" height="${BOY}" fill="#f3f7d2" fill-opacity=".42"/>`;g('izgara').innerHTML=`<path d="${izg}" stroke="#4f6d20" stroke-opacity=".6" stroke-width=".03" fill="none"/>`;
 let px=50,ox=0,oy=0,t=null,izgara=[],r=null,bas=null,mesgul=false,bitti=false,sonKopek=null,sonSerit=null,etiketler=[];
 const EV=[.3,9,1];
 function boyut(){const W=sahne.clientWidth,H=sahne.clientHeight;if(!W||!H)return;px=Math.min(W/13.2,H/10.3);ox=(W/px-EN)/2;oy=(H/px-10.3)/2+.86;
  svg.setAttribute('viewBox',`0 0 ${W/px} ${H/px}`);g('cayir').setAttribute('width',W/px);g('cayir').setAttribute('height',H/px);g('dunya').setAttribute('transform',`translate(${ox} ${oy})`);if(sonSerit)seritCiz(...sonSerit);etiketCiz()}
 const yazi=()=>Math.max(.46,12/px);
 function kopekKoy([x,y,yon],adim=0){sonKopek=[x,y,yon];g('kopek').setAttribute('transform',`translate(${x} ${y+.2}) scale(${yon*.86} .86)`);
  const poz=!adim?0:Y.az||Math.sin(adim*.9)>0?1:2;[0,1,2].forEach(i=>g('p'+i).style.display=i===poz?'':'none')}
 /* alttaki şerit: A'da koşulan birimler birikir, B ve C'de eldeki çit azalır */
 function seritCiz(a,b,vurguBas=99,sayi=''){sonSerit=[a,b,vurguBas,sayi];const X=i=>2.55+i*.22,f=yazi();let h=`<rect x="1.08" y="8.47" width="11.32" height=".96" rx=".3" fill="#fffaf0" fill-opacity=".93"/><text x="1.78" y="8.95" font-size="${f}">${t.p?'Çit':'Koşu'}</text><path d="M2.5 9.2H11.4" stroke="#b3c3a8" stroke-width=".04"/>`;
  for(let i=a;i<b;i++){const v=i>=vurguBas;h+=`<rect x="${X(i)}" y="${v?8.62:8.76}" width=".13" height="${v?.56:.42}" fill="${v?'#d99a1c':AHSAP}"/>`}
  g('serit2').innerHTML=h+`<text x="11.95" y="8.95" font-size="${f}">${sayi}</text>`}
 function etiketCiz(){const f=yazi();g('etiket').innerHTML=etiketler.map(([x,y,m])=>{const w=f*(.62*String(m).length+.7);return`<rect x="${x-w/2}" y="${y-f*.65}" width="${w}" height="${f*1.3}" rx="${f*.4}" fill="#fffaf0" stroke="${KOYU}" stroke-width=".03"/><text x="${x}" y="${y+f*.05}" font-size="${f}">${m}</text>`}).join('')}
 const uygunMu=()=>!!r&&bos(izgara,r);
 function secimCiz(uc){let h='';if(r){const ok=uygunMu(),c=ok?s.renk:'#b4381f';
   h=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${ok?s.acik:'#f1b9a8'}" fill-opacity=".72" stroke="${c}" stroke-width=".1" ${ok?'':'stroke-dasharray=".22 .16"'}/>`;
   if(!ok)h+=`<path d="M${r.x} ${r.y}L${r.x+r.w} ${r.y+r.h}M${r.x+r.w} ${r.y}L${r.x} ${r.y+r.h}" stroke="${c}" stroke-width=".05"/>`;
   if(uc)h+=`<rect x="${uc.x+.08}" y="${uc.y+.08}" width=".84" height=".84" fill="none" stroke="${c}" stroke-width=".07"/>`;
   if(bas&&!mesgul)h+=`<circle cx="${bas.x+.5}" cy="${bas.y+.5}" r=".24" fill="${c}"/><circle cx="${bas.x+.5}" cy="${bas.y+.5}" r=".1" fill="#fffaf0"/>`}
  g('secim').innerHTML=h;git.disabled=mesgul||!uygunMu();el.querySelectorAll('.olcu').forEach(b=>b.disabled=mesgul)}
 const kose=(a,b)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.y-b.y)+1});
 const karsi=()=>({x:bas.x===r.x?r.x+r.w-1:r.x,y:bas.y===r.y?r.y+r.h-1:r.y});
 const bilgi=()=>s.soyle(uygunMu()?'Çizim hazır. İstersen yeniden çiz, sonra Koş.':'Ağılın içinde kaya ya da gölet kalamaz.',uygunMu()?'':'kotu');
 function ciz(yeni){r={...yeni};bas={x:r.x,y:r.y};secimCiz()}
 const ilkBos=()=>{const i=izgara.findIndex((d,i)=>!d&&i%EN>0&&i>EN);return{x:i%EN,y:Math.floor(i/EN)}};
 function olcu(dw,dh){if(mesgul||bitti)return;if(!r){ciz({...ilkBos(),w:1,h:1});return bilgi()}
  const w=r.w+dw,h=r.h+dh,a=[{x:r.x,y:r.y,w,h},{x:r.x-Math.max(0,dw),y:r.y-Math.max(0,dh),w,h}].filter(o=>w>0&&h>0&&o.x>=0&&o.y>=0&&o.x+w<=EN&&o.y+h<=BOY);
  if(!a.length)return;ciz(a.find(o=>bos(izgara,o))||a[0]);bilgi()}
 /* ---------- koşu ---------- */
 async function kos(){if(mesgul||bitti||!uygunMu())return;mesgul=true;secimCiz();
  const R={...r},{w,h}=R,c=cevre(w,h),alan=w*h,son=sonuc(t,w,h),D=t.p?Math.min(c,t.p):c,topla=`${w}+${h}+${w}+${h} = ${c}`;
  s.soyle('Köpek koşuyor.');const e0=sonKopek;await s.oynat(350,u=>kopekKoy([e0[0]+(R.x-e0[0])*u,e0[1]+(R.y-e0[1])*u,R.x<e0[0]?-1:1],u*9));
  let cizili=-1;const kenar=[[w,R.x+w/2,R.y,w],[w+h,R.x+w,R.y+h/2,h],[2*w+h,R.x+w/2,R.y+h,w],[c,R.x,R.y+h/2,h]];
  await s.oynat(D*BIRIM,u=>{const d=u*D,k=Math.floor(d+1e-6);kopekKoy(nokta(R,d),d*5);if(k===cizili)return;cizili=k;g('cit').innerHTML=citCiz(R,0,k);
   t.p?seritCiz(k,t.p,99,t.p-k):seritCiz(0,k,99,k);etiketler=kenar.filter(q=>q[0]<=k).map(q=>q.slice(1));etiketCiz();s.ilerle(.8*u)});
  kopekKoy(sonKopek);
  if(son.ad==='acik'){let y='';for(let i=D;i<c;i++){const p=nokta(R,i),z=nokta(R,i+1);y+=`M${p[0]} ${p[1]}L${z[0]} ${z[1]}`}g('cit').innerHTML+=`<path d="${y}" stroke="#b4381f" stroke-width=".14" stroke-dasharray=".2 .14" fill="none"/>`;
   return ceza(`Çevre ${n(topla)}. Çit yetmedi, ${n(son.n)} birim açık kaldı.`,`çevre ${c}, ${son.n} birim açık kaldı`)}
  if(son.ad==='artti'){seritCiz(D,t.p,D,son.n);return ceza(`Çevre ${n(topla)}. ${n(son.n)} birim çit arttı.`,`çevre ${c}, ${son.n} birim çit arttı`)}
  /* her kareye bir kuzu */
  const ic=Array.from({length:alan},(_,i)=>[R.x+i%w,R.y+Math.floor(i/w)]),sayilan=t.enAz?alan:Math.min(alan,t.a),kenarlar=etiketler;let sy=0;
  await s.oynat(1000,u=>{const k=Math.ceil(u*alan);if(k===sy)return;sy=k;g('suru').innerHTML=ic.slice(0,Math.min(k,sayilan)).map(p=>kuzu(...p)).join('')
    +ic.slice(sayilan,k).map(([x,y])=>`<rect x="${x+.14}" y="${y+.14}" width=".72" height=".72" fill="none" stroke="#b4381f" stroke-width=".07" stroke-dasharray=".14 .1"/>`).join('');
   etiketler=[...kenarlar,[R.x+(h<2?w*.25:w/2),R.y+(w<2?h*.25:h/2),k]];etiketCiz()});
  if(son.ad==='eksik'){const kb=dolu([...t.engel,R]),uz=i=>Math.max(R.x-i%EN,i%EN-R.x-w+1,0)+Math.max(R.y-Math.floor(i/EN),Math.floor(i/EN)-R.y-h+1,0);
   const dis=[...kb.keys()].filter(i=>!kb[i]).sort((a,b)=>uz(a)-uz(b)).slice(0,son.n);g('suru').innerHTML+=dis.map(i=>kuzu(i%EN,Math.floor(i/EN))).join('');
   return ceza(`Alan ${n(`${w} × ${h} = ${alan}`)}, ${n(son.n)} kare eksik.`,`${w} × ${h} = ${alan}, ${son.n} kare eksik`)}
  if(son.ad==='fazla')return ceza(`Alan ${n(`${w} × ${h} = ${alan}`)}, ${n(son.n)} kare fazla.`,`${w} × ${h} = ${alan}, ${son.n} kare fazla`);
  bitti=true;s.ilerle(.95);s.soyle(`Çevre ${n(topla)}, alan ${n(`${w} × ${h} = ${alan}`)}`,'iyi');await s.bekle(1500);
  const [bw,bh]=gecerliler(t)[0],bc=cevre(bw,bh);
  if(t.tip==='A'&&bc<c){seritCiz(0,c,bc,c);s.soyle(`Daha kısası vardı: ${n(`${bw} × ${bh}`)}, ${n(bc)} birim`);await s.bekle(1700)}
  s.bitti()}
 async function ceza(yazi,not){s.hata(not);s.soyle(yazi,'kotu');await s.bekle(1700);
  const D=Math.min(cevre(r.w,r.h),t.p||99),e0=sonKopek;g('suru').innerHTML='';etiketler=[];etiketCiz();let son=-1;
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
   if(izgara[c.y*EN+c.x]){s.soyle('Boş bir kareden başla.','kotu');return false}tut=c;bas=c;r=kose(c,c);s.soyle('Karşı köşeye kadar sürükle.');secimCiz(c);buyutec(v,p)},
  tasi:v=>{if(!tut||mesgul)return;const p=yer(v),c=kare(p);r=kose(tut,c);secimCiz(c);buyutec(v,p)},
  birak:()=>{tut=null;buyutec(null,[0,0]);if(mesgul)return;secimCiz();bilgi()}});
 el.querySelectorAll('.olcu').forEach(b=>s.bas(b,()=>olcu(+b.dataset.w,+b.dataset.h)));s.bas(git,kos);
 svg.addEventListener('keydown',v=>{if(!s.uygun()||mesgul||bitti||tut)return;if(v.key==='Enter'){v.preventDefault();return void kos()}
  const o={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[v.key];if(!o)return;v.preventDefault();if(!r){ciz({...ilkBos(),w:1,h:1});return bilgi()}
  const ic=c=>c.x>=0&&c.y>=0&&c.x<EN&&c.y<BOY,u=karsi(),yu={x:u.x+o[0],y:u.y+o[1]};if(!ic(yu))return;
  if(v.shiftKey){const yb={x:bas.x+o[0],y:bas.y+o[1]};if(!ic(yb))return;bas=yb}r=kose(bas,yu);secimCiz(yu);bilgi()});
 /* ---------- bilgisayar ---------- */
 async function botCiz(hedef){await s.oynat(900,u=>ciz({x:hedef.x,y:hedef.y,w:Math.round(1+(hedef.w-1)*u),h:Math.round(1+(hedef.h-1)*u)}))}
 const yerSec=([w,h])=>Y.sec(Math.random,yerler(izgara,w,h));
 function yanlisOlcu(){const sig=f=>sigan(t,(w,h)=>f(w,h)&&sonuc(t,w,h).ad!=='tamam');
  /* yanılgı 1: alan ile çevre karışır · 2: çevre tamam ama ince uzun · 3: bir sıra eksik */
  const l=[t.p?sig((w,h)=>w*h===t.p):sig((w,h)=>cevre(w,h)===t.a),t.p?sig((w,h)=>cevre(w,h)===t.p):[],sig((w,h)=>Math.abs(w*h-t.a)<=6&&w*h>=6)].filter(x=>x.length);return l.length?Y.sec(Math.random,l.slice(0,2)):null}
 async function bot(tur){const tamam=()=>{const l=gecerliler(t);return Math.random()<.25+.25*(2-Y.ayar.bot)/2?Y.sec(Math.random,l):l[0]};
  let dogru=false,f=.85;while(!dogru){const y=s.yanilir()?yanlisOlcu():null,hedef=y?Y.sec(Math.random,y):tamam();dogru=!y;
   s.soyle('Düşünüyor.');await s.dusun(5000*f,8000*f);const tas=yanlisOlcu();if(tas)await botCiz(yerSec(Y.sec(Math.random,tas)));await s.dusun(5000*f,9000*f);
   await botCiz(yerSec(hedef));await s.dusun(1500,3000);await kos();f=.35}}
 const k={basla(tur){t=tur;izgara=dolu(t.engel);r=bas=tut=null;mesgul=bitti=false;etiketler=[];q('.gorev').innerHTML=gorev(t);g('engel').innerHTML=t.engel.map(engelCiz).join('');g('suru').innerHTML=g('cit').innerHTML='';
   buyutec(null,[0,0]);etiketCiz();seritSifir();kopekKoy(EV);secimCiz();s.soyle(s.bot?'Düşünüyor.':'Bir kareden başlayıp karşı köşeye sürükle.')},
  bot,boyut,ciz,kos,gecerliler:()=>gecerliler(t),yer:(w,h)=>yerler(izgara,w,h)[0],
  /* karenin ekrandaki ortası (test için) */
  ekran:(x,y)=>{const b=svg.getBoundingClientRect();return{x:b.left+(x+.5+ox)*px,y:b.top+(y+.5+oy)*px}},
  get durum(){return{r,tut,mesgul,bitti,px,uygun:uygunMu(),t}}};
 t={engel:[]};new ResizeObserver(boyut).observe(sahne);boyut();return k}

window.OYUN={id:'cit',geri:'../atolye.html?sinif=5',kapak:'../assets/activities/cit-kosusu.webp?v=20261225',ad:'Çit Koşusu',alt:'5. sınıf · MAT.5.4.3',
 slogan:'Ağılı çiz, köpek çevresini koşsun. Aynı alan, farklı çevre: kısa yolu bulan öne geçer.',
 nasil:['Çayırda bir kareden başlayıp karşı köşeye sürükle, dikdörtgen çiz. Kaya ve gölet içeride kalamaz.','Koş düğmesine bas. Köpek kenar boyunca sabit hızla koşar: çevre uzunsa koşu da uzun sürer.','Alan yanlışsa kuzular dışarıda kalır ya da boş kare artar. Çit toplanır, yeniden çizersin.','Bazı turlarda çitin uzunluğu bellidir. Hepsini kullan ve istenen kadar kare kapla.'],
 tas:renk=>`<svg viewBox="-.68 -1.24 1.36 1.28">${kopek(renk)}</svg>`,turlar,kur,
 ogretmen:{kazanim:'Kenar uzunlukları doğal sayı olan bir dikdörtgenin alanı verildiğinde çevresini, çevresi verildiğinde alanını yorumlar.',
  matematik:'Aynı alan farklı çevrelerle, aynı çevre farklı alanlarla kurulabilir. Kenarlar birbirine yaklaştıkça aynı alanın çevresi kısalır, aynı çevrenin alanı büyür. Koşu süresi çevre ile doğru orantılıdır.',
  yanilgi:'Alan ile çevreyi karıştırmak ya da alan aynıysa çevrenin de aynı olduğunu sanmak.',
  soru:'24 karelik ağılı 2 × 12 ve 4 × 6 kuran iki köpekten hangisi önce bitirir? Neden?'},
 rehber:{tur:{tip:'A',a:12,engel:[kaya(8,1),kaya(2,6),{x:9,y:5,w:2,h:1,tip:'golet'}]},adimlar:[
  {t:'Görev burada yazar. Şimdi 12 karelik bir ağıl gerekiyor.',el:'.gorev'},
  {t:'Bir kareye bas ve karşı köşeye sürükle. İçinde 12 kare olsun.',el:'.sahne',kontrol:k=>k.durum.bitti||k.durum.mesgul||!k.durum.tut&&k.durum.uygun&&k.durum.r.w*k.durum.r.h===12,atla:async k=>{if(!k.durum.mesgul)k.ciz({x:3,y:2,w:4,h:3})}},
  {t:'Koş düğmesine bas. Köpek kenarları koşarken süre işler.',el:'.git',kontrol:k=>k.durum.bitti,atla:async k=>{if(k.durum.bitti||k.durum.mesgul)return;k.ciz({x:3,y:2,w:4,h:3});await k.kos()}},
  {t:'Koşu, çevre kadar sürdü. Alan aynıyken çevresi kısa olan dikdörtgeni ara. Bazı turlarda da çitin uzunluğu bellidir: hepsini kullan.',el:'.sahne'}]},
 _ic:{gecerliler,cesit,sonuc,dolu,yerler,cevre,OLCULER}};
})();

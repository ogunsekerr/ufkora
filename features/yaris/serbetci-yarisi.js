/* Şerbetçi Yarışı: a sürahi (1'er litre) b bardağa eşit paylaşılır, a ÷ b = a/b çizginin yüksekliği olarak görülür.
   Bütün miktarlar tam sayıyla tutulur: 1 litre = d birim, çizgi = k birim. Sürahi ile bardağın iç genişliği aynıdır,
   bu yüzden sürahideki 1 litre ile bardaktaki 1 litre aynı yüksekliktedir. */
(()=>{
const G=Object.fromEntries('serbetci ustaK ustaM garsonK garsonM tepsi raf kiraz limon'.split(' ').map(n=>[n,`../assets/oyun/yaris/${n}.webp?v=20261225`]));
for(const u of Object.values(G))new Image().src=u; // gizli pozlar da baştan yüklensin
const G_=G,EN_PAYDA=12,EN_SURAHI=9,EN_BARDAK=10;
const SERBET=[
 ['#8c2b52','#cc608d','#681938','#f8c9dc'], // vişne: gövde, üst yüzey, kenar, köpük
 ['#e3a922','#fae07e','#bf8510','#fff5c4']  // limon
];
const KONFETI=['#f5dc89','#ff6b6b','#4ecdc4','#ffe66d','#ffffff','#ff9f1c'];
/* görseller G.* (assets/oyun/yaris); ölçülü şekiller ve sayılar kodla çizilir */
const resim=(ad,x,y,w,h,ek='')=>`<image href="${G_[ad]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${ek}/>`;
const takim=renk=>renk==='#c8452f'?'K':'M';
const n=x=>`<span class="n">${x}</span>`;
const kes=(p,q)=>p%q?Y.kesir(p,q):n(p/q);
const sade=(p,q)=>{const g=Y.obeb(p,q);return[p/g,q/g]};
const karma=(p,q)=>{const t=Math.floor(p/q),r=p%q;return(t||!r?n(t):'')+(r?(t?' tam ':'')+Y.kesir(...sade(r,q)):'')};
const cozum=t=>t.tip==='ileri'?null:t.tip==='surahi'?t.b*t.p/t.q:t.a*t.q/t.p;
const maxLitre=t=>{const h=t.tip==='ileri'?t.a/t.b:t.p/t.q;return h<=1.95?2:3};

/* ---- hafif yordamsal Web Audio (yalnız kullanıcı etkileşimi + Y.ayar.ses && !bot) ---- */
let sesCtx=null;
function sesAl(){
 if(typeof window==='undefined'||!(Y.ayar&&Y.ayar.ses))return null;
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return null;
 try{sesCtx=sesCtx||new AC();if(sesCtx.state==='suspended')sesCtx.resume();return sesCtx}catch(_){return null}
}
function nota(s,f,ms=95,tip='triangle',vol=.08,gec=0){
 if(!s||s.bot)return;
 const ctx=sesAl();if(!ctx)return;
 try{
  const o=ctx.createOscillator(),g=ctx.createGain(),b=ctx.currentTime+gec;
  o.type=tip;o.frequency.setValueAtTime(f,b);
  g.gain.setValueAtTime(.0001,b);
  g.gain.exponentialRampToValueAtTime(vol,b+.012);
  g.gain.exponentialRampToValueAtTime(.0001,b+ms/1000);
  o.connect(g).connect(ctx.destination);
  o.start(b);o.stop(b+ms/1000+.02);
 }catch(_){}
}
const sesTik=(s,d)=>nota(s,280+d*24,65,'triangle',.065);
const sesCentik=(s,c,d)=>nota(s,310+Math.min(2.5,c/Math.max(1,d))*210,85,'sine',.075);
const sesDok=(s,oran)=>nota(s,340+Math.min(1,oran)*340+(Math.random()*28-14),70,'sine',.045);
function sesBasari(s,ilk){
 if(!s||s.bot)return;
 (ilk?[523,659,784,1047,1319]:[494,659,784,988]).forEach((f,i)=>nota(s,f,155,'triangle',.085,i*.068));
}
function sesHata(s,artti){
 if(!s||s.bot)return;
 (artti?[310,275]:[260,196]).forEach((f,i)=>nota(s,f,140,'sine',.075,i*.11));
}
function sesServis(s){
 if(!s||s.bot)return;
 nota(s,880,140,'sine',.06,0);nota(s,1175,200,'triangle',.055,.08);
}

/* ---- Duraklatma perdesi + başlangıç ekranı tekil etiket (döngüsüz güvenli gözlemci) ---- */
let kabukBagli=false;
function kabukCila(){
 if(kabukBagli||typeof document==='undefined'||typeof MutationObserver==='undefined')return;
 kabukBagli=true;
 const durBtn=document.getElementById('durdur');
 if(durBtn){
  let perde=document.getElementById('serbet-durak');
  if(!perde){
   perde=document.createElement('div');
   perde.id='serbet-durak';
   perde.setAttribute('role','dialog');
   perde.setAttribute('aria-modal','true');
   perde.innerHTML=`<div class="durak-kart"><h2>Duraklatıldı</h2><button type="button" class="durak-devam">Devam et</button></div>`;
   document.body.append(perde);
   perde.querySelector('.durak-devam').addEventListener('click',()=>durBtn.click());
  }
  const guncelle=()=>{
   const durdu=durBtn.textContent.trim()==='Devam et';
   document.body.classList.toggle('duraklatildi',durdu);
   perde.classList.toggle('acik',durdu);
  };
  new MutationObserver(guncelle).observe(durBtn,{childList:true,characterData:true,subtree:true});
  guncelle();
 }
 const ekranEl=document.getElementById('ekran');
 if(ekranEl){
  const duzelt=()=>{
   const ad1=ekranEl.querySelector('#ad1');
   const ad0=ekranEl.querySelector('#ad0');
   const etiket=ad0&&ad0.closest('.grup')?.querySelector(':scope > span');
   if(etiket&&ad1){
    const hedef=ad1.style.display==='none'?'Takım adın':'Takım adları';
    if(etiket.textContent!==hedef)etiket.textContent=hedef;
   }
  };
  new MutationObserver(duzelt).observe(ekranEl,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
  duzelt();
 }
}
if(typeof document!=='undefined'&&typeof setTimeout!=='undefined')setTimeout(kabukCila,0);

function turlar(r,z){
 const ileri=(a,b)=>({tip:'ileri',a,b}),art=(b,d)=>d.map(a=>ileri(a,b));
 if(z===0){ // Kolay: sıcak başlangıç (1/4, 2/4, 3/4 veya 1/5, 2/5, 4/5), sonra yeni bardak sayıları
  const b=Y.sec(r,[4,5]);
  const a=b===4?[1,2,3]:Y.sec(r,[[1,2,3],[1,2,4],[2,3,4]]);
  const t4=Y.sec(r,b===4?[ileri(2,3),ileri(2,5),ileri(3,5)]:[ileri(2,3),ileri(3,4)]);
  const t5=Y.sec(r,[ileri(3,8),ileri(5,8),ileri(5,6),ileri(3,7)]);
  return[...art(b,a),t4,t5]}
 if(z===1) // Orta: çizgi 1 litreyi aşar, ardından sadeleşen bir paylaşım
  return[...Y.sec(r,[art(4,[3,5,7]),art(3,[2,4,5]),art(5,[4,6,8]),art(3,[2,5,7])]),
   ileri(...Y.sec(r,[[4,6],[2,8],[6,8],[2,6],[3,9]])),ileri(...Y.sec(r,[[5,2],[8,3],[9,4],[6,4],[7,5]]))];
 const surahi=(p,q,m)=>({tip:'surahi',p,q,b:q*m}),bardak=(p,q,m)=>({tip:'bardak',p,q,a:p*m});
 const [p,q]=Y.sec(r,[[3,4],[3,5],[2,5],[4,5],[2,3]]);
 const [p2,q2]=Y.sec(r,[[2,3],[3,4],[2,5]].filter(x=>x[0]!==p||x[1]!==q));
 const [p3,q3]=Y.sec(r,[[5,4],[3,2],[4,3],[7,4]]);
 return[ileri(p,q),surahi(p,q,2),bardak(p2,q2,2),ileri(...Y.sec(r,[[9,4],[8,6],[6,9],[7,5],[8,3]])),
  Y.sec(r,[surahi(p3,q3,p3>4?1:2),bardak(p3,q3,p3>4?1:2)])]}

function kur(el,s){
 kabukCila();
 el.innerHTML=`<div class="gorev"></div><div class="sahne"></div><div class="kumanda">
  <div class="adim bol"><button type="button" class="az" aria-label="1 litreyi daha az parçaya böl">−</button><div><small>1 L böl</small><b class="n"></b></div><button type="button" class="cok" aria-label="1 litreyi daha çok parçaya böl">+</button></div>
  <div class="adim cizgi"><button type="button" class="az" aria-label="Çizgiyi bir çentik indir">▼</button><div><small>çizgi</small><b class="n pay-deger">0 L</b></div><button type="button" class="cok" aria-label="Çizgiyi bir çentik kaldır">▲</button></div>
  <div class="adim adet"><button type="button" class="az" aria-label="Bir azalt">−</button><div><small></small><b class="n"></b></div><button type="button" class="cok" aria-label="Bir artır">+</button></div>
  <button type="button" class="git">Doldur</button></div>`;
 const $=q=>el.querySelector(q),sahne=$('.sahne'),svg=Y.svg('svg',{role:'img'});sahne.append(svg);
 if(s.bot){
  el.querySelectorAll('.kumanda button').forEach(b=>{b.disabled=true;b.tabIndex=-1;b.setAttribute('aria-disabled','true')});
  $('.git').textContent='Rakip';
 }
 let T=null,tur=0,d=1,c=0,hedefY=0,adet=1,mesgul=false,deneme=0,sonuc=false,sonHata='',tamam=false,akan=0,yer=null,servis=0,onceki='',G=null,P={},maxL=2,sonSesAn=0,parcacik=[];
 const ters=()=>T.tip!=='ileri',A=()=>T.tip==='surahi'?adet:T.a,B=()=>T.tip==='bardak'?adet:T.b;
 const denemeModu=()=>typeof document!=='undefined'&&document.body.classList.contains('deneme');

 /* ---- çizim ölçüsü: sürahiler her zaman üst rafta, bardaklar alt tezgahta ---- */
 function olcu(){
  const W=sahne.clientWidth,H=sahne.clientHeight;
  const dar=H<220||W<360;
  const f=Math.max(12,Math.min(26,Math.min(H*.052,W*.045)));
  const ustBos=Math.max(12,H*.045);
  const taban=H-Math.max(12,H*.065);
  const sol=Math.max(36,f*2.35),sag=Math.max(58,f*3.4);
  const js=A(),bs=B(),enCok=Math.max(js,bs,3);
  const araBos=Math.max(16,H*.08);
  const L=Math.max(24,(taban-ustBos-araBos)/(maxL+1.16));
  const icW=Math.max(80,W-sol-sag-8);
  const cw=Math.min(icW/enCok,L*1.12);
  const w=Math.min(cw*.60,L*.70);
  const raf=ustBos+L;
  const jx=(W-js*cw)/2+cw/2;
  const bx=sol+(icW-bs*cw)/2+cw/2;
  return{W,H,f,dar,taban,L,w,cw,js,bs,bx:i=>bx+i*cw,raf,ust:taban-(maxL+.08)*L,ustJ:raf,
   surahi:i=>[jx+i*cw,raf],y:v=>taban-v*L,sonX:bx+(bs-1)*cw+w/2,x0:bx-w/2};
 }
 const metin=(x,y,b,t,o='')=>`<text x="${x}" y="${y}" font-size="${b}" ${o}>${t}</text>`;
 function etiket(x,y,f){ // canlı kesir değeri + sürükleme okları
  const ok=!ters()?`<path d="M${x+f*.32} ${y-f*.18}l${f*.26} ${-f*.28}l${f*.26} ${f*.28}zM${x+f*.32} ${y+f*.18}l${f*.26} ${f*.28}l${f*.26} ${-f*.28}z" fill="#fff" fill-opacity=".88"/>`:'';
  const ox=ters()?0:f*.48;
  if(c===0)return ok+metin(x+ox+f*1.05,y+f*.34,f*.95,'0 L','text-anchor="middle" fill="#fff"');
  if(c%d===0)return ok+metin(x+ox+f*1.05,y+f*.34,f,c/d+' L','text-anchor="middle" fill="#fff"');
  return ok+metin(x+ox+f*.82,y-f*.18,f*.95,c,'text-anchor="middle" fill="#fff"')
   +`<path d="M${x+ox+f*.22} ${y+1}h${f*1.2}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
   +metin(x+ox+f*.82,y+f*.88,f*.95,d,'text-anchor="middle" fill="#fff"')
   +metin(x+ox+f*1.62,y+f*.34,f*.85,'L','fill="#fff" fill-opacity=".92"');
 }

 function payMetni(){
  if(!T||!c)return'0 L';
  return c%d===0?`${c/d} L`:`${c}/${d} L`;
 }

 function ciz(){
  if(!T||sahne.clientHeight<40)return;
  G=olcu();
  const{W,H,f,taban,L,w,y,x0}=G,renk=SERBET[tur%2],k=Math.max(1.8,L*.028);
  const barH=(maxL+.08)*L,onizH=(!mesgul&&!sonuc&&!tamam&&c>0)?(c/d)*L:0;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('aria-label',`${A()} sürahi, ${B()} bardak`);
  const govde=(x,h,r)=>`M${x-w/2-k/2} ${-h}V${-r}q0 ${r+k/2} ${r} ${r+k/2}h${w+k-2*r}q${r} 0 ${r} ${-r-k/2}V${-h}`;
  const id='sv-'+s.id,parlak=b=>`<rect x="${-w*.35}" y="${-b*.93}" width="${w*.10}" height="${b*.84}" rx="${w*.05}" fill="#fff" fill-opacity=".42"/>`;
  let h=`<defs>
   <linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${renk[2]}"/><stop offset=".28" stop-color="${renk[1]}"/><stop offset=".62" stop-color="${renk[0]}"/><stop offset="1" stop-color="${renk[2]}"/></linearGradient>
   <linearGradient id="${id}-cam" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#f7fbf7" stop-opacity=".94"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".86"/><stop offset="1" stop-color="#e9f2ee" stop-opacity=".92"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#9db08d"/>
  <image href="${G_.serbetci}" y="${G.raf*.55}" width="${W}" height="${H-G.raf*.55}" preserveAspectRatio="xMidYMax slice"/>`;

  /* üst rafta yer varsa şerbetçi sağda, meyve kâsesi solda */
  const solBos=(W-G.js*G.cw)/2-w*.35;
  const u=Math.min(G.raf-4,solBos*.95),m=Math.min(L*.66,solBos*.68);
  if(!G.dar&&u>L*.45){
   h+=resim('usta'+takim(s.renk),W-u*1.04,G.raf-u*.92,u,u*.965);
   if(m>18)h+=resim(tur%2?'limon':'kiraz',Math.max(4,solBos/2-m/2),G.raf-m*.84,m,m*.88);
  }
  h+=resim('raf',-W*.02,G.raf+k/2,W*1.04,Math.max(8,L*.13));
  h+=resim('raf',-W*.02,taban+k/2,W*1.04,Math.max(10,(H-taban)*1.25));

  /* bardaklar: canlı hedef önizleme gölgesi + cam gövde + sıvı + menisküs + çentikler */
  let ic='',cen='',lit='';
  const doluSay=sonuc&&sonHata==='eksik'&&c?Math.floor((A()*d)/c):-1;
  for(let i=0;i<B();i++){
   const x=G.bx(i),eksikVurgu=sonuc&&sonHata==='eksik'&&i>=doluSay;
   ic+=`<g class="bardak${eksikVurgu?' uyari-bar':''}" transform="translate(${x} ${taban})">
    <rect x="${-w/2}" y="${-barH}" width="${w}" height="${barH}" rx="${w*.06}" fill="url(#${id}-cam)"/>
    ${onizH>1?`<rect x="${-w/2}" y="${-onizH}" width="${w}" height="${onizH}" fill="${renk[0]}" fill-opacity=".18"/>`:''}
    <rect x="${-w/2}" y="${-Math.max(3,w*.09)}" width="${w}" height="${Math.max(3,w*.09)}" rx="${w*.04}" fill="#d6e5df" fill-opacity=".85"/>
    <rect class="sivi" x="${-w/2}" width="${w}" fill="url(#${id})"/>
    <ellipse class="yuz" cx="0" cy="0" rx="${w*.49}" ry="${Math.max(2,w*.07)}" fill="${renk[1]}" style="display:none"/>
    <path d="${govde(0,barH,w*.10)}" fill="none" stroke="${eksikVurgu?'#c8452f':(tamam?'#2c7a4b':'#4f7d79')}" stroke-width="${eksikVurgu||tamam?k*1.5:k*1.1}"/>
    <line x1="${-w/2-k}" y1="${-barH}" x2="${w/2+k}" y2="${-barH}" stroke="${eksikVurgu?'#c8452f':(tamam?'#2c7a4b':'#6d9a95')}" stroke-width="${k*1.4}" stroke-linecap="round"/>
    ${parlak(barH)}
   </g>`;
   for(let j=1;j<=maxL*d;j++){
    if(j%d===0)lit+=`M${x-w/2} ${y(j/d)}h${w}`;
    else cen+=`M${x-w/2} ${y(j/d)}h${w*.36}`;
   }
  }
  const tablaW=G.sonX-x0+w*1.35;
  h+=`<g class="tepsi">${resim('tepsi',x0-w*.68,taban-L*.11,tablaW,Math.max(11,L*.22),' class="tabla"')}${ic}
   <path d="${cen}" stroke="#fffaf0" stroke-opacity=".82" stroke-width="${Math.max(2.6,k*1.4)}"/>
   <path d="${lit}" stroke="#fffaf0" stroke-opacity=".85" stroke-width="${k*1.9}"/>
   <path d="${cen}" stroke="#1d2f27" stroke-opacity=".64" stroke-width="${Math.max(1.2,k*.55)}"/>
   <path d="${lit}" stroke="#1d2f27" stroke-opacity=".85" stroke-width="${k}" stroke-dasharray="${w*.18} ${w*.06}"/>
   <g class="kopuk"></g>
  </g>`;

  /* sol litre cetveli */
  h+='<g class="cetvel">';
  for(let v=1;v<=maxL;v++){
   h+=metin(x0-f*.38,y(v)+f*.34,f*.95,v+' L','text-anchor="end" fill="#1d2f27" stroke="#fffaf0" stroke-width="'+f*.34+'" stroke-linejoin="round" paint-order="stroke"');
  }
  /* hedef çizgi ve tutacağı */
  const cy=y(c/d),kesirli=c>0&&c%d!==0;
  const bh=kesirli?f*2.25:f*1.58,bw=ters()?f*2.35:f*2.85;
  const by=Math.max(bh/2+2,Math.min(H-bh/2-2,cy));
  const tx=Math.min(W-bw-4,Math.max(G.sonX+4,G.sonX+f*.32));
  const cizgiRenk=tamam?'#2c7a4b':s.renk;
  h+=`<path d="M${x0-f*.28} ${cy}H${tx+3}" stroke="#fffaf0" stroke-width="${k*2.7}" stroke-linecap="round"/>
   <path d="M${x0-f*.28} ${cy}H${tx+3}" stroke="${cizgiRenk}" stroke-width="${k*1.5}" stroke-linecap="round"/>
   <g class="tutacak"${!ters()&&!s.bot?' style="cursor:ns-resize"':''}>
    <rect x="${tx}" y="${by-bh/2}" width="${bw}" height="${bh}" rx="${f*.36}" fill="${cizgiRenk}" stroke="#fffaf0" stroke-width="2"/>
    ${etiket(tx,by,f)}
   </g>`;
  /* yanlış döküm sonrası görsel yönlendirme rozeti */
  if(sonuc&&sonHata&&!tamam&&!mesgul){
   const yOk=sonHata==='artti'?Math.max(20,by-bh/2-14):Math.min(H-14,by+bh/2+18);
   const met=ters()
    ?(sonHata==='artti'?(T.tip==='surahi'?'− Azalt':'+ Artır'):(T.tip==='surahi'?'+ Artır':'− Azalt'))
    :(sonHata==='artti'?'▲ Yükselt':'▼ İndir');
   h+=`<g class="yon-ipucu"><rect x="${tx-4}" y="${yOk-12}" width="${bw+8}" height="22" rx="11" fill="#1d2f27" fill-opacity=".92"/><text x="${tx+bw/2}" y="${yOk+3}" font-size="${Math.max(11,f*.72)}" text-anchor="middle" fill="#f5dc89">${met}</text></g>`;
  }
  h+='</g>';

  /* akış + sürahiler: kompakt kulp, 1 L etiketi, alttan musluk */
  h+=`<rect class="akis" width="${Math.max(3.5,w*.15)}" rx="2" fill="${renk[0]}"/>`;
  const kulpOut=w*.15,kulpR=w*.09;
  for(let i=0;i<A();i++){
   const kalanVar=sonuc&&sonHata==='artti'&&((i+1)*d-akan>0);
   h+=`<g class="surahi${kalanVar?' uyari-sur':''}">
    <path d="M${w/2+k/2} ${-L*.82}h${kulpOut*.4}q${kulpOut} 0 ${kulpOut} ${kulpR}V${-L*.34}q0 ${kulpR} ${-kulpOut} ${kulpR}h${-kulpOut*.4}" fill="none" stroke="${kalanVar?'#d97706':'#a8622e'}" stroke-width="${Math.max(2,k*1.6)}" stroke-linecap="round"/>
    <rect x="${-w/2}" y="${-L}" width="${w}" height="${L}" rx="${w*.08}" fill="url(#${id}-cam)"/>
    <rect class="sivi" x="${-w/2}" width="${w}" fill="url(#${id})"/>
    ${parlak(L)}
    <path d="${govde(0,L+1.5,w*.12)}" fill="none" stroke="${kalanVar?'#d97706':'#9c5726'}" stroke-width="${kalanVar?k*1.6:k*1.25}"/>
    <rect x="${-w*.11}" y="${k/2}" width="${w*.22}" height="${Math.max(4,L*.09)}" rx="2" fill="#8b4b1e"/>
    ${L>=34&&w>=22?`<text x="0" y="${-L*.42}" font-size="${Math.max(10,Math.min(14,w*.32))}" text-anchor="middle" fill="#fffaf0" fill-opacity=".88" stroke="#5c2838" stroke-opacity=".45" stroke-width="2" paint-order="stroke">1 L</text>`:''}
   </g>`;
  }
  /* üst kutlama katmanı (konfeti + başarı rozeti) */
  h+='<g class="kutla"></g>';
  svg.innerHTML=h;
  const hep=q=>[...svg.querySelectorAll(q)];
  P={bar:hep('.tepsi .sivi'),yuz:hep('.tepsi .yuz'),sur:hep('.surahi'),surS:hep('.surahi .sivi'),akis:svg.querySelector('.akis'),tepsi:svg.querySelector('.tepsi'),tabla:svg.querySelector('.tabla'),cetvel:svg.querySelector('.cetvel'),kopuk:svg.querySelector('.kopuk'),kutla:svg.querySelector('.kutla')};
  seviye();
 }

 /* akan: dökülen toplam birim; yer: {j,x,y,g,ak} o an taşınan sürahi */
 function seviye(){
  if(!G||!P.bar)return;
  const{L,taban,w}=G,renk=SERBET[tur%2];
  P.bar.forEach((e,i)=>{
   const h=(sonuc||mesgul)&&c?Math.max(0,Math.min(c,akan-i*c))/d*L:0;
   e.setAttribute('y',-h);e.setAttribute('height',h);
   P.yuz[i].setAttribute('cy',-h);
   P.yuz[i].style.display=h>1.5?'':'none';
  });
  P.sur.forEach((e,i)=>{
   const h=Math.max(0,Math.min(d,(i+1)*d-akan))/d*L,q=yer&&yer.j===i?[yer.x,yer.y]:G.surahi(i);
   P.surS[i].setAttribute('y',-h);P.surS[i].setAttribute('height',h);
   e.setAttribute('transform',`translate(${q[0]} ${q[1]})`);
  });
  if(yer&&yer.ak){
   const u=yer.y+Math.max(4,L*.09),yz=taban-Math.max(0,Math.min(c,akan-yer.g*c))/d*L;
   P.akis.setAttribute('x',yer.x-P.akis.getAttribute('width')/2);
   P.akis.setAttribute('y',u);P.akis.setAttribute('height',Math.max(0,yz-u));
   if(P.kopuk){
    const r=Math.max(2.2,w*.08),dx=Math.sin(akan*7)*w*.18,dy=Math.abs(Math.cos(akan*9))*r*2.4;
    P.kopuk.innerHTML=`<ellipse cx="${yer.x}" cy="${yz}" rx="${w*.32}" ry="${Math.max(1.5,r*.6)}" fill="${renk[3]}" fill-opacity=".65"/>
     <circle cx="${yer.x+dx}" cy="${yz-r-dy*.6}" r="${r}" fill="${renk[3]}" fill-opacity=".95"/>
     <circle cx="${yer.x-dx*.9}" cy="${yz-r*2-dy}" r="${r*.78}" fill="#fff" fill-opacity=".88"/>
     <circle cx="${yer.x+dx*.4}" cy="${yz+r*2.5}" r="${r*.55}" fill="#fff" fill-opacity=".65"/>`;
   }
  }else if(P.kopuk&&!tamam){P.kopuk.innerHTML=''}
  P.akis.style.display=yer&&yer.ak?'':'none';
  P.tepsi.setAttribute('transform',`translate(${servis*G.W} 0)`);
  P.tabla.style.display=P.cetvel.style.display='';
  if(tamam&&!denemeModu())P.cetvel.style.display='none';
  else if(!tamam)P.tabla.style.display='none';
 }

 function kutlamaHazirla(){
  parcacik=[];
  if(!G)return;
  const{taban,L,W}=G,cy=taban-(c/d)*L;
  const sayi=Y.az?6:20;
  for(let i=0;i<sayi;i++){
   const x=G.bx(i%B())+((i%3)-1)*G.w*.25;
   const aci=-Math.PI*.18-Math.random()*Math.PI*.64;
   const hiz=38+Math.random()*75;
   parcacik.push({x,y:cy-4,vx:Math.cos(aci)*hiz,vy:Math.sin(aci)*hiz,r:3+Math.random()*3.2,renk:KONFETI[i%KONFETI.length],yildiz:i%3===0,W});
  }
 }
 function kutlamaCiz(t){
  if(!P.kutla||!G)return;
  const{W,H,f}=G,etiketMet=deneme===1?'★ TEK SEFERDE! ★':'★ TAM EŞİT! ★';
  const yB=Math.max(36,H*.36),op=t<.15?t/.15:t>.82?(1-t)/.18:1;
  const sc=Y.az?1:(t<.22?.78+t/.22*.28:1);
  let p='';
  for(const q of parcacik){
   const dt=Y.az?.35:t;
   const px=q.x+q.vx*dt,py=q.y+q.vy*dt+95*dt*dt,a=Math.max(0,1-dt*1.1);
   if(q.yildiz)p+=`<path d="M${px} ${py-q.r*1.3}l${q.r*.45} ${q.r*.95}l${q.r*.95} ${q.r*.35}l${-q.r*.95} ${q.r*.35}l${-q.r*.45} ${q.r*.95}l${-q.r*.45} ${-q.r*.95}l${-q.r*.95} ${-q.r*.35}l${q.r*.95} ${-q.r*.35}z" fill="${q.renk}" fill-opacity="${a.toFixed(2)}"/>`;
   else p+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${q.r.toFixed(1)}" fill="${q.renk}" fill-opacity="${a.toFixed(2)}"/>`;
  }
  const bw=Math.min(W*.82,Math.max(150,f*10.5)),bh=Math.max(32,f*1.8);
  p+=`<g opacity="${op.toFixed(2)}" transform="translate(${W/2} ${yB}) scale(${sc.toFixed(3)})">
   <rect x="${-bw/2}" y="${-bh/2}" width="${bw}" height="${bh}" rx="${bh/2}" fill="#024332" stroke="#f5dc89" stroke-width="2.5"/>
   <text x="0" y="${f*.32}" font-size="${Math.max(13,f*.88)}" text-anchor="middle" fill="#f5dc89">${etiketMet}</text>
  </g>`;
  P.kutla.innerHTML=p;
 }

 function yaz(){
  $('.bol b').textContent=d;
  $('.pay-deger').textContent=payMetni();
  $('.adet b').textContent=adet;
  el.classList.toggle('mesgul',mesgul);
  el.classList.toggle('degistir-bekle',sonuc&&!tamam&&!mesgul);
  el.classList.toggle('hazir-dok',!mesgul&&!tamam&&!sonuc&&(ters()||c>0));
  const git=$('.git');
  if(!s.bot){
   git.textContent=mesgul?'Akıyor…':(sonuc&&!tamam?'Değiştir':'Doldur');
  }
 }

 /* ---- hamleler (oyuncu, bilgisayar ve rehber aynı işlevleri kullanır) ---- */
 function degis(fn,sesTip){
  if(mesgul||tamam||!T)return;
  const eski=[d,c,adet].join();
  fn();
  if([d,c,adet].join()!==eski){
   sonuc=false;sonHata='';akan=0;
   if(sesTip==='bol')sesTik(s,d);
   else if(sesTip==='cizgi')sesCentik(s,c,d);
   else if(sesTip==='say')sesTik(s,adet);
  }
  yaz();ciz();
 }
 const sinir=(x,a,b)=>Math.max(a,Math.min(b,x));
 const bol=y=>degis(()=>{
  if(ters())return;
  d=sinir(y,1,EN_PAYDA);
  c=hedefY>0?sinir(Math.round(hedefY*d),1,maxL*d):0;
 },'bol');
 const cizgi=y=>degis(()=>{
  if(ters())return;
  c=sinir(y,0,maxL*d);
  hedefY=c/d;
 },'cizgi');
 const say=y=>degis(()=>{
  adet=sinir(y,1,T.tip==='surahi'?EN_SURAHI:EN_BARDAK);
 },'say');

 async function dok(ms){ // sürahiler sırayla akar, bardaklar sırayla çizgiye kadar dolar
  const top=Math.min(A()*d,B()*c),par=[];
  for(let u=0;u<top;){const j=Math.floor(u/d),g=Math.floor(u/c),v=Math.min(top,(j+1)*d,(g+1)*c);par.push({j,g,u,v});u=v}
  const tas=Math.min(130,ms*.36/par.length),dk=ms-tas*par.length;let b=0;
  for(const p of par){p.t0=b;p.t1=b+tas;b=p.t2=b+tas+dk*(p.v-p.u)/top}
  sonSesAn=0;
  await s.oynat(ms,t=>{
   const z=t*ms,i=Math.max(0,par.findIndex(p=>z<=p.t2+1e-6)),p=par[i],o=par[i-1],x=G.bx(p.g),yy=G.ustJ;
   if(z<p.t1){
    const m=(z-p.t0)/tas,q=o&&o.j===p.j?[G.bx(o.g),yy]:G.surahi(p.j);
    yer={j:p.j,g:p.g,x:q[0]+(x-q[0])*m,y:q[1]+(yy-q[1])*m,ak:false};akan=p.u;
   }else{
    yer={j:p.j,g:p.g,x,y:yy,ak:true};akan=p.u+(p.v-p.u)*(z-p.t1)/(p.t2-p.t1);
    if(z-sonSesAn>155){sonSesAn=z;sesDok(s,t)}
   }
   if(t>=1){akan=top;yer=null}
   seviye();
  });
 }

 function acikla(a,b){ // ultra-kısa durum + yön ipucu
  const ver=a*d,al=b*c;
  if(al<ver){
   const ipucu=ters()?(T.tip==='surahi'?'Azalt −':'Artır +'):'Çizgiyi yükselt ▲';
   return[`${karma(ver-al,d)} sürahi arttı · ${ipucu}`,'şerbet arttı','artti'];
  }
  const dolu=Math.floor(ver/c),eksik=ver%c?1:0,bos=b-dolu-eksik;
  const kalan=[eksik&&`${n(1)} eksik`,bos&&`${n(bos)} boş`].filter(Boolean).join(', ')+' bardak';
  const ipucu=ters()?(T.tip==='surahi'?'Artır +':'Azalt −'):'Çizgiyi indir ▼';
  return[`${kalan} · ${ipucu}`,'bardaklar eksik kaldı','eksik'];
 }
 function esitlik(a,b){
  const f=[[a,b],[c,d],sade(a,b)].map(x=>x.join('/')).filter((x,i,t)=>t.indexOf(x)===i);
  return`${n(`${a} ÷ ${b}`)} = ${f.map(x=>kes(...x.split('/').map(Number))).join(' = ')}`;
 }

 async function doldur(){
  if(mesgul||tamam||!T)return;
  if(!c){sesHata(s,false);return s.soyle('Önce çizgiyi yükselt ▲')}
  if(sonuc){
   sesTik(s,2);
   return s.soyle(ters()?'Sayıyı değiştir!':'Çizgiyi değiştir!');
  }
  const a=A(),b=B(),dogru=a*d===b*c;
  mesgul=true;akan=0;deneme++;yaz();ciz();
  s.soyle('Dökülüyor…');
  await dok(1700);
  if(!dogru){
   const[m,kisa,kod]=acikla(a,b);
   sonHata=kod;sonuc=true;
   sesHata(s,kod==='artti');
   s.soyle(m,'kotu');
   s.hata(ters()?`${a} sürahi, ${b} bardak denedi, ${kisa}`:`${a} ÷ ${b} için ${c%d?c+'/'+d:c/d} L, ${kisa}`);
   el.classList.remove('salla');void el.offsetWidth;el.classList.add('salla');
   ciz();
   await s.bekle(820);
   mesgul=false;yaz();return;
  }
  onceki=esitlik(a,b);
  sesBasari(s,deneme===1);
  s.soyle(`★ ${onceki}${deneme===1?' · Tek seferde!':''}`,'iyi');
  tamam=true;sonuc=true;sonHata='';
  ciz();kutlamaHazirla();
  if(denemeModu()){
   await s.oynat(900,t=>{s.ilerle(t);seviye();kutlamaCiz(t)});
  }else{
   sesServis(s);
   await s.oynat(deneme===1?950:1900,t=>{servis=Math.max(0,(t-.28)/.72)**2;s.ilerle(t);seviye();kutlamaCiz(t)});
  }
  mesgul=false;yaz();s.bitti();
 }

 const bas=(q,fn)=>s.bas($(q),fn);
 bas('.bol .az',()=>bol(d-1));bas('.bol .cok',()=>bol(d+1));
 bas('.cizgi .az',()=>cizgi(c-1));bas('.cizgi .cok',()=>cizgi(c+1));
 bas('.adet .az',()=>say(adet-1));bas('.adet .cok',()=>say(adet+1));
 bas('.git',doldur);

 const tut=v=>{
  const r=svg.getBoundingClientRect();
  cizgi(Math.round((G.taban-(v.clientY-r.top))/G.L*d));
 };
 s.surukle(sahne,{
  bas(v){
   if(!G||mesgul||tamam||ters())return false;
   const r=svg.getBoundingClientRect(),x=v.clientX-r.left,y=v.clientY-r.top;
   if(y<G.ust-18||x<G.x0-G.f*2.2)return false;
   tut(v);
  },
  tasi:tut
 });

 /* tek oyunculu / bot / rehber modunda klavye kısayolları */
 if(!s.bot&&s.id==='sol'&&typeof window!=='undefined'){
  const tus=e=>{
   if(!s.uygun()||mesgul||tamam||!T)return;
   if(!(Y.ayar&&Y.ayar.mod==='bot')&&!denemeModu())return;
   const ek=document.getElementById('ekran');
   if(ek&&ek.classList.contains('acik'))return;
   if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   if(e.key==='ArrowLeft'||e.key==='-'||e.key==='_'){e.preventDefault();ters()?say(adet-1):bol(d-1)}
   else if(e.key==='ArrowRight'||e.key==='+'||e.key==='='){e.preventDefault();ters()?say(adet+1):bol(d+1)}
   else if(e.key==='ArrowUp'){e.preventDefault();ters()?say(adet+1):cizgi(c+1)}
   else if(e.key==='ArrowDown'){e.preventDefault();ters()?say(adet-1):cizgi(c-1)}
   else if(/^[1-9]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    e.preventDefault();const v=+e.key;ters()?say(v):bol(v);
   }else if((e.key==='Enter'||e.key===' ')&&!(e.target&&e.target.closest&&e.target.closest('button'))){
    e.preventDefault();doldur();
   }
  };
  window.addEventListener('keydown',tus);
 }

 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>ciz()).observe(sahne);

 const k={
  basla(t,i){
   T=t;tur=i;maxL=maxLitre(t);d=t.q||1;c=t.p||0;hedefY=c/d;adet=1;
   mesgul=sonuc=tamam=false;sonHata='';deneme=akan=servis=0;yer=null;parcacik=[];
   el.classList.remove('salla');
   $('.gorev').innerHTML=t.tip==='ileri'
    ?`<span class="v-kap v-sur">${n(t.a)} sürahi</span><span class="v-ok">→</span><span class="v-kap v-bar">${n(t.b)} bardak</span><span class="v-not">eşit böl</span>`
    :t.tip==='surahi'
     ?`<span class="ters-rozet">Ters</span><span class="v-kap v-bar">${n(t.b)} bardak</span><span>× ${Y.kesir(t.p,t.q)} L</span><span class="v-ok">→</span><span class="v-kap v-sur"><b>?</b> sürahi</span>`
     :`<span class="ters-rozet">Ters</span><span class="v-kap v-sur">${n(t.a)} sürahi</span><span>÷ ${Y.kesir(t.p,t.q)} L</span><span class="v-ok">→</span><span class="v-kap v-bar"><b>?</b> bardak</span>`;
   el.classList.toggle('ters',ters());
   $('.adet small').textContent=t.tip==='bardak'?'bardak':'sürahi';
   s.soyle(onceki?onceki:ters()?'Sayıyı seç, doldur!':'Böl → Çizgiyi koy → Doldur!');
   yaz();ciz();
  },
  boyut:ciz,bol,cizgi,say,doldur,
  get durum(){return{d,c,adet,mesgul,tamam,sonuc,deneme}},
  esit:()=>tamam||!!T&&c*T.b===T.a*d,
  async serbest(){while(mesgul)await s.bekle(100)},
  async kurCizgi(p,q){await k.serbest();if(tamam)return;bol(q);cizgi(p)},
  async bot(t){
   const git=async(oku,hedef,fn)=>{let adim=0;while(oku()!==hedef&&adim++<30){fn(oku()+Math.sign(hedef-oku()));await s.bekle(230)}};
   await s.dusun(8300);
   for(let yanlis=s.yanilir();;yanlis=false){
    if(ters()){
     const x=cozum(t);let y=x;
     if(yanlis){y=t.tip==='surahi'?Math.min(EN_SURAHI,t.b):t.a;if(y===x)y=x>1?x-1:x+1}
     await s.dusun(5800);await git(()=>adet,y,say);
    }else{
     let p=t.a,q=t.b;
     if(yanlis){const tersi=t.b/t.a<=maxL&&t.a>1&&Math.random()<.5;[p,q]=tersi?[t.b,t.a]:[1,t.b]}
     await git(()=>d,q,bol);await s.dusun(5800);await git(()=>c,p,cizgi);
    }
    await s.bekle(500);await doldur();if(tamam)return;await s.dusun(4500);
   }
  }
 };
 return k;
}

window.OYUN={id:'serbet',geri:'../atolye.html?sinif=6',kapak:'../assets/activities/serbetci-yarisi.webp?v=20261225',ad:'Şerbetçi Yarışı',alt:'6. sınıf · MAT.6.1.6',
 slogan:'Şerbeti bardaklara eşit böl, sürahide hiç kalmasın!',
 nasil:['1 litreyi bardak sayısı kadar parçaya böl.','Çizgiyi sürükle veya ▼ ▲ ile ayarla, Doldur\'a bas.','Şerbet artarsa yükselt ▲, bardak boş kalırsa indir ▼.'],
 tas:r=>`<svg viewBox="-.5 -1 1 1">${resim('garson'+takim(r),-.41,-1,.82,1)}</svg>`,
 turlar,kur,
 ogretmen:{kazanim:'Kesir ve bölme işlemi arasındaki ilişkiye yönelik tümevarımsal akıl yürütebilme.',
  matematik:'a litre b bardağa paylaşılınca her birine a/b litre düşer: a ÷ b = a/b. Zor düzeyde ilişki tersinden sorulur.',
  yanilgi:'Kesri ters kurmak (3 ÷ 4 için 4/3) ya da 1/4 değerinde kalmak.',
  soru:'5 sürahi 8 bardağa paylaşılsaydı çizgi nerede olurdu?'},
 rehber:{tur:{tip:'ileri',a:3,b:4},adimlar:[
  {t:'3 sürahiyi 4 bardağa eşit böleceğiz.',el:'.gorev'},
  {t:'4 bardak için + ile 1 litreyi 4 parçaya böl.',el:'.bol',kontrol:k=>k.durum.tamam||k.durum.d%4===0,atla:async k=>{await k.serbest();k.bol(4)}},
  {t:'3 sürahi için ▲ ile çizgiyi 3/4 L yap.',el:'.cizgi',kontrol:k=>k.esit(),atla:k=>k.kurCizgi(3,4)},
  {t:'Şimdi Doldur\'a bas!',el:'.git',kontrol:k=>k.durum.tamam,atla:async k=>{await k.kurCizgi(3,4);await k.doldur()}},
  {t:'3 ÷ 4 = 3/4 L! Hiç artmadı.',el:'.soz'}]}}
})();

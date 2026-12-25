/* Şerbetçi Yarışı: a sürahi (1'er litre) b bardağa eşit paylaşılır, a ÷ b = a/b çizginin yüksekliği olarak görülür.
   Bütün miktarlar tam sayıyla tutulur: 1 litre = d birim, çizgi = k birim. Sürahi ile bardağın iç genişliği aynıdır,
   bu yüzden sürahideki 1 litre ile bardaktaki 1 litre aynı yüksekliktedir. */
(()=>{
const G=Object.fromEntries('serbetci ustaK ustaM garsonK garsonM tepsi raf kiraz limon'.split(' ').map(n=>[n,`../assets/oyun/yaris/${n}.webp?v=20261225`]));
for(const u of Object.values(G))new Image().src=u; // gizli pozlar da baştan yüklensin
const G_=G,EN_PAYDA=12,EN_LITRE=3,EN_SURAHI=9,EN_BARDAK=10;
const SERBET=[['#8c2b52','#c0567f','#6d1c3d'],['#e6b02c','#f7d873','#c98f16']]; // vişne, limon: gövde, üst yüzey, kenar
/* görseller G.* (assets/oyun/yaris); ölçülü şekiller ve sayılar kodla çizilir */
const resim=(ad,x,y,w,h,ek='')=>`<image href="${G_[ad]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${ek}/>`;
const takim=renk=>renk==='#c8452f'?'K':'M';
const n=x=>`<span class="n">${x}</span>`;
const kes=(p,q)=>p%q?Y.kesir(p,q):n(p/q);
const sade=(p,q)=>{const g=Y.obeb(p,q);return[p/g,q/g]};
const karma=(p,q)=>{const t=Math.floor(p/q),r=p%q;return(t||!r?n(t):'')+(r?(t?' tam ':'')+Y.kesir(...sade(r,q)):'')};
const cozum=t=>t.tip==='ileri'?null:t.tip==='surahi'?t.b*t.p/t.q:t.a*t.q/t.p;

function turlar(r,z){
 const ileri=(a,b)=>({tip:'ileri',a,b}),art=(b,d)=>d.map(a=>ileri(a,b));
 if(z===0){ // aynı bardak sayısı, artan sürahi; sonra yeni bardak sayıları
  const b=Y.sec(r,[5,7]),a=Y.karistir(r,b===5?[2,3,4]:[2,3,4,5,6]).slice(0,3).sort((x,y)=>x-y);
  return[...art(b,a),Y.sec(r,[ileri(2,3),ileri(3,4)]),Y.sec(r,[ileri(3,8),ileri(5,8),ileri(5,6)])]}
 if(z===1) // çizgi 1 litreyi aşar, ardından sadeleşen bir paylaşım
  return[...Y.sec(r,[art(4,[3,5,7]),art(3,[2,4,5]),art(5,[4,6,8]),art(3,[2,5,7])]),
   ileri(...Y.sec(r,[[4,6],[2,8],[6,8],[2,6],[3,9]])),ileri(...Y.sec(r,[[5,2],[8,3],[9,4],[6,4],[7,5]]))];
 const surahi=(p,q,m)=>({tip:'surahi',p,q,b:q*m}),bardak=(p,q,m)=>({tip:'bardak',p,q,a:p*m});
 const [p,q]=Y.sec(r,[[3,4],[2,3],[3,5],[2,5],[4,5]]);
 const [p2,q2]=Y.sec(r,[[2,3],[3,4],[2,5]].filter(x=>x[0]!==p||x[1]!==q));
 const [p3,q3]=Y.sec(r,[[5,4],[3,2],[4,3],[7,4]]);
 return[ileri(p,q),surahi(p,q,2),bardak(p2,q2,2),ileri(...Y.sec(r,[[9,4],[8,6],[6,9],[7,5],[8,3]])),
  Y.sec(r,[surahi(p3,q3,p3>4?1:2),bardak(p3,q3,p3>4?1:2)])]}

function kur(el,s){
 el.innerHTML=`<div class="gorev"></div><div class="sahne"></div><div class="kumanda">
  <div class="adim bol"><button class="az" aria-label="Litreyi daha az parçaya böl">−</button><div><small>eş parça</small><b class="n"></b></div><button class="cok" aria-label="Litreyi daha çok parçaya böl">+</button></div>
  <div class="adim cizgi"><button class="az" aria-label="Çizgiyi bir çentik indir">▼</button><div><small>çizgi</small><i></i></div><button class="cok" aria-label="Çizgiyi bir çentik kaldır">▲</button></div>
  <div class="adim adet"><button class="az" aria-label="Bir azalt">−</button><div><small></small><b class="n"></b></div><button class="cok" aria-label="Bir artır">+</button></div>
  <button class="git">Doldur</button></div>`;
 const $=q=>el.querySelector(q),sahne=$('.sahne'),svg=Y.svg('svg',{role:'img'});sahne.append(svg);
 let T=null,tur=0,d=1,c=0,adet=1,mesgul=false,deneme=0,sonuc=false,denendi=false,tamam=false,akan=0,yer=null,servis=0,onceki='',G=null,P={};
 const ters=()=>T.tip!=='ileri',A=()=>T.tip==='surahi'?adet:T.a,B=()=>T.tip==='bardak'?adet:T.b;

 /* ---- çizim ---- */
 function olcu(){
  const W=sahne.clientWidth,H=sahne.clientHeight,f=Math.max(14,Math.min(32,H*.046)),taban=H-Math.max(12,H*.07),sol=f*2.3,sag=f*3;
  const js=T.tip==='surahi'?EN_SURAHI:T.a,bs=T.tip==='bardak'?EN_BARDAK:T.b,yan=H<330; // yan: basık sahnede sürahiler solda, iki sıra
  const L=yan?(taban-6)/3.12:(taban-8)/4.36,js1=yan?Math.ceil(js/2):js,sutun=yan?js1+bs:Math.max(js,bs);
  const cw=Math.min((W-sol-sag-8)/sutun,L*1.15),w=Math.min(cw*.72,L*.8);
  const jx=yan?6+cw*.42:(W-js*cw)/2+cw/2,bas=yan?(W+js1*cw-bs*cw+sol-sag)/2:(W-bs*cw+sol-sag)/2,bx=Math.max(yan?js1*cw+8+sol:sol,bas)+cw/2;
  const raf=8+L;
  return{W,H,f,taban,L,w,cw,yan,js,bs,bx:i=>bx+i*cw,raf,ust:taban-3.08*L,ustJ:yan?taban-2.08*L:raf,
   surahi:i=>yan?[jx+(i%js1)*cw,taban-(i<js1?0:1.42*L)]:[jx+i*cw,raf],y:v=>taban-v*L,sonX:bx+(B()-1)*cw+w/2}}
 const metin=(x,y,b,t,o='')=>`<text x="${x}" y="${y}" font-size="${b}" ${o}>${t}</text>`;
 function etiket(x,y,f){ // çizginin değeri: ancak "Doldur"dan sonra ya da siparişte verildiyse
  if(!(ters()||denendi))return`<path d="M${x+f*.45} ${y-f*.2}l${f*.4} ${-f*.42}l${f*.4} ${f*.42}zM${x+f*.45} ${y+f*.2}l${f*.4} ${f*.42}l${f*.4} ${-f*.42}z" fill="#fff"/>`;
  return c%d?metin(x+f*.8,y-f*.2,f,c,'text-anchor="middle" fill="#fff"')+`<path d="M${x+f*.15} ${y}h${f*1.3}" stroke="#fff" stroke-width="2"/>`+metin(x+f*.8,y+f*.92,f,d,'text-anchor="middle" fill="#fff"')+metin(x+f*1.65,y+f*.35,f,'L','fill="#fff"')
   :metin(x+f*1.2,y+f*.35,f,c/d+' L','text-anchor="middle" fill="#fff"')}
 function ciz(){
  if(!T||sahne.clientHeight<40)return;G=olcu();const{W,H,f,taban,L,w,y}=G,renk=SERBET[tur%2],k=Math.max(2,L*.03);
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('aria-label',`${A()} sürahi, ${B()} bardak`);
  const govde=(x,h,r)=>`M${x-w/2-k/2} ${-h}V${-r}q0 ${r+k/2} ${r} ${r+k/2}h${w+k-2*r}q${r} 0 ${r} ${-r-k/2}V${-h}`;
  const id='sv-'+s.id,parlak=b=>`<rect x="${-w*.36}" y="${-b*.95}" width="${w*.09}" height="${b*.88}" rx="${w*.045}" fill="#fff" fill-opacity=".45"/>`;
  let h=`<defs><linearGradient id="${id}"><stop offset="0" stop-color="${renk[2]}"/><stop offset=".3" stop-color="${renk[1]}"/><stop offset=".6" stop-color="${renk[0]}"/><stop offset="1" stop-color="${renk[2]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="#9db08d"/><image href="${G_.serbetci}" y="${G.yan?0:G.raf}" width="${W}" height="${H-(G.yan?0:G.raf)}" preserveAspectRatio="xMidYMax slice"/>`;
  if(!G.yan){ // rafta yer varsa şerbetçi sağda, meyve kâsesi solda
   const yan=(W-G.js*G.cw)/2-w*.3,u=Math.min(G.raf-4,yan*.94),m=Math.min(L*.62,yan*.6);
   if(u>L*.5)h+=resim('usta'+takim(s.renk),W-u*1.08,G.raf-u*.95,u,u*.965)+resim(tur%2?'limon':'kiraz',yan/2-m/2,G.raf-m*.86,m,m*.88);
   h+=resim('raf',-W*.02,G.raf+k/2,W*1.04,L*.12)}
  h+=resim('raf',-W*.02,taban+k/2,W*1.04,(H-taban)*1.25);
  /* bardaklar, çentikler */
  let ic='',cen='',lit='';
  for(let i=0;i<B();i++){const x=G.bx(i);
   ic+=`<g transform="translate(${x} ${taban})"><rect x="${-w/2}" y="${-3.08*L}" width="${w}" height="${3.08*L}" fill="#fdfefb" fill-opacity=".9"/><rect class="sivi" x="${-w/2}" width="${w}" fill="url(#${id})"/><rect class="yuz" x="${-w/2}" width="${w}" height="${k}" fill="${renk[1]}"/><path d="${govde(0,3.08*L,w*.08)}" fill="none" stroke="#5f8a86" stroke-width="${k}"/>${parlak(3.08*L)}</g>`;
   for(let j=1;j<=EN_LITRE*d;j++)j%d?cen+=`M${x-w/2} ${y(j/d)}h${w*.36}`:lit+=`M${x-w/2} ${y(j/d)}h${w}`}
  const x0=G.bx(0)-w/2;
  h+=`<g class="tepsi">${resim('tepsi',x0-w*.75,taban-L*.12,G.sonX-x0+w*1.5,Math.max(12,L*.24),' class="tabla"')}${ic}
   <path d="${cen}" stroke="#fffaf0" stroke-opacity=".75" stroke-width="${Math.max(3,k*1.5)}"/><path d="${lit}" stroke="#fffaf0" stroke-opacity=".75" stroke-width="${k*1.9}"/><path d="${cen}" stroke="#1d2f27" stroke-opacity=".72" stroke-width="${Math.max(1.4,k*.6)}"/><path d="${lit}" stroke="#1d2f27" stroke-width="${k}" stroke-dasharray="${w*.16} ${w*.05}"/></g>`;
  h+='<g class="cetvel">';for(let v=1;v<=EN_LITRE;v++)h+=metin(x0-f*.45,y(v)+f*.35,f,v+' L','text-anchor="end" fill="#1d2f27" stroke="#fffaf0" stroke-width="'+f*.32+'" stroke-linejoin="round" paint-order="stroke"');
  /* çizgi ve tutacağı */
  const cy=y(c/d),deger=ters()||denendi,bh=deger&&c%d?f*2.3:f*1.6,bw=deger?f*2.6:f*1.7,by=Math.max(bh/2+2,Math.min(H-bh/2-2,cy)),tx=G.sonX+f*.45;
  h+=`<path d="M${x0-f*.3} ${cy}H${tx+4}" stroke="#fffaf0" stroke-width="${k*2.6}"/><path d="M${x0-f*.3} ${cy}H${tx+4}" stroke="${s.renk}" stroke-width="${k*1.5}"/><rect x="${tx}" y="${by-bh/2}" width="${bw}" height="${bh}" rx="${f*.35}" fill="${s.renk}" stroke="#fffaf0" stroke-width="2"/>${etiket(tx,by,f)}</g>`;
  /* sürahiler: alttan musluklu, eğilmeden dökülür; seviye her an okunur */
  h+=`<rect class="akis" width="${Math.max(3,w*.12)}" rx="2" fill="${renk[0]}"/>`;
  for(let i=0;i<A();i++)h+=`<g class="surahi"><path d="M${w/2+k/2} ${-L*.82}h${w*.1}q${w*.12} 0 ${w*.12} ${w*.14}V${-L*.35}q0 ${w*.14} ${-w*.12} ${w*.14}h${-w*.1}" fill="none" stroke="#a8622e" stroke-width="${k*2}" stroke-linecap="round"/><rect x="${-w/2}" y="${-L}" width="${w}" height="${L}" fill="#fdfefb" fill-opacity=".9"/><rect class="sivi" x="${-w/2}" width="${w}" fill="url(#${id})"/>${parlak(L)}<path d="${govde(0,L+2,w*.12)}" fill="none" stroke="#a8622e" stroke-width="${k*1.3}"/><rect x="${-w*.09}" y="${k/2}" width="${w*.18}" height="${L*.09}" rx="2" fill="#a8622e"/></g>`;
  svg.innerHTML=h;const hep=q=>[...svg.querySelectorAll(q)];
  P={bar:hep('.tepsi .sivi'),yuz:hep('.tepsi .yuz'),sur:hep('.surahi'),surS:hep('.surahi .sivi'),akis:svg.querySelector('.akis'),tepsi:svg.querySelector('.tepsi'),tabla:svg.querySelector('.tabla'),cetvel:svg.querySelector('.cetvel')};
  seviye()}
 /* akan: dökülen toplam birim; yer: {j,x,y,g,ak} o an taşınan sürahi */
 function seviye(){
  const{L,taban}=G;
  P.bar.forEach((e,i)=>{const h=(sonuc||mesgul)&&c?Math.max(0,Math.min(c,akan-i*c))/d*L:0;e.setAttribute('y',-h);e.setAttribute('height',h);P.yuz[i].setAttribute('y',-h);P.yuz[i].style.display=h>1?'':'none'});
  P.sur.forEach((e,i)=>{const h=Math.max(0,Math.min(d,(i+1)*d-akan))/d*L,q=yer&&yer.j===i?[yer.x,yer.y]:G.surahi(i);P.surS[i].setAttribute('y',-h);P.surS[i].setAttribute('height',h);e.setAttribute('transform',`translate(${q[0]} ${q[1]})`)});
  if(yer&&yer.ak){const u=yer.y+L*.09,yz=taban-Math.max(0,Math.min(c,akan-yer.g*c))/d*L;P.akis.setAttribute('x',yer.x-P.akis.getAttribute('width')/2);P.akis.setAttribute('y',u);P.akis.setAttribute('height',Math.max(0,yz-u))}
  P.akis.style.display=yer&&yer.ak?'':'none';
  P.tepsi.setAttribute('transform',`translate(${servis*G.W} 0)`);P.tabla.style.display=P.cetvel.style.display='';if(tamam)P.cetvel.style.display='none';else P.tabla.style.display='none'}
 function yaz(){$('.bol b').textContent=d;$('.adet b').textContent=adet;el.classList.toggle('mesgul',mesgul)}

 /* ---- hamleler (oyuncu, bilgisayar ve rehber aynı işlevleri kullanır) ---- */
 function degis(fn){if(mesgul||tamam||!T)return;const eski=[d,c,adet].join();fn();if([d,c,adet].join()!==eski){sonuc=denendi=false;akan=0}yaz();ciz()}
 const sinir=(x,a,b)=>Math.max(a,Math.min(b,x));
 const bol=y=>degis(()=>{if(ters())return;const v=c/d;d=sinir(y,1,EN_PAYDA);c=sinir(Math.round(v*d),v?1:0,EN_LITRE*d)});
 const cizgi=y=>degis(()=>{if(!ters())c=sinir(y,0,EN_LITRE*d)});
 const say=y=>degis(()=>{adet=sinir(y,1,T.tip==='surahi'?EN_SURAHI:EN_BARDAK)});

 async function dok(ms){ // sürahiler sırayla akar, bardaklar sırayla çizgiye kadar dolar
  const top=Math.min(A()*d,B()*c),par=[];
  for(let u=0;u<top;){const j=Math.floor(u/d),g=Math.floor(u/c),v=Math.min(top,(j+1)*d,(g+1)*c);par.push({j,g,u,v});u=v}
  const tas=Math.min(150,ms*.4/par.length),dk=ms-tas*par.length;let b=0;for(const p of par){p.t0=b;p.t1=b+tas;b=p.t2=b+tas+dk*(p.v-p.u)/top}
  await s.oynat(ms,t=>{const z=t*ms,i=Math.max(0,par.findIndex(p=>z<=p.t2+1e-6)),p=par[i],o=par[i-1],x=G.bx(p.g),yy=G.ustJ;
   if(z<p.t1){const m=(z-p.t0)/tas,q=o&&o.j===p.j?[G.bx(o.g),yy]:G.surahi(p.j);yer={j:p.j,g:p.g,x:q[0]+(x-q[0])*m,y:q[1]+(yy-q[1])*m,ak:false};akan=p.u}
   else{yer={j:p.j,g:p.g,x,y:yy,ak:true};akan=p.u+(p.v-p.u)*(z-p.t1)/(p.t2-p.t1)}
   if(t>=1){akan=top;yer=null}seviye()})}

 function acikla(a,b){ // görünen sonucun sayı cümlesi
  const ver=a*d,al=b*c,cz=kes(c,d);
  if(al<ver){const giden=al%d?Y.kesir(al,d):(d>1&&c%d?Y.kesir(al,d)+' = ':'')+n(al/d);
   return[`${n(b)} bardak × ${cz} L = ${giden} sürahi gitti, ${karma(ver-al,d)} sürahi arttı.`,'şerbet arttı']}
  const dolu=Math.floor(ver/c),eksik=ver%c?1:0,bos=b-dolu-eksik;
  const kalan=[eksik&&`${n(1)} bardak eksik`,bos&&`${n(bos)} bardak boş`].filter(Boolean).join(', ')+' kaldı';
  return[`Çizgi ${cz} L: ${dolu?`${n(dolu)} bardak doldu, `:''}${kalan}.`,'bardaklar eksik kaldı']}
 function esitlik(a,b){const f=[[a,b],[c,d],sade(a,b)].map(x=>x.join('/')).filter((x,i,t)=>t.indexOf(x)===i);
  return`${n(`${a} ÷ ${b}`)} = ${f.map(x=>kes(...x.split('/').map(Number))).join(' = ')}`}

 async function doldur(){
  if(mesgul||tamam||!T)return;
  if(!c)return s.soyle('Önce çizgiyi bir çentiğe koy.');
  if(sonuc)return s.soyle(ters()?'Önce sayıyı değiştir.':'Önce çizgiyi değiştir.');
  const a=A(),b=B(),dogru=a*d===b*c;mesgul=true;denendi=true;akan=0;deneme++;yaz();ciz();s.soyle('Sürahiler akıyor.');
  await dok(2200);
  if(!dogru){const[m,kisa]=acikla(a,b);s.soyle(m,'kotu');s.hata(ters()?`${a} sürahi, ${b} bardak denedi, ${kisa}`:`${a} ÷ ${b} için ${c%d?c+'/'+d:c/d} L, ${kisa}`);
   sonuc=true;await s.bekle(1200);mesgul=false;yaz();return} // sonuç, oyuncu yeni bir şey deneyene kadar ekranda kalır
  onceki=esitlik(a,b);s.soyle(`${onceki}${deneme===1?' · tek seferde':''}`,'iyi');tamam=true;sonuc=true;
  await s.oynat(deneme===1?800:2500,t=>{servis=t*t;s.ilerle(t);seviye()});
  mesgul=false;yaz();s.bitti()}

 const bas=(q,fn)=>s.bas($(q),fn);
 bas('.bol .az',()=>bol(d-1));bas('.bol .cok',()=>bol(d+1));bas('.cizgi .az',()=>cizgi(c-1));bas('.cizgi .cok',()=>cizgi(c+1));
 bas('.adet .az',()=>say(adet-1));bas('.adet .cok',()=>say(adet+1));bas('.git',doldur);
 const tut=v=>{const r=svg.getBoundingClientRect();cizgi(Math.round((G.taban-(v.clientY-r.top))/G.L*d))};
 s.surukle(sahne,{bas(v){if(!G||mesgul||ters())return false;const r=svg.getBoundingClientRect(),x=v.clientX-r.left,y=v.clientY-r.top;if(y<G.ust-16||x<G.bx(0)-G.w/2-G.f*2.4)return false;tut(v)},tasi:tut});

 new ResizeObserver(()=>ciz()).observe(sahne);
 const k={
  basla(t,i){T=t;tur=i;d=t.q||1;c=t.p||0;adet=1;mesgul=sonuc=denendi=tamam=false;deneme=akan=servis=0;yer=null;
   $('.gorev').innerHTML=t.tip==='ileri'?`${n(t.a)} sürahi, ${n(t.b)} bardak. Eşit doldur, hiç artmasın.`
    :t.tip==='surahi'?`${n(t.b)} bardak, her birine ${Y.kesir(t.p,t.q)} L. Kaç sürahi?`:`${n(t.a)} sürahi, her bardağa ${Y.kesir(t.p,t.q)} L. Kaç bardak?`;
   el.classList.toggle('ters',ters());$('.adet small').textContent=t.tip==='bardak'?'bardak':'sürahi';
   s.soyle(onceki?`Önceki masa: ${onceki}`:ters()?'Sayıyı seç, doldur.':'Parçala, çizgiyi koy, doldur.');yaz();ciz()},
  boyut:ciz,bol,cizgi,say,doldur,
  get durum(){return{d,c,adet,mesgul,tamam,sonuc,deneme}},
  esit:()=>tamam||!!T&&c*T.b===T.a*d,
  async serbest(){while(mesgul)await s.bekle(100)},
  async kurCizgi(p,q){await k.serbest();if(tamam)return;bol(q);cizgi(p)},
  async bot(t){
   const git=async(oku,hedef,fn)=>{while(oku()!==hedef){fn(oku()+Math.sign(hedef-oku()));await s.bekle(230)}};
   await s.dusun(8300);
   for(let yanlis=s.yanilir();;yanlis=false){
    if(ters()){const x=cozum(t);let y=x;if(yanlis){y=t.tip==='surahi'?Math.min(EN_SURAHI,t.b):t.a;if(y===x)y=x>1?x-1:x+1} // payı ya da paydayı hesaba katmaz
     await s.dusun(5800);await git(()=>adet,y,say)}
    else{let p=t.a,q=t.b;if(yanlis){const tersi=t.b/t.a<=EN_LITRE&&t.a>1&&Math.random()<.5;[p,q]=tersi?[t.b,t.a]:[1,t.b]} // b/a kurar ya da 1/b'de bırakır
     await git(()=>d,q,bol);await s.dusun(5800);await git(()=>c,p,cizgi)}
    await s.bekle(500);await doldur();if(tamam)return;await s.dusun(4500)}}};
 return k}

window.OYUN={id:'serbet',geri:'../atolye.html?sinif=6',kapak:'../assets/activities/serbetci-yarisi.webp?v=20261225',ad:'Şerbetçi Yarışı',alt:'6. sınıf · MAT.6.1.6',
 slogan:'Şerbeti bardaklara eşit paylaştır, sürahide hiç kalmasın. İlk seferde bilen hızlanır.',
 nasil:['Her sürahi 1 litre. Litreyi kaç eş parçaya böleceğini seç.','Çizgiyi bir çentiğe koy, Doldur\'a bas.','Şerbet artarsa çizgi alçak, bardak eksik kalırsa yüksektir.'],
 tas:r=>`<svg viewBox="-.5 -1 1 1">${resim('garson'+takim(r),-.41,-1,.82,1)}</svg>`,
 turlar,kur,
 ogretmen:{kazanim:'Kesir ve bölme işlemi arasındaki ilişkiye yönelik tümevarımsal akıl yürütebilme.',
  matematik:'a litre b bardağa paylaşılınca her birine a/b litre düşer: a ÷ b = a/b. Zor düzeyde ilişki tersinden sorulur.',
  yanilgi:'Kesri ters kurmak (3 ÷ 4 için 4/3) ya da 1/4 değerinde kalmak.',
  soru:'5 sürahi 8 bardağa paylaşılsaydı çizgi nerede olurdu?'},
 rehber:{tur:{tip:'ileri',a:3,b:4},adimlar:[
  {t:'3 sürahi var, her biri 1 litre. 4 bardağa eşit paylaştır.',el:'.cetvel'},
  {t:'1 litreyi 4 eş parçaya böl: "eş parça" yanındaki + düğmesi.',el:'.cetvel',kontrol:k=>k.durum.tamam||k.durum.d%4===0,atla:async k=>{await k.serbest();k.bol(4)}},
  {t:'Her sürahiden bir bardağa 1 parça düşer. 3 sürahi var: çizgiyi 3. çentiğe koy.',el:'.cetvel',kontrol:k=>k.esit(),atla:k=>k.kurCizgi(3,4)},
  {t:'Şimdi doldur.',el:'.git',kontrol:k=>k.durum.tamam,atla:async k=>{await k.kurCizgi(3,4);await k.doldur()}},
  {t:'3 ÷ 4 = 3/4. Hiç artmadı.',el:'.soz'}]}};
})();

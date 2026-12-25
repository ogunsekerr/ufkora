/* UFKORA yarış kabuğu. Oyun dosyası window.OYUN'u tanımlar, kabuk iki tarafı yarıştırır.
   Matematik oyunun içindedir; kabuk yalnız düzen, zaman, bilgisayar rakip, rehber ve sonuç ekranını yönetir. */
(()=>{
const $=(q,k=document)=>k.querySelector(q), O=window.OYUN, Q=new URLSearchParams(location.search);
const HIZ=Math.max(.2,+Q.get('hiz')||1), AZ=matchMedia('(prefers-reduced-motion: reduce)').matches;
const kacir=x=>x.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),RAKIP=['Pusula','Kıvılcım','Şimşek'];
const ayar={mod:'iki',seviye:0,bot:1,uzun:5,ses:true,adlar:['Kırmızı takım','Mavi takım'],tohum:+Q.get('tohum')||1+Math.floor(Math.random()*9999)};
let kosu=null; // {jeton, turlar, taraflar}
/* oyun saati: duraklatınca durur */
let saat=0,son=performance.now(),durdu=false;const isler=new Set();
(function vur(n){const d=Math.min(100,Math.max(0,n-son));son=n;if(!durdu)saat+=d*HIZ;for(const f of [...isler])f(saat);requestAnimationFrame(vur)})(son);
const rng=t=>()=>{t|=0;t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const Y=window.Y={rng,az:AZ,
 tam:(r,a,b)=>a+Math.floor(r()*(b-a+1)), sec:(r,d)=>d[Math.floor(r()*d.length)],
 karistir(r,d){d=[...d];for(let i=d.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d},
 obeb:(a,b)=>b?Y.obeb(b,a%b):a, say:(x,d=1)=>String(Math.round(x*10**d)/10**d).replace('.',','),
 kesir:(p,q)=>`<span class="n" style="display:inline-flex;flex-direction:column;text-align:center;line-height:1.02;vertical-align:middle;margin:0 .15em"><span style="border-bottom:2px solid currentColor;padding:0 .15em">${p}</span><span>${q}</span></span>`,
 svg(ad,o={},ic){const e=document.createElementNS('http://www.w3.org/2000/svg',ad);for(const k in o)e.setAttribute(k,o[k]);if(ic!=null)e.innerHTML=ic;return e}};
/* kısa sesler: başlangıç, doğru, yanlış, varış */
let sesK=null;function cal(notalar,ms=110){if(!ayar.ses||HIZ>1)return;try{sesK=sesK||new AudioContext();sesK.resume();notalar.forEach((f,i)=>{const o=sesK.createOscillator(),g=sesK.createGain(),b=sesK.currentTime+i*ms/1000;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,b);g.gain.exponentialRampToValueAtTime(.001,b+ms/1000*1.5);o.connect(g).connect(sesK.destination);o.start(b);o.stop(b+ms/1000*1.6)})}catch(_){}}
function taraf(id,bot){
 const el=$('#'+id),s={id,bot,el:$('.oyun',el),renk:id==='sol'?'#c8452f':'#1f6fb5',acik:id==='sol'?'#f7ddd2':'#d6e6f3',ad:bot?RAKIP[ayar.bot]:ayar.adlar[id==='sol'?0:1],
  tur:0,oran:0,hatalar:0,kayit:[],sure:0,bitmis:false,kilit:true};
 const jeton=kosu.jeton,canli=()=>kosu&&kosu.jeton===jeton&&!s.bitmis;
 const uygun=()=>canli()&&!durdu&&!s.kilit&&!s.bot;
 s.canli=canli;s.uygun=uygun;
 /* çoklu dokunma: click yalnız ilk parmakta çalışır, bu yüzden pointerdown */
 s.bas=(e,fn)=>{e.addEventListener('pointerdown',v=>{if(v.button>0||e.disabled||!uygun())return;v.preventDefault();e.classList.add('basili');fn(v)});
  for(const t of ['pointerup','pointercancel','pointerleave'])e.addEventListener(t,()=>e.classList.remove('basili'));
  e.addEventListener('keydown',v=>{if((v.key==='Enter'||v.key===' ')&&!v.repeat&&!e.disabled&&uygun()){v.preventDefault();fn(v)}});return e};
 s.surukle=(e,{bas,tasi,birak})=>{let kim=null;e.addEventListener('pointerdown',v=>{if(kim!==null||v.button>0||!uygun())return;v.preventDefault();if(bas&&bas(v)===false)return;kim=v.pointerId;try{e.setPointerCapture(kim)}catch(_){}});
  e.addEventListener('pointermove',v=>{if(v.pointerId===kim&&uygun())tasi&&tasi(v)});
  const son=v=>{if(v.pointerId!==kim)return;kim=null;if(canli())birak&&birak(v,v.type==='pointercancel')};e.addEventListener('pointerup',son);e.addEventListener('pointercancel',son);return e};
 s.oynat=(ms,fn)=>new Promise(r=>{const b=saat;const f=n=>{if(!canli()){isler.delete(f);return}const t=ms<=0?1:Math.min(1,(n-b)/ms);fn(t);if(t>=1){isler.delete(f);r()}};isler.add(f)});
 s.bekle=ms=>s.oynat(ms,()=>{});
 s.dusun=(a,b)=>s.bekle((a+Math.random()*((b??a*1.6)-a))*[1.9,1.2,.7][ayar.bot]);
 s.yanilir=()=>Math.random()<[.5,.28,.08][ayar.bot];
 s.soyle=(h,t='')=>{if(t&&!bot)cal(t==='iyi'?[523,784]:[220,175]);const k=$('.soz',el);k.className='soz '+t;k.innerHTML=`<span>${h}</span>`};
 s.ilerle=p=>{s.oran=Math.max(0,Math.min(1,p));pistCiz(s)};
 s.hata=n=>{s.hatalar++;if(n)s.kayit.push(`Tur ${s.tur+1}: ${n}`)};
 s.perde=(h)=>{const p=$('.perde',el);p.classList.toggle('acik',!!h);if(h)p.innerHTML=`<div>${h}</div>`};
 $('.ad',el).textContent=s.ad;el.classList.toggle('bot',bot);s.perde('');s.soyle('Hazır ol!');
 return s}
function pistCiz(s){const t=$(`.serit.${s.id} .tas`);if(!t||!kosu)return;const p=Math.min(1,(s.tur+s.oran)/kosu.turlar.length),w=t.parentElement.clientWidth;t.style.transform=`translateX(${w*p}px)`;t.classList.toggle('ters',p>.7)}
async function kostur(s){
 for(;s.tur<kosu.turlar.length;){
  const t=kosu.turlar[s.tur];s.oran=0;pistCiz(s);$('.tur',$('#'+s.id)).textContent=`${s.tur+1} / ${kosu.turlar.length}`;
  const bitti=new Promise(r=>{s.bitti=r});s.kilit=false;s.k.basla(t,s.tur);if(s.bot)s.k.bot(t,ayar.bot,s.tur);
  await bitti;s.kilit=true;s.ilerle(1);await s.bekle(700);if(kosu.deneme)return;s.tur++;s.oran=0}
 s.sure=saat-kosu.bas;s.bitmis=true;pistCiz(s);
 const ilk=!kosu.kazanan;if(ilk){kosu.kazanan=s;cal([523,659,784,1047],140)}
 if(kosu.taraflar.every(x=>x.bitmis))return setTimeout(sonuc,ilk?0:900);
 s.perde(`<h2>${ilk?'İlk varan!':'Vardın!'}</h2><p>${sureYaz(s.sure)}</p><p>Diğer taraf yarışı tamamlayabilir.</p><button class="gec">Sonuçlara geç</button>`);
 const g=$('.perde .gec',$('#'+s.id));g.addEventListener('click',sonuc)}
const sureYaz=ms=>{const x=Math.round(ms/1000);return x<60?`${x} sn`:`${Math.floor(x/60)} dk ${x%60} sn`};
function kurAlan(deneme){
 const jeton={};kosu={jeton,deneme,turlar:deneme?[O.rehber.tur]:O.turlar(rng(ayar.tohum*31+ayar.seviye),ayar.seviye).filter((_,i)=>ayar.uzun===5||[0,1,4].includes(i)),kazanan:null,taraflar:[]};
 window.__kosu=kosu;isler.clear();durdu=false;$('#durdur').textContent='Duraklat';
 document.body.classList.toggle('deneme',!!deneme);document.body.classList.toggle('botlu',ayar.mod==='bot'&&!deneme);
 $('#pist').innerHTML=['sol','sag'].map(i=>`<div class="serit ${i}"><div class="yol">${kosu.turlar.map(()=>'<i></i>').join('')}</div><div class="tas">${O.tas?O.tas(i==='sol'?'#c8452f':'#1f6fb5'):`<b style="background:var(--${i})">${i==='sol'?'K':'M'}</b>`}<span></span></div></div>`).join('')+'<div class="bayrak"></div>';
 for(const id of deneme?['sol']:['sol','sag']){const s=taraf(id,id==='sag'&&ayar.mod==='bot');s.el.innerHTML='';kosu.taraflar.push(s);$(`.serit.${id} .tas>span`).textContent=s.ad;s.k=O.kur(s.el,s)}
}
async function yarisBaslat(){kapat();rehberKapat();kurAlan(false);const j=kosu.jeton,c=$('#sayac');c.classList.add('acik');
 for(const x of ['3','2','1','Başla!']){cal([x.length>1?784:440],x.length>1?260:130);c.textContent=x;c.style.fontSize=x.length>1?'min(18vw,150px)':'';await new Promise(r=>setTimeout(r,(x.length>1?500:700)/HIZ));if(!kosu||kosu.jeton!==j)return}
 c.classList.remove('acik');kosu.bas=saat;kosu.taraflar.forEach(kostur)}
function kapat(){document.querySelectorAll('.ekran').forEach(e=>e.classList.remove('acik'));$('#sayac').classList.remove('acik')}
function ekran(h){kapat();const e=$('#ekran');e.innerHTML=`<div class="ic">${h}</div>`;e.classList.add('acik');e.scrollTop=0;return e}
function giris(){kosu=null;isler.clear();rehberKapat();document.body.classList.remove('deneme');
 const e=ekran(`<div class="iki"><div><h2>${O.ad}</h2><p>${O.slogan}</p>
 <div class="grup"><span>Rakip</span><div class="sira"><button data-a="mod" data-v="iki">İki takım yan yana</button><button data-a="mod" data-v="bot">Bilgisayara karşı</button></div></div>
 <div class="grup" id="botg"><span>Bilgisayarın yarışçısı</span><div class="sira">${RAKIP.map((x,i)=>`<button data-a="bot" data-v="${i}">${x}: ${['sakin','dengeli','hızlı'][i]}</button>`).join('')}</div></div>
 <div class="grup"><span>Takım adları (istersen değiştir)</span><div class="sira"><input id="ad0" maxlength="14" aria-label="Kırmızı takımın adı"><input id="ad1" maxlength="14" aria-label="Mavi takımın adı"></div></div>
 <div class="grup"><span>Zorluk</span><div class="sira"><button data-a="seviye" data-v="0">Kolay</button><button data-a="seviye" data-v="1">Orta</button><button data-a="seviye" data-v="2">Zor</button></div></div>
 <div class="grup"><span>Yarış uzunluğu</span><div class="sira"><button data-a="uzun" data-v="3">3 tur</button><button data-a="uzun" data-v="5">5 tur</button></div></div>
 <div class="grup sira"><button class="basla">Yarışı başlat</button><button id="gReh">Önce dene (rehber)</button><button id="gNas">Nasıl oynanır</button><button id="gOgr">Öğretmen kartı</button></div>
 <p><a href="${O.geri}">Sınıf atölyesine dön</a></p></div><img src="${O.kapak}" alt=""></div>`);
 [0,1].forEach(i=>{const g=$('#ad'+i);g.value=ayar.adlar[i];g.oninput=()=>{ayar.adlar[i]=g.value.trim()||['Kırmızı takım','Mavi takım'][i]}});
 const boya=()=>{e.querySelectorAll('[data-a]').forEach(b=>{const x=String(ayar[b.dataset.a])===b.dataset.v;b.classList.toggle('secili',x);b.setAttribute('aria-pressed',x)});$('#botg').style.display=ayar.mod==='bot'?'':'none';$('#ad1').style.display=ayar.mod==='bot'?'none':''};
 e.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const v=b.dataset.v;ayar[b.dataset.a]=b.dataset.a==='mod'?v:+v;boya()});boya();
 $('.basla',e).onclick=yarisBaslat;$('#gReh').onclick=rehber;$('#gNas').onclick=()=>bilgi(giris);$('#gOgr').onclick=()=>kart(giris)}
function bilgi(geri){const e=ekran(`<h2>Nasıl oynanır</h2><ol>${O.nasil.map(x=>`<li>${x}</li>`).join('')}</ol><button class="geri">Geri dön</button>`);$('.geri',e).onclick=geri}
function kart(geri){const g=O.ogretmen,e=ekran(`<h2>Öğretmen kartı</h2><p><b>${O.alt}</b><br>${g.kazanim}</p><p><b>Hamledeki matematik:</b> ${g.matematik}</p><p><b>Beklenen yanılgı:</b> ${g.yanilgi}</p><p><b>Yarıştan sonra sor:</b> ${g.soru}</p><button class="geri">Geri dön</button>`);$('.geri',e).onclick=geri}
function sonuc(){if(!kosu)return;const k=kosu,[a,b]=k.taraflar,w=k.kazanan;durdu=false;kosu={jeton:{},turlar:k.turlar,taraflar:[]};
 const sat=s=>`<tr><th>${kacir(s.ad)}</th><td class="n">${s.bitmis?sureYaz(s.sure):`${s.tur} / ${k.turlar.length} tur`}</td><td class="n">${s.hatalar}</td><td>${s.kayit.slice(0,3).join('<br>')||(s.bitmis?'Hatasız gitti':'Yarış bitmeden durdu')}</td></tr>`;
 const e=ekran(`<h2>${kacir(w.ad)} kazandı!</h2><div class="kaydir"><table><tr><th></th><th>Süre</th><th>Düzeltme</th><th>Yolda ne oldu?</th></tr>${sat(a)}${sat(b)}</table></div>
 <p><b>Şimdi konuşun:</b> ${O.ogretmen.soru}</p><div class="sira"><button class="basla">Rövanş, yeni sayılar</button><button id="sAyni">Aynı sayılarla</button><button id="sGir">Ayarlar</button></div><p><a href="${O.geri}">Sınıf atölyesine dön</a></p>`);
 $('.basla',e).onclick=()=>{ayar.tohum++;yarisBaslat()};$('#sAyni').onclick=yarisBaslat;$('#sGir').onclick=giris}
/* rehber: sol tarafta tek kişilik deneme; her adım atlanabilir */
let rz=null;function rehberKapat(){clearInterval(rz);rz=null;$('#rehber')?.remove();document.querySelectorAll('.isaret').forEach(x=>x.classList.remove('isaret'))}
function rehber(){kapat();rehberKapat();kurAlan(true);kosu.bas=saat;const s=kosu.taraflar[0];s.ad='Deneme';$('#sol .ad').textContent='Deneme';kostur(s);
 const A=O.rehber.adimlar,b=document.createElement('div');b.id='rehber';b.setAttribute('role','dialog');document.body.append(b);let i=0;
 const goster=()=>{clearInterval(rz);document.querySelectorAll('.isaret').forEach(x=>x.classList.remove('isaret'));if(i>=A.length){rehberKapat();return giris()}
  const a=A[i],son=i===A.length-1,h=a.el&&s.el.querySelector(a.el);h&&h.classList&&h.classList.add('isaret');
  b.innerHTML=`<b>${i+1} / ${A.length}</b><p>${a.t}</p><div class="sira">${a.kontrol?'<b>Hamle sende</b>':`<button class="ileri">${son?'Yarışa geç':'Devam'}</button>`}${son?'':'<button class="atla">Atla</button>'}<button class="kap">Rehberi kapat</button></div>`;
  const yer=()=>{const w=b.offsetWidth,H=b.offsetHeight;let L=innerWidth-w-12,T=70;if(h){const r=h.getBoundingClientRect();const st=[[r.right+14,r.top],[r.left-w-14,r.top],[r.left+r.width/2-w/2,r.top-H-14],[r.left+r.width/2-w/2,r.bottom+14]].find(([x,y])=>x>=8&&x+w<=innerWidth-8&&y>=56&&y+H<=innerHeight-8);if(st)[L,T]=st}b.style.left=L+'px';b.style.top=T+'px'};yer();
  const ileri=()=>{i++;goster()};b.querySelector('.ileri')?.addEventListener('click',ileri);b.querySelector('.kap').onclick=giris;
  b.querySelector('.atla')?.addEventListener('click',async()=>{clearInterval(rz);if(a.atla)await a.atla(s.k);ileri()});
  if(a.kontrol)rz=setInterval(()=>{if(a.kontrol(s.k)){clearInterval(rz);setTimeout(ileri,600)}},150)};goster()}
$('.ust h1').textContent=O.ad;
$('#durdur').onclick=()=>{if(!kosu||!kosu.taraflar.length)return;durdu=!durdu;$('#durdur').textContent=durdu?'Devam et':'Duraklat'};
$('#tamEkran').onclick=()=>{try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch(()=>{})}catch(_){}};
$('#ses').onclick=()=>{ayar.ses=!ayar.ses;$('#ses').textContent=ayar.ses?'Ses açık':'Ses kapalı'};$('#cik').onclick=giris;document.body.classList.add('o-'+O.id);addEventListener('resize',()=>kosu&&kosu.taraflar.forEach(s=>{pistCiz(s);s.k.boyut&&s.k.boyut()}));
addEventListener('contextmenu',e=>e.preventDefault());Y.ayar=ayar;Y.basla=yarisBaslat;Y.giris=giris;Y.rehber=rehber;giris();
})();

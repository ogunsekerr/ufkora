/* Rüzgâr Torbaları: içeriği gizli torbalardan iadeli çekiş. Hangi torbaya güvenileceğine çetele ile karar verilir. */
(()=>{
const G=Object.fromEntries('koy yeldK yeldM yelsK yelsM fener iskele torba duba'.split(' ').map(n=>[n,`../assets/oyun/yaris/${n}.webp?v=20261225`]));
for(const u of Object.values(G))new Image().src=u; // gizli pozlar da baştan yüklensin
const KARE=8,KAPI=5,DOLUM=3,SEKIL=['Üçgen','Daire','Kare'];
const SURE={liman:450,limanAdet:4,cek:700,durgun:900,dolum:1200,otomatik:250,acilis:2600};
/* her torbada 10 top var; sayılar rüzgâr toplarıdır */
const TORBA=[
 [[2,5,9],[1,5,8],[2,4,8],[1,4,9],[2,5,8]],
 [[4,6,8],[3,6,8],[3,6,9],[4,5,8],[4,6,9]],
 [[3,6,8],[3,6,9],[2,6,9],[2,5,8],[3,5,9]]];
/* fener kapısı: tahminin torbaya uzaklığı, 10 çekişteki her rüzgârın kaç kare götüreceğini belirler */
const itis=(tahmin,gercek)=>{const d=Math.abs(tahmin-gercek);return d<=1?1:d===2?.5:0};
/* gözleme dayalı puan: yeni çekişler tam, dolumdan önceki çekişler çok az sayılır */
const puan=t=>(t.w+.15*t.ew+1)/(t.n+.15*t.en+2);
const tahminEt=t=>Math.max(0,Math.min(10,Math.round(puan(t)*10)));
const bosTorba=()=>({w:0,n:0,ew:0,en:0,iz:[]});

/* görseller G.* (assets/oyun/yaris); ölçülü şekiller ve sayılar kodla çizilir */
const resim=(ad,x,y,w,h,ek='')=>`<image href="${G[ad]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${ek}/>`;
const takim=renk=>renk==='#c8452f'?'K':'M';
const sembol=i=>['<path d="M100 88 124 130H76Z"/>','<circle cx="100" cy="112" r="21"/>','<rect x="80" y="92" width="40" height="40"/>'][i];
const top=(x,y,r,ruzgar)=>`<g transform="translate(${x} ${y}) scale(${r/26})"><circle r="25" fill="${ruzgar?'#fffaf0':'#aab8b1'}" stroke="#1d2f27" stroke-width="3"/>${ruzgar?'<path d="M-3-17V9H-14ZM2-17 15 9H2ZM-16 13H16" fill="#024332" stroke="#024332" stroke-width="2"/>':'<path d="M-13 0H13" stroke="#1d2f27" stroke-width="5"/>'}</g>`;
const torbaSvg=i=>`<svg viewBox="0 0 200 170" aria-hidden="true"><g class="govde">${resim('torba',32,14,136,156)}<g class="ic" fill="#1d2f27">${sembol(i)}</g></g><g class="top"></g></svg>`;

window.OYUN={id:'yelken',geri:'../atolye.html?sinif=6',kapak:'../assets/activities/ruzgar-torbalari.webp?v=20261225',ad:'Rüzgâr Torbaları',alt:'6. sınıf · MAT.6.6.1',
slogan:'Torbaların içi gizli. Çeteleye bak, en çok rüzgâr veren torbayı bul.',
nasil:['Her torbada 10 top var. Torbaya dokun: rüzgâr çıkarsa tekne ilerler, top torbaya döner.',
 'Fenerde bir torba seç, 10 topta kaç rüzgâr olduğunu tahmin et. Yakın tahmin tekneyi daha çok iter.',
 'Rakibin torbaları seninkiyle aynı. Onun çetelesine de bakabilirsin.',
 'Zor yarışta bir torba yolda yeniden doldurulur.'],
tas:r=>`<svg viewBox="0 0 1 1">${resim('yeld'+takim(r),.07,0,.86,1)}</svg>`,
kural:{KARE,KAPI,DOLUM,SURE,itis,puan,tahminEt,bosTorba},
turlar(r,z){
 /* zor: 3 koyda en iyi torba, 1 koyda ortanca boşalır, 1 koyda en zayıf torba dolar */
 const tip=Y.karistir(r,['iyi','iyi','iyi','orta','zayif']);
 return Y.karistir(r,TORBA[z]).map((d,i)=>{const torba=Y.karistir(r,d),sira=[...d].sort((a,b)=>a-b);
  const dolum=z<2?null:tip[i]==='iyi'?{i:torba.indexOf(sira[2]),yeni:1}:tip[i]==='orta'?{i:torba.indexOf(sira[1]),yeni:1}:{i:torba.indexOf(sira[0]),yeni:9};
  return{tohum:Y.tam(r,1,1e6),torba,dolum}})},

kur(el,s){
 el.innerHTML=`<div class="gorev"></div><div class="sahne"><svg></svg><div class="fener"><div class="cubuk" role="group" aria-label="10 topta kaç rüzgâr var?">${Array.from({length:11},(_,n)=>`<button data-n="${n}" aria-label="${n} rüzgâr">${n}</button>`).join('')}</div><button class="git">Yelkeni aç</button></div></div>
 <div class="kumanda"><div class="torbalar">${SEKIL.map((ad,i)=>`<button class="torba" aria-label="${ad} torba">${torbaSvg(i)}<span class="etiket">Ana</span><span class="cet"></span><span class="say"></span><span class="eski"></span></button>`).join('')}</div></div>`;
 const $=q=>el.querySelector(q),svg=$('.sahne svg'),fener=$('.fener'),git=$('.git'),dugme=[...el.querySelectorAll('.torba')],hucre=[...el.querySelectorAll('.cubuk button')];
 let r,torba,T,yer=0,mesgul=true,ana=-1,tahmin=-1,tekne,W=800,H=400,yelken='durgun';
 const k={kapida:false,verildi:false,bitti:false,cekis:0};
 const gorev=h=>{$('.gorev').innerHTML=h};

 /* sahne: yandan görünen koy, 8 duba, 5. dubada fener */
 const X=p=>82+p*(W-170)/KARE;
 function sahne(){
  const b=svg.getBoundingClientRect();if(b.width<20||b.height<20)return;
  W=800;H=Math.max(170,W*b.height/b.width);const kucuk=b.width<600,D=H*.62,yazi=kucuk?32:24;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('preserveAspectRatio','xMidYMax slice');
  const iw=Math.max(W,1.5*D/.46,1.5*(H-D)/.54),fx=X(KAPI),fb=Math.min(190,H*.58); // resmin ufku D çizgisine oturur
  let h=resim('koy',(W-iw)/2,D-iw/1.5*.46,iw,iw/1.5)+`<ellipse cx="${fx}" cy="${D+H*.05}" rx="${fb*.36}" ry="7" fill="#fff" fill-opacity=".4"/>`+resim('fener',fx-fb*.312,D+H*.055-fb,fb*.624,fb)+resim('iskele',W-122,D-24,150,92);
  h+='<g class="tekne"></g>';
  for(let p=0;p<=KARE;p++){const y=D+H*.21;const b=kucuk?30:25;h+=resim('duba',X(p)-b,y-b,2*b,2*b)+`${p===KAPI?`<circle cx="${X(p)}" cy="${y}" r="${b*.8}" fill="#ffd34d" fill-opacity=".72"/>`:''}<text x="${X(p)}" y="${y+yazi*.35}" text-anchor="middle" font-family="Outfit" font-weight="700" font-size="${yazi}" fill="#1d2f27">${p}</text>`}
  svg.innerHTML=h;tekne=svg.querySelector('.tekne');
  tekne.innerHTML='<ellipse class="kopuk" cx="0" cy="14" rx="66" ry="7" fill="#fff" fill-opacity=".5"/>'+resim('yeld'+takim(s.renk),-64,-132,129,150,' class="dolu"')+resim('yels'+takim(s.renk),-64,-132,127.5,150,' class="bos"');tekneCiz()}
 function tekneCiz(p=yer,sal=0){if(!tekne)return;const D=H*.62,o=Math.min(1.25,H/290),dolu=yelken==='dolu';
  tekne.setAttribute('transform',`translate(${X(p)} ${D+H*.07}) scale(${o}) rotate(${dolu?3:sal})`);
  tekne.querySelector('.dolu').style.display=dolu?'':'none';tekne.querySelector('.bos').style.display=dolu?'none':''}

 function cetele(i){const t=T[i],b=dugme[i];b.querySelector('.cet').innerHTML=t.iz.slice(-20).map(x=>`<i class="${x?'r':''}"></i>`).join('');
  b.querySelector('.say').textContent=t.n?`rüzgâr ${t.w} / çekiş ${t.n}`:t.en?'yeni çekiş yok':'çekiş yok';b.querySelector('.eski').textContent=t.en?`eski ${t.ew} / ${t.en}`:'';
  b.setAttribute('aria-label',`${SEKIL[i]} torba, rüzgâr ${t.w}, çekiş ${t.n}${t.en?`, eski ${t.ew} / ${t.en}`:''}`)}
 function yaz(i,ruzgar){const t=T[i];t.n++;if(ruzgar)t.w++;t.iz.push(ruzgar);cetele(i)}
 /* top çıkar, görünür, torbaya döner, torba çalkalanır */
 async function topOyna(i,sure,ruzgar,yol){const g=dugme[i].querySelector('.top'),gv=dugme[i].querySelector('.govde');let yazildi=false;g.innerHTML=top(0,0,26,ruzgar);
  await s.oynat(sure,t=>{const u=t<.3?t/.3:t>.68?Math.max(0,1-(t-.68)/.2):1;g.setAttribute('transform',`translate(100 ${Y.az?16:60-44*u}) scale(${Y.az?1:.35+.65*u})`);
   gv.setAttribute('transform',t>.8&&t<1&&!Y.az?`rotate(${Math.sin((t-.8)*63)*4} 100 160)`:'');
   if(t>=.3&&!yazildi){yazildi=true;yaz(i,ruzgar)}if(yol&&t>.3)yol((t-.3)/.7)});g.innerHTML=''}
 const kaydir=(a,b)=>t=>tekneCiz(a+(b-a)*(Y.az?1:t));
 const cikan=i=>r()*10<torba[i];

 async function cek(i){
  if(mesgul||k.kapida||k.bitti)return;mesgul=true;k.cekis++;
  const ruzgar=cikan(i),a=yer;
  if(ruzgar){yelken='dolu';yer++;await topOyna(i,SURE.cek,true,kaydir(a,yer));s.ilerle(yer/KARE);s.soyle(`${SEKIL[i]}: rüzgâr. Tekne 1 kare ilerledi.`)}
  else{yelken='durgun';await topOyna(i,SURE.cek,false);s.soyle(`${SEKIL[i]}: durgun. Tekne bekliyor.`);await s.oynat(SURE.durgun,t=>tekneCiz(yer,Y.az?0:Math.sin(t*12)*3))}
  await sonrasi()}
 async function sonrasi(){
  if(yer>=KARE)return bitir();
  if(yer===DOLUM&&k.t.dolum&&!k.doldu)await doldur();
  if(yer>=KAPI&&!k.verildi){k.kapida=true;ana=-1;tahmin=-1;fenerCiz();gorev(s.bot?'Bilgisayar fenerde tahmin yapıyor.':'Ana torbanı seç. 10 topta kaç rüzgâr?');s.soyle(s.bot?'Çetelesine bakıyor.':'Torbaya dokun, tahminini işaretle.')}
  mesgul=false}
 async function doldur(){k.doldu=true;torba[k.t.dolum.i]=k.t.dolum.yeni;
  gorev('Torbalardan biri yeniden dolduruldu. Hangisi?');s.soyle('Eski çetele yanıltabilir.');
  T.forEach((t,i)=>{t.ew=t.w;t.en=t.n;t.w=t.n=0;t.iz=[];cetele(i)});
  const g=dugme.map(b=>b.querySelector('.govde'));
  await s.oynat(SURE.dolum,t=>g.forEach(x=>x.setAttribute('transform',t<1&&!Y.az?`translate(0 ${-14*Math.abs(Math.sin(t*9.42))})`:'')))}

 function fenerCiz(){fener.classList.toggle('acik',k.kapida);dugme.forEach((b,i)=>b.classList.toggle('ana',i===ana));
  hucre.forEach((b,n)=>{b.classList.toggle('secili',n===tahmin);b.classList.toggle('dolu',n<tahmin);b.setAttribute('aria-pressed',n===tahmin)});git.disabled=ana<0||tahmin<0}
 const anaSec=i=>{if(k.kapida){ana=i;fenerCiz()}},tahminSec=n=>{if(k.kapida){tahmin=n;fenerCiz()}};
 async function yelkenAc(){
  if(mesgul||!k.kapida||ana<0||tahmin<0)return;mesgul=true;k.kapida=false;k.verildi=true;fenerCiz();
  gorev(`Ana torba: ${SEKIL[ana]}. Tahmin: <span class="n">${tahmin}</span>. Şimdi 10 hızlı çekiş.`);
  const oran=itis(tahmin,torba[ana]);let w=0;
  for(let j=0;j<10;j++){const ruzgar=cikan(ana),a=yer;if(ruzgar)w++;const b=ruzgar?Math.min(KARE,KAPI+Math.floor(w*oran)):yer;yer=b;yelken=b>a?'dolu':'durgun';
   await topOyna(ana,SURE.otomatik,ruzgar,kaydir(a,b));s.ilerle(yer/KARE)}
  const bas=`Tahmin <span class="n">${tahmin}</span>, çekişte <span class="n">${w}/10</span>. `;
  if(oran===1)s.soyle(bas+'Torbaya yakın, yelken tam açıldı.','iyi');
  else if(oran)s.soyle(bas+'Torbadan biraz uzak, yelken yarım açıldı.');
  else{s.soyle(bas+'Torbadan uzak, yelken tutmadı.','kotu');s.hata(`tahmin ${tahmin}, torbada ${torba[ana]} rüzgâr`)}
  await s.bekle(yer>=KARE?500:900);
  if(yer<KARE)gorev(`Kalan <span class="n">${KARE-yer}</span> kare için torbadan çek.`);
  await sonrasi()}

 async function bitir(){
  k.bitti=true;yelken='durgun';tekneCiz();s.ilerle(1);
  /* bilgisayar önde bitirirse torbaların içini öğrenciye göstermesin */
  if(s.bot){gorev('Bilgisayar koyu geçti.');await s.bekle(SURE.acilis);return s.bitti()}
  /* iki takımda önce varan torbaları açmaz: rakip aynı torbalardan hâlâ çekiyor olabilir. Son varan açar, iki takım da görür. */
  if(__kosu.taraflar.some(x=>x!==s&&!x.bot&&!x.bitmis&&(x.tur<s.tur||x.tur===s.tur&&!x.k.bitti))){gorev('Koyu geçtin.');s.soyle('Torbalar rakip de geçince onun tarafında açılacak.','iyi');await s.bekle(1400);return s.bitti()}
  gorev('Torbalar açıldı: çekiş ile gerçek içerik');
  dugme.forEach((b,i)=>{b.querySelector('.ic').innerHTML=Array.from({length:10},(_,j)=>top(52+24*(j%5),100+29*(j>4),11.5,j<torba[i])).join('');
   b.querySelector('.say').textContent=T[i].n?`çekişte ${T[i].w}/${T[i].n}`:'yeni çekiş yok';b.querySelector('.eski').textContent=`torbada ${torba[i]}/10`;b.classList.add('acildi');
   b.setAttribute('aria-label',`${SEKIL[i]} torba açıldı: çekişte ${T[i].w}/${T[i].n}, torbada ${torba[i]}/10`)});
  const t=T[ana],fark=Math.abs(t.w*10-torba[ana]*t.n)/(10*t.n);
  s.soyle(`${SEKIL[ana]}: çekişte <span class="n">${t.w}/${t.n}</span>, torbada <span class="n">${torba[ana]}/10</span>. ${fark<1e-9?'Bu kez denk geldi.':fark<=.1?'Yakın ama aynı değil.':'Bu kez uzak çıktı.'}`);
  await s.bekle(SURE.acilis);s.bitti()}

 dugme.forEach((b,i)=>s.bas(b,()=>k.kapida?anaSec(i):cek(i)));
 hucre.forEach((b,n)=>s.bas(b,()=>tahminSec(n)));
 s.surukle($('.cubuk'),{tasi(v){const b=$('.cubuk').getBoundingClientRect();tahminSec(Math.max(0,Math.min(10,Math.floor((v.clientX-b.left)/b.width*11))))}});
 s.bas(git,yelkenAc);

 const bos=async()=>{while(mesgul&&!k.bitti)await s.bekle(40)};
 const enIyi=()=>[0,1,2].sort((a,b)=>puan(T[b])-puan(T[a]))[0];
 return Object.assign(k,{
  cek,anaSec,tahminSec,yelkenAc,bos,enIyi,boyut:sahne,durum:()=>({yer,mesgul,ana,tahmin,torba:[...torba],T}),
  async basla(t){Object.assign(k,{t,kapida:false,verildi:false,bitti:false,doldu:false,cekis:0});
   r=Y.rng(t.tohum*2+(s.id==='sag'?1:0));torba=[...t.torba];T=torba.map(bosTorba);yer=0;ana=tahmin=-1;mesgul=true;yelken='durgun';
   dugme.forEach((b,i)=>{b.classList.remove('acildi');b.querySelector('.ic').innerHTML=sembol(i);cetele(i)});fenerCiz();sahne();
   gorev('Liman: her torbadan <span class="n">4</span> deneme çekişi');s.soyle('Toplar geri atılıyor. Çeteleyi izle.');
   for(let j=0;j<SURE.limanAdet;j++)await Promise.all([0,1,2].map(i=>topOyna(i,SURE.liman,cikan(i))));
   gorev('Hangi torbaya güveniyorsun? Dokun ve çek.');s.soyle('Çeteleye bak, bir torba seç.');mesgul=false},
  /* bilgisayar: yanıldığında ilk rüzgâr çıkan torbaya yapışır, üst üste 4 durgundan sonra vazgeçer */
  async bot(t,sv){let yapisik=s.yanilir(),tut=-1,seri=0;await bos();
   while(!k.bitti&&s.canli()){
    if(k.kapida){const a=yapisik&&tut>=0?tut:enIyi();await s.dusun(1700,2800);anaSec(a);await s.dusun(900,1700);
     const n=tahminEt(T[a]);tahminSec(yapisik?Math.min(10,n+2):s.yanilir()?Math.max(0,Math.min(10,n+(Math.random()<.5?-2:2))):n);await s.dusun(400,800);await yelkenAc();continue}
    await s.dusun(...(sv?[750,1350]:[950,1700]));
    const i=yapisik?(tut>=0?tut:Math.floor(Math.random()*3)):enIyi(),once=yer;await cek(i);
    if(yapisik){if(yer>once){tut=i;seri=0}else if(++seri>=4)yapisik=false}}},
  /* rehberin Atla düğmesi */
  async kapiyaGit(){await bos();while(!k.kapida&&!k.verildi&&!k.bitti){await cek(enIyi());await bos()}},
  async tahminYap(){await k.kapiyaGit();if(k.kapida){anaSec(enIyi());tahminSec(tahminEt(T[ana]));await yelkenAc()}}})},

ogretmen:{kazanim:'Bir olayın olasılığını gözleme dayalı tahmin edebilme.',
 matematik:'Top geri atıldığı için torbanın içi değişmez. Öğrenci çeteleleri orantılı karşılaştırıp "10 topta kaç rüzgâr?" tahminine çevirir. Çekiş arttıkça tahmin genellikle yaklaşır, eşit çıkması gerekmez.',
 yanilgi:'Çekiş sayısını unutup yalnız rüzgâr sayısına bakmak ya da üst üste durgun çıkınca "şimdi sıra rüzgârda" demek.',
 soru:'4 çekişte 3 rüzgâr mı, 14 çekişte 10 rüzgâr mı daha güvenilir? Neden?'},
rehber:{tur:{tohum:530,torba:[2,8,5],dolum:null},adimlar:[
 {t:'Çetelede yelken rüzgâr, boş halka durgun demek. Torbaları karşılaştır.',el:'.torbalar'},
 {t:'Güvendiğin torbaya dokun. Rüzgâr çıkarsa tekne ilerler.',el:'.torbalar',kontrol:k=>k.cekis>0||k.bitti,async atla(k){await k.bos();await k.cek(k.enIyi())}},
 {t:'Fenere, 5. kareye kadar çek. Torba değiştirebilirsin.',el:'.torbalar',kontrol:k=>k.kapida||k.verildi||k.bitti,atla:k=>k.kapiyaGit()},
 {t:'Bir ana torba seç. 10 topta kaç rüzgâr var? İşaretle, yelkeni aç.',el:'.fener',kontrol:k=>k.verildi||k.bitti,atla:k=>k.tahminYap()},
 {t:'Sonda torbalar açılır. Çekiş sonucu içeriğe yakın çıkabilir ama aynı olmak zorunda değil.'}]}};
})();

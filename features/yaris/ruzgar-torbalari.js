/* Rüzgâr Torbaları: içeriği gizli torbalardan iadeli çekiş. Hangi torbaya güvenileceğine çetele ile karar verilir. */
(()=>{
const G=Object.fromEntries('koy yeldK yeldM yelsK yelsM fener iskele torba duba'.split(' ').map(n=>[n,`../assets/oyun/yaris/${n}.webp?v=20261225`]));
for(const u of Object.values(G))new Image().src=u; // gizli pozlar da baştan yüklensin
const KARE=8,KAPI=5,DOLUM=3,SEKIL=['Üçgen','Daire','Kare'],SIMGE=['▲','●','■'];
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
/* denizcilik ses motoru: Y.ayar.ses ve !s.bot ile tam uyumlu, sıfır dış dosya */
const DSES=(()=>{
 let ctx=null;
 const ac=()=>{if(typeof window==='undefined'||!(Y.ayar&&Y.ayar.ses))return null;if(typeof location!=='undefined'&&+new URLSearchParams(location.search).get('hiz')>1)return null;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=ctx||new AC();if(ctx.state==='suspended')ctx.resume();return ctx}catch{return null}};
 const nota=(f,sure=.09,tip='triangle',vol=.08,gecik=0,f2=null)=>{const c=ac();if(!c)return;const t=c.currentTime+gecik,o=c.createOscillator(),g=c.createGain();
  o.type=tip;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+sure);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+sure);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+sure+.02)};
 return{
  cek(r){if(r){nota(520,.11,'sine',.075,0,780);nota(780,.1,'triangle',.055,.045,980)}else nota(270,.09,'sine',.065,0,175)},
  hizli(r,j){if(r)nota(460+j*28,.06,'triangle',.065,0,580+j*28);else nota(230,.05,'sine',.045,0,175)},
  fener(){nota(880,.16,'sine',.08,0);nota(1320,.22,'triangle',.075,.09)},
  tik(n=5){nota(330+n*38,.045,'triangle',.055,0,390+n*38)},
  dolum(){nota(190,.22,'sawtooth',.06,0,115);nota(440,.14,'triangle',.08,.12,330);nota(554,.18,'triangle',.07,.22)},
  acilis(){[523,659,784].forEach((f,i)=>nota(f,.16,'triangle',.07,i*.07))}};
})();

/* görseller G.* (assets/oyun/yaris); ölçülü şekiller ve sayılar kodla çizilir */
const resim=(ad,x,y,w,h,ek='')=>`<image href="${G[ad]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${ek}/>`;
const takim=renk=>renk==='#c8452f'?'K':'M';
const sembol=i=>['<path d="M100 88 124 130H76Z"/>','<circle cx="100" cy="112" r="21"/>','<rect x="80" y="92" width="40" height="40"/>'][i];
const top=(x,y,r,ruzgar)=>`<g transform="translate(${x} ${y}) scale(${r/26})"><circle r="25" fill="${ruzgar?'#fffaf0':'#aab8b1'}" stroke="#1d2f27" stroke-width="3"/>${ruzgar?'<path d="M-3-17V9H-14ZM2-17 15 9H2ZM-16 13H16" fill="#024332" stroke="#024332" stroke-width="2"/>':'<path d="M-13 0H13" stroke="#1d2f27" stroke-width="5"/>'}</g>`;
const torbaSvg=i=>`<svg viewBox="0 0 200 170" aria-hidden="true"><g class="govde">${resim('torba',32,14,136,156)}<g class="ic" fill="#1d2f27">${sembol(i)}</g></g><g class="top"></g></svg>`;

window.OYUN={id:'yelken',geri:'../atolye.html?sinif=6',kapak:'../assets/activities/ruzgar-torbalari.webp?v=20261225',ad:'Rüzgâr Torbaları',alt:'6. sınıf · MAT.6.6.1',
slogan:'Torbaların içi gizli. Çeteleye bak, en çok rüzgâr veren torbayı bul.',
nasil:['Her torbada 10 top var. Torbaya dokun: rüzgâr çıkarsa tekne ilerler, top torbaya döner.',
 'Fenerde bir ana torba seç, 10 topta kaç rüzgâr olduğunu tahmin et (±1 tam yelken, ±2 yarım, uzak 0).',
 'Rakibin torbaları seninkiyle aynı. Onun çetelesine de bakabilirsin.',
 'Zor yarışta 3. dubada bir torba yeniden doldurulur. Tek kişilikte klavye: 1–3 torba, ←/→ tahmin, Enter.'],
tas:r=>`<svg viewBox="0 0 1 1">${resim('yeld'+takim(r),.07,0,.86,1)}</svg>`,
kural:{KARE,KAPI,DOLUM,SURE,itis,puan,tahminEt,bosTorba},
turlar(r,z){
 /* zor: 3 koyda en iyi torba, 1 koyda ortanca boşalır, 1 koyda en zayıf torba dolar */
 const tip=Y.karistir(r,['iyi','iyi','iyi','orta','zayif']);
 return Y.karistir(r,TORBA[z]).map((d,i)=>{const torba=Y.karistir(r,d),sira=[...d].sort((a,b)=>a-b);
  const dolum=z<2?null:tip[i]==='iyi'?{i:torba.indexOf(sira[2]),yeni:1}:tip[i]==='orta'?{i:torba.indexOf(sira[1]),yeni:1}:{i:torba.indexOf(sira[0]),yeni:9};
  return{tohum:Y.tam(r,1,1e6),torba,dolum}})},

kur(el,s){
 el.innerHTML=`<div class="gorev"></div><div class="sahne"><svg></svg><div class="dolum-band" aria-live="polite"></div><div class="acilis-bar"><span class="acilis-ozet"></span><button type="button" class="sonraki-koy">Sonraki koy →</button></div><div class="fener"><div class="fener-ust"><span class="fener-secim"></span><span class="fener-kural">±1 tam · ±2 yarım</span></div><div class="onluk" aria-hidden="true">${Array.from({length:10},()=>'<i></i>').join('')}</div><div class="cubuk-sar"><div class="fener-balon" aria-hidden="true"></div><div class="cubuk" role="group" aria-label="10 topta kaç rüzgâr var?">${Array.from({length:11},(_,n)=>`<button data-n="${n}" aria-label="${n} rüzgâr">${n}</button>`).join('')}</div></div><button class="git">Yelkeni aç</button></div><div class="seri-serit" aria-live="polite"><div class="seri-ust"><span class="seri-bas"></span><span class="seri-say"></span></div><div class="seri-toplar">${Array.from({length:10},()=>'<i></i>').join('')}</div><div class="seri-sonuc"></div></div></div>
 <div class="kumanda"><div class="torbalar">${SEKIL.map((ad,i)=>`<button class="torba" aria-label="${ad} torba"><span class="tur-ad" aria-hidden="true">${SIMGE[i]} ${ad}</span><span class="durum-rozet" aria-hidden="true"></span>${torbaSvg(i)}<span class="etiket">Ana</span><span class="acik-tepsi" aria-hidden="true"></span><span class="cet"></span><span class="oran-bar" aria-hidden="true"><i></i></span><span class="say"></span><span class="eski"></span></button>`).join('')}</div></div>`;
 const $=q=>el.querySelector(q),sahneEl=$('.sahne'),svg=$('.sahne svg'),dolumBand=$('.dolum-band'),acilisBar=$('.acilis-bar'),acilisOzet=$('.acilis-ozet'),sonrakiBtn=$('.sonraki-koy'),fener=$('.fener'),fSecim=$('.fener-secim'),balon=$('.fener-balon'),onluk=[...el.querySelectorAll('.onluk i')],git=$('.git'),seriEl=$('.seri-serit'),seriBas=$('.seri-bas'),seriSay=$('.seri-say'),seriTop=[...el.querySelectorAll('.seri-toplar i')],seriSon=$('.seri-sonuc'),dugme=[...el.querySelectorAll('.torba')],hucre=[...el.querySelectorAll('.cubuk button')];
 if(s.bot)[...dugme,...hucre,git,sonrakiBtn].forEach(b=>{b.disabled=true;b.tabIndex=-1;b.setAttribute('aria-disabled','true')});
 if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>{if(!sahneEl.isConnected){ro.disconnect();return}sahne()});ro.observe(sahneEl)}
 let r,torba,T,yer=0,mesgul=true,ana=-1,tahmin=-1,tekne,rotaDolu,efektG,W=800,H=400,yelken='durgun',dubaEl=[],turJeton=0,sonrakiTik=null;
 const k={kapida:false,verildi:false,bitti:false,cekis:0};
 const gorev=h=>{$('.gorev').innerHTML=h};

 /* sahne: yandan görünen koy, 8 duba, 5. dubada fener, canlı rota ve esinti */
 const X=p=>82+p*(W-170)/KARE;
 function sahne(){
  const b=svg.getBoundingClientRect();if(b.width<20||b.height<20)return;
  W=800;H=Math.max(170,W*b.height/b.width);const kucuk=b.width<600,D=H*.62,yazi=kucuk?30:22,dy=D+H*.21,rb=kucuk?28:23;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('preserveAspectRatio','xMidYMax slice');
  const iw=Math.max(W,1.5*D/.46,1.5*(H-D)/.54),fx=X(KAPI),fb=Math.min(190,H*.58); // resmin ufku D çizgisine oturur
  let h=resim('koy',(W-iw)/2,D-iw/1.5*.46,iw,iw/1.5);
  /* hafif su parıltısı (reduced-motion'da sabit) */
  h+=`<g class="dalga" stroke="#fff" stroke-linecap="round" stroke-opacity=".35" fill="none" stroke-width="3"><path d="M60 ${D+H*.11}q34-7 68 0t68 0"/><path d="M310 ${D+H*.16}q28-6 56 0t56 0"/><path d="M560 ${D+H*.10}q32-6 64 0t64 0"/></g>`;
  h+=`<ellipse cx="${fx}" cy="${D+H*.05}" rx="${fb*.36}" ry="7" fill="#fff" fill-opacity=".4"/>`;
  h+=`<g class="fener-isik"><path d="M${fx} ${D+H*.055-fb*.82}L${fx-150} ${D+H*.055-fb*1.12}L${fx-150} ${D+H*.055-fb*.45}Z M${fx} ${D+H*.055-fb*.82}L${fx+150} ${D+H*.055-fb*1.12}L${fx+150} ${D+H*.055-fb*.45}Z" fill="#ffe57a" fill-opacity=".35"/><circle cx="${fx}" cy="${D+H*.055-fb*.82}" r="${fb*.16}" fill="#fff4b8" fill-opacity=".85"/></g>`;
  h+=resim('fener',fx-fb*.312,D+H*.055-fb,fb*.624,fb)+resim('iskele',W-122,D-24,150,92);
  /* dubalar arası rota çizgisi */
  h+=`<line x1="${X(0)}" y1="${dy}" x2="${X(KARE)}" y2="${dy}" stroke="rgba(255,255,255,.55)" stroke-width="7" stroke-dasharray="10 8" stroke-linecap="round"/>`;
  h+=`<line class="rota-dolu" x1="${X(0)}" y1="${dy}" x2="${X(yer)}" y2="${dy}" stroke="${s.renk}" stroke-width="7" stroke-linecap="round"/>`;
  h+='<g class="tekne"></g><g class="efekt"></g>';
  for(let p=0;p<=KARE;p++){
   const bayrak=p===KARE?`<path d="M${X(p)+12} ${dy-rb-16}v20M${X(p)+12} ${dy-rb-16}l18 6-18 6z" fill="${s.renk}" stroke="#1d2f27" stroke-width="2"/>`:'';
   const dolumIsaret=p===DOLUM&&k.t&&k.t.dolum?`<g class="duba-dolum" opacity="${k.doldu?.45:1}"><circle cx="${X(p)}" cy="${dy-rb-12}" r="13" fill="#f59e0b" stroke="#1d2f27" stroke-width="2"/><text x="${X(p)}" y="${dy-rb-7}" text-anchor="middle" font-family="Outfit" font-weight="800" font-size="16" fill="#1d2f27">↻</text></g>`:'';
   h+=`<g class="duba-g" data-p="${p}">${resim('duba',X(p)-rb,dy-rb,2*rb,2*rb)}<circle class="duba-iz" cx="${X(p)}" cy="${dy}" r="${rb*.78}" fill="none"/>${p===KAPI?`<circle cx="${X(p)}" cy="${dy}" r="${rb*.8}" fill="#ffd34d" fill-opacity=".75"/>`:''}${p===DOLUM&&k.t&&k.t.dolum?`<circle cx="${X(p)}" cy="${dy}" r="${rb*.8}" fill="#f59e0b" fill-opacity="${k.doldu?.22:.55}"/>`:''}${dolumIsaret}${bayrak}<text x="${X(p)}" y="${dy+yazi*.35}" text-anchor="middle" font-family="Outfit" font-weight="700" font-size="${yazi}" fill="#1d2f27">${p}</text></g>`}
  svg.innerHTML=h;tekne=svg.querySelector('.tekne');rotaDolu=svg.querySelector('.rota-dolu');efektG=svg.querySelector('.efekt');dubaEl=[...svg.querySelectorAll('.duba-g')];
  tekne.innerHTML='<ellipse class="kopuk" cx="0" cy="14" rx="66" ry="7" fill="#fff" fill-opacity=".5"/><path class="iz-su" d="M-46 14c-26 3-50-2-78 4M-36 20c-22 2-40 0-62 3" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-opacity=".65" fill="none"/>'+resim('yeld'+takim(s.renk),-64,-132,129,150,' class="dolu"')+resim('yels'+takim(s.renk),-64,-132,127.5,150,' class="bos"');tekneCiz()}
 function dubaGuncelle(p=yer){if(rotaDolu)rotaDolu.setAttribute('x2',X(Math.min(KARE,p)));
  dubaEl.forEach((g,idx)=>{const iz=g.querySelector('.duba-iz');if(!iz)return;
   if(idx<Math.floor(p+.05)){iz.setAttribute('fill',s.renk);iz.setAttribute('fill-opacity','.28');iz.setAttribute('stroke','none')}
   else if(idx===Math.round(p)){iz.setAttribute('fill','#fff');iz.setAttribute('fill-opacity','.35');iz.setAttribute('stroke',s.renk);iz.setAttribute('stroke-width','4')}
   else{iz.setAttribute('fill','none');iz.setAttribute('stroke','none')}})}
 function efektCiz(tip,p,t){if(!efektG)return;if(t>=1||Y.az){efektG.innerHTML='';return}
  const D=H*.62,cx=X(p),cy=D+H*.04,a=Math.max(0,1-t);
  if(tip==='ruzgar'){const dx=t*34,by=cy-92-t*24;efektG.innerHTML=`<g opacity="${a.toFixed(2)}"><path d="M${cx-92+dx} ${cy-62}q24-10 48 0M${cx-104+dx} ${cy-38}q28-9 56 0M${cx-84+dx} ${cy-16}q20-7 40 0" stroke="#fffaf0" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="${cx-18}" y="${by-18}" width="44" height="28" rx="14" fill="#ffd34d" stroke="#1d2f27" stroke-width="2.5"/><text x="${cx+4}" y="${by+2}" text-anchor="middle" font-family="Outfit" font-weight="800" font-size="19" fill="#1d2f27">+1</text></g>`}
  else{const rr=26+t*44;efektG.innerHTML=`<ellipse cx="${cx}" cy="${D+H*.09}" rx="${rr}" ry="${rr*.2}" fill="none" stroke="#fff" stroke-width="3" opacity="${(a*.75).toFixed(2)}"/>`}}
 function tekneCiz(p=yer,sal=0){if(!tekne)return;const D=H*.62,o=Math.min(1.25,H/290),dolu=yelken==='dolu';
  tekne.setAttribute('transform',`translate(${X(p)} ${D+H*.07}) scale(${o}) rotate(${dolu?3:sal})`);
  tekne.querySelector('.dolu').style.display=dolu?'':'none';tekne.querySelector('.bos').style.display=dolu?'none':'';
  const iz=tekne.querySelector('.iz-su');if(iz)iz.style.display=dolu?'':'none';
  dubaGuncelle(p)}

 function cetele(i){const t=T[i],b=dugme[i];b.querySelector('.cet').innerHTML=t.iz.slice(-14).map((x,idx,arr)=>`<i class="${x?'r':''}${idx===arr.length-1?' son':''}"></i>`).join('');
  const ob=b.querySelector('.oran-bar i');if(ob)ob.style.width=`${t.n?(t.w/t.n*100).toFixed(1):0}%`;
  b.querySelector('.say').textContent=t.n?`${t.w} rüzgâr / ${t.n}`:t.en?'yeni çekiş yok':'çekiş yok';
  const es=b.querySelector('.eski');es.textContent=t.en?`Eski: ${t.ew}/${t.en}`:'';es.classList.toggle('dolu',!!t.en);
  b.setAttribute('aria-label',`${SEKIL[i]} torba, rüzgâr ${t.w}, çekiş ${t.n}${t.en?`, eski ${t.ew} / ${t.en}`:''}`)}
 function yaz(i,ruzgar){const t=T[i];t.n++;if(ruzgar)t.w++;t.iz.push(ruzgar);cetele(i);
  const b=dugme[i];b.classList.remove('vur-r','vur-d');void b.offsetWidth;b.classList.add(ruzgar?'vur-r':'vur-d')}
 /* top çıkar, görünür, torbaya döner, torba çalkalanır */
 async function topOyna(i,sure,ruzgar,yol){const g=dugme[i].querySelector('.top'),gv=dugme[i].querySelector('.govde');let yazildi=false;g.innerHTML=top(0,0,26,ruzgar);
  await s.oynat(sure,t=>{const u=t<.3?t/.3:t>.68?Math.max(0,1-(t-.68)/.2):1;g.setAttribute('transform',`translate(100 ${Y.az?16:60-44*u}) scale(${Y.az?1:.35+.65*u})`);
   gv.setAttribute('transform',t>.8&&t<1&&!Y.az?`rotate(${Math.sin((t-.8)*63)*4} 100 160)`:'');
   if(t>=.3&&!yazildi){yazildi=true;yaz(i,ruzgar)}if(yol&&t>.3)yol((t-.3)/.7)});g.innerHTML=''}
 const kaydir=(a,b)=>t=>tekneCiz(a+(b-a)*(Y.az?1:t));
 const cikan=i=>r()*10<torba[i];

 async function cek(i){
  if(mesgul||k.kapida||k.bitti)return;mesgul=true;k.cekis++;seriEl.classList.remove('acik');
  s.soyle(`${SEKIL[i]} torbasından çekiliyor…`);
  const ruzgar=cikan(i),a=yer;
  if(!s.bot)DSES.cek(ruzgar);
  if(ruzgar){yelken='dolu';yer++;await topOyna(i,SURE.cek,true,t=>{tekneCiz(a+(yer-a)*(Y.az?1:t));efektCiz('ruzgar',a+(yer-a)*t,t)});efektCiz('ruzgar',yer,1);s.ilerle(yer/KARE);s.soyle(`${SEKIL[i]}: rüzgâr. Tekne 1 kare ilerledi.`)}
  else{yelken='durgun';await topOyna(i,SURE.cek,false);s.soyle(`${SEKIL[i]}: durgun. Tekne bekliyor.`);await s.oynat(SURE.durgun,t=>{tekneCiz(yer,Y.az?0:Math.sin(t*12)*3);efektCiz('durgun',yer,t)});efektCiz('durgun',yer,1)}
  await sonrasi()}
 async function sonrasi(){
  if(yer>=KARE)return bitir();
  if(yer===DOLUM&&k.t.dolum&&!k.doldu)await doldur();
  if(yer>=KAPI&&!k.verildi){k.kapida=true;ana=-1;tahmin=-1;fenerCiz();if(!s.bot)DSES.fener();gorev(s.bot?'Bilgisayar fenerde tahmin yapıyor.':'Ana torbanı seç. 10 topta kaç rüzgâr?');s.soyle(s.bot?'Çetelesine bakıyor.':'Torbaya dokun, tahminini işaretle.')}
  mesgul=false}
 async function doldur(){k.doldu=true;const tj=turJeton;torba[k.t.dolum.i]=k.t.dolum.yeni;
  if(!s.bot)DSES.dolum();
  gorev('↻ Torbalardan <b>biri</b> yeniden dolduruldu! Hangisi değişti?');s.soyle('1 torba yenilendi, 2 torba aynı kaldı. Yeni çekişle kontrol et.');
  dolumBand.textContent='↻ Dolum! 1 torba değişti, 2 torba aynı kaldı';dolumBand.classList.add('acik');
  T.forEach((t,i)=>{t.ew=t.w;t.en=t.n;t.w=t.n=0;t.iz=[];cetele(i)});
  dugme.forEach(b=>b.classList.add('dolum-salla'));sahne();
  const g=dugme.map(b=>b.querySelector('.govde'));
  await s.oynat(SURE.dolum,t=>g.forEach(x=>x.setAttribute('transform',t<1&&!Y.az?`translate(0 ${-14*Math.abs(Math.sin(t*9.42))})`:'')));
  dugme.forEach(b=>b.classList.remove('dolum-salla'));
  s.bekle(2400).then(()=>{if(turJeton===tj)dolumBand.classList.remove('acik')})}

 function fenerCiz(){fener.classList.toggle('acik',k.kapida);sahneEl.classList.toggle('fener-aktif',k.kapida);
  if(!k.kapida&&balon)balon.classList.remove('acik');
  dugme.forEach((b,i)=>b.classList.toggle('ana',i===ana));
  if(ana>=0&&T&&T[ana]){fSecim.textContent=`Ana: ${SEKIL[ana]} (${T[ana].w}/${T[ana].n})`;fSecim.classList.add('hazir')}
  else{fSecim.textContent='1. Aşağıdan ana torba seç';fSecim.classList.remove('hazir')}
  onluk.forEach((d,idx)=>{d.classList.toggle('r',tahmin>=0&&idx<tahmin);d.classList.toggle('bos',tahmin>=0&&idx>=tahmin)});
  hucre.forEach((b,n)=>{const df=tahmin>=0?Math.abs(n-tahmin):99;
   b.classList.toggle('secili',n===tahmin);b.classList.toggle('dolu',false);
   b.classList.toggle('tam-komsu',df===1);b.classList.toggle('yarim-komsu',df===2);
   b.setAttribute('aria-pressed',n===tahmin)});
  const hazir=ana>=0&&tahmin>=0;git.disabled=!hazir;git.classList.toggle('hazir',hazir);
  git.textContent=ana<0?'Önce ana torba seç':tahmin<0?'0–10 tahmin seç':`Yelkeni aç (${tahmin}/10)`}
 const anaSec=i=>{if(k.kapida){if(!s.bot&&ana!==i)DSES.tik(7);ana=i;fenerCiz()}},tahminSec=n=>{if(k.kapida){if(!s.bot&&tahmin!==n)DSES.tik(n);tahmin=n;fenerCiz()}};
 async function yelkenAc(){
  if(mesgul||!k.kapida||ana<0||tahmin<0)return;mesgul=true;k.kapida=false;k.verildi=true;fenerCiz();
  gorev(`Ana torba: ${SEKIL[ana]}. Tahmin: <span class="n">${tahmin}</span>. Şimdi 10 hızlı çekiş.`);
  seriBas.textContent=`Fener 10 çekiş · ${SEKIL[ana]} · Tahmin ${tahmin}/10`;
  seriSay.textContent='0 / 10';seriSon.className='seri-sonuc';seriSon.textContent='';
  seriTop.forEach(x=>{x.className=''});seriEl.classList.add('acik');
  const oran=itis(tahmin,torba[ana]),basYer=yer;let w=0;
  for(let j=0;j<10;j++){const ruzgar=cikan(ana),a=yer;if(ruzgar)w++;const b=ruzgar?Math.min(KARE,KAPI+Math.floor(w*oran)):yer;yer=b;yelken=(b>a||(ruzgar&&yer>=KARE))?'dolu':'durgun';
   if(!s.bot)DSES.hizli(ruzgar,j);
   await topOyna(ana,SURE.otomatik,ruzgar,kaydir(a,b));
   seriTop[j].className=ruzgar?'r son':'d son';if(j>0)seriTop[j-1].classList.remove('son');
   seriSay.textContent=`Çekiş ${j+1}/10 · Rüzgâr ${w}`;s.ilerle(yer/KARE)}
  const art=yer-basYer;
  const bas=`Tahmin <span class="n">${tahmin}</span>, fener çekişi <span class="n">${w}/10</span>. `;
  if(oran===1){seriSon.className='seri-sonuc iyi';seriSon.textContent=`Tam yelken (×1) · +${art} kare`;s.soyle(bas+'Torbaya yakın, yelken tam açıldı.','iyi')}
  else if(oran){seriSon.className='seri-sonuc orta';seriSon.textContent=`Yarım yelken (×½) · +${art} kare`;s.soyle(bas+'Torbadan biraz uzak, yelken yarım açıldı.')}
  else{seriSon.className='seri-sonuc kotu';seriSon.textContent='Yelken tutmadı (×0) · Tahmin uzak';s.soyle(bas+'Torbadan uzak, yelken tutmadı.','kotu');s.hata(`tahmin ${tahmin}, torbada ${torba[ana]} rüzgâr`)}
  await s.bekle(yer>=KARE?700:1300);
  if(yer<KARE)gorev(`Kalan <span class="n">${KARE-yer}</span> kare için torbadan çek.`);
  await sonrasi()}

 async function bitir(){
  k.bitti=true;yelken='durgun';tekneCiz();s.ilerle(1);
  /* bilgisayar önde bitirirse torbaların içini öğrenciye göstermesin */
  if(s.bot){gorev('Bilgisayar koyu geçti.');await s.bekle(SURE.acilis);return s.bitti()}
  /* iki takımda önce varan torbaları açmaz: rakip aynı torbalardan hâlâ çekiyor olabilir. Son varan açar, iki takım da görür. */
  if(__kosu.taraflar.some(x=>x!==s&&!x.bot&&!x.bitmis&&(x.tur<s.tur||x.tur===s.tur&&!x.k.bitti))){gorev('Koyu geçtin.');s.soyle('Torbalar rakip de geçince onun tarafında açılacak.','iyi');await s.bekle(1400);return s.bitti()}
  gorev('Torbalar açıldı: çekiş ile gerçek içerik');if(!s.bot)DSES.acilis();
  seriEl.classList.remove('acik');dolumBand.classList.remove('acik');
  const enCok=Math.max(...torba),dolI=k.t&&k.t.dolum&&k.doldu?k.t.dolum.i:-1;
  dugme.forEach((b,i)=>{b.querySelector('.ic').innerHTML=Array.from({length:10},(_,j)=>top(52+24*(j%5),100+29*(j>4),11.5,j<torba[i])).join('');
   b.querySelector('.acik-tepsi').innerHTML=Array.from({length:10},(_,j)=>`<i class="${j<torba[i]?'r':''}"></i>`).join('');
   b.querySelector('.say').textContent=T[i].n?`Çekiş: ${T[i].w}/${T[i].n}`:'yeni çekiş yok';
   const es=b.querySelector('.eski');es.textContent=`Gerçek: ${torba[i]}/10`;es.classList.add('gercek');es.classList.remove('dolu');
   const rz=b.querySelector('.durum-rozet');
   if(i===dolI&&torba[i]===enCok){rz.textContent=`★ ↻ ${k.t.torba[i]}→${torba[i]}`;rz.className='durum-rozet dolum-r'}
   else if(i===dolI){rz.textContent=`↻ ${k.t.torba[i]}→${torba[i]}`;rz.className='durum-rozet dolum-r'}
   else if(torba[i]===enCok){rz.textContent='★ En bol';rz.className='durum-rozet iyi-r'}
   else{rz.textContent='';rz.className='durum-rozet'}
   b.classList.add('acildi');b.classList.toggle('en-iyi',torba[i]===enCok);b.classList.toggle('dolum-acik',i===dolI);
   b.setAttribute('aria-label',`${SEKIL[i]} torba açıldı: çekişte ${T[i].w}/${T[i].n}, torbada ${torba[i]}/10${i===dolI?`, yenilendi ${k.t.torba[i]} iken ${torba[i]} oldu`:''}`)});
  const aIdx=ana>=0?ana:enIyi(),t=T[aIdx];
  const enIyiAdlar=torba.map((v,i)=>v===enCok?SEKIL[i]:null).filter(Boolean).join(', ');
  const dolMetin=dolI>=0?` · ↻ Yenilenen: ${SEKIL[dolI]} (${k.t.torba[dolI]}→${torba[dolI]})`:'';
  acilisOzet.textContent=`En bol: ${enIyiAdlar} (${enCok}/10)${dolMetin}`;
  if(t&&t.n>0){const fark=Math.abs(t.w*10-torba[aIdx]*t.n)/(10*t.n);
   s.soyle(`${SEKIL[aIdx]}: çekişte <span class="n">${t.w}/${t.n}</span>, torbada <span class="n">${torba[aIdx]}/10</span>. ${fark<1e-9?'Bu kez denk geldi.':fark<=.1?'Yakın ama aynı değil.':'Bu kez uzak çıktı.'}${dolI>=0?` Yenilenen torba: <b>${SEKIL[dolI]}</b>.`:''}`)}
  else s.soyle(`${SEKIL[aIdx]} torbasında <span class="n">${torba[aIdx]}/10</span> rüzgâr vardı.`);
  const sonTur=typeof __kosu!=='undefined'&&(__kosu.deneme||s.tur>=__kosu.turlar.length-1);
  sonrakiBtn.textContent=sonTur?'Devam →':'Sonraki koy →';
  acilisBar.classList.add('acik');
  let bittiMi=false;
  await new Promise(res=>{const bit=()=>{if(bittiMi)return;bittiMi=true;sonrakiTik=null;acilisBar.classList.remove('acik');res()};
   sonrakiTik=()=>{DSES.tik(9);bit()};
   s.bekle(4600).then(bit)});
  s.bitti()}

 if(!s.bot){
  dugme.forEach((b,i)=>s.bas(b,()=>k.kapida?anaSec(i):cek(i)));
  s.bas(sonrakiBtn,()=>sonrakiTik&&sonrakiTik());
  hucre.forEach((b,n)=>{b.addEventListener('keydown',v=>{if(!s.uygun())return;
   if((v.key==='Enter'||v.key===' ')&&!v.repeat){v.preventDefault();tahminSec(n);return}
   if(v.key==='ArrowLeft'){v.preventDefault();const p=Math.max(0,n-1);tahminSec(p);hucre[p].focus()}
   else if(v.key==='ArrowRight'){v.preventDefault();const p=Math.min(10,n+1);tahminSec(p);hucre[p].focus()}
   else if(v.key==='Home'){v.preventDefault();tahminSec(0);hucre[0].focus()}
   else if(v.key==='End'){v.preventDefault();tahminSec(10);hucre[10].focus()}})});
  const cubuk=$('.cubuk');
  const balonGoster=(n,btn)=>{if(!balon)return;balon.textContent=`${n}/10`;balon.classList.add('acik');
   const sr=$('.cubuk-sar').getBoundingClientRect(),br=(btn||hucre[n]).getBoundingClientRect();
   balon.style.left=`${Math.max(34,Math.min(sr.width-34,br.left-sr.left+br.width/2))}px`;
   balon.style.top=`${br.top-sr.top-8}px`};
  const balonGizle=()=>balon&&balon.classList.remove('acik');
  const secX=(v,sur)=>{const hit=hucre.find(b=>{const br=b.getBoundingClientRect();return v.clientX>=br.left&&v.clientX<=br.right&&v.clientY>=br.top&&v.clientY<=br.bottom});
   if(hit){const n=+hit.dataset.n;tahminSec(n);if(sur)balonGoster(n,hit);return}
   const r=cubuk.getBoundingClientRect();if(r.width>0){const n=Math.max(0,Math.min(10,Math.floor((v.clientX-r.left)/r.width*11)));tahminSec(n);if(sur)balonGoster(n,hucre[n])}};
  s.surukle(cubuk,{bas:v=>secX(v,v.pointerType!=='mouse'),tasi:v=>secX(v,true),birak:balonGizle});
  s.bas(git,yelkenAc);
  const klavye=e=>{if(!s.canli()){removeEventListener('keydown',klavye);return}
   if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
   if(document.querySelector('#ekran.acik'))return;
   if(!(document.body.classList.contains('botlu')||document.body.classList.contains('deneme')))return;
   if(!s.uygun())return;
   if(e.target&&e.target.closest&&e.target.closest('#rehber,.ust,.perde'))return;
   if(acilisBar.classList.contains('acik')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sonrakiTik&&sonrakiTik();return}
   if(e.key==='1'||e.key==='2'||e.key==='3'){const idx=+e.key-1;e.preventDefault();k.kapida?anaSec(idx):cek(idx);return}
   if(k.kapida){
    if(e.key==='ArrowLeft'){e.preventDefault();tahminSec(tahmin<0?5:Math.max(0,tahmin-1));return}
    if(e.key==='ArrowRight'){e.preventDefault();tahminSec(tahmin<0?5:Math.min(10,tahmin+1));return}
    if(e.key==='Home'){e.preventDefault();tahminSec(0);return}
    if(e.key==='End'){e.preventDefault();tahminSec(10);return}
    if((e.key==='Enter'||e.key===' ')&&ana>=0&&tahmin>=0&&!e.target.closest('.cubuk button,.torba')){e.preventDefault();yelkenAc()}}};
  addEventListener('keydown',klavye);
 }

 const bos=async()=>{while(mesgul&&!k.bitti)await s.bekle(40)};
 const enIyi=()=>[0,1,2].sort((a,b)=>puan(T[b])-puan(T[a]))[0];
 return Object.assign(k,{
  cek,anaSec,tahminSec,yelkenAc,bos,enIyi,boyut:sahne,durum:()=>({yer,mesgul,ana,tahmin,torba:[...torba],T}),
  async basla(t){turJeton++;sonrakiTik=null;Object.assign(k,{t,kapida:false,verildi:false,bitti:false,doldu:false,cekis:0});
   r=Y.rng(t.tohum*2+(s.id==='sag'?1:0));torba=[...t.torba];T=torba.map(bosTorba);yer=0;ana=tahmin=-1;mesgul=true;yelken='durgun';seriEl.classList.remove('acik');dolumBand.classList.remove('acik');acilisBar.classList.remove('acik');balon&&balon.classList.remove('acik');
   dugme.forEach((b,i)=>{b.classList.remove('acildi','en-iyi','dolum-acik','vur-r','vur-d','dolum-salla');b.querySelector('.eski').classList.remove('gercek');b.querySelector('.durum-rozet').className='durum-rozet';b.querySelector('.durum-rozet').textContent='';b.querySelector('.ic').innerHTML=sembol(i);cetele(i)});fenerCiz();sahne();
   s.soyle('Toplar geri atılıyor. Çeteleyi izle.');
   for(let j=0;j<SURE.limanAdet;j++){gorev(`Liman denemesi: <span class="n">${j+1} / ${SURE.limanAdet}</span>`);await Promise.all([0,1,2].map(i=>topOyna(i,SURE.liman,cikan(i))))}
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

/* Ufkora ortak oyun kabuğu: modal, sayı cümlesi, bölümler, süre, rehber, tahta, tam ekran.
   Önce oyun-parcalari.js yüklenir. Kullananlar: pide, panayir (sera ve golge aynı arayüzle bağlanabilir).
   U.init({teacher: öğretmen kartı alanları, get busy(): işlem sürüyor mu, tour, how, start, reset, resize, workshop, toggleMode}) */
const U=(()=>{
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=(x,d=1)=>{const r=Math.round(x*10**d)/10**d;return String(r).replace('.',',')};
const pct=x=>'%'+fmt(x*100,1);
let G=null,coach=null,esc=false;
function modal(o){
  const m=$('#modal'),c=$('#mcard');
  c.innerHTML=`<h2></h2><div class="mb"></div><div class="row"></div>`;
  c.querySelector('h2').textContent=o.title||'';
  c.querySelector('.mb').innerHTML=o.body||'';
  const r=c.querySelector('.row');
  (o.buttons||[{t:'Tamam'}]).forEach(b=>{const e=document.createElement('button');e.textContent=b.t;if(b.cls)e.className=b.cls;
    e.onclick=()=>{if(!b.keep)close();b.fn&&b.fn()};r.appendChild(e)});
  esc=!!o.esc;m.classList.add('open');
  {const fb=r.querySelector('.pri')||c.querySelector('button');fb&&fb.focus()}
  if(o.after)o.after(c);
}
function close(){$('#modal').classList.remove('open')}
function say(html,kind='info'){const s=$('#say');s.className='say '+kind;s.innerHTML=html}
// adlar verilirse bölüm numarasının yanında adı da yazılır (oyun-sahne.css şeridi).
function dots(n,cur,res,adlar){$('#dots').innerHTML=Array.from({length:n},(_,i)=>`<i class="${i===cur?'cur':''} ${res[i]?'done':''}" ${i===cur?'aria-current="step"':''} role="listitem" aria-label="Bölüm ${i+1}${adlar?`: ${adlar[i]}`:''}${res[i]?', bitti':''}">${adlar?`<b>${i+1}</b><em>${adlar[i]}</em>`:i+1}</i>`).join('')}
function stars(have,max){$('#stars').innerHTML=`<b>★</b> ${have} / ${max}`}
function story(t){$('#story').textContent=t}
let t0=0,acc=0,run=false,tick=null;
const clk={start(){if(run)return;run=true;t0=performance.now();tick=tick||setInterval(draw,500)},
 stop(){if(!run)return;acc+=performance.now()-t0;run=false},reset(sn=0){acc=sn*1000;run=false;draw()},
 sec(){return Math.floor((acc+(run?performance.now()-t0:0))/1000)}};
function draw(){const s=clk.sec();$('#clock').textContent=`Süre ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
function fit(cv){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
  cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));
  const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);return{ctx:x,w:r.width,h:r.height}}
function rr(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()}
function init(game){G=game;
  const nav=$('.tools');$('#dots').setAttribute('role','list');
  if(G.teacher){const b=document.createElement('button');b.id='bCard';b.textContent='Öğretmen kartı';b.onclick=()=>UfkoraOyun.kart(G.teacher);nav.insertBefore(b,$('#bBoard'))}
  {const b=document.createElement('button');b.id='bMenu';b.textContent='Araçlar';b.setAttribute('aria-expanded','false');
   const set=v=>{nav.classList.toggle('acik',v);b.setAttribute('aria-expanded',v)};b.onclick=()=>set(!nav.classList.contains('acik'));nav.prepend(b);
   nav.addEventListener('click',e=>{if(e.target!==b&&e.target.closest('button'))set(false)})}
  document.querySelectorAll('.tools button').forEach(b=>b.type='button');
  $('#bHow').onclick=()=>G.how();
  $('#bTour').onclick=()=>{if(G.busy)return;if(G.workshop)G.toggleMode(),$('#bMode').textContent='Atölye modu';close();G.tour()};
  $('#bMode').onclick=()=>{if(G.busy)return;stopTour();G.toggleMode();$('#bMode').textContent=G.workshop?'Oyuna dön':'Atölye modu'};
  $('#bBoard').onclick=()=>{document.body.classList.toggle('tahta');$('#bBoard').classList.toggle('on');setTimeout(()=>G.resize&&G.resize(),50)};
  $('#bFull').onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>say('Bu görünümde tam ekran açılamıyor.','bad'))}catch(e){say('Bu görünümde tam ekran açılamıyor.','bad')}};
  $('#bReset').onclick=()=>G.busy||modal({title:'Yeniden başlat?',esc:true,body:'<p>Bütün bölümler ve yıldızlar sıfırlanır, aynı sayılarla baştan başlarsın.</p>',buttons:[{t:'Vazgeç',cls:'ghost'},{t:'Yeniden başlat',cls:'pri',fn:()=>{stopTour();clk.reset();G.reset()}}]});
  new ResizeObserver(()=>G.resize&&G.resize()).observe($('#stage'));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal').classList.contains('open')&&esc)close()});
  document.fonts&&document.fonts.ready.then(()=>G.resize&&G.resize());
  draw();G.start();
}
const stopTour=()=>coach&&coach();
function tour(steps,done){let i=0,timer=null,mover=null,over=false;stopTour();
 const box=document.createElement('div');box.id='coach';box.setAttribute('role','dialog');box.setAttribute('aria-label','Başlangıç rehberi');document.body.appendChild(box);
 const clr=()=>document.querySelectorAll('.coach-hi').forEach(e=>e.classList.remove('coach-hi'));
 const kill=()=>{over=true;coach=null;clearInterval(timer);clearInterval(mover);box.remove();clr()};coach=kill;
 const end=()=>{kill();done&&done()};
 const place=el=>{const bw=Math.min(380,innerWidth-24);box.style.width=bw+'px';const bh=box.offsetHeight;let L=(innerWidth-bw)/2,T=innerHeight-bh-12;
  if(el&&innerWidth<=760){const r=el.getBoundingClientRect();T=(r.top+r.height/2>innerHeight/2&&r.height<innerHeight*.45)?12:innerHeight-bh-12}
  if(el&&innerWidth>760){const r=el.getBoundingClientRect();L=Math.max(12,Math.min(innerWidth-bw-12,r.left+r.width/2-bw/2));
   if(r.height>innerHeight*.45){T=r.top+16}else if(r.left>bw+40&&r.left>innerWidth/2){L=r.left-bw-18;T=Math.max(12,Math.min(innerHeight-bh-12,r.top+r.height/2-bh/2))}else if(r.bottom+12+bh<innerHeight)T=r.bottom+12;else T=Math.max(12,r.top-bh-12)}
  box.style.left=L+'px';box.style.top=Math.max(8,T)+'px'};
 const show=()=>{if(over)return;clearInterval(timer);clearInterval(mover);clr();if(i>=steps.length)return end();const s=steps[i],last=i===steps.length-1;
  const el=s.el?document.querySelector(s.el):null;if(el){el.classList.add('coach-hi');el.scrollIntoView({block:innerWidth<=760?'center':'nearest'})}
  box.innerHTML=`<div class="ct">Başlangıç rehberi · ${i+1}/${steps.length}</div><p>${s.t}</p><div class="row">${s.check?'<span class="cw">Hamle sende</span>':`<button class="pri" data-a="next">${last?(s.go||'Oyuna başla'):'Devam'}</button>`}${last?'':'<button data-a="skip">Atla</button><button class="ghost" data-a="end">Rehberi kapat</button>'}</div>`;
  box.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const a=b.dataset.a;if(a==='end')return end();if(a==='skip'&&s.skip){clearInterval(timer);await s.skip();await sleep(250)}i++;show()});
  place(el);mover=setInterval(()=>place(el),300);
  if(s.check)timer=setInterval(()=>{if(s.check()){clearInterval(timer);setTimeout(()=>{if(!over&&steps[i]===s){i++;show()}},s.delay??700)}},200);
  (box.querySelector('.pri')||box.querySelector('button'))?.focus({preventScroll:true})};
 show()}
const sleep=ms=>new Promise(r=>setTimeout(r,reduced?0:ms));
const ease=t=>t<.5?2*t*t:1-(-2*t+2)**2/2;
function anim(ms,fn){return new Promise(r=>{if(reduced){fn(1);return r()}const s=performance.now();const f=n=>{const t=Math.min(1,(n-s)/ms);fn(ease(t));t<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})}
const gcd=(a,b)=>b?gcd(b,a%b):a;
const GD=["'ın","'in","'nin","'ün","'ün","'in","'nın","'nin","'in","'un"],GT=["","'un","'nin","'un","'ın","'nin","'ın","'in","'in","'ın"];
const gen=n=>n+(n===0?"'ın":n%100===0?"'ün":n%10?GD[n%10]:GT[(n/10|0)%10]);
return{tour,gen,$,modal,close,say,dots,stars,story,clk,fit,rr,init,stopTour,sleep,anim,reduced,fmt,pct,gcd};
})();

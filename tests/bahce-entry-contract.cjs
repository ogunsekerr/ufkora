// Dependency-free VM contract checks. This is not a browser/layout test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('oyun-atolyesi/bahce.html','utf8');
function boot(query='',store={}){
 let now=0;const nodes=new Map(),listeners={};
 function node(id){if(nodes.has(id))return nodes.get(id);const classes=new Set();const n={id,value:'',checked:false,disabled:false,open:false,textContent:'',className:'',dataset:{},classList:{add(...c){c.forEach(x=>classes.add(x))},remove(...c){c.forEach(x=>classes.delete(x))},contains(c){return classes.has(c)},toggle(c,v){if(v??!classes.has(c))classes.add(c);else classes.delete(c)}},focus(){doc.activeElement=n},events:{},addEventListener(k,fn){n.events[k]=fn},showModal(){n.open=true},close(){n.open=false;n.events.close?.()},querySelector(){return null},querySelectorAll(){return []},getContext(){return {}},set innerHTML(v){this._html=v;for(const m of v.matchAll(/id="([^"]+)"/g))node(m[1])},get innerHTML(){return this._html||''}};nodes.set(id,n);return n}
 for(const m of html.matchAll(/id="([^"]+)"/g))node(m[1]);
 const radios={difficulty:['easy','medium','hard'],duration:['0','60','120','180']};for(const [name,vals]of Object.entries(radios))for(const val of vals){const n=node(name+val);n.value=val;let checked=val===vals[0];Object.defineProperty(n,'checked',{get(){return checked},set(v){if(v)for(const peer of vals)if(peer!==val)node(name+peer).checked=false;checked=v}})}
 const doc={hidden:false,documentElement:{outerHTML:html},body:{classList:{toggle(){},contains(){return false}}},getElementById:node,addEventListener(k,f){listeners[k]=f},querySelector(selector){const m=selector.match(/\[name=(\w+)\](?:\[value="(\w+)"\]|:checked)/);if(m)return m[2]?node(m[1]+m[2]):radios[m[1]].map(x=>node(m[1]+x)).find(x=>x.checked);return null},querySelectorAll(){return []}};
 const ctx=vm.createContext({document:doc,location:{search:query},URLSearchParams,performance:{now:()=>now},matchMedia:()=>({matches:true}),localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=v}},requestAnimationFrame(){},setInterval(){},setTimeout(){},clearTimeout(){},MutationObserver:class{observe(){}},window:{},console,Image:class{}});
 vm.runInContext(fs.readFileSync('features/shared/oyun-sahne.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('features/shared/oyun-parcalari.js','utf8'),ctx);ctx.UfkoraOyun=ctx.window.UfkoraOyun;
 vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1]+"\nfunction guess(){const q=LEVELS[level].predict;if(q){prediction=q.truth;$('overlay').classList.add('hide');resumeGame()}}",ctx);
 function run(code){return vm.runInContext(code,ctx)}
 function select(name,value){for(const val of radios[name])node(name+val).checked=val===String(value)}
 return {run,node,doc,select,advance(ms){now+=ms;run('syncClock()')},visibility(hidden){doc.hidden=hidden;listeners.visibilitychange()},ctx};
}
let t=boot('?difficulty=invalid&duration=60x&level=99');assert.equal(t.run('difficulty'), 'easy');assert.equal(t.run('duration'),0);assert.equal(t.run('pendingLevel'),0);assert.equal(t.run('clockRunning'),false);
t=boot('?difficulty=hard&difficulty=easy&duration=60&duration=120');assert.equal(t.run('difficulty'),'easy');assert.equal(t.run('duration'),0);
for(const mode of ['easy','medium','hard']){t=boot(`?difficulty=${mode}&duration=60&level=2`);t.advance(5000);assert.equal(t.run('phase'),'menu');assert.equal(t.run('clockRunning'),false);t.run('start(pendingLevel)');assert.equal(t.run('level'),1);assert.equal(t.run('showMeasure'),mode==='easy');t.run('rect={x:0,y:0,w:4,h:6};update()');const before=t.node('counters').innerHTML;assert.equal(before.includes('20 m'),mode==='easy');assert.equal(before.includes('4 × 6'),mode!=='hard');t.run('build()');assert.equal(t.run('phase'),'paint');assert(t.node('counters').innerHTML.includes('20 m'));}
t=boot('?duration=60');t.run('start()');t.advance(2000);assert.equal(t.run('remaining'),58000);t.run('pauseGame()');t.advance(9000);assert.equal(t.run('remaining'),58000);t.run('resumeGame()');t.advance(1000);assert.equal(t.run('remaining'),57000);t.visibility(true);t.advance(120000);assert.equal(t.run('remaining'),57000);t.visibility(false);t.advance(1000);assert.equal(t.run('remaining'),56000);t.run('best[0]=3');t.advance(56000);assert.equal(t.run('phase'),'expired');assert.equal(t.run('clockRunning'),false);assert.equal(t.run('best[0]'),3);t.node('timedRetry').onclick();assert.equal(t.run('remaining'),60000);assert.equal(t.run('rect'),null);assert.equal(t.run('painted.size'),0);t.run('menu()');assert.equal(t.run('clockRunning'),false);
// Every original mathematical task remains solvable in all difficulty modes.
for(const mode of ['easy','medium','hard']){t=boot(`?difficulty=${mode}&duration=120`);for(let level=0;level<8;level++){t.run(`start(${level});guess()`);const valid=t.run(`(()=>{for(let w=1;w<=12;w++)for(let h=1;h<=7;h++){let r={x:0,y:0,w,h};if(!validate(r,LEVELS[level]))return r}return null})()`);assert(valid,`task ${level}`);t.run(`rect=${JSON.stringify(valid)};build();for(let y=0;y<rect.h;y++)for(let x=0;x<rect.w;x++)paint({x,y});complete()`);assert.equal(t.run('phase'),'question');t.run(`if(LEVELS[level].options)selected=LEVELS[level].correct;else $('answer').value=String(LEVELS[level].answer);verify()`);assert.equal(t.run('phase'),'won');assert.equal(t.run('clockRunning'),false);assert.equal(t.run('best[level]'),3)}assert.equal(t.run('total()'),24);t.run('start(0)');t.advance(120000);assert.equal(t.run('total()'),24)}
t=boot();t.run('start()');t.advance(999999);assert.equal(t.run('phase'),'build');assert.equal(t.run('clockRunning'),false);t.run("cv.onkeydown({key:'Enter',preventDefault(){}});cv.onkeydown({key:'ArrowRight',preventDefault(){}});cv.onkeydown({key:'ArrowDown',preventDefault(){}});cv.onkeydown({key:'Enter',preventDefault(){}})");assert.equal(t.run('rect.w'),1);assert.equal(t.run('rect.h'),1);
for(const seconds of [60,120,180]){t=boot('?duration='+seconds);t.run('start()');assert.equal(t.run('remaining'),seconds*1000);t.node('teacher').onclick();t.advance(10000);assert.equal(t.run('remaining'),seconds*1000);t.node('closeTeacher').onclick();t.advance(1000);assert.equal(t.run('remaining'),seconds*1000-1000);t.run('start(1)');assert.equal(t.run('remaining'),seconds*1000)}
console.log('PASS: URL fallback/duplicates; no autostart; three real support levels; timed/untimed; pause/background; expiry/retry; keyboard corners; all 8 tasks × 3 modes; stars preserved. Browser/layout not tested.');

assert.ok(!html.includes('reduce?0:65'),'No completion confetti');
assert.ok(html.includes('class="clay-stamp"'),'Completion stamp exists');
assert.ok(html.includes('↻ Yeniden dene.'),'Retry includes text and sign');

// Normal fence completion must not depend on requestAnimationFrame delivery.
t=boot('?duration=60');t.run("reduce=false;start(0);rect={x:0,y:0,w:4,h:3};build()");
assert.equal(t.run('phase'),'fence');t.advance(800);assert.equal(t.run('phase'),'fence');
t.run('pauseGame()');t.advance(5000);assert.equal(t.run('phase'),'fence');t.run('resumeGame()');
t.visibility(true);t.advance(5000);assert.equal(t.run('phase'),'fence');t.visibility(false);
t.advance(800);assert.equal(t.run('phase'),'paint');assert.equal(t.run('remaining'),60000);
console.log('PASS normal fence without render frames; help/background pause; task time preserved');

// The quantity a task asks for stays hidden until the question is answered.
for(const mode of ['easy','medium','hard']){
 for(const [level,hidden] of [[0,'12 / 12'],[2,'16 / 16'],[4,'22 m'],[5,'28 m'],[7,'18 m']]){
  t=boot(`?difficulty=${mode}`);t.run(`start(${level});guess()`);
  const valid=t.run(`(()=>{for(let w=1;w<=12;w++)for(let h=1;h<=7;h++){let r={x:0,y:0,w,h};if(!validate(r,LEVELS[level]))return r}return null})()`);
  t.run(`rect=${JSON.stringify(valid)};update()`);assert.ok(!t.node('counters').innerHTML.includes(hidden),`build ${level} ${mode}`);
  t.run(`build();for(let y=0;y<rect.h;y++)for(let x=0;x<rect.w;x++)paint({x,y});update()`);assert.ok(!t.node('counters').innerHTML.includes(hidden),`paint ${level} ${mode}`);
  t.run('complete()');assert.ok(!t.node('counters').innerHTML.includes(hidden),`question ${level} ${mode}`);
  t.run(`if(LEVELS[level].options)selected=LEVELS[level].correct;else $('answer').value=String(LEVELS[level].answer);verify();answerDone=true;update()`);
 }
}
// "En yeşil tasarım" asks for a prediction before drawing and shows it beside the result.
t=boot();t.run('start(6)');assert.ok(t.node('sheet').innerHTML.includes('TAHMİN ET'));
t.node('prediction').value='20';t.node('savePrediction').onclick();assert.equal(t.run('prediction'),20);assert.equal(t.run('paused'),false);
t.run(`rect={x:0,y:0,w:6,h:6};build();for(let y=0;y<6;y++)for(let x=0;x<6;x++)paint({x,y});complete();$('answer').value='36';verify()`);
assert.ok(t.node('sheet').innerHTML.includes('Tahminin: <b>20 m²</b>'));
console.log('PASS asked quantity hidden until answered (5 tasks × 3 modes); prediction before task 7');

// Öğretmen raporundaki hata: çizilmemiş bahçe sayılmaz; yanlış bahçe, yanlış cevap ve açılan cevap sayılır; biten görev yeniden sayılmaz.
t=boot();
const cevapla=(level,once)=>{t.run(`start(${level});guess()`);t.run('rect=null;build()');t.run(`rect={x:0,y:0,w:1,h:1};build()`);const v=t.run(`(()=>{for(let w=1;w<=12;w++)for(let h=1;h<=7;h++){let r={x:0,y:0,w,h};if(!validate(r,LEVELS[level]))return r}})()`);t.run(`rect=${JSON.stringify(v)};build();for(let y=0;y<rect.h;y++)for(let x=0;x<rect.w;x++)paint({x,y});complete();${once}`)};
cevapla(0,"$('answer').value='999';verify();$('answer').value=String(LEVELS[0].answer);verify()");assert.equal(t.run('hata.metin(1)'),'2,0,0,0,0,0,0,0');
cevapla(1,'finishQuestion(false)');assert.equal(t.run('hata.metin(1)'),'2,2,0,0,0,0,0,0');
cevapla(0,'finishQuestion(false)');assert.equal(t.run('hata.metin(1)'),'2,2,0,0,0,0,0,0');
console.log('PASS hata sayacı');

// Rounds: every generated task is solvable, its stated answer is right, and consecutive rounds differ.
t=boot();
const rounds=JSON.parse(t.run(`JSON.stringify(Array.from({length:200},(_,r)=>levelsFor(r).map((l,i)=>{const fits=[];for(let w=1;w<=12;w++)for(let h=1;h<=7;h++)if(!validate({x:0,y:0,w,h},l))fits.push([w,h]);return{l,fits}})))`));
rounds.forEach((tasks,r)=>{
 tasks.forEach(({l,fits},i)=>{
  assert.ok(fits.length,`round ${r} task ${i} solvable`);assert.ok(!/NaN|undefined|null/.test(JSON.stringify(l)),`round ${r} task ${i} text`);
  for(const [w,h] of fits){
   const area=w*h,perimeter=2*(w+h);
   if(!l.options)assert.equal(l.answer,l.kind==='gate'?perimeter-l.gate:l.kind==='sideArea'?perimeter:area,`round ${r} task ${i} answer`);
   if(l.gate)assert.equal((w-l.gate)%2,0,'gate centred in both orientations');
   if(l.predict?.options&&l.ref){const now=l.kind==='sideArea'?perimeter:area,before=l.kind==='sideArea'?2*(l.ref.w+l.ref.h):l.ref.w*l.ref.h;assert.equal(l.predict.truth,now>before?0:now===before?1:2,`round ${r} task ${i} prediction`)}
  }
  if(l.options){assert.ok(l.correct>=0);assert.equal(new Set(l.options).size,3)}
  if(r)assert.notEqual(l.brief,rounds[r-1][i].l.brief,`round ${r} task ${i} changes`);
 });
 assert.notEqual(tasks[1].l.p,tasks[6].l.p,'task 4 explanation must not reveal task 7');
});
// Progress survives reload; old star-only saves migrate; damaged saves are ignored.
const store={};t=boot('',store);t.run('start(2)');
t=boot('',store);assert.equal(t.run('pendingLevel'),2);t.run("start(2);prediction=2;$('overlay').classList.add('hide');resumeGame();rect={x:0,y:0,w:8,h:2};build();for(let y=0;y<2;y++)for(let x=0;x<8;x++)paint({x,y});complete();$('answer').value='16';verify()");
t=boot('',store);assert.equal(t.run('best[2]'),3);assert.equal(t.run('preds[2]'),true);assert.equal(t.run('pendingLevel'),3);assert.equal(boot('?level=6',store).run('pendingLevel'),5);
t.run('finale()');assert.ok(t.node('sheet').innerHTML.includes('1 tahminden 1 tanesi tuttu'));t.node('again').onclick();assert.equal(t.run('phase'),'menu');
t=boot('',store);assert.equal(t.run('round'),1);assert.equal(t.run('total()'),0);assert.equal(t.run('LEVELS[1].p'),18);
t=boot('',{'bahce-mimari-v2':'[3,2,0,0,0,0,0,0]'});assert.equal(t.run('total()'),5);assert.equal(t.run('pendingLevel'),2);
t=boot('',{'bahce-mimari-v3':'{"best":"x"}'});assert.equal(t.run('total()'),0);assert.equal(t.run('pendingLevel'),0);
console.log('PASS 200 rounds × 8 tasks; resume, finale, new round, migration, damaged save');

// A sparse pointer stroke must fill intermediate cells; one undo removes only the last cell.
t=boot('?difficulty=hard');t.run('start(0);build()');assert.equal(t.run('attempts'),0,'empty build must not unlock hard-mode help');
t.run('rect={x:2,y:1,w:4,h:3};build();paintStroke({x:G.x+2.5*G.s,y:G.y+1.5*G.s},{x:G.x+5.5*G.s,y:G.y+1.5*G.s})');
assert.equal(t.run('painted.size'),4);assert.equal(t.run('cursor.x'),2);assert.equal(t.run('cursor.y'),1);
t.run('paintStroke({x:G.x+5.5*G.s,y:G.y+2.5*G.s},{x:G.x+2.5*G.s,y:G.y+2.5*G.s});paintStroke({x:G.x+2.5*G.s,y:G.y+3.5*G.s},{x:G.x+5.5*G.s,y:G.y+3.5*G.s})');
assert.equal(t.run('painted.size'),12);t.run('undo()');assert.equal(t.run('painted.size'),11);assert.match(t.node('message').textContent,/geri alındı/);
t.run('paint({x:5,y:3});complete()');assert.equal(t.run('phase'),'question');t.node('answer').value='99';t.node('verify').onclick();assert.match(t.node('result').textContent,/Çim sıralarını/);
// Expanded rounds vary measurements but an old partial save retains its original task set until the next round.
const legacy={'bahce-mimari-v3':JSON.stringify({round:5,best:[3,0,0,0,0,0,0,0],next:1})};t=boot('',legacy);
assert.equal(t.run('eskiOlculer'),true);assert.equal(t.run('LEVELS[1].p'),18);t.run('save()');assert.equal(boot('',legacy).run('LEVELS[1].p'),18);t.run('newRound()');assert.equal(t.run('eskiOlculer'),false);assert.equal(t.run('LEVELS[1].p'),14);
t=boot();assert.equal(t.run('new Set(Array.from({length:10},(_,r)=>levelsFor(r)[0].brief)).size'),10);
console.log('PASS fast strokes, hard-mode empty confirmation, specific feedback, legacy progress, expanded task pool');


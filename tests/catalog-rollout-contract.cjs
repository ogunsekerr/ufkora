// Executes the actual catalog renderer with a small DOM. No layout/device claims.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Node{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.attrs={};this.style={setProperty(){}};this.events={};this._value=undefined;this.className='';this.textContent='';this.classList={add:x=>this.classes().add(x),toggle:(x,on)=>{const s=this.classes();if(on??!s.has(x))s.add(x);else s.delete(x)},contains:x=>this.classes().has(x)};}
 classes(){return this._classes??=new Set(this.className.split(' ').filter(Boolean))}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 get childNodes(){return this.children}
 set value(v){this._value=v}get value(){return this._value??(this.tagName==='select'?this.children[0]?.value:'')??''}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.events[k]=f}focus(){this.doc.activeElement=this}
 contains(n){return this===n||this.children.some(c=>c.contains(n))}replaceChildren(){this.children=[]}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 replaceWith(...nodes){const p=this.parent,i=p.children.indexOf(this);p.children.splice(i,1,...nodes);nodes.forEach(n=>n.parent=p)}
 querySelector(s){return walk(this).find(n=>s[0]==='.'?n.className.split(' ').includes(s.slice(1)):n.tagName===s)||null}
}
function walk(n){return n.children.flatMap(c=>[c,...walk(c)])}
function boot(grade,disabled=[]){const nodes=new Map(),get=id=>{if(!nodes.has(id)){const n=new Node(['topic','type'].includes(id)?'select':'div');n.id=id;nodes.set(id,n)}return nodes.get(id)};
 for(const id of ['topic','type'])get(id).value='';get('search').value='';
 const doc={activeElement:null,body:new Node(),title:'',getElementById:get,createElement:t=>new Node(t),querySelector:s=>get(s)};for(const n of nodes.values())n.doc=doc;
 const context={document:doc,location:{search:'?sinif='+grade},URLSearchParams,Set,clearTimeout(){},setTimeout:f=>{f()},IntersectionObserver:class{observe(){}unobserve(){}disconnect(){}},window:{}};
 const ctx=vm.createContext(context);vm.runInContext(fs.readFileSync('catalog.js','utf8'),ctx);
 context.window.UfkoraClay={make:()=>new Node(),kind:()=>''};context.window.UfkoraPilotPreview={create:()=>new Node()};
 for(const g of [6,7,8])if(!disabled.includes(g))vm.runInContext(fs.readFileSync('features/workshop/grade-'+g+'.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('features/workshop/catalog.js','utf8'),ctx);
 return {get,doc,ctx,all:()=>walk(get('catalog')),filter(id,value){get(id).value=value;get(id).events[id==='search'?'input':'change']()}};
}
for(const [g,count,color]of [[6,6,'green'],[7,3,'blue']]){
 const t=boot(g);assert(t.doc.body.classList.contains(color));assert.equal(t.get('catalog').classList.contains('catalog-topics'),true);
 assert.equal(t.all().filter(n=>n.tagName==='article').length,count);
 const expected=vm.runInContext('window.UFKORA_CATALOG.filter(x=>x.grade==='+g+').map(x=>x.url)',t.ctx);
 assert.deepEqual(t.all().filter(n=>n.tagName==='a').map(n=>n.href).sort(),Array.from(expected).sort());
 t.filter('search','zzzz-no-result');assert.equal(t.get('empty').hidden,false);assert.equal(t.all().filter(n=>n.tagName==='article').length,0);
 t.get('reset-filters').events.click();assert.equal(t.get('empty').hidden,true);
 t.filter('topic',g===6?'Sayılar':'Geometri');assert(t.all().filter(n=>n.tagName==='article').length>=1);
 t.get('reset-filters').events.click();t.filter('type','Oyun');assert.equal(t.all().filter(n=>n.tagName==='article').length,count);
 t.get('reset-filters').events.click();const v=t.get('.catalog-primary').children[0].children[1];v.value='cards';v.events.change();assert.equal(t.get('catalog').classList.contains('catalog-topics'),false);
 const rollback=boot(g,[g]);assert.equal(rollback.get('catalog').classList.contains('catalog-topics'),false);
}
for(const g of [4,9]){const y=boot(g);assert(y.doc.body.classList.contains('invalid-grade'));assert.equal(y.all().length,0)}
assert.match(boot(4).get('catalog-status').textContent,/4\. sınıf içerikleri kaldırıldı/);
const bos=boot(8);assert(bos.doc.body.classList.contains('purple'));assert.equal(bos.all().length,0);assert.match(bos.get('catalog-status').textContent,/hazırlanıyor/);
const invalid=boot(9);assert(invalid.doc.body.classList.contains('invalid-grade'));
const queue=JSON.parse(fs.readFileSync('docs/design/T59-rollout-backlog.json'));assert.equal(queue.units.length,47);assert.equal(new Set(queue.units.flatMap(u=>u.tasks.map(t=>t.id))).size,282);
console.log('PASS grades 6/7, empty 8, removed 4: counts, colors, URLs, topic/type/search/empty/reset, cards fallback and independent rollback; 47 queues/282 unique tasks. DOM simulation only.');
// Biten oyunlar her sınıfta, iki görünümde de, sırasıyla en başta.
for(const [g,titles]of [[5,['Bahçe Mimarı','Işık Rotası','Çember Tamircisi','Sayı Kargo','Çit Koşusu','Simyacının İksiri','Açı Ustası','Çokgen Atölyesi']],[6,['Paylaşım Makinesi','Sera Planlayıcısı','Panayır Müfettişi','Keçi Geçidi','Şerbetçi Yarışı','Rüzgâr Torbaları']],[7,['Gölge Müzesi','Vinç Yarışı','Aynanın Diğer Tarafı']]]){
 const t=boot(g),order=()=>t.all().filter(n=>n.tagName==='h3'||(n.tagName==='h2'&&n.className!=='topic-row-title')).map(n=>n.textContent).slice(0,titles.length);
 const konu=vm.runInContext('Object.fromEntries(window.UFKORA_CATALOG.filter(x=>x.grade==='+g+').map(x=>[x.title,x.topic]))',t.ctx),konuGore=[...new Set(['Geometri','Sayılar',...titles.map(x=>konu[x])])].flatMap(k=>titles.filter(x=>konu[x]===k));
 assert.deepEqual(order(),konuGore);const v=t.get('.catalog-primary').children[0].children[1];v.value='cards';v.events.change();assert.deepEqual(order(),titles);
}
console.log('PASS grades 5, 6 and 7: topic rows keep the featured order, cards view shows it as is.');

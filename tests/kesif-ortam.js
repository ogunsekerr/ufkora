// kesif.html betiğini küçük bir DOM ile çalıştırır; tarayıcı ya da yerleşim testi değildir.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const kok=path.join(__dirname,'..'),oku=p=>fs.readFileSync(path.join(kok,p),'utf8');
const html=oku('oyun-atolyesi/kesif.html');
module.exports=function boot(query,store={}){
 let now=0,dialog=false;const nodes=new Map(),events={},ends=[],resumes=[];
 const context=new Proxy({},{get:(_,k)=>/^create.*Gradient$/.test(k)?()=>({addColorStop(){}}):()=>{},set:()=>true});
 function node(id){
  if(nodes.has(id))return nodes.get(id);const classes=new Set();
  const n={id,children:[],value:'',checked:false,textContent:'',hidden:false,disabled:false,style:{},attrs:{},classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),toggle:(x,v)=>{if(v??!classes.has(x))classes.add(x);else classes.delete(x)}},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},append(...x){this.children.push(...x)},focus(){},getContext:()=>context,addEventListener(){},showModal(){dialog=true},close(){dialog=false},
   set innerHTML(v){this.children=[];this._html=v;for(const m of v.matchAll(/id="([^"]+)"/g)){nodes.delete(m[1]);node(m[1])}for(const m of v.matchAll(/name="(difficulty|duration)" value="([^"]+)" (checked)?/g)){const r=node(m[1]+m[2]);r.value=m[2];r.checked=!!m[3]}},get innerHTML(){return this._html||''}};
  nodes.set(id,n);return n;
 }
 for(const m of html.matchAll(/id="([^"]+)"/g))node(m[1]);
 let g=0;const doc={hidden:false,documentElement:{},body:node('body'),getElementById:node,createElement:()=>node('yeni'+g++),addEventListener(k,f){events[k]=f},querySelector(s){if(s==='dialog[open]')return dialog?{}:null;const m=s.match(/\[name=(\w+)\]:checked/);return m?[...nodes.values()].find(n=>n.id.startsWith(m[1])&&n.checked):node(s)}};
 const sandbox={document:doc,location:{search:query},URLSearchParams,performance:{now:()=>now},setInterval(){},console,Image:class{},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}}};
 sandbox.window=sandbox;const ctx=vm.createContext(sandbox);
 vm.runInContext(oku('features/shared/oyun-parcalari.js'),ctx);
 sandbox.UfkoraOyun.bitis=o=>ends.push(o);sandbox.UfkoraOyun.devam=o=>resumes.push(o);
 vm.runInContext(oku('features/ogretmen/kartlar.js'),ctx);vm.runInContext(oku('features/ogretmen/sonuc-kodu.js'),ctx);
 vm.runInContext(oku('features/shared/oyun-sahne.js'),ctx);
 for(const m of html.matchAll(/src="\.\.\/(features\/kesif\/[^?"]+)/g))vm.runInContext(oku(m[1]),ctx);
 vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
 const run=s=>vm.runInContext(s,ctx);
 const t={run,node,store,ends,resumes,html,advance(ms){now+=ms;run('tick()')},hide(v){doc.hidden=v;events.visibilitychange()},dialog(v){dialog=v;run('tick()')},start(){run('begin()')},
  guess(v){run(`setDraft(${v});lockGuess()`)},
  answer(){return run('info().answer')},
  solve(){run('def.sina.coz();check()')},
  // Bu görevde eksik bırakılabilecek iş yoksa false döner.
  eksik(){return run('(()=>{if(!def.sina.eksik||def.sina.eksik()===false)return false;check();return true})()')},
  wrong(){run('def.sina.yanlis();check()')}};
 return t;
};

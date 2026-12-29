(()=>{'use strict';
const colors={5:'yellow',6:'green',7:'blue',8:'purple'},grade=Number(new URLSearchParams(location.search).get('sinif')),catalog=document.getElementById('catalog'),status=document.getElementById('catalog-status'),search=document.getElementById('search'),topic=document.getElementById('topic'),type=document.getElementById('type');
if(!Object.hasOwn(colors,grade)){document.body.classList.add('invalid-grade');status.textContent=grade===4?'4. sınıf içerikleri kaldırıldı. Oyunlar 5, 6 ve 7. sınıfta; yukarıdan birini seç.':'Yukarıdan bir sınıf seçerek oyunlarını açabilirsin.';return}
document.body.classList.add(colors[grade]);document.title=grade+'. Sınıf Atölyesi — Ufkora';document.getElementById('grade-title').textContent=grade+'. sınıf atölyesi';document.getElementById('grade-badge').textContent=grade;document.querySelector('[data-grade="'+grade+'"]').setAttribute('aria-current','page');
if(grade===8)document.getElementById('grade-description').textContent='8. sınıf oyunları hazırlanıyor.';
const themes={5:['#edca69','#eee7c8','angle','Açıları ve şekilleri keşfet.'],6:['#9dbb87','#dce8d5','balance','İlişkileri dengeye getir.'],7:['#87b9d1','#d9e8eb','geometry','Matematiğe farklı açılardan bak.'],8:['#baa0d0','#e5dcef','cubes','Parçaları birleştir, bütünü gör.']},theme=themes[grade];
document.body.style.setProperty('--world-bg',theme[1]);document.body.style.setProperty('--world-color',theme[0]);
document.getElementById('class-world-caption').textContent=theme[3];document.getElementById('class-world-object').append(window.UfkoraClay.make(theme[2]));
const motifObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('motif-seen');motifObserver.unobserve(e.target)}}),{threshold:.5});
// Finished games carry a "featured" order in catalog.js and always come first.
const rank=x=>x.featured||99,items=window.UFKORA_CATALOG.filter(x=>x.grade===grade).sort((a,b)=>rank(a)-rank(b));
// 8. sınıfta henüz içerik yok: boş filtreler yerine bir sonraki adımı söyle.
if(!items.length){document.querySelector('.catalog-primary').hidden=true;document.getElementById('catalog-filters').hidden=true;document.getElementById('empty').hidden=true;status.textContent=grade+'. sınıf oyunları hazırlanıyor. Şimdilik 7. sınıf oyunlarını deneyebilirsin.';return}
[...new Set(items.map(x=>x.topic))].forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;topic.append(o)});
// Each rollout package can be disabled independently; missing packages retain cards.
const topicGrades=new Set([5,...(window.UfkoraCatalogTopicGrades||[])]),enhanced=topicGrades.has(grade);
const viewLabel=el('label','catalog-view-label'),view=el('select');
if(enhanced){view.id='catalog-view';const caption=el('span','','Görünüm');viewLabel.append(caption,view);[['topics','Konu sıraları'],['cards','Kartlar']].forEach(([value,text])=>{const o=el('option','',text);o.value=value;view.append(o)});document.querySelector('.catalog-primary').append(viewLabel);view.addEventListener('change',render);}
let announcementTimer;
status.setAttribute('aria-atomic','true');status.tabIndex=-1;
const normalize=s=>s.toLocaleLowerCase('tr-TR');
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
function render(reason='filter'){
const focusWasInResults=catalog.contains(document.activeElement);
const q=normalize(search.value.trim()),filtered=items.filter(x=>(!q||normalize([x.title,x.desc,x.topic,...x.codes].join(' ')).includes(q))&&(!topic.value||x.topic===topic.value)&&(!type.value||x.type===type.value));
motifObserver.disconnect();catalog.replaceChildren();
const topicMode=enhanced&&view.value==='topics';
catalog.classList.toggle('catalog-topics',topicMode);
const rows=new Map();
// Only occupied rows are rendered, in the catalog's existing topic order.
const hepsi=items.every(x=>x.featured);
const topicOrder=[...new Set(['Geometri','Sayılar','Karma konular',...items.map(x=>x.topic)])];
const ordered=topicMode&&!hepsi?[...filtered].sort((a,b)=>topicOrder.indexOf(a.topic)-topicOrder.indexOf(b.topic)).sort((a,b)=>rank(a)-rank(b)):filtered;
const featured=filtered.filter(x=>x.featured).length;
// Bütün içerik öne çıkansa "öne çıkan" bir şey söylemez: satırlar konuya göre ayrılır.
ordered.forEach(x=>{
let destination=catalog;
if(topicMode){
 const row=x.featured&&!hepsi?(featured>1?'Öne çıkan oyunlar':'Öne çıkan oyun'):x.topic;
 if(!rows.has(row)){
 const section=el('section',x.featured?'topic-row topic-row--featured':'topic-row'),heading=el('h2','topic-row-title',row),list=el('ul',(x.featured&&featured===1)||items.length<3?'topic-list topic-list--wide':'topic-list');
 list.setAttribute('role','list');heading.id='topic-row-'+rows.size;section.setAttribute('aria-labelledby',heading.id);section.append(heading,list);catalog.append(section);rows.set(row,list);
 }
 const item=el('li','topic-item');rows.get(row).append(item);destination=item;
}

const card=el('article','activity-card'),a=el(x.preview||topicMode?'div':'a','activity-launch');if(!x.preview&&!topicMode)a.href=x.url;if(x.preview)card.dataset.previewId=x.preview.id;
const visual=el('div','activity-visual'),img=el('img');img.src=x.image;img.alt=x.preview?.imageAlt||'';img.loading='lazy';img.decoding='async';img.width=x.preview?.imageWidth||768;img.height=x.preview?.imageHeight||512;visual.append(img,window.UfkoraClay.make(window.UfkoraClay.kind(x.title)));
const body=el('div','activity-body'),top=el('div','activity-top');top.append(el('span','activity-type',x.type));if(!topicMode||x.featured)top.append(el('span','',x.topic));body.append(top,el(topicMode?'h3':'h2','',x.title));if(!topicMode)body.append(el('p','',x.desc));
if(!x.preview&&!topicMode)body.append(el('span','activity-go','Keşfetmeye başla ↗'));a.append(visual,body);card.append(a);
if(x.preview)card.append(window.UfkoraPilotPreview.create(x));
if(topicMode&&!x.preview){const launch=el('a','topic-start','Başlat ↗');launch.href=x.url;launch.setAttribute('aria-label',x.title+' · Başlat');card.append(launch);}
const curriculum=el('div','activity-curriculum');
if(topicMode)curriculum.append(el('p','topic-description',x.desc));
if(x.codes.length){
if(!topicMode)curriculum.append(el('span','curriculum-label','Desteklediği kazanımlar'));
const chips=el('div','outcome-chips');x.codes.slice(0,3).forEach(code=>chips.append(el('span','outcome-code',code)));if(x.codes.length>3)chips.append(el('span','outcome-more','+'+(x.codes.length-3)));if(!topicMode)curriculum.append(chips);
const details=el('details','outcome-details');details.append(el('summary','',x.codes.length>3?'Tüm kazanımlar ve açıklamaları ('+x.codes.length+')':'Kazanım açıklamalarını gör'));
const list=el('ul');x.outcomes.forEach(outcome=>{const li=el('li');li.append(el('strong','outcome-code',outcome.code),el('p','',outcome.text.replace(new RegExp('^'+outcome.code.replaceAll('.','\\.')+'[.\\s]*'),'')));list.append(li)});details.append(list);curriculum.append(details);
}
if(x.curriculumNote)curriculum.append(el('p','curriculum-note',x.curriculumNote));
if(topicMode){const detail=el('details','topic-content-details');detail.append(el('summary','','İçerik ve kazanımlar'));const nested=curriculum.querySelector('.outcome-details');if(nested){const summary=nested.querySelector('summary');summary.remove();nested.replaceWith(...nested.childNodes);}detail.append(curriculum);card.append(detail);}else card.append(curriculum);destination.append(card);motifObserver.observe(card);
});
const scope=[grade+'. sınıf',type.value||'Tüm içerikler',topic.value||'Tüm konular'];
if(search.value.trim())scope.push('“'+search.value.trim()+'”');
const resultText=scope.join(' · ')+' · '+filtered.length+' içerik'+(filtered.length?' gösteriliyor.':' bulundu.');
clearTimeout(announcementTimer);
if(reason==='search')announcementTimer=setTimeout(()=>{status.textContent=resultText},180);else status.textContent=resultText;
document.getElementById('empty').hidden=filtered.length!==0;
// User filters retain focus. Only an already-removed result needs a safe fallback.
if(focusWasInResults)status.focus({preventScroll:true});
}
document.getElementById('reset-filters').addEventListener('click',()=>{search.value='';topic.value='';type.value='';render()});
search.addEventListener('input',()=>render('search'));topic.addEventListener('change',render);type.addEventListener('change',render);render();
})();
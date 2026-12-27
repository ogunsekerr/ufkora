/* Nasıl çalışır? bölümü: yarımın denk kesirleri, 8, 6 ve 12 parça */
(function(){
 const R=[8,6,12];let r=0,n=8,done=false,tries=0;
 const $=id=>document.getElementById(id),sec=$('nasil');
 function paint(parts,on){$('bar').innerHTML=Array.from({length:parts},(_,k)=>'<i class="'+(k<on?'on':'')+'"></i>').join('');
  $('bar').setAttribute('aria-label','Şerit '+parts+' eş parçaya bölünmüş, '+on+' parçası sarı.')}
 function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function hint(v){const h=n/2;
  if(v===1)return 'Parçalar küçüldü. '+n+' parçanın 1 tanesi, yarımdan çok daha az yer kaplıyor. Kesikli çizgiye bak.';
  if(v===2)return n+' parçanın 2 tanesi 2/'+n+' eder; sarı alan yarıma ulaşmadı. Kaç küçük parça kesikli çizgiye kadar uzanır?';
  if(v===n-1)return 'Paya ve paydaya aynı sayıyı eklemek kesri korumaz: (1+'+(n-2)+')/(2+'+(n-2)+') = '+(n-1)+'/'+n+'. Sarı alan yarımı çok aştı.';
  return 'Sarı alanı kesikli çizgiyle karşılaştır.'}
 function start(){done=false;tries=0;n=R[r%R.length];sec.classList.remove('reveal','solved');$('foot').hidden=true;$('fb').textContent='';
  $('howTitle').textContent=n+' parçaya bölersek kaç parça sarı olmalı?';
  paint(2,1);
  $('howAsk').innerHTML='Şerit şimdi <b>2</b> eş parça, <b>1</b> parçası sarı. Aynı şeridi <b>'+n+'</b> eş parçaya bölüyoruz; sarı alan aynı kalsın.';
  const vals=shuffle([1,2,n/2,n-1]);
  $('opts').innerHTML=vals.map(v=>'<button type="button" data-v="'+v+'">'+v+' parça</button>').join('');
  $('opts').querySelectorAll('button').forEach(b=>b.onclick=()=>pick(+b.dataset.v,b))}
 function pick(v,b){if(done)return;tries++;
  $('opts').querySelectorAll('button').forEach(x=>x.classList.remove('sel'));
  paint(n,v);sec.classList.add('reveal');
  if(v===n/2){done=true;b.classList.add('sel');$('opts').querySelectorAll('button').forEach(x=>x.disabled=true);
   $('howTitle').textContent='Parça değişti, yarım değişmedi.';sec.classList.add('solved');$('howAsk').innerHTML='Aynı şerit şimdi <b>'+n+'</b> eş parça, <b>'+v+'</b> parçası sarı.';
   $('fb').innerHTML='<b>Evet, '+v+' parça.</b> 1/2 = '+v+'/'+n+'. Parça sayısı '+(n/2)+' katına çıkınca sarı parça sayısı da '+(n/2)+' katına çıktı; sarı alan aynı kaldı.';
   $('foot').hidden=false}
  else{b.classList.add('no');b.disabled=true;$('fb').textContent=hint(v)+(tries>=2?' İpucu: yarım, parçaların yarısı demek.':'')}}
 $('next').onclick=()=>{r++;start();$('opts').querySelector('button').focus()};
 start();
 let nudged=false;const io=new IntersectionObserver(es=>{if(nudged||!es.some(e=>e.isIntersecting))return;nudged=true;io.disconnect();const o=$('opts');o.classList.add('nudge');setTimeout(()=>o.classList.remove('nudge'),1200)},{threshold:.6});io.observe($('opts'));
})();

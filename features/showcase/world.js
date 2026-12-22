(() => {
  const piece = document.querySelector('#piece');
  const sun = piece.parentElement;
  let start, complete = false;
  function place(value) {
    complete = value;
    sun.classList.toggle('done', value);
    piece.setAttribute('aria-pressed', value);
    piece.setAttribute('aria-label', value ? 'Çeyreği geri çıkar' : 'Çeyrek parçayı yerine koy');
    sun.querySelector('output').textContent = value ? '¾ + ¼ = 1 bütün' : '';
  }
  piece.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    piece.setPointerCapture(e.pointerId);
    start = { x:e.clientX, y:e.clientY };
  };
  piece.onpointermove = e => {
    if (!start || !e.isPrimary) return;
    piece.style.translate = (e.clientX-start.x)+'px '+(e.clientY-start.y)+'px';
  };
  function reset() { start=null; piece.style.translate=''; }
  piece.onpointercancel = reset;
  piece.onpointerup = e => {
    if (!start || !e.isPrimary) return;
    const a=piece.getBoundingClientRect(), b=sun.querySelector('.slot').getBoundingClientRect();
    if (Math.hypot(e.clientX-start.x,e.clientY-start.y)<7) place(!complete);
    else place(Math.hypot(a.x-b.x,a.y-b.y)<b.width*.48);
    reset();
  };
  piece.onclick = e => { if (!e.detail) place(!complete); };
  const controls = document.querySelector('#controls');
  function divide(n) {
    for (const btn of controls.children) btn.setAttribute('aria-pressed',Number(btn.value)===n);
    document.querySelector('#strip').style.setProperty('--count',n);
    document.querySelector('#result').textContent = n+' eş parçanın '+n/2+' tanesi sarı. Boyalı alan: '+n/2+'/'+n+' = ½';
  }
  controls.onclick = e => { if (e.target.value) divide(Number(e.target.value)); };
  divide(4);
})();

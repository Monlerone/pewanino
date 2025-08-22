// Loads keys.svg and makes it interactive (click/touch/keyboard)
(async function(){
  const BASE_OCTAVE = 4; // if SVG ids are 'C','C#',... we'll map them to C4,C#4,...
  const container = document.getElementById('pianoContainer');

  // 1) load your SVG
  const res = await fetch('keys.svg');
  const text = await res.text();
  container.innerHTML = text; // inject as DOM

  // 2) get root <svg>
  /** @type {SVGSVGElement} */
  const svg = container.querySelector('svg');
  svg.id = 'pianoSvg';

  // 3) collect key elements
  const NOTE_WITH_OCT_RE = /^([A-G]#?)(-?\d+)$/;
  const NOTE_LETTER_ONLY_RE = /^([A-G]#?)$/;
  const keys = [...svg.querySelectorAll('[data-note], [id]')].filter(el=>{
    const id = el.getAttribute('id')||'';
    const dn = el.getAttribute('data-note')||'';
    return (dn && (NOTE_WITH_OCT_RE.test(dn) || NOTE_LETTER_ONLY_RE.test(dn)))
        || NOTE_WITH_OCT_RE.test(id) || NOTE_LETTER_ONLY_RE.test(id);
  });

  keys.forEach(el=>{
    let dn = el.getAttribute('data-note');
    const id = el.getAttribute('id')||'';
    if(!dn){
      if (NOTE_WITH_OCT_RE.test(id)) dn = id;
      else if (NOTE_LETTER_ONLY_RE.test(id)) dn = id + String(BASE_OCTAVE);
      if (dn) el.setAttribute('data-note', dn);
    } else {
      // normalize: if like 'C' only, append base octave
      if (NOTE_LETTER_ONLY_RE.test(dn)) el.setAttribute('data-note', dn + String(BASE_OCTAVE));
    }
    el.style.cursor = 'pointer';
  });

  // 4) input handlers
  let pointerDown=false;
  const activeSet = new Set(); // note names currently playing

  function noteFromTarget(t){
    const el = t && (t.closest?.('[data-note]') || t);
    return el && el.getAttribute && el.getAttribute('data-note');
  }
  function keyEl(note){ return svg.querySelector(`[data-note="${CSS.escape(note)}"]`); }

  function press(note){
    if(!note || activeSet.has(note)) return;
    activeSet.add(note);
    Synth.start(note);
    const el = keyEl(note); if(el) el.classList.add('key-active');
  }
  function release(note){
    if(!note || !activeSet.has(note)) return;
    activeSet.delete(note);
    Synth.stop(note);
    const el = keyEl(note); if(el) el.classList.remove('key-active');
  }
  function releaseAll(){ [...activeSet].forEach(release); }

  svg.addEventListener('mousedown', e=>{ const n=noteFromTarget(e.target); if(!n) return; pointerDown=true; press(n); });
  svg.addEventListener('mouseover', e=>{ if(!pointerDown) return; const n=noteFromTarget(e.target); if(!n) return; press(n); });
  window.addEventListener('mouseup', ()=>{ pointerDown=false; releaseAll(); });

  svg.addEventListener('touchstart', e=>{
    e.preventDefault();
    for(const t of e.changedTouches){
      const el = document.elementFromPoint(t.clientX, t.clientY);
      const n = noteFromTarget(el); if(n) press(n);
    }
  }, {passive:false});
  svg.addEventListener('touchend', e=>{ e.preventDefault(); releaseAll(); }, {passive:false});

  // 5) laptop keyboard (Z-row) C4..E5
  const map = {
    KeyZ:"C4", KeyS:"C#4", KeyX:"D4", KeyD:"D#4", KeyC:"E4",
    KeyV:"F4", KeyG:"F#4", KeyB:"G4", KeyH:"G#4", KeyN:"A4",
    KeyJ:"A#4", KeyM:"B4", Comma:"C5", Period:"D5", Slash:"E5"
  };
  window.addEventListener('keydown', e=>{ if(e.repeat) return; const n = map[e.code]; if(!n) return; press(n); });
  window.addEventListener('keyup',   e=>{ const n = map[e.code]; if(!n) return; release(n); });
})();
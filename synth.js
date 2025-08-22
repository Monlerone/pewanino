// Minimal Web Audio synth: sine with short ADSR
const Synth = (()=>{
  let ctx, master;
  const active = new Map(); // midi -> {osc,gain}
  const names = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  const idx = {C:0,"C#":1,D:2,"D#":3,E:4,F:5,"F#":6,G:7,"G#":8,A:9,"A#":10,B:11};
  const midiToName = (m)=> names[m%12] + (Math.floor(m/12)-1);
  const nameToMidi = (s)=>{ const m=s.match(/^([A-G]#?)(-?\d+)$/); if(!m) throw new Error('Bad note '+s); return 12*(+m[2]+1)+idx[m[1]]; };
  const midiFreq = (m)=> 440*Math.pow(2,(m-69)/12);
  function ensure(){ if(!ctx){ const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); master=ctx.createGain(); master.gain.value = 0.85; master.connect(ctx.destination);} if(ctx.state==="suspended") ctx.resume(); }
  function start(name){ ensure(); const midi=nameToMidi(name); if(active.has(midi)) return; const osc=ctx.createOscillator(); const gain=ctx.createGain(); osc.type='sine'; osc.frequency.value=midiFreq(midi); const t=ctx.currentTime; gain.gain.setValueAtTime(0,t); gain.gain.linearRampToValueAtTime(0.95,t+0.01); gain.gain.linearRampToValueAtTime(0.65,t+0.08); osc.connect(gain); gain.connect(master); osc.start(); active.set(midi,{osc,gain}); }
  function stop(name){ if(!ctx) return; const midi=nameToMidi(name); const v=active.get(midi); if(!v) return; const t=ctx.currentTime; v.gain.gain.setTargetAtTime(0, t, 0.05); setTimeout(()=>{ try{v.osc.stop(); v.osc.disconnect(); v.gain.disconnect();}catch{} },140); active.delete(midi); }
  return { start, stop };
})();
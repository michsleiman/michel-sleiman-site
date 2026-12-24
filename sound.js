// The sound of the building. Your scroll plays it: walking runs up and down the chord, the stairs are a scale, every
// floor has its own instrument, harmony and echo, and each thing is heard from where it stands.
const { min, max, abs, pow, floor, sin, sqrt, exp, round } = Math, clamp = (v, a = 0, b = 1)=>min(b, max(a, v)), lerp = (a, b, t)=>a + (b - a)*t, rnd = (a, b)=>a + Math.random()*(b - a), pick = a=>a[floor(Math.random()*a.length)];
const BPM = 72, BEAT = 60/BPM, S16 = BEAT/4;
// bass, then the chord from low to high; all in and around D, so any floor can lead to any other
const SCORE = [
  { inst:"piano", also:"air",  gain:1,   chords:[[38, 57,62,66,73,76], [35, 57,62,66,69,73], [43, 55,62,66,69,74], [45, 57,62,64,71,76]] },                 // rooftop: wide and open
  { inst:"glass", also:"air",  gain:.8,  chords:[[40, 55,59,62,66,74], [43, 55,59,66,69,73], [45, 57,59,61,66,76], [47, 57,61,62,66,74]] },                 // AI Lab: glass, a little weightless
  { inst:"piano", also:"pad",  gain:1,   chords:[[35, 57,61,62,66,73], [43, 57,59,62,66,71], [38, 57,62,64,66,69], [45, 57,59,61,64,71]] },                 // Studio: warm piano
  { inst:"wood_", also:"pad",  gain:.95, chords:[[38, 57,62,64,69,74], [42, 57,61,62,69,73], [43, 57,59,62,69,71], [45, 57,59,64,69,73]] },                 // Systems: wood, exact, on the grid
  { inst:"tine",  also:"pad",  gain:.9,  chords:[[43, 54,57,59,62,66], [42, 52,57,61,64,69], [40, 54,55,59,62,67], [45, 55,59,61,66,71]] },                 // Lobby: slow, a coffee bar at closing time
  { inst:"piano", also:"air",  gain:.9,  chords:[[38, 57,62,64,69,78], [43, 57,62,66,71,74], [35, 57,62,66,69,74], [45, 57,62,64,69,73]] },                 // outside, at dusk
];
const STAIR = [86,83,81,78,76,74,71,69,66,64,62,59,57,54,52,50];   // the stairs, top to bottom
const ROOM = ["ir_roof", "ir_loft", "ir_loft", "ir_loft", "ir_lobby", "ir_out"], FEET = ["stone", "wood", "wood", "wood", "wood", "street"];

export class Sound {
  constructor({ workerURL, onReady } = {}){ this.on = false; this.B = {}; this.workerURL = workerURL; this.level = 0; this.bands = [0,0,0]; this.place = 0; this.E = 0; this.mv = null; this.side = 1; this.last = {}; this.n = 0; this.beds = {}; this.onReady = onReady; }
  /* ---------- wiring ---------- */
  init(){
    const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint:"interactive" }), G = (v, to)=>{ const g = C.createGain(); g.gain.value = v; if(to) g.connect(to); return g; }, F = (type, f, q, to)=>{ const b = C.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if(to) b.connect(to); return b; };
    this.out = G(0, C.destination); const lim = C.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 3; lim.ratio.value = 18; lim.attack.value = .002; lim.release.value = .12; lim.connect(this.out);
    const glue = C.createDynamicsCompressor(); glue.threshold.value = -22; glue.knee.value = 14; glue.ratio.value = 2.2; glue.attack.value = .02; glue.release.value = .3; glue.connect(lim); this.sum = G(.46, glue);
    this.an = C.createAnalyser(); this.an.fftSize = 512; this.an.smoothingTimeConstant = .75; this.fd = new Uint8Array(this.an.frequencyBinCount); this.sum.connect(this.an);
    this.duck = G(1, this.sum); this.scope = F("lowpass", 19000, .5, this.duck);
    this.music = G(.85); this.mlp = F("lowpass", 16000, .4, this.scope); this.music.connect(this.mlp); this.fx_ = G(.95, this.scope); this.amb = G(1, this.scope); this.glass = F("lowpass", 700, .5, this.amb);   // outdoors heard through the windows
    this.rooms = {}; this.rs = [G(.30), G(.42)];   // one echo per room, ready before you get there; leaving a room lets its last echo ring out this.music.connect(this.rs[0]); this.fx_.connect(this.rs[1]);
    // an echo in time with the music, for the notes you play
    this.echo = G(.26); const d = C.createDelay(2), fb = G(.36), lp = F("lowpass", 2400, .5); d.delayTime.value = BEAT*.75; this.echo.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(this.music);
    this.padF = F("lowpass", 900, .6, this.music);
    const w = this.worker = new Worker(this.workerURL); w.onmessage = e=>this.got(e.data); w.onerror = e=>console.warn("sound", e.message); w.postMessage(C.sampleRate);
    this.t0 = C.currentTime + .1; this.bar = -1; this.s16 = 0; this.timer = setInterval(()=>this.tick(), 40);
    document.addEventListener("visibilitychange", ()=>{ if(!this.on) return; if(document.hidden){ this.ramp(this.out.gain, 0, .1); setTimeout(()=>{ if(document.hidden) C.suspend(); }, 500); } else { C.resume(); this.ramp(this.out.gain, .78, .4); } });
    // the page's own buttons: the lightest touch
    let hb = null; addEventListener("pointerover", e=>{ const b = e.target.closest && e.target.closest("button, a"); if(b && b !== hb && e.pointerType !== "touch") this.play("tick0", { g:.10, pan:e.clientX/innerWidth*2 - 1, rate:rnd(.97, 1.03) }); hb = b; }, { passive:true });
    addEventListener("pointerdown", e=>{ if(e.target.closest && e.target.closest("button, a")) this.play("tick2", { g:.22, pan:e.clientX/innerWidth*2 - 1 }); }, { passive:true });
  }
  got(m){ if(m.name === "done"){ this.worker.terminate(); this.worker = null; this.onReady && this.onReady(); return; } const b = this.ctx.createBuffer(m.ch.length, m.ch[0].length, m.sr || 44100); m.ch.forEach((c, i)=>b.copyToChannel(c, i)); b.loop_ = m.loop; this.B[m.name] = b; if(m.name.startsWith("ir_")){ const c = this.ctx.createConvolver(), g = this.ctx.createGain(); g.gain.value = 0; c.buffer = b; g.connect(c); c.connect(this.scope); for(const s of this.rs) s.connect(g); this.rooms[m.name] = g; if(m.name === "ir_out") this.setRoom(this.place, true); } }
  toggle(){ if(!this.ctx) this.init(); const C = this.ctx; this.on = !this.on; clearTimeout(this.sus); if(this.on){ C.resume(); this.ramp(this.out.gain, .78, .5); this.n = 0; } else { this.ramp(this.out.gain, 0, .15); this.level = 0; this.sus = setTimeout(()=>C.suspend(), 1200); } return this.on; }
  ramp(p, v, tau){ const t = this.ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tau); }
  /* ---------- one sound ---------- */
  play(name, o = {}){
    const b = this.B[name]; if(!b || !this.on) return null; const C = this.ctx, t = max(C.currentTime, o.t || 0), s = C.createBufferSource(); s.buffer = b; s.playbackRate.value = o.rate || 1; let n = s; const g = C.createGain(), v = o.g ?? 1;
    if(o.a){ g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + o.a); } else g.gain.setValueAtTime(v, t);
    if(o.lp){ const f = C.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = .4; n.connect(f); n = f; } n.connect(g); n = g;
    let p = null; if(o.pan != null){ p = C.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); n.connect(p); n = p; }
    n.connect(o.to || this.fx_); if(o.echo){ const e = C.createGain(); e.gain.value = o.echo; n.connect(e).connect(this.echo); }
    if(b.loop_) s.loop = true; s.start(t, o.at || 0); if(o.dur){ g.gain.setValueAtTime(v, t + o.dur); g.gain.setTargetAtTime(0, t + o.dur, (o.r || .5)/4); s.stop(t + o.dur + (o.r || .5)*1.6); }
    return { s, g, p }; }
  // a note on the nearest recorded pitch
  note(inst, m, o = {}){ const L = this.keys || (this.keys = {}), k = inst + ":" + m; let q = L[k]; if(!q){ let best = 1e9; for(const n in this.B) if(n.startsWith(inst)){ const x = +n.slice(inst.length); if(!isNaN(x) && abs(x - m) < best){ best = abs(x - m); q = [n, pow(2, (m - x)/12)]; } } if(!q) return null; if(!this.worker) L[k] = q; } return this.play(q[0], { to:this.music, ...o, rate:q[1]*(o.rate || 1) }); }
  // where something is on screen, and how far: [pan, loudness]
  hear(p, near = 12){ const v = this.v; if(!p || !v) return [0, 1]; const x = p.x - v.x, y = p.y - v.y, z = p.z - v.z, r = x*v.rx + y*v.ry + z*v.rz, f = x*v.fx + y*v.fy + z*v.fz, d = Math.hypot(x, y, z); return [clamp(r/max(4, abs(f))/v.t*.85, -1, 1), pow(near/max(near, d), .85)]; }
  /* ---------- the score ---------- */
  chord(){ const S = SCORE[this.place]; return S.chords[((this.bar >> 1) % S.chords.length + S.chords.length) % S.chords.length]; }
  tick(){
    if(!this.on || this.ctx.state !== "running") return; const now = this.ctx.currentTime, bar = floor((now + .12 - this.t0)/(BEAT*4)); if(!this.B.pad62) return;
    if(this.bar < 0){ this.t0 = now + .05; this.bar = 0; this.barAt(0, this.t0, true); return; }
    if(bar > this.bar){ this.bar = bar; this.barAt(bar, this.t0 + bar*BEAT*4, bar % 2 === 0); } }
  barAt(bar, t, change){
    const S = SCORE[this.place], c = this.chord(), still = this.E < .12;
    if(change) this.pads(c, t);
    if(change) this.note("piano", c[0], { t:t + rnd(0, .015), g:.34, lp:900 });   // the floor under the chord
    // when you stop, the room answers with a few notes of its own; the same rhythm never twice in a row
    const R = [[0,1.5,2.5],[.5,1,2,3.5],[0,.75,3],[1,2.5],[0,2,2.5,3],[1.5]]; let r; do r = floor(Math.random()*R.length); while(r === this.lr); this.lr = r;
    if(still && Math.random() < .8 && !this.quiet){ let i = this.mi ?? 3; const top = [...c.slice(2), c[2] + 12, c[3] + 12]; for(const b of R[r]){ i = clamp(i + pick([-2,-1,-1,1,1,2]), 0, top.length - 1); const m = top[i] + (this.place === 0 || this.place === 5 ? 0 : 0); this.note(S.inst, m, { t:t + b*BEAT + rnd(0, .02), g:rnd(.20, .36)*S.gain, pan:rnd(-.35, .35), echo:.6, lp:this.place === 3 ? 0 : 3800 }); } this.mi = i; }
    // Systems keeps time: a small pattern on the grid, like a loom
    if(this.place === 3 && !this.quiet){ const P = [1,3,2,4,3,5,2,3]; for(let k=0;k<16;k++){ if((k*5 + bar*3) % 8 < 3 && k % 2) continue; this.note("wood_", c[P[(k + (bar % 2)*3) % 8]] + (k % 8 === 5 ? 12 : 0), { t:t + k*S16, g:(k % 4 ? .07 : .12)*(1 + this.E), pan:(k % 2 ? .4 : -.4) }); } }
  }
  pads(c, t){ const old = this.pd || []; for(const v of old){ v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 1.1); v.s.stop(t + 6); } const S = SCORE[this.place], bank = this.B.air74 && S.also === "air" ? ["pad", "air"] : ["pad", "pad"]; this.pd = [];
    c.slice(1, 5).forEach((m, i)=>{ const v = this.note(bank[i > 1 ? 1 : 0], m, { t, g:i > 1 ? .11 : .15, a:2.4, pan:[-.45,.45,-.2,.25][i], to:this.padF, at:rnd(0, 2) }); if(v) this.pd.push(v); }); }
  /* ---------- playing it: walking, stairs, pointing, clicking ---------- */
  run(dist, dir, speed){   // each stride's worth of scroll is one note of the chord, up or down with you, on the beat's grid
    this.ra = (this.ra || 0) + dist; if(this.ra < .62) return; this.ra = 0; const C = this.ctx, now = C.currentTime, g = this.t0 + Math.ceil((now + .005 - this.t0)/S16)*S16; if(g <= (this.rg || 0) + .01) return; this.rg = g;
    const S = SCORE[this.place], c = this.chord(), L = [c[1], c[2], c[3], c[4], c[5], c[1] + 12, c[2] + 12, c[3] + 12, c[4] + 12, c[5] + 12], n = L.length; this.ri = ((this.ri ?? 5) - dir + n) % n; const v = clamp(speed/5);
    this.note(S.inst, L[this.ri] > 88 ? L[this.ri] - 12 : L[this.ri], { t:g, g:(.13 + .24*v)*S.gain, pan:(this.ri/(n - 1) - .5)*.9, echo:.7, lp:this.place === 3 ? 0 : 1500 + 4200*v }); }
  stair(u, dir, pan){ const i = clamp(floor(u*STAIR.length), 0, STAIR.length - 1); if(i === this.si) return; const first = this.si == null; this.si = i; if(first) return; this.note("steel", STAIR[i], { g:.40*(1 - .4*i/STAIR.length), pan, echo:.5, lp:5200 }); }
  hover(kind, i, pos){ const now = this.ctx && this.ctx.currentTime; if(!this.on || now - (this.ht || 0) < .07) return; this.ht = now; const c = this.chord(), [pan] = this.hear(pos);
    if(kind === "photo"){ this.note("glass", c[2 + i % 4] + 12, { g:.20, pan, echo:.8, to:this.music }); }
    else if(kind === "work"){ this.note("glass", c[2 + i % 3] + 12, { g:.17, pan, echo:.6 }); this.note("glass", c[3 + i % 3] + 12, { t:now + .09, g:.20, pan, echo:.6 }); }
    else if(kind === "hero"){ this.note("tine", c[3] + 12, { g:.22, pan }); this.note("tine", c[5] + 12, { t:now + .11, g:.18, pan }); }
    else if(kind === "tele"){ this.note("steel", c[4], { g:.22, pan }); } }
  poke(x, y){ if(!this.on) return; const c = this.chord(), L = [...c.slice(1), ...c.slice(1).map(m=>m + 12), c[2] + 24]; this.note("glass", L[clamp(floor((1 - y)*L.length), 0, L.length - 1)], { g:.34, pan:x*2 - 1, echo:1 }); }   // the empty air is an instrument too: higher is higher
  /* ---------- everything the site asks for by name ---------- */
  fx(kind, vol = .5, pos, i = 0){
    if(!this.on) return; const [pan, near] = this.hear(pos), P = (n, g, o)=>this.play(n, { g:g*near, pan, ...o }), c = this.chord(), now = this.ctx.currentTime;
    switch(kind){
      case "foot": { const n = this.stairs ? "iron" : FEET[this.place]; let k; do k = floor(Math.random()*5); while(k === this.lf); this.lf = k; this.side = -this.side; P(n + k, (n === "iron" ? .34 : .5)*(.45 + vol), { rate:rnd(.94, 1.06), pan:clamp(pan + this.side*.07, -1, 1), lp:1800 + vol*6000 }); break; }
      case "coo": P("coo" + (i % 3), .55*vol, { rate:[1, .93, 1.08, .97, 1.04][i % 5] }); break;
      case "takeoff": P("takeoff" + (i % 2), .85*vol, { rate:rnd(.94, 1.06) }); break;
      case "beat": P("beat" + floor(Math.random()*4), .36*vol, { rate:rnd(.9, 1.12) }); break;
      case "land": P("beat0", .3, { rate:.8 }); P("stone" + (i % 5), .16, { t:now + .09, rate:1.6 }); break;
      case "peck": P("tick1", .10, { rate:rnd(1.2, 1.5) }); break;
      case "bird": P("chirp" + floor(Math.random()*4), vol, { rate:rnd(.9, 1.15), pan:rnd(-.9, .9), lp:this.place && this.place < 5 ? 1500 : 0 }); break;
      case "gull": P("gull" + (Math.random()*2|0), vol*.7, { rate:rnd(.9, 1.1), pan:rnd(-.8, .8), lp:2600 }); break;
      case "bell": for(let k=0;k<3;k++) P("bell", vol*(1 - k*.12), { t:now + k*2.2, pan:-.35, lp:this.place === 5 ? 1800 : 700 }); break;
      case "horn": P("horn", vol, { pan:.55, lp:this.place === 5 ? 900 : 420 }); break;
      case "cup": P("cup" + floor(Math.random()*3), vol*.5, { pan:rnd(-.7, .1), rate:rnd(.94, 1.08), lp:4200 }); break;
      case "steam": P("steam", vol*.5, { pan:-.5, lp:4200 }); break;
      case "open": this.play("open", { g:.26 }); [1,2,3,4,5].forEach((k, j)=>this.note(SCORE[this.place].inst, c[k] + (k < 3 ? 12 : 0), { t:now + .16 + j*.055, g:.26, pan:(j - 2)*.25, echo:.6 })); break;
      case "close": this.play("close", { g:.24 }); [4,2,1].forEach((k, j)=>this.note(SCORE[this.place].inst, c[k], { t:now + j*.08, g:.20, echo:.5 })); break;
      case "fly": case "air": this.play("open", { g:.2, rate:1.15 }); break;
      case "menu": this.play("tick1", { g:.22 }); this.note("glass", c[4] + 12, { g:.14 }); break;
      case "press": P("button", .8); break;
      case "floor": [2,3,5].forEach((k, j)=>this.note(j === 2 ? "glass" : SCORE[this.place].inst, c[k] + 12, { t:now + .05 + j*S16, g:.22, echo:.9, pan:(j - 1)*.4 })); break;
      case "shutter": this.play("shutter", { g:.4 }); break;
      case "poof": this.play("poof0", { g:.55 }); break; case "pop": this.play("poof1", { g:.55 }); this.note(SCORE[this.place].inst, c[5] + 12, { t:now + .12, g:.26, echo:.8 }); break;
      case "door": P("door", .6); break;
      // the three floors you can play with
      case "over": this.play("tick0", { g:.10, pan, rate:1 + (i % 8)*.05 }); this.note(SCORE[this.place].inst, c[1 + i % 5] + 12, { g:.12, pan, echo:.4 }); break;
      case "paint": P("plop" + (i % 3), .75); [0,1,2,3,4].forEach(j=>this.note("glass", c[1 + (i + j) % 5] + (i + j >= 5 ? 24 : 12), { t:now + .16 + j*.075, g:.20 - j*.012, pan:(j - 2)*.3, echo:.8 })); break;
      case "lift": P("paper0", .55, { lp:7000 }); [1,2,3,4,5].forEach((k, j)=>this.note("piano", c[k] + (j > 2 ? 12 : 0), { t:now + .50 + j*.11, g:.24, pan:(j - 2)*.25, echo:.6 })); break;
      case "fold": P("paper1", .45, { lp:6500 }); [4,2].forEach((k, j)=>this.note("piano", c[k], { t:now + .06 + j*.09, g:.16, echo:.4 })); break;
      case "room": P("tick1", .35); this.play("open", { g:.16, rate:1.1, pan }); this.note("glass", c[1 + i % 5] + 12, { t:now + .04, g:.26, pan, echo:.9 }); this.note("piano", c[0], { t:now + .04, g:.26 }); break;
      case "switch": P("button", .85, { rate:i ? 1.1 : 1.3 }); (i ? [5,3,1,0] : [1,3,5]).forEach((k, j)=>this.note(i ? "steel" : "wood_", c[k] + (i ? 0 : 12), { t:now + .05 + j*.10, g:.24, echo:.7, pan:(j - 1)*.3 })); break;
      case "flip": P("flip" + (i % 4), .34, { rate:rnd(.95, 1.08) }); break;
      case "boom": P("firework" + floor(Math.random()*3), .75, { t:now + rnd(.35, .6), rate:rnd(.88, 1.12), pan:rnd(-.6, .6), lp:5200 }); break;
    } }
  /* ---------- the place you are in ---------- */
  setRoom(k){ const n = this.stairs ? "ir_stair" : ROOM[k]; if(!this.rooms[n] || this.room === n) return; if(this.rooms[this.room]) this.ramp(this.rooms[this.room].gain, 0, .2); this.room = n; this.ramp(this.rooms[n].gain, 1, .2); }
  bed(name, g, { pan = 0, through = false, rate = 1 } = {}){ let b = this.beds[name]; if(!b){ if(g < .002 || !this.B[name]) return; const v = this.play(name, { g:0, pan, to:through ? this.glass : this.amb, rate }); if(!v) return; b = this.beds[name] = { v, g:-1, through, pan }; } if(b.through !== through){ b.through = through; b.v.p.disconnect(); b.v.p.connect(through ? this.glass : this.amb); } if(abs(b.g - g) > .003){ b.g = g; this.ramp(b.v.g.gain, g, .7); } if(abs(b.pan - pan) > .02){ b.pan = pan; this.ramp(b.v.p.pan, pan, .15); }
    if(g < .002){ if(!b.off) b.off = setTimeout(()=>{ try{ b.v.s.stop(); }catch(e){} delete this.beds[name]; }, 5000); } else if(b.off){ clearTimeout(b.off); b.off = 0; } }
  // called every frame with what is happening; almost everything only acts when something changed
  frame(s){
    if(!this.on || !this.ctx) return; this.v = s.view; const N = this.n++, out = s.outside, place = out ? 5 : s.k, C = this.ctx;
    this.E = lerp(this.E, clamp(s.speed/4.5), 1 - exp(-s.dt*(s.speed > this.E*4.5 ? 6 : 1.4)));
    if(place !== this.place || s.stairs !== this.stairs){ const ch = place !== this.place; this.place = place; this.stairs = s.stairs; this.setRoom(place); if(!s.stairs) this.si = null; if(ch && this.bar >= 0){ this.pads(this.chord(), C.currentTime + .02); this.note("piano", this.chord()[0], { g:.32, lp:900 }); } }
    if(s.ready && s.moved > .001 && !s.quiet){ if(s.stairs){ const [p] = this.hear(s.hero); this.stair(s.u, s.dir, p); } else if(!s.trip) this.run(s.moved, s.dir, s.speed); }
    if(N % 4 === 0){ this.an.getByteFrequencyData(this.fd); const f = this.fd, a = (i, j)=>{ let q = 0; for(let k=i;k<j;k++) q += f[k]; return q/(j - i)/255; }; this.bands = [a(1, 5), a(5, 16), a(16, 60)]; const x = this.bands[0]*.5 + this.bands[1]*.9 + this.bands[2]*.6; this.av = lerp(this.av ?? x, x, .02); this.level = max(clamp(.22 + (x - this.av)*4.5), this.level*.94); }
    if(N % 12) return; this.quiet = s.quiet || s.voice;
    // levels follow you: doors and windows between you and the city, the panel in front of the music, his voice over everything
    const q = this.last, set = (k, p, v, tau)=>{ if(q[k] == null || abs(q[k] - v) > max(.004, abs(v)*.02)){ q[k] = v; this.ramp(p, v, tau); } };
    set("duck", this.duck.gain, s.voice ? .10 : 1, .25); set("scope", this.scope.frequency, s.tele ? 1100 : 19000, .3); set("mlp", this.mlp.frequency, s.panel ? 750 : this.dim && place === 3 && !s.stairs ? 1500 : 16000, .35);   // lights off on the Systems floor: the music goes softer too
    set("mus", this.music.gain, s.panel ? .5 : .85, .4); set("amb", this.amb.gain, s.panel ? .25 : 1, .4);
    set("pad", this.padF.frequency, (620 + 2600*this.E)*(1 - .25*s.night), .4); set("glass", this.glass.frequency, place === 4 ? 1100 : 620, .5);
    const roof = place === 0, F = this.hear(s.park, 60), W = s.stairs && place === 0 ? .6 : 1;
    this.bed("wind", (s.tele ? .85 : roof ? .24*W : out ? .06 : 0)*(1 + .4*this.E)); this.bed("city", roof ? .10 : out ? .17 : place === 4 ? .16 : .085, { through:!roof && !out, pan:0 });
    this.bed("leaves", (out ? .16 : roof ? .05 : place === 4 ? .10 : .05)*(1 + .3*sin(C.currentTime*.21)), { through:!roof && !out, pan:F[0] }); this.bed("river", out ? .26 : place === 4 ? .08 : 0, { through:!out }); this.bed("cafe", place === 4 && !out ? .26 : 0, { pan:-.15 }); this.bed("neon", s.night > .3 && (out || place === 4) ? (out ? .035 : .02)*s.night : 0, { pan:this.hear(s.sign, 60)[0] });
    // now and then, something far off
    if(C.currentTime > (this.far || 0)){ if(this.far && !s.voice && !s.panel){ const L = out ? ["horn", "bell", "gull"] : roof ? ["bird", "bird", "bird", "gull", "bell"] : place === 4 ? ["cup", "cup", "steam", "cup", "bell"] : s.night < .5 ? ["bird", "bird", "bell"] : ["bell", "horn"]; this.fx(pick(L), rnd(.10, .2)*(place === 4 ? 1.6 : 1)); } this.far = C.currentTime + rnd(place === 4 ? 3 : roof ? 4 : 9, place === 4 ? 9 : roof ? 11 : 22); }
  }
}

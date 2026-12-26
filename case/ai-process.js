/* The AI design process: the scenes. Each one draws itself from T, the number of beats played so far (see kit.js). */
(function(){
  var K0 = CS, cl = CS.cl, seg = CS.seg, oc = CS.oc, io = CS.io, iq = CS.iq, bk = CS.bk, L = CS.L, el = CS.el, put = CS.put, fade = CS.fade, $ = function(i){ return document.getElementById(i) }, NS = 'http://www.w3.org/2000/svg', PI = Math.PI, B = '#0071e3';
  function sv(tag, at, p){ var e = document.createElementNS(NS, tag); for(var k in at) e.setAttribute(k, at[k]); if(p) p.appendChild(e); return e }
  function cls(e, c, on){ on = !!on; if(e['_' + c] !== on){ e['_' + c] = on; e.classList.toggle(c, on) } }
  function txt(e, t){ if(e._t !== t){ e._t = t; e.textContent = t } }
  function stops(ST){ return function(T){ var n = ST.length - 1, i = Math.min(n - 1, Math.floor(T)); return T >= n ? ST[n] : L(ST[i], ST[i + 1], T - i) } }

  /* the eight stages and their 56 building blocks: skills (s, l) and knowledge (k) */
    var STG=[
      ["Intake",[["s","Intake builder"],["s","Client pre-research"],["s","Project starter"],["k","Client context pack"]]],
      ["Discovery",[["s","Workshop builder"],["s","Workshop synthesizer"],["s","KPI framer"],["s","Workshop recap"],["k","Workshop board templates"]]],
      ["Research",[["s","Competitor finder"],["s","Screen capture"],["s","Competitive benchmark"],["s","Benchmark viewer"],["s","UX audit"],["s","Analytics reader"],["s","Review miner"],["s","Persona builder"],["s","Journey mapper"],["s","Research kit"],["s","Prioritizer"],["k","E-commerce heuristics library"],["k","Finding format"]]],
      ["Direction",[["s","Reference research"],["s","Moodboard builder"],["s","Style tile generator"],["s","Brand extractor"],["s","Palette and type builder"],["s","Design system foundation"],["s","Design system docs writer"],["s","Site crawler"],["s","IA auditor"],["s","IA proposer"],["s","Tree test kit"],["s","Content model"],["k","Component manifest"],["l","Design system plugin, later"]]],
      ["Wireframes",[["s","Page blueprints"],["s","Wireframe generator"],["s","Rationale annotations"],["s","Feedback triager"],["s","Revision checker"],["k","Wireframe kit"]]],
      ["Hi-fi",[["s","Wireframe to hi-fi"],["s","Realistic content"],["s","Responsive variants"],["s","Design critique"],["s","UX copy"],["s","System compliance check"]]],
      ["Final",[["s","Design story"],["s","Prototype checker"]]],
      ["Handoff",[["s","States and edge cases"],["s","Design QA"],["s","Handoff specs"],["s","Token exporter"],["s","Dev Q&A assistant"],["s","Project retro"]]]
    ];

  var MAN = '<svg viewBox="0 0 16 16"><circle cx="8" cy="5" r="3"/><path d="M2.5 14.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5z"/></svg>';

  /* small drawings: the four gaps, and what changed for each group */
  var DRAW = (function(){
    var uid = 0;
    function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
    function io(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
    var G=[
      {k:'Context',pa:'Context gets lost.',pb:'Context carries through.',sa:'What the client said fades at every handoff.',sb:'Every stage reads what came before it.',ill:'ctx'},
      {k:'Consistency',pa:'Results depend on who runs it.',pb:'Same standard, any designer.',sa:'AI in silos, each designer at a different level.',sb:'One shared method, built into every skill.',ill:'who'},
      {k:'Knowledge',pa:'Every project starts from zero.',pb:'Every project builds on the last.',sa:'Lessons stay in heads, not in the work.',sb:'What one project learns, the next one starts with.',ill:'zero'},
      {k:'Time',pa:'Design time gets squeezed.',pb:'Time goes back to design.',sa:'Repetitive work crowds out the craft.',sb:'30–50 hours per project, back to the work that matters.',ill:'time'}];

    function grad(svg){var id='gg'+(uid++),d=el('defs',{},svg),l=el('linearGradient',{id:id,x1:0,x2:1,y1:0,y2:0},d);el('stop',{offset:0,'stop-color':'#0071e3'},l);el('stop',{offset:1,'stop-color':'#0071e3'},l);return '#0071e3'}   // solid: no gradients
    var ILL={
      ctx:function(s,dk){var gr=grad(s),X=[24,77,130,183,236],Y=70,mut=dk?'#3a3d41':'#d2d2d7',segs=[],nodes=[],drops=[];
        for(var i=0;i<4;i++){segs.push(el('line',{x1:X[i]+8,y1:Y,x2:X[i+1]-8,y2:Y,'stroke-width':2,'stroke-linecap':'round'},s));drops.push(el('circle',{r:2.5,fill:'#0071e3'},s))}
        X.forEach(function(x){nodes.push(el('circle',{cx:x,cy:Y,r:6,'stroke-width':1.5},s))});
        var glow=el('circle',{r:14,fill:'#0071e3',opacity:.14},s),dot=el('circle',{r:5.5,fill:'#0071e3'},s);
        return function(t,fx){var x=24+212*io(t),pass=0;
          for(var i=0;i<4;i++){var gx=(X[i]+X[i+1])/2,on=x>gx;if(on&&!fx)pass++;
            segs[i].setAttribute('stroke',fx?(x>X[i]+9?gr:mut):mut);segs[i].setAttribute('stroke-dasharray',fx?'none':'2 6');
            var d=cl((x-gx)/50);drops[i].setAttribute('cx',gx);drops[i].setAttribute('cy',Y+6+d*44);drops[i].setAttribute('opacity',!fx&&on?(1-d)*.8:0)}
          nodes.forEach(function(n,k){var r=x>=X[k]-2;n.setAttribute('fill',fx&&r?'#0071e3':(dk?'#0b0b0c':'#fff'));n.setAttribute('stroke',fx&&r?'#0071e3':mut)});
          var op=fx?1:Math.max(.15,1-pass*.24),rr=fx?5.5:5.5-pass*.9;dot.setAttribute('cx',x);dot.setAttribute('cy',Y);dot.setAttribute('r',rr);dot.setAttribute('opacity',op);
          glow.setAttribute('cx',x);glow.setAttribute('cy',Y);glow.setAttribute('opacity',fx?.25:.18*op);}},
      who:function(s,dk){var gr=grad(s),Ys=[32,70,108],cols=['#c7c7cc','#0071e3',dk?'#5a5a5f':'#c7c7cc'],W=[.95,.38,.66],mut=dk?'#1d1f22':'#f1f1f3',bars=[];
        Ys.forEach(function(y){el('circle',{cx:30,cy:y,r:12,fill:dk?'#232326':'#ebebee'},s);el('circle',{cx:30,cy:y-3,r:3.5,fill:dk?'#6e6e73':'#a1a1a6'},s);el('path',{d:'M23.5 '+(y+8)+'q6.5-7 13 0',stroke:dk?'#6e6e73':'#a1a1a6','stroke-width':2,fill:'none','stroke-linecap':'round'},s);
          el('rect',{x:58,y:y-5,width:182,height:10,rx:5,fill:mut},s);bars.push(el('rect',{x:58,y:y-5,height:10,rx:5},s))});
        return function(t,fx){bars.forEach(function(b,i){var p=io(seg(t,i*.15,.7+i*.15));b.setAttribute('width',Math.max(0,182*(fx?.9:W[i])*p));b.setAttribute('fill',fx?gr:cols[i])})}},
      zero:function(s,dk){var CX=[14,98,182],mut=dk?'#2a2d31':'#e8e8ed',line=dk?'#3a3d41':'#d2d2d7',sq=[],arr=[];
        CX.forEach(function(x,i){el('rect',{x:x,y:18,width:64,height:104,rx:12,fill:'none',stroke:line,'stroke-width':1.5},s);var r=[];
          for(var k=0;k<6;k++){var cx=x+9+(k%2)*25,cy=96-Math.floor(k/2)*28;el('rect',{x:cx,y:cy,width:21,height:20,rx:5,fill:mut},s);r.push(el('rect',{x:cx,y:cy,width:21,height:20,rx:5},s))}
          sq.push(r);if(i<2)arr.push(el('path',{d:'M'+(x+68)+' 70h12m-5-5 5 5-5 5',stroke:'#0071e3','stroke-width':1.8,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},s))});
        return function(t,fx){sq.forEach(function(r,i){var p=seg(t,i/3,(i+.9)/3),base=fx?i*2:0,n=base+Math.round(p*(fx?2:3));
            r.forEach(function(e,k){var on=k<n;e.setAttribute('opacity',on?1:0);e.setAttribute('fill',fx?(k<base?'#0071e3':'#c7c7cc'):(dk?'#6e6e73':'#a1a1a6'))})});
          arr.forEach(function(a,i){a.setAttribute('opacity',fx?seg(t,(i+.6)/3,(i+.9)/3):0)})}},
      time:function(s,dk){var gr=grad(s),mut=dk?'#2e2e32':'#dcdce0',tx=dk?'#a1a1a6':'#6e6e73';
        var d=el('rect',{x:20,y:52,height:28,rx:8,fill:gr},s),r=el('rect',{y:52,height:28,rx:8,fill:mut},s);
        var l1=el('text',{x:20,y:104,'font-size':11,'font-weight':600,fill:tx,'font-family':'inherit'},s),l2=el('text',{x:240,y:104,'font-size':11,'font-weight':600,fill:tx,'text-anchor':'end','font-family':'inherit'},s);l1.textContent='Design';l2.textContent='Repetitive';
        return function(t,fx){var rep=fx?.6-.52*io(t):.14+.46*io(t),W=216,rw=W*rep,dw=W-rw;d.setAttribute('width',dw);r.setAttribute('x',20+dw+4);r.setAttribute('width',Math.max(0,rw-4))}}
    };

      var D={
        craft:function(s){var gr=grad(s),line='#d2d2d7',B=[[20,14,220,16],[20,38,134,50],[162,38,78,50],[20,96,104,30],[136,96,104,30]],F=[gr,'#c7c7cc','#0071e3','#ebebee','#ebebee'],R=[];
          B.forEach(function(b,k){el('rect',{x:b[0],y:b[1],width:b[2],height:b[3],rx:6,fill:'none',stroke:line,'stroke-width':1.2,'stroke-dasharray':'3 4'},s);R.push(el('rect',{x:b[0],y:b[1],width:b[2],height:b[3],rx:6,fill:F[k]},s))});
          var cur=el('path',{d:'M0 0l0 13 4-4 6 0z',fill:'#1d1d1f'},s);
          return function(t){R.forEach(function(r,k){var a=io(seg(t,k*.16,k*.16+.22));r.setAttribute('opacity',a);r.setAttribute('transform','translate('+B[k][0]+' '+B[k][1]+') scale('+(.92+.08*a)+') translate('+(-B[k][0])+' '+(-B[k][1])+')')});
            var k=Math.min(4,Math.floor(t*5)),b=B[k],u=io(seg(t,k*.2,k*.2+.2));cur.setAttribute('transform','translate('+(b[0]+b[2]*(.3+.4*u))+' '+(b[1]+b[3]*.5)+')');cur.setAttribute('opacity',t>0&&t<1?1:0)}},
        grow:function(s){el('line',{x1:20,y1:122,x2:240,y2:122,stroke:'#d2d2d7','stroke-width':1.2},s);var C=[];
          for(var k=0;k<5;k++){var x=30+k*44;C.push([el('rect',{x:x,width:28,rx:5,fill:'#0071e3'},s),el('rect',{x:x,width:28,rx:5,fill:'#c7c7cc'},s)])}
          return function(t){C.forEach(function(c,k){var a=io(seg(t,k*.14,k*.14+.3)),base=14+k*14,top=14*a,h1=base*io(seg(t,k*.14,k*.14+.16));
            c[0].setAttribute('y',122-h1);c[0].setAttribute('height',h1);c[1].setAttribute('y',122-h1-top-(top>0?3:0));c[1].setAttribute('height',top)})}},
        recap:function(s){var gr=grad(s);el('rect',{x:62,y:12,width:136,height:116,rx:12,fill:'#fff',stroke:'#e3e3e8','stroke-width':1.2},s);
          var L=[[78,30,70,7,'#1d1d1f'],[78,50,104,5,'#c7c7cc'],[78,63,92,5,'#c7c7cc'],[78,76,100,5,'#c7c7cc'],[78,94,60,5,'#c7c7cc'],[78,107,80,5,'#c7c7cc']],R=[];
          L.forEach(function(l){R.push(el('rect',{x:l[0],y:l[1],height:l[3],rx:l[3]/2,fill:l[4]},s))});
          var ck=el('g',{},s);el('circle',{cx:198,cy:26,r:13,fill:gr},ck);el('path',{d:'M192 26l4 4 8-8',stroke:'#fff','stroke-width':2.2,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},ck);
          return function(t){R.forEach(function(r,k){r.setAttribute('width',L[k][2]*io(seg(t,k*.12,k*.12+.2)))});var c=seg(t,.78,.95);ck.setAttribute('opacity',c);ck.setAttribute('transform','translate(198 26) scale('+(.4+.6*oc(c))+') translate(-198 -26)')}}
      };

    return { G: G, ILL: ILL, D: D };
  })();

  /* ================= 1. the whole process, in one shot ================= */
  (function(){
    var box = $('eng'), cv = el('', null, box, 'canvas'), c = cv.getContext('2d'), hud = $('hud'), HC = [].slice.call(hud.children), S, G = {}, clock = 0, spin = 0, dpr = 1;
    var N = 8, SP = 900, LEN = N*SP, R0 = LEN/(2*PI), A = 96, GAP = 24, SL = 268, OUT = ['Client brief', 'Workshop recap', 'Personas and UX audit', 'Palette and type', 'Wireframes', 'Hi-fi screens', 'Prototype', 'Specs for developers'], TAG = ['Intake builder', 'Workshop synthesizer', 'UX audit', 'Brand extractor', 'Page blueprints', 'Design critique', 'Prototype checker', 'Handoff specs'];
    // every stage: its real number of blocks, on a grid. s runs along the process, n across it, y up
    var ST = STG.map(function(d, i){ var q = d[1].length, cols = q > 9 ? 4 : q > 4 ? 3 : q, rows = Math.ceil(q/cols), B = d[1].map(function(b, k){ var r = k/cols | 0, inr = r === rows - 1 ? q - r*cols : cols; return { s: ((k%cols) - (inr - 1)/2)*(A + GAP), n: (r - (rows - 1)/2)*(A + GAP), k: b[0] === 'k', o: ((k*7 + 3)%q)/q } }); return { i: i, b: B, name: d[0], s: (i + .5)*SP } });
    var NT = 372, NG = 24;   // the knowledge base runs in front of the stages, one strand for each stage that has added to it

    // the process is a line; k bends it until its end meets its start
    var kap = 0, ph = 0; function W(s, n, y){ var u = s - LEN/2; if(kap < 1e-7) return [u, y, n]; var r = 1/kap, f = u*kap + ph; return [Math.sin(f)*(r - n), y, r - Math.cos(f)*(r - n)] }
    var T0 = [0, 0, 0], cy, sy, cp, sp, dist, foc, CX, CY; function cam(t, yaw, pitch, d, zoom){ T0 = t; cy = Math.cos(yaw); sy = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch); dist = d; foc = d*zoom }
    function V(p){ var x = p[0] - T0[0], y = p[1] - T0[1], z = p[2] - T0[2], X = x*cy + z*sy, Z = -x*sy + z*cy, D = Z*cp + y*sp, k = foc/Math.max(60, dist - D); return [CX + X*k, CY - (y*cp - Z*sp)*k, D, k] }
    function P(s, n, y){ return V(W(s, n, y)) }
    function poly(q){ c.beginPath(); q.forEach(function(p, i){ i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]) }); c.closePath() }
    function area(q){ var a = 0; for(var i = 0; i < q.length; i++){ var p = q[i], r = q[(i + 1)%q.length]; a += p[0]*r[1] - r[0]*p[1] } return a }
    function col(A, o){ return 'rgba(' + (A[0] | 0) + ',' + (A[1] | 0) + ',' + (A[2] | 0) + ',' + o + ')' }
    var glow = document.createElement('canvas'); glow.width = glow.height = 128; (function(){ var g = glow.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(40,140,255,.85)'); r.addColorStop(.35, 'rgba(0,113,227,.34)'); r.addColorStop(1, 'rgba(0,113,227,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) })();
    function halo(p, r, o){ if(o < .01) return; c.globalAlpha = o; c.globalCompositeOperation = 'lighter'; c.drawImage(glow, p[0] - r, p[1] - r*.8, 2*r, 1.6*r); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1 }
    // a block: s, n = its middle, a = half its side; the faces that look at us are drawn, far ones first
    var OFF = [34, 37, 44], BLU = [0, 113, 227], WHI = [245, 245, 247];
    function block(s, n, y, a, h, base, lit, o){ var x = lit, C = CS.mixA([0, 0, 0], CS.mixA(OFF, base, x), Math.min(1, o*1.15)), t = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function(q){ return P(s + q[0]*a, n + q[1]*a, y + h) }), b = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function(q){ return P(s + q[0]*a, n + q[1]*a, y) }), sh = [.34, .50, .62, .46]; c.globalAlpha = Math.min(1, o*5); c.lineJoin = 'round'; c.lineWidth = Math.max(1, 9*t[0][3]);
      for(var i = 0; i < 4; i++){ var j = (i + 1)%4, f = [t[i], t[j], b[j], b[i]]; if(area(f) > 0) continue; poly(f); c.fillStyle = c.strokeStyle = CS.rgb(CS.mixA([0, 0, 0], C, sh[i] + .12*x)); c.stroke(); c.fill() }
      poly(t); c.fillStyle = c.strokeStyle = CS.rgb(CS.mixA(C, [255, 255, 255], (.05 + .13*x)*o)); c.stroke(); c.fill(); c.globalAlpha = 1; return t }
    function slab(s, on, o){ var q = SL + 26, r = 46, pt = [], k, a; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(function(e, z){ for(k = 0; k <= 5; k++){ a = (z + k/5)*PI/2; pt.push([s + e[0]*(q - r) + Math.cos(a)*r, e[1]*(q - r) + Math.sin(a)*r]) } });
      c.globalAlpha = Math.min(1, o*5); var dm = function(a){ return CS.rgb(CS.mixA([0, 0, 0], a, o)) }, lo = pt.map(function(p){ return P(p[0], p[1], -22) }), hi = pt.map(function(p){ return P(p[0], p[1], 0) }); poly(lo); c.fillStyle = '#0a0b0d'; c.fill(); poly(hi); c.fillStyle = dm(CS.mixA([20, 22, 26], [12, 34, 62], on)); c.fill(); c.lineWidth = 1.4; c.strokeStyle = dm(CS.mixA([56, 59, 66], [58, 150, 255], on)); c.stroke(); c.globalAlpha = 1 }
    // a line of light through points, drawn from a to b (0 to 1)
    function light(q, w, C, o){ if(q.length < 2 || o < .01) return; var i, k; c.lineCap = 'round'; c.lineJoin = 'round'; for(k = 0; k < 2; k++){ c.beginPath(); for(i = 0; i < q.length; i++) i ? c.lineTo(q[i][0], q[i][1]) : c.moveTo(q[i][0], q[i][1]); c.lineWidth = Math.max(k ? 1 : 2.4, w*(k ? 1 : 3)); c.strokeStyle = col(C, k ? o : o*.16); c.stroke() } }
    function strand(j, a, b, o, w){ var q = [], st = kap > 1e-7 ? 60 : 180, s; for(s = a; s < b; s += st) q.push(P(s, NT + j*NG, 0)); q.push(P(b, NT + j*NG, 0)); var m = q[q.length >> 1]; if(kap > 1e-7 || q.length > 6){ // near parts thicker than far ones
        for(var i = 0; i < q.length - 1; i += 3) light(q.slice(i, i + 4), w*q[Math.min(q.length - 1, i + 1)][3], [58, 150, 255], o) } else light(q, w*m[3], [58, 150, 255], o) }
    function word(t, x, y, sz, C, al, o, w){ if(o < .01) return; c.globalAlpha = o; c.font = (w || 600) + ' ' + sz + 'px "Instrument Sans",sans-serif'; c.fillStyle = C; c.textAlign = al || 'center'; c.fillText(t, x, y); c.globalAlpha = 1 }
    function pill(t, x, y, sz, o, wh){ if(o < .01) return; c.font = '600 ' + sz + 'px "Instrument Sans",sans-serif'; var w = c.measureText(t).width + sz*1.9, h = sz*2.25; c.globalAlpha = o; c.beginPath(); c.roundRect ? c.roundRect(x - w/2, y - h/2, w, h, h/2) : c.rect(x - w/2, y - h/2, w, h); c.fillStyle = wh ? '#f5f5f7' : '#0b1a2b'; c.fill(); if(!wh){ c.lineWidth = 1.2; c.strokeStyle = '#2f8bf0'; c.stroke() } c.fillStyle = wh ? '#1d1d1f' : '#fff'; c.textAlign = 'center'; c.fillText(t, x, y + sz*.35); c.globalAlpha = 1 }

    function size(s){ S = s; var w = s.W, h = s.H, m = s.mob; dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr);
      var hb = m ? 118 : 96, top = s.top + (m ? 16 : 20), room = h - top - hb - (m ? 20 : 26); G = { m: m, W: w, H: h, top: top, room: room }; hud.style.top = (h - hb - (m ? 16 : 22)) + 'px';
      G.z0 = Math.min(m ? 1.5 : 2.5, room/(m ? 260 : 210)); G.z1 = Math.min(w/(m ? 760 : 1260), room/(m ? 640 : 655)); G.zr = Math.min(w*(m ? .80 : .84)/3000, (h - top - 40)/(m ? 2100 : 2090)); G.y1 = top + room*(m ? .47 : .49); G.yr = top + (h - top)*(m ? .44 : .46) }

    var hi = -1; function say(i){ if(i === hi) return; hi = i; if(i < 0) return; var b = STG[i][1], nm = [TAG[i]].concat(b.map(function(q){ return q[1] }).filter(function(q){ return q !== TAG[i] })), r = OUT.slice(0, i).reverse();
      HC[0].children[1].textContent = i ? r.slice(0, 2).join(', ') + (i > 2 ? ' and ' + (i - 2) + ' more' : '') : 'The first call with the client'; HC[1].children[1].innerHTML = nm.slice(0, G.m ? 1 : 2).map(function(q){ return G.m ? q : '<i>' + q + '</i>' }).join(', ') + (b.length > (G.m ? 1 : 2) ? ' and ' + (b.length - (G.m ? 1 : 2)) + ' more' : ''); HC[2].children[1].textContent = OUT[i] }

    function draw(T, s){ if(!G.W) return; var m = G.m, w = G.W, h = G.H, t0 = cl(T), t1 = cl(T - 1), t2 = cl(T - 2), t3 = cl(T - 3), t4 = cl(T - 4);
      // where every stage is in its own work: 0 waiting, 1 done
      var u3 = t3*6, vs = ST.map(function(_, i){ return i === 0 ? .30*seg(t0, .62, 1) + .70*seg(t1, .30, 1) : i === 1 ? seg(t2, .14, 1) : seg(u3 - (i - 2), .08, i === 7 ? 1 : 1.02) }), i3 = Math.min(5, Math.floor(u3)), at = T <= 2 ? 0 : T <= 3 ? io(seg(t2, 0, .34)) : 1 + i3 + io(seg(u3 - i3, 0, .46)), cur = T <= 2 ? 0 : T <= 3 ? 1 : 2 + i3;
      // the camera
      var e1 = io(seg(t1, 0, .42)), e4 = io(seg(t4, .02, .74)); kap = e4/R0; ph = e4*spin; var b0 = ST[0].b[0], tg = P0(ST[0].s + b0.s*(1 - e1) + at*SP + (m ? 40 : 90)*e1*(1 - e4), L(b0.n, m ? 150 : 170, e1), L(A/2, 20, e1)), ctr = [0, 0, R0]; function P0(a, b, y){ return W(a, b, y) }
      if(e4 > 0) tg = [L(tg[0], ctr[0], e4), L(tg[1], ctr[1], e4), L(tg[2], ctr[2], e4)];
      var zoom = L(L(G.z0, G.z1, e1), G.zr, e4); CX = w/2; CY = L(G.y1, G.yr, e4); cam(tg, L(L(-.74 - .34*(1 - io(seg(t0, 0, .72))), -.27, e1), -.12, e4), L(L(.50, .54, e1), .60, e4), L(L(900, 2300, e1), 5200, e4), zoom);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.textBaseline = 'alphabetic';
      var born = 1, wake = io(seg(t0, .16, .46)), ring = seg(t4, .62, .92), wave = (clock/1150)%N;
      // the knowledge base: one more strand after every stage
      ST.forEach(function(q, i){ var v = vs[i], g = io(seg(v, .86, 1)), a = q.s + 330, end = a + (LEN - a)*g; if(v <= .86) return; if(T < 4) end = Math.min(end, (at + 3.2)*SP + SP); if(end > a) strand(i, a, Math.max(a + 1, end), .95, 7); if(ring > 0) strand(i, a - (a)*io(ring), a, .95, 7) });
      // light keeps running along it
      if(T > 1.9) ST.forEach(function(q, i){ if(vs[i] < 1) return; for(var k = 0; k < 2; k++){ var a = q.s + 330, sp_ = ((clock*.55 + i*430 + k*LEN*.5)%LEN), x = ring >= 1 ? sp_ : a + sp_%Math.max(1, LEN - a), y = x + 150; if(T < 4 && Math.abs(x/SP - at - .5) > 2.6) continue; if(ring < 1) y = Math.min(y, LEN); light([P(x, NT + i*NG, 0), P((x + y)/2, NT + i*NG, 0), P(y, NT + i*NG, 0)], 9*P(x, NT + i*NG, 0)[3], [225, 240, 255], .95) } });
      // stages, far ones first
      var Q = ST.map(function(q, i){ var d = q.i - at, far = T <= 2 ? (i === 0 ? 1 : 0) : T <= 3 ? (i === 0 ? 1 : i === 1 ? io(seg(t2, 0, .26)) : i === 2 ? .35*seg(t2, .5, 1) : 0) : Math.max(0, d > 0 ? 1 - d*.34 : 1 + d*.40), o = L(far, 1, e4); return { q: q, i: i, o: o*(i ? 1 : 1), p: P(q.s, 0, 0) } }); Q.sort(function(a, b){ return a.p[2] - b.p[2] });
      Q.forEach(function(e){ if(e.o < .02 || e.p[0] < -900*e.p[3] - 200 || e.p[0] > w + 900*e.p[3] + 200) return; var q = e.q, i = e.i, v = vs[i], so = i ? e.o : e1, act = Math.sin(PI*cl((v - .06)/.94)), boost = ring > 0 ? Math.max(0, 1 - Math.min(Math.abs(i - wave), N - Math.abs(i - wave)))*ring : 0, on = Math.max(v > 0 && v < 1 ? .55 + .45*act : v >= 1 ? .42 : 0, boost);
        if(so > .01){ halo(P(q.s, 60, 0), 470*e.p[3], (.30*on + .25*boost)*so); slab(q.s, on, so) }
        // reading: the strands so far reach up into the stage
        if(i && v > 0 && v < .72){ var gr = io(seg(v, 0, .26)), go = io(seg(v, .40, .72)); for(var j = 0; j < i; j++){ var pts = [], k, a0 = q.s - 190 + j*(380/Math.max(1, i - 1 || 1))*(i > 1 ? 1 : .5), n0 = NT + j*NG; for(k = 0; k <= 14; k++){ var f = L(go, gr, k/14); pts.push(P(L(a0, q.s + (a0 - q.s)*.45, f), L(n0, SL - 40, f), Math.sin(PI*f)*92)) } light(pts, 6*e.p[3], [140, 200, 255], .95*e.o) } }
        var bl = q.b.map(function(b, k){ return { b: b, k: k, d: P(q.s + b.s, b.n, 0)[2] } }).sort(function(a, b){ return a.d - b.d });
        bl.forEach(function(x){ var b = x.b, first = i === 0 && x.k === 0, ap = first ? born : i === 0 ? oc(seg(t1, .10 + x.k*.05, .34 + x.k*.05)) : 1, lt, hop, o = first ? seg(born, 0, .4) : i === 0 ? seg(ap, 0, .3) : e.o; if(o < .01) return;
          if(first){ lt = wake; hop = Math.sin(PI*seg(t0, .26, .64))*24 + Math.sin(PI*seg(t1, .34, .54))*22 } else { var st = .24 + b.o*.30; lt = io(seg(v, st, st + .12)); hop = Math.sin(PI*seg(v, st, st + .2))*30 } hop += boost*Math.sin(PI*cl(boost))*16;
          var y = 4 + hop + (1 - ap)*(first ? 0 : 420), a = A/2*(first ? .6 + .4*ap : 1), pt = P(q.s + b.s, b.n, y + A/2); if(lt > .02 && !b.k) halo(pt, 105*pt[3]*1.25, .42*lt*o*(first ? 1 : 1)); block(q.s + b.s, b.n, y, a, A*(first ? .6 + .4*ap : 1), b.k ? WHI : BLU, Math.max(lt, b.k ? .22 : .0)*(v >= 1 && !first ? .92 : 1), o) });
        // what it adds
        var f2 = seg(v, .60, .88); if(f2 > 0 && v < 1 || (v >= 1 && T < 4.02)){ var ff = io(f2), ps = P(L(q.s, q.s + 330, ff), L(110, NT + i*NG, ff), Math.sin(PI*Math.min(1, ff*.92 + .08))*250 + (1 - ff)*60), oo = e.o*(1 - seg(t4, 0, .02))*Math.min(1, f2*6), sc = Math.max(m ? 10 : 11, Math.min(15, 26*ps[3])); halo(ps, 90*ps[3] + 14, .8*oo*(1 - .5*seg(v, .95, 1))); pill(OUT[i], ps[0], ps[1] - (f2 >= 1 ? 0 : 0), sc, oo*(i === cur || i === cur - 1 ? 1 : 0), true) }
        // its name
        if(so > .02){ var rw_ = q.b.reduce(function(a, b){ return Math.min(a, b.n) }, 0), np = P(q.s, L(rw_ - (q.b.length > 9 ? 20 : 60), -SL - 118, e4), L(168, 215*Math.max(0, Math.cos((q.s - LEN/2)*kap + ph)), e4)), big = T >= 4 ? (m ? 10.5 : 15) : (m ? 15 : 22); word(q.name, np[0], np[1] + L(m ? -4 : -8, 5, e4), L(m ? 15 : 22, big, e4), '#f5f5f7', 'center', so*(i === cur || e4 > .3 ? 1 : .5)*(1 - .0)) } });
      // the line it all runs along has a name
      var kb = seg(t1, .84, 1)*(1 - seg(t4, 0, .08)); if(kb > 0){ var kp = P((at + .5)*SP + (m ? 60 : L(560, -330, io(seg(t2, 0, .34)))), NT + (m ? 5 : L(1, Math.min(7, cur), io(seg(t2, 0, .34))))*NG + 84, 0); word('Knowledge base', kp[0], kp[1], m ? 12 : 16, '#8fc4ff', 'center', kb) }
      // nothing runs into the headline or the words below
      c.globalCompositeOperation = 'destination-out'; var gt = c.createLinearGradient(0, G.top - 40, 0, G.top + 4); gt.addColorStop(0, 'rgba(0,0,0,1)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gt; if(T > 1) c.fillRect(0, 0, w, G.top + 4);
      if(e4 < 1 && t1 > 0){ var yb = G.top + G.room, gb = c.createLinearGradient(0, yb - 50, 0, yb + 22); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,' + (1 - e4)*seg(t1, 0, .3) + ')'); c.fillStyle = gb; c.fillRect(0, yb - 50, w, h - yb + 50) } c.globalCompositeOperation = 'source-over';
      // the first skill, by name
      var o0 = seg(t0, .46, .68)*(1 - seg(t1, 0, .12)); if(o0 > 0){ var tp = P(ST[0].s + b0.s, b0.n, 0); pill('Intake builder', tp[0], tp[1] + A*zoom*.62 + (m ? 22 : 30), m ? 14 : 17, o0) }
      // the heart of the loop
      var oc_ = seg(t4, .74, 1); if(oc_ > 0){ var mp = V([0, 0, R0]); word('Knowledge base', mp[0], mp[1] + (m ? 0 : 2), m ? 12 : 22, '#f5f5f7', 'center', oc_); if(!m) word('Every stage reads it and adds to it', mp[0], mp[1] + 26, 14, '#a1a1a6', 'center', oc_, 400) }
      // reads, works, adds
      var ho = seg(t1, .30, .46)*(1 - seg(t4, 0, .12)); fade(hud, ho); if(ho > 0){ say(cur); var v = vs[cur], fz = cur === 0 ? [seg(t1, .3, .4)*(1 - seg(v, .42, .5)), seg(v, .36, .46)*(1 - seg(v, .66, .74)), seg(v, .66, .76)] : [seg(v, 0, .08)*(1 - seg(v, .30, .38)), seg(v, .26, .36)*(1 - seg(v, .60, .68)), seg(v, .60, .70)]; HC.forEach(function(e, k){ var a = Math.max(.5, fz[k]); if(e._a !== a){ e._a = a; e.style.opacity = a } cls(e, 'on', fz[k] > .5) }) } }
    CS.scene('card', { n: 5, dur: [2600, 3800, 4600, 9600, 4200], len: [1.1, 1.2, 1.4, 2.2, 1.8], size: size, draw: draw,
      live: function(s, ts, dt){ if(CS.RMS || s.T < 2) return false; clock += dt; if(s.T >= 5) spin += dt*.00007; return true } });
    // light also runs while a beat is playing
    (function(){ var last = 0, d0 = CS.all[0].o.draw; CS.all[0].o.draw = function(T, s){ var n = performance.now(); if(T > 1.9 && T !== CS.all[0]._lt && !CS.RMS) clock += Math.min(40, n - last); last = n; CS.all[0]._lt = T; d0(T, s) } })();
  })();

  /* ================= 2. how it started ================= */
  (function(){
    var F = $('stF'), M = innerWidth < 700, A = el('o', '', F), OX = '<svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12"/></svg>', NM = M ? 3 : 5, w = M ? 108 : 192, g = M ? 13 : 40, h = M ? 250 : 330;
    // five designers, each with their own way of using AI
    var OUT = [['#e2ebf5', '#0071e3'], ['#f7e6dc', '#c4572e'], ['#e4efe8', '#2f5d46'], ['#ece7f6', '#6f5aa8'], ['#ececf0', '#1d1d1f']], ART = ['<rect x="12" y="14" width="70" height="60" rx="8"/><rect x="92" y="14" width="52" height="26" rx="6" opacity=".5"/><rect x="92" y="48" width="52" height="26" rx="6" opacity=".3"/>', '<circle cx="46" cy="46" r="28"/><rect x="88" y="26" width="56" height="9" rx="4.500" opacity=".5"/><rect x="88" y="46" width="40" height="9" rx="4.500" opacity=".3"/>', '<rect x="14" y="52" width="22" height="26" rx="5" opacity=".4"/><rect x="46" y="36" width="22" height="42" rx="5" opacity=".6"/><rect x="78" y="22" width="22" height="56" rx="5"/><rect x="110" y="44" width="22" height="34" rx="5" opacity=".5"/>', '<path d="M12 78C40 20 70 66 96 34s40 0 50-14v58z"/>', '<rect x="12" y="16" width="132" height="14" rx="7"/><rect x="12" y="40" width="104" height="10" rx="5" opacity=".4"/><rect x="12" y="58" width="120" height="10" rx="5" opacity=".25"/>'];
    var DS = []; for(var i = 0; i < NM; i++){ var e = el('o ds', '<div class="hd0"><i>' + MAN + '</i>' + (M ? '' : 'Designer ' + (i + 1)) + '</div>', A), bx = [.9, .72, .84, .5].map(function(v, k){ var b = el('bx' + (k === 3 ? ' a' : ''), '', e); b.style.top = ((M ? 64 : 72) + k*(M ? 20 : 24)) + 'px'; b._v = v - ((i*3 + k)%4)*.09; return b }), o = el('out', '<svg viewBox="0 0 156 92" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" fill="' + OUT[i][1] + '">' + ART[i] + '</svg>', e); o.style.background = OUT[i][0]; if(M) o.style.cssText += ';left:10px;right:10px;bottom:10px;height:66px'; e.style.width = w + 'px'; e.style.height = h + 'px'; DS.push({ e: e, b: bx, o: o, x: i*(w + g) + (M ? 0 : 0) }) }
    var LK = []; for(i = 0; i < NM - 1; i++){ var k_ = el('o lk', '', A), xx = el('o xx', OX, A); k_.style.width = (g + 40) + 'px'; LK.push({ l: k_, x: xx, X: DS[i].x + w + g/2 }) }
    // the four gaps
    var C = DRAW.G.map(function(q, i){ var e = el('gp', '<div class="gp-ill"></div><span class="gp-k">' + q.k + '</span><h3>' + q.pa + '</h3><p>' + q.sa + '</p>', F), s = sv('svg', { viewBox: '0 0 260 140' }, e.firstChild); return { e: e, d: DRAW.ILL[q.ill](s, false), t: [].slice.call(e.children, 1), x: M ? (i%2)*181 : i*285, y: M ? (i >> 1)*224 : 6 } });
    function draw(T){ var t0 = cl(T), t1 = cl(T - 1), x = io(seg(t1, 0, .14)); fade(A, 1 - x); A.style.transform = 'translateY(' + (-30*x).toFixed(1) + 'px)';
      if(x < 1){ DS.forEach(function(d, i){ var a = oc(seg(t0, i*.04, .26 + i*.04)); put(d.e, d.x, 26 + (1 - a)*60, 1, seg(a, 0, .5)); d.b.forEach(function(b, k){ b.style.transform = 'scaleX(' + (b._v*io(seg(t0, .16 + k*.09 + i*.018, .30 + k*.09 + i*.018))).toFixed(3) + ')' }); var u = bk(seg(t0, .52 + i*.03, .68 + i*.03)); d.o.style.transform = 'scale(' + Math.max(.001, u).toFixed(3) + ')' });
        LK.forEach(function(l, i){ var a = io(seg(t0, .70 + i*.03, .80 + i*.03)), b = bk(seg(t0, .80 + i*.03, .92 + i*.03)); put(l.l, l.X - (g + 40)/2, h - 40, 1, M ? 0 : a*(1 - .0)); put(l.x, l.X - 15, h - 54, Math.max(.01, b), b > 0 ? 1 : 0) }) }
      C.forEach(function(c, i){ var a = .10 + i*.215, u = oc(seg(t1, .08 + i*.05, .30 + i*.05)), v = seg(t1, a + .03, a + .23), act = io(seg(t1, a - .02, a + .05))*(1 - io(seg(t1, a + .22, a + .28))); put(c.e, c.x, c.y + (1 - u)*70 - 8*act, 1 + .018*act, seg(u, 0, .5)); if(t1 > 0) c.d(v, false); cls(c.e, 'on', act > .5); c.t.forEach(function(e, k){ var o = seg(t1, a + k*.02, a + .09 + k*.02); fade(e, .0 + o); e.style.transform = 'translateY(' + ((1 - oc(o))*10).toFixed(1) + 'px)' }) }) }
    CS.scene('start', { n: 2, dur: [3600, 6400], len: [1.2, 1.8], w: 1120, h: 390, mw: 350, mh: 440, draw: draw });
  })();

  /* ================= 3. how it went ================= */
  (function(){
    var icons='<svg class="gi" viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="5" r="3"/><path d="M2.5 14.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5z"/></svg><svg class="gc" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg>';

    var F = $('wtF'), M = innerWidth < 700, cols = $('cols'), reel = $('reel'), viz = $('kviz'), zone = $('zone'), svg = $('links'), kc = $('kc'), key = $('bkey'), S = [], CH = [], G = [], Bk = [], LB = [], SC = [], BM = [], SEL = [], CX = [], LN = [], clock = 0;
    var C = { s: B, k: '#f5f5f7', l: B }, PICK = { 'Intake builder': 1, 'Workshop synthesizer': 1, 'UX audit': 1, 'Persona builder': 1, 'Brand extractor': 1, 'Design system foundation': 1, 'Page blueprints': 1, 'Design critique': 1, 'Handoff specs': 1 };
    var SX = [-190, 250, -300, 110, 380, -60, -400, 210], SY = [-60, -170, -140, -40, -110, -190, -10, -80], ROT = [-9, 6, 11, -5, 8, -12, 4, -7];
    STG.forEach(function(d, ci){ var col = el('col', '', cols), bm = el('beam', '', col), g = el('gate', icons, col), b = el('bucket', '', col), l = el('lab', d[0], col); b.style.transformOrigin = '50% 100%';
      d[1].forEach(function(it){ var i = el('', null, b, 'i'); i.style.background = C[it[0]]; i._c = C[it[0]]; S.push(i); if(PICK[it[1]]){ CH.push(el('chip', '<i style="background:' + C[it[0]] + '"></i>' + it[1], reel)); SEL.push(S.length - 1) } }); G.push(g); Bk.push(b); LB.push(l); BM.push(bm); SC.push({ x: (SX[ci]*(M ? .3 : 1)) - (ci - 3.5)*(M ? 44 : 137), y: SY[ci]*(M ? .62 : 1) + (M ? 10 : 24), r: ROT[ci] }) });
    var PAIRS = [[0,2],[1,3],[2,4],[3,5],[4,6],[5,7],[0,5],[2,7],[1,6],[3,0],[7,4],[6,1],[7,2],[4,0]], N = S.length, ORD = [3,0,5,1,7,2,6,4];
    PAIRS.forEach(function(pr, k){ var c = k%2 ? '#c7c7cc' : B; LN.push({ p: sv('path', { fill: 'none', stroke: c, 'stroke-width': M ? 1.2 : 1.8, 'stroke-opacity': .55, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, svg), d: sv('circle', { r: M ? 2.4 : 4, fill: c, opacity: 0 }, svg), pr: pr, rev: k%3 === 1, off: (k*.137)%1, sp: 2.6 + (k%4)*.5 }) });
    function size(){ var acc = 0; CX = CH.map(function(c){ var w = c.offsetWidth, x = acc + w/2; acc += w + 12; return x }); BM.forEach(function(b, i){ b.style.height = Math.max(0, Bk[i].offsetTop + 16) + 'px' });
      var H = zone.offsetHeight; LN.forEach(function(l){ var a = LB[l.pr[0]].parentNode, b = LB[l.pr[1]].parentNode, xa = a.offsetLeft + a.offsetWidth/2, xb = b.offsetLeft + b.offsetWidth/2, cy = H*(.34 + .92*Math.abs(l.pr[0] - l.pr[1])/7); l.p.setAttribute('d', 'M' + xa + ',2 C' + xa + ',' + cy + ' ' + xb + ',' + cy + ' ' + xb + ',2'); l.len = l.p.getTotalLength() }) }
    function dots(o){ LN.forEach(function(l){ if(!l.on || o <= 0){ l.d.setAttribute('opacity', 0); return } var t = (clock/1000/l.sp + l.off)%1; if(l.rev) t = 1 - t; var p = l.p.getPointAtLength(t*l.len); l.d.setAttribute('cx', p.x.toFixed(1)); l.d.setAttribute('cy', p.y.toFixed(1)); l.d.setAttribute('opacity', (Math.sin(PI*t)*o).toFixed(3)) }) }
    function draw(T){ var t0 = cl(T), t1 = cl(T - 1), t2 = cl(T - 2), t3 = cl(T - 3), t4 = cl(T - 4), k;
      // the names, thrown on a board; then in order, each with its empty stage
      LB.forEach(function(l, i){ var s = SC[i], a = oc(seg(t0, .22 + i*.07, .42 + i*.07)), m = io(seg(t1, .04 + i*.03, .46 + i*.03)), fl = 1 - m, sc = L(1, M ? 1.7 : 1.9, fl)*(1.25 - .25*a); l.style.opacity = seg(a, 0, .6); l.style.transform = 'translate3d(' + (s.x*fl).toFixed(1) + 'px,' + (s.y*fl).toFixed(1) + 'px,0) rotate(' + (s.r*fl).toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')'; l.style.color = CS.mix('#f5f5f7', '#a1a1a6', m) });
      Bk.forEach(function(b, i){ var g = oc(seg(t1, .50 + i*.045, .78 + i*.045)); b.style.opacity = g; b.style.transform = 'scaleY(' + (.05 + .95*g).toFixed(3) + ')' });
      // the blocks fall into place while their names pass by
      var landed = 0, lf = 0, ST = []; S.forEach(function(s, k){ var q = seg(t2, .04 + k/N*.74, .04 + k/N*.74 + .16); ST.push(q); if(q >= 1) landed++; s.style.opacity = q > 0 ? 1 : 0; s.style.transform = q >= 1 ? '' : 'translate3d(0,' + (-(1 - bk(q))*(M ? 130 : 260)).toFixed(1) + 'px,0)' }); txt(kc, String(t2 > 0 ? landed : 0));
      var rv = seg(t2, 0, .08)*(1 - seg(t3, 0, .15)); fade(reel, rv); if(rv > 0){ SEL.forEach(function(k){ lf += ST[k] }); var af = Math.max(0, Math.min(CH.length - 1, lf - .5)), a0 = Math.floor(af), a1 = Math.min(CH.length - 1, a0 + 1), cp = CX[a0] + (CX[a1] - CX[a0])*(af - a0), rw = reel.offsetWidth; CH.forEach(function(c, k){ var dx = CX[k] - cp, near = Math.abs(k - af) < .5; c.style.opacity = cl(1 - Math.abs(dx)/(rw*.52)); c.style.transform = 'translate(-50%,-50%) translateX(' + dx.toFixed(1) + 'px) scale(' + (near ? 1.06 : 1) + ')'; c.style.borderColor = near ? S[SEL[k]]._c : '#2c2c2e' }) }
      key.style.opacity = seg(t2, .06, .2);
      // connected, both ways
      LN.forEach(function(l, k){ var d = io(seg(t3, .12 + k*.035, .46 + k*.035)); l.p.setAttribute('stroke-dashoffset', (1 - d).toFixed(3)); l.on = d >= .98 });
      // and a designer over every stage
      G.forEach(function(g, i){ var a = oc(seg(t4, i*.04, i*.04 + .24)), q = ORD.indexOf(i), v = seg(t4, .36 + q*.065, .50 + q*.065), ok = v > 0; g.style.opacity = a; g.style.transform = 'translateY(' + (-(1 - a)*46).toFixed(1) + 'px) scale(' + ((.5 + .5*a)*(1 + .14*Math.sin(PI*v))).toFixed(3) + ')'; g.children[0].style.opacity = 1 - v; g.children[1].style.opacity = v; g.style.background = CS.mix('#f5f5f7', B, v); g.style.color = CS.mix('#000000', '#ffffff', v); BM[i].style.transform = 'scaleY(' + oc(v).toFixed(3) + ')'; Bk[i].style.borderColor = ok ? '#6db3ff' : t3 > .3 ? B : '#2c2c2e'; Bk[i].style.boxShadow = ok ? '0 0 34px -8px rgba(0,113,227,' + (.85*v).toFixed(2) + ')' : 'none' });
      dots(t3 > .4 ? 1 : 0) }
    CS.scene('went', { n: 5, dur: [2600, 2800, 4600, 2800, 3000], len: [1, 1.1, 1.4, 1.2, 1.5], w: 1080, h: 430, mw: 350, mh: 330, max: 1.2, vy: innerWidth < 700 ? .16 : .42, size: size, draw: draw, live: function(s, ts, dt){ if(CS.RMS || s.T < 4) return false; clock += dt; return true } });
  })();

  /* ================= 4. in action: brand book to design system ================= */
  (function(){
    var sec = $('walk'), fs = $('fs'), wrap = $('fswrap'), svg = $('fsvg'), trk = $('trk'), tsvg = $('tsvg'), railBox = $('rail');
    function cl(x){return x<0?0:x>1?1:x} function seg(p,a,b){return cl((p-a)/(b-a))}
    function oc(t){return 1-Math.pow(1-t,3)} function io(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
    function bk(t){var c=1.4;return t<=0?0:1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}
    function L(a,b,t){return a+(b-a)*t}
    function hx(c){var n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]}
    function mixA(A,b,t){var B=hx(b);return[L(A[0],B[0],t),L(A[1],B[1],t),L(A[2],B[2],t)]}
    function toHex(A){return'#'+A.map(function(v){return('0'+Math.round(v).toString(16)).slice(-2)}).join('')}
    function rgb(A){return'rgb('+A.map(Math.round).join(',')+')'}
    function mix(a,b,t){return rgb(mixA(hx(a),b,t))}
    function mk(cls,html,parent){var e=document.createElement('div');e.className='o '+cls;if(html)e.innerHTML=html;(parent||trk).appendChild(e);return e}
    function put(e,x,y,s,o){e.style.transform='translate('+x+'px,'+y+'px) scale('+(s==null?1:s)+')';e.style.opacity=o==null?1:o}
    var NS='http://www.w3.org/2000/svg';
    var BASE=['#1F4D3A','#E2683C','#E9DCC4','#6FA8C9','#1B1E1F'],NAMES=['Forest','Ember','Sand','Sky','Ink'],STEPS=[.88,.74,.56,.34,0,-.18,-.36,-.52,-.68],EMB='#C24E25';
    function tone(base,s){var A=hx(base);return s>=0?mixA(A,'#ffffff',s):mixA(A,'#000000',-s)}
    var mtn='<svg viewBox="0 0 26 20"><path d="M1 19L9 6l5 7 3-4 8 10z" fill="currentColor"/></svg>';
    var spark='<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
    // ---------- intro: 62 -> 14 -> 6, the same blocks as the keynote, filtered
    var intro=mk('intro','',fs);intro.style.width='1000px';intro.style.height='460px';intro.style.opacity=1;
    function rp(t,n){return new Array(n+1).join(t)}
    var DIRN=[['s','Reference research','lf'],['s','Moodboard builder','lf'],['s','Style tile generator','lf'],['s','Brand extractor','ds'],['s','Palette and type builder','ds'],['s','Design system foundation','ds'],['s','Docs writer','ds'],['k','Component manifest','ds'],['l','Design system plugin','ds'],['s','Site crawler','ia'],['s','IA auditor','ia'],['s','IA proposer','ia'],['s','Tree test kit','ia'],['s','Content model','ia']];
    var ALLB=[];[rp('s',3)+'k',rp('s',4)+'k',rp('s',11)+'kk','DIR',rp('s',5)+'k',rp('s',6),rp('s',2),rp('s',6)].forEach(function(g,gi){if(g==='DIR')DIRN.forEach(function(d){ALLB.push({t:d[0],n:d[1],lane:d[2],st:gi})});else g.split('').forEach(function(t){ALLB.push({t:t,st:gi})})});
    var CB={s:'#0071e3',k:'#3a3a3c',h:'#3a3a3c',l:'#0071e3'};   // skills blue, knowledge dark grey
    var BQ=ALLB.map(function(b,i){var e=document.createElement('div');e.className='bq';e.style.background=CB[b.t];intro.appendChild(e);b.e=e;return b});
    var SC2={};BQ.forEach(function(b){var k=SC2[b.st]=(SC2[b.st]||0)+1;k--;if(b.st<8){if(innerWidth<760){var c=b.st%4,rw=Math.floor(b.st/4);b.gx=500+(c-1.5)*116-51+(k%4)*27;b.gy=(rw?320:180)-Math.floor(k/4)*27;}else{b.gx=500+(b.st-3.5)*116-51+(k%4)*27;b.gy=290-Math.floor(k/4)*27;}}   /* phones: the eight stages in two rows of four */else{b.gx=500-(6*27-5)/2+k*27;b.gy=335;}});
    var DIRB=BQ.filter(function(b){return b.lane}),LANEPOS={lf:250,ds:500,ia:750},LC={lf:0,ds:0,ia:0},LN={lf:3,ds:6,ia:5};
    DIRB.forEach(function(b,k){b.rx=500-(14*30-8)/2+k*30;b.ry=200;var i=LC[b.lane]++;b.lx=LANEPOS[b.lane]-(LN[b.lane]*30-8)/2+i*30;b.ly=200;});
    var bkey2=document.createElement('div');bkey2.className='bkey lt';bkey2.innerHTML='<span><i class="s"></i>Skill</span><span><i class="k"></i>Knowledge</span>';intro.appendChild(bkey2);if(innerWidth<760)bkey2.style.top='372px';
    var FOL=['Brand extractor','Palette and type builder','Design system foundation'];
    // one icon per skill: pick colours off the brand, build the palette and type, lay the system's foundation
    var ICO=['<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" fill="#fff"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none"><text x="12" y="13" text-anchor="middle" fill="#fff" font-family="Newsreader,Georgia,serif" font-size="13" font-weight="500">Aa</text><rect x="3" y="16" width="5" height="4.5" rx="1.3" fill="#fff"/><rect x="9.5" y="16" width="5" height="4.5" rx="1.3" fill="#fff" fill-opacity=".7"/><rect x="16" y="16" width="5" height="4.5" rx="1.3" fill="#fff" fill-opacity=".4"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M12 3.5 20.5 8 12 12.5 3.5 8z" fill="#fff" fill-opacity=".25"/><path d="M3.5 12 12 16.5 20.5 12"/><path d="M3.5 16 12 20.5 20.5 16"/></svg>'];
    DIRB.forEach(function(b){var f=FOL.indexOf(b.n);b.f=f;if(f>=0){b.e.innerHTML=ICO[f];b.ic=b.e.firstChild;b.fx=500+(f-1)*190-11;b.fy=176;var lab=document.createElement('div');lab.className='bql';lab.textContent=b.n;intro.appendChild(lab);b.lab=lab;}});
    var LL=['lf','ds','ia'].map(function(l,i){var d=document.createElement('div');d.className='bln';d.textContent=['Look and feel','Design system','Information architecture'][i];d.style.left=(LANEPOS[l]-110)+'px';intro.appendChild(d);return{l:l,e:d}});
    // ---------- frame A: inputs -> skill 1 -> extracted
    var book=mk('book','<div class="cov"><span class="lg">'+mtn+'NORTHWIND</span><h5>Built for the<br>long way round.</h5><small>BRAND GUIDELINES</small></div><div class="pg">'+
      '<div class="bsec" style="grid-column:1/3"><span>COLOR</span><div class="sws">'+BASE.map(function(c,i){return'<div><i style="background:'+c+'"></i>'+NAMES[i]+' '+c+'</div>'}).join('')+'<div><i style="background:#F4F1EA;border:1px solid #ececf0"></i>Paper #F4F1EA</div></div></div>'+
      '<div class="bsec"><span>TYPE</span><span class="typ" style="font-family:var(--display);font-weight:700">Aa</span><span class="tn">Northwind Sans</span><span class="typ2">Aa</span><span class="tn">Northwind Serif</span></div>'+
      '<div class="bsec"><span>LOGO</span><div class="lgbox">'+mtn+'NORTHWIND</div><span class="tn">Clear space 2×, min 24 px</span><span>VOICE</span><span class="ln" style="width:90%"></span><span class="ln" style="width:70%"></span></div></div>');
    book.querySelector('.lgbox svg').style.color='#1F4D3A';
    var site=mk('site','<div class="bar"><i></i><i></i><i></i><u>northwind.co</u></div><div class="nav2"><b>NORTHWIND</b><em>Shop</em><em>Journal</em><em>Stores</em><span>Cart</span></div><div class="hero"><div class="tx"><small>New season</small><strong>Built for the long way round.</strong><span>Shop the range</span></div><div class="im"></div></div><div class="grid"><div><i></i><b>Ridge 30L Pack</b><s>$189</s></div><div><i></i><b>Trail Shell</b><s>$240</s></div><div><i></i><b>Camp Mug</b><s>$28</s></div></div>');
    function node(name){var ix=FOL.indexOf(name);var n=mk('skn','<span class="port in"></span><div class="ic">'+(ix>=0?ICO[ix]:spark)+'</div><div class="tx"><span class="kk">SKILL</span><span class="nm">'+name+'</span></div><div class="pb"><b></b></div><span class="port out"></span>');return n}
    var NW=206,NY=199,NCY=230,NX=[429,1057,1682];
    var N1=node('Brand extractor'),N2=node('Palette and type builder'),N3=node('Design system foundation'),NN=[N1,N2,N3];
    function runNode(n,inT,t,label,doneLabel){var pb=n.querySelector('.pb b'),pi=n.querySelector('.port.in'),po=n.querySelector('.port.out');
      var run=t>0&&t<1;
      pb.style.transform='scaleX('+t+')';n.style.borderColor=run?'#0071e3':(t>=1?'rgba(0,113,227,.4)':'#d2d2d7');
      n.style.boxShadow=run?'0 0 0 '+(5+4*Math.sin(t*36))+'px rgba(0,113,227,.16),0 24px 44px -24px rgba(0,0,0,.35)':'0 20px 40px -24px rgba(0,0,0,.35)';
      pi.style.borderColor=inT>0&&inT<1?'#c7c7cc':(inT>=1?'#0071e3':'#c7c7cc');pi.style.background=inT>0?'#0071e3':'#fff';
      po.style.borderColor=t>=1?'#0071e3':'#c7c7cc';po.style.background=t>=1?'#0071e3':'#fff';}
    var SW=BASE.map(function(c){var e=mk('swt');e.style.background=c;e.style.width=e.style.height='46px';return e});
    var HX=BASE.map(function(c){var e=mk('hex');e.textContent=c;e.style.width='58px';return e});
    var f1=mk('fnt','<span style="font-family:var(--display);font-weight:700">Aa Northwind Sans</span>');f1.style.fontSize='22px';
    var f2=mk('fnt','<span style="font-family:var(--serif)">Aa Northwind Serif</span>');f2.style.fontSize='22px';
    var lg=mk('pill','Logo, clear space 2×'),fl=mk('flag','Ember on white fails contrast');
    // ---------- frame B: skill 2 -> scales + type, designer
    var TW=44,TH=20,TX0=1340,TY0=36;
    var T=BASE.map(function(c){return STEPS.map(function(s){var e=mk('tone');e.style.width=TW+'px';e.style.height=TH+'px';e.style.borderRadius='5px';e.style.background=rgb(tone(c,s));return e})});
    var AAs=[[0,6],[3,7],[4,2],[2,8]].map(function(a){var e=mk('aab','AA');e.dataset.i=a[0];e.dataset.j=a[1];return e});
    var aaE=mk('aab','AA ✓');aaE.style.background='#1e7546';
    var TS=[['Display',32,262],['Heading',24,304],['Body',15,340]].map(function(t){var e=mk('ts','Aa<small>'+t[0]+', '+t[1]+'</small>');e.style.fontSize=t[1]+'px';e.dataset.y=t[2];return e});
    var cur=mk('cur','<svg viewBox="0 0 26 26" width="26" height="26"><path d="M4 2l17 10-7 2-3 7z" fill="#1d1d1f" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>');
    var sl=mk('slider'),kn=mk('knob'),dt=mk('dtag','<i></i>Refined by the designer');sl.style.width='240px';
    // ---------- frame C: skill 3 -> variables
    var mini=mk('mini2','<div class="mtb"><i></i><i></i><i></i></div><div class="mh">Local variables</div>'+['forest/600','ember/600','sand/100','sky/400','ink/900'].map(function(n,i){return'<div class="mr"><b style="background:'+[BASE[0],EMB,BASE[2],BASE[3],BASE[4]][i]+'"></b>'+n+'</div>'}).join(''));
    // ---------- flows: paths + packets in the track
    function pth(color){var p=document.createElementNS(NS,'path');p.setAttribute('fill','none');p.setAttribute('stroke',color||'rgba(0,113,227,.4)');p.setAttribute('stroke-width','2');p.setAttribute('stroke-linecap','round');p.setAttribute('pathLength','1');p.setAttribute('stroke-dasharray','1');p.setAttribute('stroke-dashoffset','1');tsvg.appendChild(p);return p}
    function curve(x1,y1,x2,y2){var mx=(x1+x2)/2;return'M'+x1+','+y1+' C'+mx+','+y1+' '+mx+','+y2+' '+x2+','+y2}
    function flow(x1,y1,x2,y2,cols){var p=pth();p.setAttribute('d',curve(x1,y1,x2,y2));var len=0;var pk=(cols||['#0071e3','#0071e3','#0071e3']).map(function(c){var e=mk('pk');e.style.background=c;return e});return{p:p,pk:pk,len:function(){return len||(len=p.getTotalLength())}}}
    var inA=[flow(364,170,NX[0],NCY,['#1F4D3A','#E2683C','#E9DCC4']),flow(240,366,NX[0],NCY,['#E2683C','#6FA8C9','#1B1E1F'])];
    var outA=[flow(NX[0]+NW,NCY,700,93),flow(NX[0]+NW,NCY,700,172),flow(NX[0]+NW,NCY,700,212),flow(NX[0]+NW,NCY,700,258),flow(NX[0]+NW,NCY,700,296)];
    var inB=[flow(980,93,NX[1],NCY,BASE.slice(0,3)),flow(930,180,NX[1],NCY,['#1d1d1f','#1d1d1f','#1d1d1f']),flow(880,258,NX[1],NCY),flow(930,296,NX[1],NCY,['#bf4800','#bf4800','#bf4800'])];
    var outB=[flow(NX[1]+NW,NCY,TX0,130),flow(NX[1]+NW,NCY,TX0,300)];
    var inC=[flow(TX0+5*48,130,NX[2],NCY,BASE.slice(0,3)),flow(TX0+170,300,NX[2],NCY,['#1d1d1f','#1d1d1f','#1d1d1f'])];
    var outC=[flow(NX[2]+NW,NCY,1990,NCY,['#0071e3','#c7c7cc','#0071e3'])];
    function runFlow(f,t,dir){f.p.setAttribute('stroke-dashoffset',1-io(seg(t,0,.35)));f.p.setAttribute('opacity',t>0?(t<1?1:.35):0);
      var L0=f.len();f.pk.forEach(function(e,k){var s=seg(t,.15+k*.15,.6+k*.15);var pt=f.p.getPointAtLength(io(s)*L0);e.style.transform='translate('+pt.x+'px,'+pt.y+'px) scale('+(s>0&&s<1?1:.3)+')';e.style.opacity=s>0&&s<1?1:0;});}
    // ---------- Figma window (screen layer)
    var fig=mk('fig','<div class="tb"><i></i><i></i><i></i><b>Northwind / Design system</b></div><div class="bd"><div class="vp"><div class="vh">Local variables<span style="color:#8e8e93;font-weight:600">Light</span></div><div class="tabs"><u></u><span class="tp on">Primitives</span><span class="tsm">Semantic</span></div><div class="cols"><span>Name</span><span>Value</span></div><div class="rows"></div></div><div class="cv"><span class="frl">Template / Home</span></div></div>',fs);
    var rowsEl=fig.querySelector('.rows'),cv=fig.querySelector('.cv'),tabU=fig.querySelector('.tabs u'),tP=fig.querySelector('.tp'),tS=fig.querySelector('.tsm');
    var PRIM=[['forest/100',rgb(tone('#1F4D3A',.74))],['forest/600','#1F4D3A'],['forest/900',rgb(tone('#1F4D3A',-.52))],['ember/600',EMB],['sand/100','#E9DCC4'],['sky/400','#6FA8C9'],['ink/900','#1B1E1F'],['font/sans','Northwind Sans','Aa'],['font/serif','Northwind Serif','Aa'],['size/display','46','#']];
    var SEM=[['color/action','forest/600','#1F4D3A'],['color/accent','ember/600',EMB],['color/surface','sand/100','#E9DCC4'],['color/text','ink/900','#1B1E1F'],['color/border','sky/400','#6FA8C9'],['font/display','font/serif',null]];
    var PR=PRIM.map(function(r,k){var e=document.createElement('div');e.className='vr';e.style.top=(k*27)+'px';var ic=r[2]?'<span class="ty">'+r[2]+'</span>':'<span class="sq" style="background:'+r[1]+'"></span>';e.innerHTML=ic+'<span>'+r[0]+'</span><span class="val">'+r[1]+'</span>';rowsEl.appendChild(e);return e});
    var SR=SEM.map(function(r,k){var e=document.createElement('div');e.className='vr';e.style.top=(k*27)+'px';e.innerHTML=(r[2]?'<span class="sq" style="background:'+r[2]+'"></span>':'<span class="ty">Aa</span>')+'<span>'+r[0]+'</span><span class="val"><span class="al">'+(r[2]?'<i style="background:'+r[2]+'"></i>':'')+r[1]+'</span></span>';rowsEl.appendChild(e);return e});
    var ui=mk('ui','<div class="nav2"><span class="logo">NORTHWIND</span><span class="links"><i></i><i></i><i></i></span></div><div class="bd2"><div class="card"><div class="img"></div><div class="cb"><span class="ttl">Ridge 30L Pack</span><span class="pr">Trail-ready, all season</span><div class="btn">Add to cart</div></div></div><div class="side"><span class="chip2">New season</span><span class="uih">Built for the long way round.</span><div class="inp">Email address</div><div class="btn b2">Join the list</div></div></div>',cv);
    ui.style.position='absolute';ui.style.left='26px';ui.style.top='30px';ui.style.opacity=1;ui.style.transform='scale(.95)';
    var uLogo=ui.querySelector('.logo'),uImg=ui.querySelector('.img'),uBtn=ui.querySelector('.btn'),uB2=ui.querySelector('.b2'),uChip=ui.querySelector('.chip2'),uH=ui.querySelector('.uih'),uTtl=ui.querySelector('.ttl'),uInp=ui.querySelector('.inp');
    var TGT=[uBtn,uChip,uImg,uTtl,uInp,uH];
    var LN=SEM.map(function(){var p=document.createElementNS(NS,'path');p.setAttribute('fill','none');p.setAttribute('stroke','#0071e3');p.setAttribute('stroke-width','1.6');p.setAttribute('pathLength','1');p.setAttribute('stroke-dasharray','1');p.setAttribute('stroke-dashoffset','1');p.setAttribute('opacity','0');svg.appendChild(p);return p});
    var rail=[].slice.call(document.querySelectorAll('#rail span')),railEl=document.getElementById('rail');
    var K=1;function fit(){var cw=wrap.clientWidth,ch=wrap.clientHeight;K=Math.min(Math.max(cw/1000,cw<760?cw/760:0),ch/484,1.32);fs.style.transform='translateX(-50%) scale('+K+')';fs.style.top=Math.max(0,(ch-460*K)*.4)+'px';}   // phones: a touch larger (the stage's empty margins crop), and centred in the space
    function rel(el){var a=el.getBoundingClientRect(),b=fs.getBoundingClientRect();return{x:(a.left-b.left)/K,y:(a.top-b.top)/K,w:a.width/K,h:a.height/K}}
    function drawI(p){
      railEl.style.opacity=oc(seg(p,.16,.19));
      var ri=p<.16?-1:p<.24?0:p<.37?1:p<.50?2:p<.60?3:p<.73?4:p<.86?5:6;
      rail.forEach(function(r,i){r.classList.toggle('on',i===ri||(ri===6&&i===5));r.classList.toggle('done',i<ri&&!(ri===6&&i===5));});
      bkey2.style.opacity=1-seg(p,.12,.135);
      fs.style.transform='translateX(-50%) translateY('+(-(1-io(seg(p,.13,.19)))*wrap.clientHeight*.12)+'px) scale('+K+')';   // the opening blocks sit higher, then settle as the rail appears
      // intro: filter the blocks down
      var tz=seg(p,0,.16),gin=1,f14=io(seg(tz,.28,.48)),spl=io(seg(tz,.52,.66)),lit=seg(tz,.68,.78),fol=io(seg(tz,.8,.9)),ext=seg(tz,.92,1);
      BQ.forEach(function(b,i){var s=1;var x=b.gx,y=b.gy,sc=s,o=s,bg=CB[b.t];
        if(!b.lane){o=s*L(1,.12,f14)*(1-spl);sc=s*(1-.25*f14);}
        else{x=L(L(b.gx,b.rx,f14),b.lx,spl);y=L(L(b.gy,b.ry,f14),b.ly,spl);sc=s*(1+.25*f14);
          if(b.lane!=='ds'){o=s*(1-.85*lit)*(1-fol);}else{b.e.style.boxShadow=lit>0?'0 0 '+(14*lit)+'px rgba(0,113,227,'+(.55*lit)+')':'none';}
          if(b.lane==='ds'){if(b.f>=0){x=L(x,b.fx,fol);y=L(y,b.fy,fol);sc=sc*(1+1.1*fol);}else o=s*(1-fol);}}
        b.e.style.transform='translate('+x+'px,'+y+'px) scale('+sc+')';b.e.style.opacity=o*(1-ext);
        if(b.ic)b.ic.style.opacity=fol;
        if(b.lab){b.lab.style.opacity=fol*(1-ext);b.lab.style.transform='translate('+(b.fx+11-95)+'px,'+(236+(1-fol)*10)+'px)';}});
      LL.forEach(function(l){var o=spl*(l.l==='ds'?1:1-.8*lit)*(1-fol);l.e.style.opacity=o*(1-ext);l.e.style.transform='translateY('+(250+(1-spl)*10)+'px)';l.e.style.color=l.l==='ds'&&lit>0?'#0071e3':'#86868b';});
      var t1=seg(p,.165,.235),t2=seg(p,.245,.36),t3=seg(p,.375,.49),t4=seg(p,.505,.59),t5=seg(p,.605,.72),t6=seg(p,.735,.85),t7=seg(p,.87,.97);
      // camera pan across the pipeline
      var pan=640*io(seg(t3,0,.22))+640*io(seg(t5,0,.22));
      trk.style.transform='translateX('+(-pan)+'px)';
      // frame A
      var a1=oc(seg(t1,0,.5)),a2=oc(seg(t1,.25,.75));
      put(book,20,60+(1-a1)*50,.82,a1);put(site,40,300+(1-a2)*50,.62,a2);
      var n1=oc(seg(t2,0,.12));put(N1,NX[0],NY+(1-n1)*20,1,n1*(1-seg(t3,.15,.3)));
      inA.forEach(function(f,k){runFlow(f,seg(t2,.1+k*.04,.5+k*.04))});
      runNode(N1,seg(t2,.18,.42),seg(t2,.3,.6),'Extracting the brand…','Done. Brand extracted');
      outA.forEach(function(f,k){runFlow(f,seg(t2,.58+k*.05,.9+k*.05))});
      var ex=function(k){return seg(t2,.72+k*.05,.94+k*.05)};
      SW.forEach(function(e,i){var s=ex(0);var si=seg(s,i*.12,.5+i*.12);put(e,700+i*58,70,bk(si)*.999+.001,si>0?1:0);put(HX[i],700+i*58-6,120,1,si);});
      put(f1,700,160,1,oc(ex(1)));put(f2,700,200,1,oc(ex(2)));put(lg,700,244,1,oc(ex(3)));put(fl,700,282,1,oc(ex(4)));
      // frame B: extracted -> skill 2 -> scales + type
      var n2=oc(seg(t3,.15,.28));put(N2,NX[1],NY+(1-n2)*20,1,n2*(1-seg(t5,.15,.3)));
      inB.forEach(function(f,k){runFlow(f,seg(t3,.25+k*.04,.55+k*.04))});
      runNode(N2,seg(t3,.3,.5),seg(t3,.4,.68),'Building scales and type…','Done. System built');
      outB.forEach(function(f,k){runFlow(f,seg(t3,.66+k*.05,.92+k*.05))});
      var adj=io(seg(t4,.35,.75)),emb=toHex(mixA(hx('#E2683C'),EMB,adj));
      T.forEach(function(col,i){col.forEach(function(e,j){var s=seg(t3,.72+i*.035+j*.012,.86+i*.035+j*.012);put(e,TX0+i*48,TY0+j*24,.4+.6*oc(s),s>0?oc(s):0);if(i===1)e.style.background=rgb(tone(emb,STEPS[j]));});});
      AAs.forEach(function(e){var i=+e.dataset.i,j=+e.dataset.j,s=oc(seg(t3,.9,1));put(e,TX0+i*48+30,TY0+j*24-8,.85,s);});
      var aok=oc(seg(t4,.78,.9));put(aaE,TX0+48+24,TY0+4*24-8,.6+.3*aok,aok);
      TS.forEach(function(e,i){var s=oc(seg(t3,.84+i*.04,.98+i*.04));put(e,TX0,+e.dataset.y,1,s);});
      // designer
      var cIn=io(seg(t4,0,.3)),kx=L(TX0,TX0+150,adj),o4=1-seg(t5,0,.15);
      put(cur,L(1700,kx+10,cIn),L(440,400,cIn),1,seg(t4,0,.1)*o4);
      var sIn=oc(seg(t4,.18,.33));put(sl,TX0,398,1,sIn*o4);put(kn,kx-11,391,1,sIn*o4);
      put(dt,TX0-170,380,1,oc(seg(t4,.7,.85))*o4);
      // frame C: scales + type -> skill 3 -> variables
      var n3=oc(seg(t5,.15,.28));put(N3,NX[2],NY+(1-n3)*20,1,n3*(1-seg(t5,.86,.96)));
      inC.forEach(function(f,k){runFlow(f,seg(t5,.25+k*.05,.52+k*.05))});
      runNode(N3,seg(t5,.3,.48),seg(t5,.38,.62),'Writing Figma variables…','Done. Variables live');
      outC.forEach(function(f){runFlow(f,seg(t5,.6,.78))});
      var mIn2=bk(seg(t5,.7,.8)),fIn=oc(seg(t5,.8,.95));
      put(mini,1990,145,(.4+.6*mIn2)*L(1,1.6,fIn),seg(t5,.7,.75)*(1-fIn));
      put(fig,35,10+(1-fIn)*24,L(.94,1,fIn),fIn);trk.style.opacity=1-fIn;
      [inA,outA,inB,outB,inC,outC].forEach(function(g){g.forEach(function(f){if(fIn>0)f.p.setAttribute('opacity',(+f.p.getAttribute('opacity'))*(1-fIn));})});
      // variables: primitives, then semantic, then binding
      var sem=io(seg(t6,0,.15));
      PR.forEach(function(r,k){var s=oc(seg(t5,.86+k*.012,.94+k*.012));r.style.opacity=s*(1-sem);r.style.transform='translateX('+((1-s)*-20)+'px)';});
      var wp=tP.offsetWidth,ws=tS.offsetWidth;tabU.style.width=L(wp,ws,sem)+'px';tabU.style.transform='translateX('+(wp*sem+4*sem)+'px)';tP.classList.toggle('on',sem<.5);tS.classList.toggle('on',sem>=.5);
      SR.forEach(function(r,k){var s=oc(seg(t6,.1+k*.04,.22+k*.04));r.style.opacity=s;r.style.transform='translateX('+((1-s)*-20)+'px)';});
      var ln0=1-seg(t7,0,.35);
      SEM.forEach(function(s,k){var b=seg(t6,.4+k*.09,.55+k*.09);SR[k].classList.toggle('hl',b>0&&b<1);
        if(fIn>0){var r1=rel(SR[k]),r2=rel(TGT[k]);var x1=r1.x+r1.w-12,y1=r1.y+r1.h/2,x2=r2.x+6,y2=r2.y+r2.h/2;LN[k].setAttribute('d','M'+x1+','+y1+' C'+(x1+80)+','+y1+' '+(x2-80)+','+y2+' '+x2+','+y2);}
        LN[k].setAttribute('stroke-dashoffset',1-io(b));LN[k].setAttribute('opacity',(fIn>0?.9:0)*ln0*(b>0?1:0));});
      function bd(k){return io(seg(t6,.5+k*.09,.6+k*.09))}
      var g='#d9d9de';
      uLogo.style.color=mix('#8e8e93','#1F4D3A',bd(0));
      uBtn.style.background=mix(g,'#1F4D3A',bd(0));uBtn.style.color=mix('#6e6e73','#ffffff',bd(0));
      uChip.style.background=mix('#ececf0','#fbe3d8',bd(1));uChip.style.color=mix('#6e6e73',EMB,bd(1));uB2.style.background=mix(g,EMB,bd(1));uB2.style.color=mix('#6e6e73','#ffffff',bd(1));
      uImg.style.background=mix('#ececf0','#E9DCC4',bd(2));uTtl.style.color=mix('#9a9aa0','#1B1E1F',bd(3));uInp.style.borderColor=mix(g,'#6FA8C9',bd(4));
      var hf=bd(5);uH.style.fontFamily=hf>.5?'var(--serif)':'var(--display)';uH.style.fontStyle='normal';uH.style.color=mix('#9a9aa0','#1F4D3A',hf);
    }

    var cam={k:0,x:0,y:0,tk:0,tx:0,ty:0,on:false,raf:0};
    function camAim(p){var cw=wrap.clientWidth,ch=wrap.clientHeight;cam.on=cw<760;if(!cam.on){if(cam.k){cam.k=0;fs.style.transformOrigin='';fs.style.left='';}return;}
      var fr=fs.getBoundingClientRect(),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
      var trkOn=+(trk.style.opacity||1)>.08;(p<.16?[].filter.call(intro.children,function(e){return e!==bkey2;}):[]).concat(trkOn?[].slice.call(trk.children):[]).concat([].filter.call(fs.children,function(e){return e!==trk&&e!==intro&&/\bo\b/.test(typeof e.className==='string'?e.className:'');})).forEach(function(e){if(!(+(e.style.opacity||getComputedStyle(e).opacity)>.08))return;var r=e.getBoundingClientRect();if(!r.width)return;var x=(r.left-fr.left)/K,y=(r.top-fr.top)/K,w=r.width/K,h=r.height/K;if(x+w<0||x>1000||y+h<0||y>460||w>900)return;if(e.parentNode===trk){var xa=Math.max(0,x),xb=Math.min(1000,x+w);x=xa;w=xb-xa;}   // the trail of earlier steps is cropped at the stage edge, as on desktop
        x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+w);y1=Math.max(y1,y+h);});   // only what is on the stage
      if(x1<x0)return;var bw=x1-x0,bh=y1-y0;
      cam.tk=Math.min((cw-28)/bw,(ch-28)/bh,1.05);cam.tx=cw/2-(x0+bw/2)*cam.tk;cam.ty=Math.max(10-y0*cam.tk,ch*.36-(y0+bh/2)*cam.tk);
      if(!cam.k){cam.k=cam.tk;cam.x=cam.tx;cam.y=cam.ty;}if(!cam.raf)cam.raf=requestAnimationFrame(camStep);}
    function camStep(){cam.raf=0;if(!cam.on||!(cam.k>0))return;var a=.16;cam.k+=(cam.tk-cam.k)*a;cam.x+=(cam.tx-cam.x)*a;cam.y+=(cam.ty-cam.y)*a;
      K=cam.k;fs.style.left='0';fs.style.top='0';fs.style.transformOrigin='0 0';fs.style.transform='translate('+cam.x+'px,'+cam.y+'px) scale('+cam.k+')';
      if(Math.abs(cam.tk-cam.k)>.002||Math.abs(cam.tx-cam.x)>.5||Math.abs(cam.ty-cam.y)>.5)cam.raf=requestAnimationFrame(camStep);}
    function draw(p){if(cam.on&&cam.k)K=cam.k;if(!(K>0))fit();drawI(p);if(cam.on||wrap.clientWidth<760){camAim(p);if(cam.on&&cam.k>0)camStep();}else if(fs.style.left==='0'){fs.style.left='';fs.style.transformOrigin='';fit();}}

    var at = stops([0, .104, .151, .224, .344, .474, .58, .704, 1]);
    CS.scene('walk', { n: 8, dur: [2800, 2600, 1800, 4200, 4400, 3000, 3800, 5600], len: [1, 1, .9, 1.2, 1.2, 1.1, 1.2, 1.6], size: function(s){ var y = s.top + (s.mob ? 20 : 26); railBox.style.top = y + 'px'; wrap.style.top = (y + (s.mob ? 40 : 54)) + 'px'; fit(); wrap.style.clipPath = s.mob ? '' : 'inset(0 calc(50% - ' + Math.round(545*K) + 'px))' }, draw: function(T){ draw(at(T)) } });
  })();

  /* ================= 5. the results ================= */
  (function(){
    var F = $('rsF'), M = innerWidth < 700, g2 = '#d8d8de';
    function R(p, x, y, w, h, rx, f){ return sv('rect', { x: x, y: y, width: w, height: h, rx: rx, fill: f }, p) }
    function T_(p, x, y, t, f, a){ var e = sv('text', { x: x, y: y, 'font-size': 13, 'font-weight': 500, fill: f || '#6e6e73', 'text-anchor': a || 'middle', 'font-family': 'inherit' }, p); e.textContent = t; return e }
    var D = [['Same day', 'Client recaps', 'Down from 3–4 days after each workshop.', function(s){ var X = [0, 78, 156, 234]; X.forEach(function(x, i){ R(s, x, 18, 70, 82, 12, '#fff'); T_(s, x + 35, 116, 'Day ' + (i + 1)) }); var g = sv('g', {}, s); R(g, 11, 30, 48, 58, 8, B); R(g, 20, 42, 26, 5, 2.5, '#fff'); [54, 64, 74].forEach(function(y, k){ var r = R(g, 20, y, [30, 24, 28][k], 4, 2, '#fff'); r.setAttribute('opacity', .55) }); return function(t){ var a = seg(t, 0, .15), u = io(seg(t, .34, .9)); g.setAttribute('opacity', a); g.setAttribute('transform', 'translate(' + L(234, 0, u).toFixed(1) + ' ' + (-Math.sin(PI*u)*16).toFixed(1) + ')') } }],
      ['30–50 h', 'Back to design, per project', 'Estimated from the hours the skills now handle.', function(s){ var Z = []; for(var i = 0; i < 50; i++) Z.push(R(s, (i%10)*30.8, 4 + (i/10 | 0)*24, 25, 18, 5, g2)); return function(t){ var n = t*53; Z.forEach(function(e, i){ var u = seg(n, i, i + 3); e.setAttribute('fill', i < 30 ? CS.mix(g2, B, u) : CS.mix(g2, '#9cc9f7', u)) }) } }],
      ['56', 'Building blocks', '8 stages of skills and knowledge, ready for every project.', function(s){ var Z = []; STG.forEach(function(d, c){ d[1].forEach(function(b, k){ Z.push([R(s, c*39 + (k%3)*11.4, 110 - (k/3 | 0)*11.4, 9.6, 9.6, 2.6, b[0] === 'k' ? '#1d1d1f' : B), c, k]) }) }); return function(t){ Z.forEach(function(z, i){ var u = seg(t, i*.013, i*.013 + .22); z[0].setAttribute('opacity', u > 0 ? 1 : 0); z[0].setAttribute('transform', 'translate(0 ' + (-(1 - bk(u))*60).toFixed(1) + ')') }) } }]];
    var C = D.map(function(d, i){ var e = el('o rst', '<b>' + d[0] + '</b><h3>' + d[1] + '</h3><p>' + d[2] + '</p><div class="ril"></div>', F); return { e: e, b: e.firstChild, n: i === 2, dr: d[3](sv('svg', { viewBox: '0 0 304 122' }, e.lastChild)), x: M ? 0 : i*380, y: M ? i*160 : 0 } });
    CS.scene('results', { n: 1, dur: [3800], len: [1.6], w: 1120, h: 392, mw: 350, mh: 468, draw: function(T){ C.forEach(function(c, i){ var a = .02 + i*.12, u = oc(seg(T, a, a + .3)), v = seg(T, a + .14, a + .72); put(c.e, c.x, c.y + (1 - u)*60, 1, seg(u, 0, .5)); if(c.n) txt(c.b, String(Math.round(56*oc(v)))); c.dr(v) }) } });
  })();

  /* ================= 6. what changed ================= */
  (function(){
    var F = $('chF'), M = innerWidth < 700, E = [['For the designer', 'Time back for the work that matters.', 'craft', [['Direction and craft', 'Time to explore, refine and raise every project.'], ['Work they’re proud of', 'Projects worth putting in a portfolio.'], ['Strategy and research', 'Room to prioritize and test, not just deliver.']]], ['For the company', 'A stronger process that keeps growing.', 'grow', [['Same outcome, whoever runs it', 'One method, one standard, at every level.'], ['Nothing lost between teams', 'Sales context reaches design, design intent reaches development.'], ['A method that compounds', 'Every project adds to the skills and knowledge.']]], ['For the client', 'A partner, not just a supplier.', 'recap', [['Momentum', 'A clear recap the same day as each workshop.'], ['Proof', 'Every recommendation backed by a finding, a quote or a number.'], ['Being heard', 'Their input carried from first call to final site.']]]];
    var C = E.map(function(d){ var e = el('ec', '<div class="gp-ill"></div><span class="ec-k">' + d[0] + '</span><h3>' + d[1] + '</h3><ul>' + d[3].map(function(l){ return '<li><b>' + l[0] + '</b>' + l[1] + '</li>' }).join('') + '</ul>', F); return { e: e, d: DRAW.D[d[2]](sv('svg', { viewBox: '0 0 260 140' }, e.firstChild)), li: [e.querySelector('h3')].concat([].slice.call(e.querySelectorAll('li'))) } });
    function draw(T){ C.forEach(function(c, i){ var t = cl(T - i), u = oc(seg(t, 0, .26)); if(M) put(c.e, (i - Math.max(0, Math.min(2, io(seg(T, 1, 1.25)) + io(seg(T, 2, 2.25)))))*364, (1 - (i ? 1 : u))*50, 1, i ? 1 : seg(u, 0, .5)); else put(c.e, i*380, (1 - u)*70, 1, seg(u, 0, .5)); c.d(seg(t, .14, .86)); cls(c.e, 'on', t > .02 && T < i + 1); c.li.forEach(function(e, k){ var o = seg(t, .24 + k*.12, .42 + k*.12); fade(e, o); e.style.transform = o < 1 ? 'translateY(' + ((1 - oc(o))*12).toFixed(1) + 'px)' : '' }) }) }
    CS.scene('changed', { n: 3, dur: [2400, 2400, 2400], len: [1, 1, 1.5], w: 1120, h: 440, mw: 350, mh: 440, draw: draw });
  })();

  /* ================= 7. your turn ================= */
  (function(){
    var F = $('nxF'), M = innerWidth < 700, svg = sv('svg', { 'class': 'nsv' }, F), nw = M ? 80 : 122, nh = M ? 40 : 54, P = STG.map(function(d, i){ return M ? [(i%4)*90, (i >> 2)*132] : [i*142.6, 118] }), sel = 0, mine = false, clock = 0, m = 0, S;
    if(M) P = P.map(function(p, i){ return i > 3 ? [(7 - i)*90, p[1]] : p });   // phones: down the first row, back along the second
    var LN = [0, 1, 2, 3, 4, 5, 6].map(function(){ return { p: sv('path', { fill: 'none', stroke: B, 'stroke-width': M ? 1.4 : 2, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, svg), d: sv('circle', { r: M ? 2.6 : 4, fill: '#fff', opacity: 0 }, svg) } });
    var ND = STG.map(function(d, i){ var b = el('nds', d[0], F, 'button'); b.type = 'button'; b.style.width = nw + 'px'; b.style.height = nh + 'px'; b.addEventListener('click', function(){ mine = true; pick(i) }); return b });
    var ti = el('o ntl', '', F), sb = el('o nds2', '', F), ch = el('o nch', '', F); [ti, sb, ch].forEach(function(e){ e.style.width = (M ? 350 : 1120) + 'px' });
    function pick(i){ sel = i; m = 0; var d = STG[i][1], sh = d.slice(0, M ? 3 : 4); ti.textContent = STG[i][0] + ', ' + d.length + ' building blocks'; ch.innerHTML = sh.map(function(q){ return '<span><i class="' + (q[0] === 'k' ? 'k' : '') + '"></i>' + q[1] + '</span>' }).join('') + (d.length > sh.length ? '<span class="mo">and ' + (d.length - sh.length) + ' more</span>' : ''); sb.textContent = i < 6 ? 'What it makes, the next ' + (7 - i) + ' stages start with.' : i === 6 ? 'What it makes, handoff starts with.' : 'What this project learns, the next one starts with.';
      ND.forEach(function(b, k){ b.setAttribute('aria-pressed', k === i) }); var a = P[i], T = i === 7 ? [0] : P.map(function(_, k){ return k }).slice(i + 1);
      LN.forEach(function(l, k){ var t = T[k]; l.t = t; if(t == null){ l.p.setAttribute('d', ''); l.len = 0; return } var b = P[t], x1 = a[0] + nw/2, x2 = b[0] + nw/2, y1 = a[1], y2 = b[1], h; if(M){ if(y1 === y2){ h = 12 + Math.abs(x2 - x1)*.14; var dn = y1 > 0 ? -1 : 1, yy = dn > 0 ? y1 + nh : y1; l.p.setAttribute('d', 'M' + x1 + ' ' + yy + 'C' + x1 + ' ' + (yy + dn*h) + ' ' + x2 + ' ' + (yy + dn*h) + ' ' + x2 + ' ' + yy) } else { var ya = y1 < y2 ? y1 + nh : y1, yb = y1 < y2 ? y2 : y2 + nh, my = (ya + yb)/2; l.p.setAttribute('d', 'M' + x1 + ' ' + ya + 'C' + x1 + ' ' + my + ' ' + x2 + ' ' + my + ' ' + x2 + ' ' + yb) } } else { h = 26 + Math.abs(x2 - x1)*.112; l.p.setAttribute('d', 'M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + (y1 - h*1.2) + ' ' + x2 + ' ' + (y1 - h*1.2) + ' ' + x2 + ' ' + y1) } l.len = l.p.getTotalLength() }); CS.go() }
    function draw(T){ var t = cl(T), u1 = seg(t, .5, .8); ND.forEach(function(b, i){ var u = oc(seg(t, .02 + i*.05, .36 + i*.05)), arr = false; LN.forEach(function(l, k){ if(l.t === i && m > .16 + k*.07 + .3) arr = true }); put(b, P[i][0], P[i][1] + (1 - u)*40, 1, seg(u, 0, .6)); cls(b, 'on', i === sel && u1 > 0); cls(b, 'fd', arr && u1 > 0) });
      LN.forEach(function(l, k){ var d = u1 > 0 ? io(seg(m, .04 + k*.07, .40 + k*.07)) : 0; l.p.setAttribute('stroke-dashoffset', (1 - d).toFixed(3)); l.p.style.opacity = d > 0 && l.len ? .8 : 0; if(d >= 1 && l.len){ var q = (clock/1700 + k*.19)%1, p = l.p.getPointAtLength(q*l.len); l.d.setAttribute('cx', p.x.toFixed(1)); l.d.setAttribute('cy', p.y.toFixed(1)); l.d.setAttribute('opacity', Math.sin(PI*q).toFixed(2)) } else l.d.setAttribute('opacity', 0) });
      var y = M ? 212 : 226, o = seg(m, .02, .22)*u1; put(ti, 0, y + (1 - oc(o))*10, 1, o); put(sb, 0, y + (M ? 38 : 50), 1, seg(m, .10, .32)*u1); put(ch, 0, y + (M ? 84 : 98), 1, u1 > 0 ? 1 : 0); [].forEach.call(ch.children, function(e, k){ var c = seg(m, .2 + k*.07, .42 + k*.07)*u1; e.style.opacity = c; e.style.transform = 'translateY(' + ((1 - oc(c))*14).toFixed(1) + 'px)' }) }
    pick(0);
    CS.scene('next', { n: 1, dur: [2000], len: [1.6], w: 1120, h: 400, mw: 350, mh: 400, max: 1.12, draw: draw, live: function(s, ts, dt){ if(s.T < .5) return false; clock += dt; m = Math.min(1, m + dt/1500); if(CS.RMS){ m = 1; return false } if(!mine && clock > 4200){ clock = 0; pick((sel + 1)%8) } return true } });
  })();

  CS.start(); CS.panel(); addEventListener('load', function(){ setTimeout(CS.warm, 1400) });
})();

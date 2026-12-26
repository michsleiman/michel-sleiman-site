/* Spectra: the color math, the app window and the export, each drawn from one number p (0 to 1). spectra.js plays them. */
var SP=(function(){
/* ---------- color math: OKLCH → sRGB ---------- */
function ok2lin(L,C,h){var a=C*Math.cos(h*Math.PI/180),b=C*Math.sin(h*Math.PI/180);
  var l=L+.3963377774*a+.2158037573*b,m=L-.1055613458*a-.0638541728*b,s=L-.0894841775*a-1.291485548*b;l=l*l*l;m=m*m*m;s=s*s*s;
  return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];}
function inG(r){return r.every(function(v){return v>=-1e-4&&v<=1+1e-4});}
function okSafe(L,C,h){var lo=0,hi=C,r=ok2lin(L,C,h);if(inG(r))return r;for(var i=0;i<20;i++){var mid=(lo+hi)/2;if(inG(ok2lin(L,mid,h)))lo=mid;else hi=mid;}return ok2lin(L,lo,h);}
function enc(v){v=Math.min(1,Math.max(0,v));return v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055;}
function hex(lin){return'#'+lin.map(function(v){return('0'+Math.round(enc(v)*255).toString(16)).slice(-2)}).join('').toUpperCase();}
function lum(lin){return .2126*Math.min(1,Math.max(0,lin[0]))+.7152*Math.min(1,Math.max(0,lin[1]))+.0722*Math.min(1,Math.max(0,lin[2]));}
function cr(a,b){var x=Math.max(a,b),y=Math.min(a,b);return(x+.05)/(y+.05);}
function hsl(h,s,l){s/=100;l/=100;var k=function(n){return(n+h/30)%12},a=s*Math.min(l,1-l),f=function(n){return l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)))};return'rgb('+[f(0),f(8),f(4)].map(function(v){return Math.round(v*255)}).join(',')+')';}

function okL(lin){var l=.4122214708*lin[0]+.5363325363*lin[1]+.0514459929*lin[2],m=.2119034982*lin[0]+.6806995451*lin[1]+.1073969566*lin[2],q=.0883024619*lin[0]+.2817188376*lin[1]+.6299787005*lin[2];return .2104542553*Math.cbrt(l)+.793617785*Math.cbrt(m)-.0040720468*Math.cbrt(q);}

var $=function(id){return document.getElementById(id)};
var STEPS=[50,100,200,300,400,500,600,700,800,900,950];
function clamp(v){return Math.min(1,Math.max(0,v))}
function seg(p,a,b){return clamp((p-a)/(b-a))}
function ez(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function lerp(a,b,t){return a+(b-a)*t}
function famScale(h,c){return STEPS.map(function(s,i){var t=i/10,L=.975-.855*Math.pow(t,.92),bell=Math.exp(-Math.pow((t-.5)/.32,2));var lin=okSafe(L,c*(.22+.78*bell)*(1+.15*bell),h+(t-.5)*6);return{hex:hex(lin),w:cr(1,lum(lin)),b:cr(0,lum(lin))}})}
var FAM=[['Brand',255,.17],['Neutral',260,.012],['Success',150,.14],['Error',27,.16],['Warning',72,.15]].map(function(f){return{name:f[0],s:famScale(f[1],f[2])}});
var BR=FAM[0].s;
/* Spectra's own workspace, recreated 1:1 at 75%. Change one thing and everything follows. */
var SC=$('syscan');
function h2r(h){h=h.replace('#','');return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]}
function mix(a,b,t){var A=h2r(a),B=h2r(b);return'rgb('+A.map(function(v,i){return Math.round(v+(B[i]-v)*t)}).join(',')+')'}
var CHV='<svg viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function dd(txt,id,cls){return'<div class="kdd'+(cls?' '+cls:'')+'"'+(id?' id="'+id+'"':'')+'><b'+(id?' id="'+id+'v"':'')+'>'+txt+'</b>'+CHV+'</div>'}
var IC={dl:'<svg viewBox="0 0 16 16"><path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M3 13h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sun:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  moon:'<svg viewBox="0 0 16 16"><path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  grid:'<svg viewBox="0 0 16 16"><path d="M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h4v4h-4z" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  hand:'<svg viewBox="0 0 8 12"><g fill="currentColor"><circle cx="2" cy="2" r="1"/><circle cx="6" cy="2" r="1"/><circle cx="2" cy="6" r="1"/><circle cx="6" cy="6" r="1"/><circle cx="2" cy="10" r="1"/><circle cx="6" cy="10" r="1"/></g></svg>',
  user:'<svg viewBox="0 0 16 16"><circle cx="8" cy="5.5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M3 14c.6-2.6 2.6-4 5-4s4.4 1.4 5 4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  warn:'<svg viewBox="0 0 16 16"><path d="M8 2.5 14 13H2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 6.5v3M8 11.2v.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  ok:'<svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  err:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 5v3.4M8 10.8v.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  pen:'<svg viewBox="0 0 16 16"><path d="M3 13l1-3.5 6.5-6.5 2.5 2.5L6.5 12z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  bin:'<svg viewBox="0 0 16 16"><path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.7 8.5h5.6l.7-8.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  cog:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="2.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6l1.4 1.4M11 11l1.4 1.4M3.6 12.4 5 11M11 5l1.4-1.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  inbox:'<svg viewBox="0 0 16 16"><path d="M2 9.5 4 3.5h8l2 6V13H2zM2 9.5h3.5l1 1.5h3l1-1.5H14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  img:'<svg viewBox="0 0 16 16"><rect x="2.5" y="3" width="11" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="m3 11.5 3.2-3.2 2.3 2.3 1.7-1.7 2.8 2.6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>'};
/* token rows for the live preview: [name, dark family, dark step, light family, light step, dot dark, dot light] */
var TOK=[['primary','NEUTRAL','50','NEUTRAL','900'],['secondary','NEUTRAL','300','NEUTRAL','600'],['tertiary','NEUTRAL','500','NEUTRAL','500'],['disabled','NEUTRAL','600','NEUTRAL','400'],['placeholder','NEUTRAL','400','NEUTRAL','500'],
  ['on-brand','BASE','W','BASE','W'],['inverse','BASE','W','NEUTRAL','950'],['brand','BRAND','400','BRAND','600'],['success','SUCCESS','400','SUCCESS','600'],['warning','WARNING','400','WARNING','600'],['error','ERROR','400','ERROR','600']];
(function(){
  var h='<div class="kwin" id="win">';
  /* ---- sidebar ---- */
  h+='<div class="ksb"><div class="klg"><div class="klr"><img src="../img/spectra-mark.png" alt=""><b>SPECTRA</b></div><small>Design systems, solved</small></div>';
  // scales: colour systems
  h+='<div class="ksbs" id="sbA"><div class="ksh">Color systems<i>+</i></div>'+
     [['Brand','#2f6fe0',1],['Neutral','#8e8e93'],['Success','#34a853'],['Error','#e5484d'],['Warning','#d4883a'],['Base','#fff']].map(function(r){return'<div class="ksys'+(r[2]?' on':'')+'"><span class="khd">'+IC.hand+'</span><i'+(r[2]?' class="kbdot"':'')+' style="background:'+r[1]+'"></i><b>'+r[0]+'</b>'+(r[2]?'<em>'+IC.pen+IC.bin+'</em>':'')+'</div>'}).join('')+
     '<div class="kgai">✦ Generate with AI</div></div>';
  // live preview: semantic tokens
  h+='<div class="ksbs" id="sbB"><div class="ksh">Semantic tokens<span>Edit</span><i>+</i></div><div class="kgrp">Text</div>'+
     TOK.map(function(r,i){return'<div class="ktk"><i id="tkd'+i+'"></i><b>'+r[0]+'</b><span id="tkf'+i+'">'+r[1]+'</span><em id="tks'+i+'">'+r[2]+'</em></div>'}).join('')+'<div class="kgrp" style="margin-top:14px">Border</div></div>';
  // type: semantic mapping
  function mc(n,tag,f,s,ids){return'<div class="kmc"><div class="kmh"><span class="khd">'+IC.hand+'</span><b>'+n+'</b><small>'+tag+'</small></div><div class="kmr">'+dd(f,ids&&ids[0],'kf')+dd(s,ids&&ids[1],'ks')+'</div></div>'}
  h+='<div class="ksbs" id="sbC"><div class="ksh">Semantic mapping</div>'+
     '<div class="kgrp kgr2">Navigation<small>drag to reorder</small></div>'+mc('Navigation link','NAV-LINK','Primary font','sm')+mc('Breadcrumb','BREADCRUMB','Primary font','xs')+mc('Sidebar title','SIDEBAR-TITLE','Primary font','xs')+
     '<div class="kgrp kgr2">Content<small>drag to reorder</small></div>'+mc('Page title','H1','Primary font','8xl',['tF','tS'])+mc('Section heading','H2','Primary font','3xl')+mc('Sub-heading','H3','Primary font','xl')+'</div>';
  // space: semantic mapping
  function sp(n,v,id){return'<div class="ksp"><small>'+n+'</small>'+dd(v,id,'km')+'</div>'}
  h+='<div class="ksbs" id="sbD"><div class="ksh">Semantic mapping</div><div class="kgd"><div><b>Show guides</b><small>Render active vectors in canvas</small></div><i class="ktg"></i></div>'+
     '<div class="kgrp kgr3">Paddings<small>5 Props</small></div>'+sp('Card gutter padding','spacing-xl (24px)','pP')+sp('Button horizontal','spacing-lg (16px)','pB')+sp('Button vertical','spacing-sm (8px)')+sp('Input horizontal','spacing-md (12px)')+sp('Input vertical','spacing-xs (4px)')+
     '<div class="kgrp kgr3">Component gaps<small>3 Props</small></div>'+sp('Card elements gap','spacing-xl (24px)','pG')+sp('Label to element gap','spacing-xs (4px)')+'<div class="ksp"><small>Stack layout gap</small></div></div>';
  h+='<div class="kft"><div class="kvt">'+IC.grid+'View all tools</div><small>Spectra by <b>Michel Sleiman</b></small></div></div>';
  /* ---- top bar ---- */
  h+='<div class="ktbar"><div class="ktabs"><span id="tbA" class="on">Scales</span><span id="tbB">Live preview</span></div><div class="kexb">'+IC.dl+'Export</div></div>';
  /* ---- main ---- */
  h+='<div class="kmain">';
  // A. scales
  h+='<div class="kscn" id="scA"><div class="kpm"><div class="ksw" id="swA"><b id="swH">#005FC6</b></div><div class="kstp"><span>Step</span>500</div><div class="kupd">Update</div>'+
     '<div class="kmx"><div class="kmxh"><span>Perceptual matrix</span><div class="kseg3"><b class="on">OKLCH</b><b>RGB</b><b>HSL</b></div></div>'+
     '<div class="ksl"><span>Lightness</span><em>0.5</em><div class="ktr" id="trL"><s style="left:50%"></s></div></div>'+
     '<div class="ksl"><span>Chroma</span><em>0.18</em><div class="ktr" id="trC"><s style="left:45%"></s></div></div>'+
     '<div class="ksl"><span>Hue</span><em id="hueV">255</em><div class="ktr khue"><s id="hueK"></s></div></div></div>'+
     '<div class="kadj"><div class="kmxh"><span>Scale adjustment</span><i>i</i></div>'+[['Luminance punch','15%',15],['Atmospheric drift','50%',50],['Curve steepness','40%',40],['Black point','5%',5]].map(function(a){return'<div class="ksl ksm"><span>'+a[0]+'</span><em>'+a[1]+'</em><div class="ktr kv"><i style="width:'+a[2]+'%"></i><s style="left:'+a[2]+'%"></s></div></div>'}).join('')+'</div></div>'+
     '<div class="kpt"><b>Brand Palette</b><div class="kst"><span>−</span>11 steps<span>+</span></div><div class="klk">Lock all</div></div>'+
     '<div class="kpal" id="pal">'+STEPS.map(function(s){return'<div><b>'+s+'</b><span></span><em></em></div>'}).join('')+'</div>'+
     '<div class="kpt kps"><b>Snapshots History</b><div class="kcap">Capture state</div></div><div class="ksnap"><i>'+IC.img+'</i><b>No snapshots yet</b><small>Capture the current color state to save it as a snapshot.</small></div></div>';
  // B. live preview dashboard
  h+='<div class="kscn" id="scB"><div class="ktool" id="tool"><span class="ktl">Mode</span><div class="kseg"><b class="on">Normal</b><b>Loading</b></div><span class="ktl">Density</span><div class="kseg"><b class="on">Comfortable</b><b>Compact</b></div><div class="klm" id="lm"><span id="lmI">'+IC.sun+'</span><b id="lmT">Light mode</b></div></div>'+
     '<div class="kdash" id="dash"><div class="kdh"><div><h4>Analytics Overview</h4><p>Welcome back, here is what\'s happening today.</p></div><div class="kbs"><b class="kb2">Download report</b><b class="kb1">Create project</b></div></div>'+
     '<div class="ksts">'+[['Total revenue','$128,430','+12.5%','g'],['Active users','2,420','+3.2%','g'],['Conversion rate','4.8%','-0.4%','r'],['Churn rate','1.2%','-0.1%','g']].map(function(s,i){return'<div class="kst2"'+(i===0?' id="st0"':'')+'><small>'+s[0]+'</small><div><b>'+s[1]+'</b><em class="k'+s[3]+'">'+s[2]+'</em></div></div>'}).join('')+'</div>'+
     '<div class="kch"><small>Performance trend</small><span class="kdots"><i></i><i></i></span><div class="kbars">'+[36,62,40,80,58,66,44,95,62,74,48,90].map(function(v,i){return'<i'+(i===7?' class="hi"':'')+' style="height:'+v+'%"></i>'}).join('')+'</div><div class="kmo"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div></div>'+
     '<div class="knt"><small>Notifications</small>'+[['warn','Security Alert','New login from San Francisco, CA','w'],['ok','Deployment Successful','Version 2.4.0 is now live','g'],['err','Billing Failed','Your subscription could not be renewed','r']].map(function(n){return'<div class="kni"><i class="k'+n[3]+'">'+IC[n[0]]+'</i><div><b>'+n[1]+'</b><span>'+n[2]+'</span></div></div>'}).join('')+'</div>'+
     '<div class="kra"><small>Recent activity</small><div class="krw"><i></i><span><b>Alex Rivera</b> completed the <b>Onboarding Flow</b></span><em>2m ago</em></div><div class="krw"><i></i><span><b>Sarah Chen</b> uploaded <b>Q3 Assets</b></span><em>15m ago</em></div></div>'+
     '<div class="kts"><h5>Test Your System</h5><p>This interactive playground uses your semantic tokens in real-time. Change your mappings to see the UI adapt instantly.</p><b>Explore components</b></div>'+
     '<div class="ktip" id="tip">'+['bg-secondary','border-subtle','text-primary','bg-success-subtle','foreground-success','border-success'].map(function(t,i){return'<span><i class="ktd'+i+'"></i>'+t+'</span>'}).join('')+'</div></div></div>';
  // C. type: article
  h+='<div class="kscn" id="scC"><div class="kart"><div class="kae">Product design strategy</div><div class="kah"><h4 class="ksa" id="hA">The Art of Utility: How Product Design Solves Real Human Problems</h4><h4 class="ksb2" id="hB">The Art of Utility: How Product Design Solves Real Human Problems</h4></div>'+
     '<div class="kau"><i></i><div><b>Michel Sleiman</b><small>Product Designer</small></div><span>Reading time<b>4 minutes</b></span></div>'+
     '<p class="kab"><span class="kdc">A</span>t its core, product design is the process of identifying a user need and creating a functional, cohesive solution. It\'s often misunderstood as the simple act of making things look "nice," but the reality is far more complex. Great product design exists at the intersection of business goals, technical feasibility, and human psychology.</p>'+
     '<h5 class="ka2">Empathy as a Blueprint</h5><p class="kab kab2">Before a single pixel is placed, a designer must understand the environment in which the product lives. This means observing frustrations, mapping workflows, and identifying the "friction points" that prevent a user from reaching their goal.</p></div>'+
     '<div class="kac"><i></i><b>Michel Sleiman</b><small>Product Designer</small><p>Passionate about building intuitive digital products that bridge the gap between complex technology and human interaction.</p><span>Follow author</span></div>'+
     '<div class="krr"><small>Related reading</small>'+[['UI Design','The Psychology of Spacing'],['Technology','Variable Fonts in Production'],['Precision','Optical Sizing Explained']].map(function(r){return'<div><em>'+r[0]+'</em><b>'+r[1]+'</b></div>'}).join('')+'</div>'+
     '<div class="kin"><small>Intelligence</small><b>Join 12,000 architectural</b></div></div>';
  // D. space: workspace scene
  h+='<div class="kscn" id="scD"><div class="kws"><span class="ktl">Workspace scene:</span><b class="on">'+IC.user+'Sign in form</b><b>'+IC.cog+'Settings panel</b><b>'+IC.grid+'Card list</b><b>'+IC.inbox+'Empty state</b></div>'+
     '<div class="kbox"><div class="ksgn" id="sgn"><div class="kpd" id="gPad"></div><div class="kbh" id="gBtn"><i></i><i></i></div>'+
     '<div class="ke kt1">Welcome back</div><div class="ke kt2">Provide security details</div><div class="ke klb">Registry email address</div><div class="ke kin1">security@spectra.io'+IC.user+'</div><div class="ke klb">Encrypted access key</div><div class="ke kin2"></div><div class="ke kbt">Authenticate identity</div>'+
     '<div class="kgp"></div><div class="kgp"></div><div class="kgp"></div></div><div class="khint">Hover over sidebar binding parameters to visualize spatial blueprints inside the scene</div></div></div>';
  h+='</div>';
  /* dropdown lists + cursor */
  h+='<div class="kdl" id="dlT"></div><div class="kdl" id="dlF"></div><div class="kdl kdm" id="dlP"></div><div class="kdl kdm" id="dlG"></div>';
  h+='<div class="kring" id="sring"></div><div class="kcur" id="scur"><svg viewBox="0 0 20 24"><path d="M2 2v17l4.6-4.3 3 6.6 3-1.4-3-6.4H16z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/></svg></div></div>';
  h+='<div class="kscap" id="scap"></div>';
  SC.innerHTML=h;
  function lst(id,items){$(id).innerHTML=items.map(function(x){return'<span>'+x+'</span>'}).join('')}
  lst('dlT',['9xl','8xl','7xl','6xl','5xl']);lst('dlF',['Primary font','Secondary font']);
  lst('dlP',['spacing-lg (16px)','spacing-xl (24px)','spacing-2xl (32px)','spacing-3xl (48px)']);lst('dlG',['spacing-sm (8px)','spacing-md (12px)','spacing-lg (16px)','spacing-xl (24px)']);
})();
var sxs=[].slice.call(document.querySelectorAll('.sx'));
var NEU=FAM[1].s,SUC=FAM[2].s,ERR=FAM[3].s,WRN=FAM[4].s;
function clickAt(t,ts){for(var i=0;i<ts.length;i++){var d=t-ts[i];if(d>=0&&d<.05)return d/.05}return -1}
function dlist(id,on,x,y,sel){var d=$(id);d.style.opacity=on;d.style.visibility=on>0?'visible':'hidden';d.style.transform='translate('+x+'px,'+(y-(1-on)*6)+'px)';[].forEach.call(d.children,function(c,i){c.classList.toggle('on',i===sel)})}
function vis(id,o){var e=$(id);e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'}
function WK(){return SC.classList.contains('nar')?960:1200}
function ctr(el,dx,dy){var r=el.getBoundingClientRect(),w=$('win').getBoundingClientRect(),k=w.width/WK();if(!r.width)return null;return[(r.left+r.width/2-w.left)/k+(dx||0),(r.top+r.height/2-w.top)/k+(dy||0)]}
function T(id,dx,dy){return function(){var e=typeof id==='string'?$(id):id();return e?ctr(e,dx,dy):null}}
function li(id,i){return function(){return $(id).children[i]}}
function rest(x,y){return function(){return[x*WK()/1200,y]}}
function cpath(K,t){var P=K.map(function(k){return[k[0],typeof k[1]==='function'?k[1]():k[1]]});
  for(var i=1;i<P.length;i++)if(t<=P[i][0]){var a=P[i-1],b=P[i];if(!a[1]||!b[1])return null;var e=ez(seg(t,a[0],b[0]));return[lerp(a[1][0],b[1][0],e),lerp(a[1][1],b[1][1],e)]}
  return P[P.length-1][1]}
var KC=[[0,rest(800,620)],[.06,rest(800,620)],[.13,T('hueK',4,4)],[.16,T('hueK',4,4)],[.46,T('hueK',4,4)],[.54,T('tbB',8,4)],[.62,T('tbB',8,4)],[.78,T('st0',-40,8)],[1,T('st0',-40,8)]],
    KT=[[0,rest(800,620)],[.08,rest(800,620)],[.2,T('tS',4,4)],[.26,T('tS',4,4)],[.38,T(li('dlT',3),4,4)],[.47,T(li('dlT',3),4,4)],[.6,T('tF',4,4)],[.66,T('tF',4,4)],[.76,T(li('dlF',1),4,4)],[.86,T(li('dlF',1),4,4)],[.95,rest(760,640)],[1,rest(760,640)]],
    KS=[[0,rest(800,620)],[.1,rest(800,620)],[.18,T('pP',40,4)],[.25,T('pP',40,4)],[.33,T(li('dlP',2),40,4)],[.4,T(li('dlP',2),40,4)],[.5,T('pG',40,4)],[.55,T('pG',40,4)],[.62,T(li('dlG',1),40,4)],[.68,T(li('dlG',1),40,4)],[.8,T('pB',40,4)],[1,T('pB',40,4)]];
function below(id){var e=$(id),r=e.getBoundingClientRect(),w=$('win').getBoundingClientRect(),k=w.width/WK();return[(r.left-w.left)/k,(r.bottom-w.top)/k+4]}
var lastH=-1;
function sys(p){
  var iC=p<.34?0:p<.67?1:2;
  var oC=1-seg(p,.3,.34),oT=seg(p,.34,.38)*(1-seg(p,.635,.67)),oS=seg(p,.67,.71);
  var win=$('win'),wo=seg(p,0,.05);win.style.opacity=wo;win.style.transform='translateY('+((1-wo)*24)+'px)';
  var cap='',q=null,ck=-1;

  /* COLOUR: scales → hue 255→290 → live preview → light mode → hover */
  var c=seg(p,0,.3),hue=Math.round(lerp(255,290,ez(seg(c,.16,.46)))),sw=ez(seg(c,.55,.63)),lt=0;
  if(hue!==lastH){lastH=hue;var S=famScale(hue,.17);SC._B=S;
    [].forEach.call($('pal').children,function(d,i){var x=S[i];d.style.background=x.hex;d.style.color=x.w>x.b?'#fff':'#1d1d1f';d.children[1].innerHTML='W&nbsp;'+x.w.toFixed(1)+'<br>B&nbsp;'+x.b.toFixed(1);d.children[2].textContent=x.hex});
    $('swA').style.background=S[5].hex;$('swH').textContent=S[5].hex;$('hueV').textContent=hue;$('hueK').style.left=(hue/360*100)+'%';
    $('trL').style.background='linear-gradient(90deg,'+S[10].hex+','+S[5].hex+','+S[1].hex+')';$('trC').style.background='linear-gradient(90deg,'+NEU[5].hex+','+S[5].hex+')';
    [].forEach.call(document.querySelectorAll('.kbdot'),function(e){e.style.background=S[5].hex})}
  var B=SC._B.map(function(x){return x.hex});
  vis('sbA',oC*(1-sw));vis('scA',oC*(1-sw));vis('sbB',oC*sw);vis('scB',oC*sw);
  $('tbA').classList.toggle('on',iC===0&&sw<.5);$('tbB').classList.toggle('on',!(iC===0&&sw<.5));
  var D={bg:'#080809',sf:'#161618',bd:'#232326',tx:'#f5f5f7',t2:'#8e8e93',bar:B[7],hi:B[4],br:B[5],tb:'#111113',sg:'#0b0b0c',b2:'#1c1c1e',rw:'#161618'},
      L={bg:'#ffffff',sf:'#f7f7f8',bd:'#e2e2e6',tx:'#111113',t2:'#55555b',bar:'#e3e5ee',hi:B[6],br:B[6],tb:'#f7f7f8',sg:'#ffffff',b2:'#ffffff',rw:'#f5f5f6'};
  var sB=$('scB');for(var k in D)sB.style.setProperty('--'+k,mix(D[k],L[k],lt));
  var dk=lt<.5;$('lmT').textContent=dk?'Light mode':'Dark mode';$('lmI').innerHTML=dk?IC.sun:IC.moon;$('tool').classList.toggle('lt',!dk);
  TOK.forEach(function(r,i){$('tkf'+i).textContent=dk?r[1]:r[3];$('tks'+i).textContent=dk?r[2]:r[4];
    var fam=(dk?r[1]:r[3]),st=(dk?r[2]:r[4]),col=st==='W'?'#ffffff':(function(){var sc=fam==='BRAND'?SC._B:fam==='SUCCESS'?SUC:fam==='ERROR'?ERR:fam==='WARNING'?WRN:NEU;return sc[STEPS.indexOf(+st)].hex})();
    $('tkd'+i).style.background=col;});
  var tp=seg(c,.84,.92);$('tip').style.opacity=tp;$('tip').style.transform='translateY('+((1-tp)*6)+'px)';$('tip').style.background=B[dk?5:6];$('st0').classList.toggle('hv',c>.8);
  if(iC===0){var q=cpath(KC,c);ck=clickAt(c,[.54]);
    cap=c<.14?'It starts with one brand color':c<.52?'Drag the hue: '+hue+'°, and all eleven steps follow':c<.78?'Open the live preview: every token picks it up':'Hover anything to see the tokens it uses';}

  /* TYPE */
  vis('sbC',oT);vis('scC',oT);
  var t=seg(p,.34,.635),sz=ez(seg(t,.47,.58)),fn=ez(seg(t,.86,.95));
  $('hA').style.fontSize=$('hB').style.fontSize=lerp(46,34,sz)+'px';$('hA').style.opacity=1-fn;$('hB').style.opacity=fn;
  $('tSv').textContent=t<.47?'8xl':'6xl';$('tFv').textContent=t<.86?'Primary font':'Secondary font';
  $('tS').classList.toggle('hot',t>.18&&t<.5);$('tF').classList.toggle('hot',t>.58&&t<.88);
  var bT=below('tS'),bF=below('tF');dlist('dlT',oT*(t>.26&&t<.47?1:0),bT[0],bT[1],t<.38?1:3);dlist('dlF',oT*(t>.66&&t<.86?1:0),bF[0],bF[1],t<.76?0:1);
  if(iC===1){var q=cpath(KT,t);ck=clickAt(t,[.26,.47,.66,.86]);
    cap=t<.2?'Every text role is mapped to a family and a size':t<.6?'Page title: 8xl → 6xl, and the article reflows':'Page title: Primary → Secondary font';}

  /* SPACE */
  vis('sbD',oS);vis('scD',oS);
  var s=seg(p,.67,1),PAD=lerp(18,24,ez(seg(s,.4,.48))),G=lerp(18,9,ez(seg(s,.68,.76)));
  $('pPv').textContent=s<.4?'spacing-xl (24px)':'spacing-2xl (32px)';$('pGv').textContent=s<.68?'spacing-xl (24px)':'spacing-md (12px)';
  var hp=s>.16&&s<.5,hg=s>.48&&s<.79,hb=s>.79;
  $('pP').classList.toggle('hot',hp);$('pG').classList.toggle('hot',hg);$('pB').classList.toggle('hot',hb);
  var bP=below('pP'),bG=below('pG');dlist('dlP',oS*(s>.25&&s<.4?1:0),bP[0],bP[1],s<.33?1:2);dlist('dlG',oS*(s>.55&&s<.68?1:0),bG[0],bG[1],s<.62?3:1);
  var sg=$('sgn'),els=sg.querySelectorAll('.ke'),gps=sg.querySelectorAll('.kgp'),H=[[17,0],[10,3],[10,G],[21,3],[10,G],[24,3],[25,G+8]],y=PAD,gl=[];
  [].forEach.call(els,function(e,i){var g=i?H[i][1]:0;if(g>6)gl.push([y,g]);y+=g;e.style.top=y+'px';e.style.left=PAD+'px';e.style.right=PAD+'px';y+=H[i][0]});
  sg.style.height=(y+PAD)+'px';$('gPad').style.borderWidth=PAD+'px';$('gPad').style.opacity=hp?1:0;
  [].forEach.call(gps,function(g,i){var v=gl[i];g.style.top=v[0]+'px';g.style.height=v[1]+'px';g.style.left=PAD+'px';g.style.right=PAD+'px';g.style.opacity=hg?1:0});
  var bt=els[6];$('gBtn').style.top=bt.style.top;$('gBtn').style.left=PAD+'px';$('gBtn').style.right=PAD+'px';$('gBtn').style.opacity=hb?1:0;
  if(iC===2){var q=cpath(KS,s);ck=clickAt(s,[.25,.4,.55,.68]);
    cap=s<.18?'Hover a binding and its space lights up in the scene':s<.48?'Card gutter padding: spacing-xl → spacing-2xl':s<.78?'Card elements gap: spacing-xl → spacing-md':'Button horizontal padding: spacing-lg, 16px';}

  var cvis=q?1:0,cx=q?q[0]:0,cy=q?q[1]:0;
  var cu=$('scur');cu.style.transform='translate('+cx+'px,'+cy+'px)';cu.style.opacity=wo*cvis;if(!cvis)ck=-1;
  var r=$('sring');r.style.transform='translate('+(cx-14)+'px,'+(cy-14)+'px) scale('+(ck<0?.4:.5+ck)+')';r.style.opacity=ck<0?0:(1-ck)*.8;
  var sc=$('scap');if(sc.textContent!==cap)sc.textContent=cap;sc.style.opacity=cap?wo:0;
  if(iC!==sys.i){sys.i=iC;sxs.forEach(function(el,i){el.classList.toggle('on',i===iC)})}
  $('sysBar').style.transform='scaleX('+p.toFixed(4)+')';
}


var xcur=$('xcur');
var NS=FAM[1].s,SS=FAM[2].s,ES=FAM[3].s,SN=function(a){return a};
function sw(h){return'<s style="background:'+h+'"></s>'}
var PAL='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2a2 2 0 0 0-1.4 3.4A2 2 0 0 1 12 22z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/></svg>';
var NUM='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"><path d="M9 4 7 20M17 4l-2 16M4 9h17M3 15h17"/></svg>';
var TXT='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></svg>';
var BRX=['E1E6ED','B9CCE4','92B5E3','699FE4','3785E2','005FC6','00419A','00316F','02234A','051528','03050A'];
var VDATA=[
 {coll:'Color / Primitives',side:0,cols:'1fr 1fr',head:['Name','Value'],grp:'Brand',rows:BRX.map(function(h,i){return'<div>'+PAL+'<span>'+STEPS[i]+'</span></div><div><s style="background:#'+h+'"></s>'+h+'</div>'})},
 {coll:'Typography',side:1,cols:'1.2fr 1fr 1fr',head:['Name','Font size','Line height'],grp:'Primary Font',rows:[['text-xs',12,16],['text-sm',14,20],['text-base',16,24],['text-lg',18,28],['text-xl',20,28],['text-2xl',24,32],['text-3xl',30,36],['text-4xl',36,40],['text-5xl',48,48],['text-6xl',60,60],['text-7xl',72,72]].map(function(r){return'<div>'+NUM+'<span>'+r[0]+'</span></div><div>'+r[1]+'</div><div>'+r[2]+'</div>'})},
 {coll:'Dimensions',side:2,cols:'1fr 1fr',head:['Name','Value'],grp:'Spacing',rows:[['spacing-0',0],['spacing-2xs',2],['spacing-xs',4],['spacing-sm',8],['spacing-md',12],['spacing-lg',16],['spacing-xl',24],['spacing-2xl',32],['spacing-3xl',40],['spacing-4xl',48],['spacing-5xl',64]].map(function(r){return'<div>'+NUM+'<span>'+r[0]+'</span></div><div>'+r[1]+'</div>'})}];
var vk=-1,vrowEls=[];
function vset(k){if(k===vk)return;vk=k;var d=VDATA[k];
  $('vars').style.setProperty('--cols',d.cols);$('vcoll').textContent=d.coll;
  $('vcols').innerHTML=d.head.map(function(h){return'<span>'+h+'</span>'}).join('');
  $('vrows').innerHTML='<div class="vgrp">'+d.grp+'</div>'+d.rows.map(function(r){return'<div class="vrow">'+r+'</div>'}).join('');
  [].forEach.call(document.querySelectorAll('.vside p'),function(e,i){e.classList.toggle('on',i===d.side)});
  vrowEls=[].slice.call($('vrows').querySelectorAll('.vrow'));
  }
var XK=[[0,1000,430],[.02,1000,430],[.07,1329,31],[.17,1329,31],[.21,720,715],[.25,720,715],[.29,900,620],[.33,733,420],[.39,733,420],[.43,991,128],[.58,991,128],[.64,700,560],[1,700,560]];
var XCL=[.085,.225,.36,.45],xlast=0;
function exp(p){
  for(var i=0;i<XK.length-1;i++){if(p<=XK[i+1][0]){var a=XK[i],b=XK[i+1],t=ez(seg(p,a[0],b[0]));xcur.style.transform='translate('+lerp(a[1],b[1],t)+'px,'+lerp(a[2],b[2],t)+'px)';break}}
  if(p>XK[XK.length-1][0]){var z=XK[XK.length-1];xcur.style.transform='translate('+z[1]+'px,'+z[2]+'px)'}
  xcur.style.opacity=p>=.6?0:1;
  XCL.forEach(function(c){if(xlast<c&&p>=c){xcur.classList.remove('click');void xcur.offsetWidth;xcur.classList.add('click')}});xlast=p;
  var modal=p>=.085&&p<.255;$('xdim').style.opacity=modal?1:0;$('xmodal').classList.toggle('on',modal);$('xcopied').style.opacity=p>=.225&&p<.255?1:0;
  $('fgw').classList.toggle('on',p>=.255);$('plug').classList.toggle('on',p>=.275&&p<.592);$('plfill').classList.toggle('on',p>=.36);
  $('plout').classList.toggle('on',p>=.45);[].forEach.call($('plout').children,function(el,i){el.classList.toggle('on',p>=.46+i*.018)});
  $('vars').classList.toggle('on',p>=.592);var vq=seg(p,.61,1)*3,vk2=Math.min(2,Math.floor(vq));vset(vk2);
  vrowEls.forEach(function(el,i){el.classList.toggle('on',vq-vk2>=.04+i*.045||(vk2===2&&p>=1))});
}

return{sys:sys,exp:exp,SC:SC,famScale:famScale,FAM:FAM,STEPS:STEPS,okSafe:okSafe,hex:hex,lum:lum,cr:cr,okL:okL,ok2lin:ok2lin,enc:enc}
})();

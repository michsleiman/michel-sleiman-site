/* Moncler case study: scroll stories and the interactive product page */
(function(){
var $=function(id){return document.getElementById(id)};
var clamp=function(v,a,b){return Math.max(a===undefined?0:a,Math.min(b===undefined?1:b,v))};
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function onView(el,fn,th){if(!('IntersectionObserver' in window)){fn(el);return}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fn(e.target);io.unobserve(e.target)}})},{threshold:th||.15});io.observe(el)}
function pgap(sec){return parseFloat(getComputedStyle(sec,'::before').height)||0}
function pinP(sec){var st=sec.querySelector('.stage'),r=sec.getBoundingClientRect(),g=pgap(sec),tot=sec.offsetHeight-st.offsetHeight-g;return clamp(-(r.top+g)/tot)}
function jumpTo(sec,p){var st=sec.querySelector('.stage'),g=pgap(sec),tot=sec.offsetHeight-st.offsetHeight-g;scrollTo({top:sec.offsetTop+g+tot*p+2,behavior:RM?'auto':'smooth'})}

/* ---------- reveal ---------- */
document.querySelectorAll('.rv').forEach(function(el){onView(el,function(t){t.classList.add('in')})});
[].forEach.call(document.querySelectorAll('.hero .rv'),function(el,i){el.style.transitionDelay=Math.min(i*.05,.3)+'s'});
document.querySelectorAll('section:not(.hero) h2').forEach(function(h){h.classList.remove('rv');h.classList.add('lns');h.innerHTML=h.innerHTML.split(/<br\s*\/?>/).map(function(l){return'<span class="ln"><span>'+l+'</span></span>'}).join('');onView(h,function(t){t.classList.add('in')},.3)});
document.querySelectorAll('.chor').forEach(function(el){onView(el,function(t){t.classList.add('go')},.35)});

/* ---------- 01 the audit: the 2021 page scrolls in its frame, one issue at a time ---------- */
var ISS=[
 [13,'l','Weak sense of place','A small back link above the name, and the full breadcrumb only at the very bottom of the page.','Visibility of system status',816,152],
 [6,'m','Flat hierarchy in the buy box','Name, price and description share one thin weight, and every label is the same tiny caps. Nothing leads the eye to the decision.','Aesthetic and minimalist design',840,200],
 [5,'m','Swatches hard to tell apart','The colour is named, but the swatches are 14px squares. Black and navy look the same, and a sold-out colour is just a hairline slash.','Recognition rather than recall',866,344],
 [2,'h','Sizes with no context','00 to 7 in Moncler’s own sizing, with no conversion beside them and no stock signal. Find my size is a small caps link at the far right.','Match between system and the real world',900,412],
 [7,'m','No way to save it for later','A slim button in small caps, and no wishlist anywhere near it. Undecided shoppers have nowhere to park the jacket.','Flexibility and efficiency of use',1149,452],
 [11,'l','Help is buried','Reserve in boutique and Contact us are two small text links, with no live chat and no stock per boutique.','Help and documentation',800,486],
 [1,'h','A first screen that does little','The buy box fills a narrow strip at the top of the right column. Below it sits empty white space, while delivery, fit and details hide in tabs further down.','Aesthetic and minimalist design',946,760],
 [10,'m','Thin, small type','Most copy is 10 to 12px in a light weight. The long description is hard to read on a screen.','Accessibility · WCAG 1.4.3',330,1160],
 [8,'m','A zig-zag reading order','The description sits under the first image on the left while the next image is on the right. The eye bounces between columns.','Consistency and standards',540,1250],
 [4,'h','Fit hidden from the size choice','Size and fit is a closed tab, a full screen below the size picker. The model’s size and the fit notes are out of sight while you choose.','Recognition rather than recall',167,1475],
 [3,'h','No delivery or returns by the button','Shipping and returns is a closed tab at the foot of the left column. Delivery time, returns and packaging never appear near Add to bag.','Error prevention',200,1549],
 [9,'m','A gallery five screens long','The images are stacked down the page in two columns. Reaching the last one takes five or six full scrolls, past an empty cell, with no count and no close-up of the fabric.','Flexibility and efficiency of use',960,2600]
];
ISS.forEach(function(d,i){d[0]=i+1});
var SEV={h:'HIGH',m:'MEDIUM',l:'LOW'},ZOOM=1;
var aud=$('audit'),view=$('aview'),page=$('apage'),card=$('icard'),dots=$('adots'),pinsEl=[],cards=[],cur=-1;
ISS.forEach(function(d,i){
  var p=document.createElement('span');p.className='apin '+d[1];p.textContent=d[0];page.appendChild(p);pinsEl.push(p);
  var a=document.createElement('article');a.innerHTML='<div class="sv"><i class="'+d[1]+'"></i>'+SEV[d[1]]+' SEVERITY</div><h3>'+d[2]+'</h3><p>'+d[3]+'</p><span class="hz">'+d[4]+'</span>';card.appendChild(a);cards.push(a);
  var b=document.createElement('button');b.textContent=d[0];b.setAttribute('aria-label','Issue '+d[0]+': '+d[2]);b.addEventListener('click',function(){jumpTo(aud,i/(ISS.length-1))});dots.appendChild(b);
});
function placePins(){page.style.width=(view.offsetWidth*ZOOM)+'px';var k=page.offsetWidth/1280;ISS.forEach(function(d,i){pinsEl[i].style.left=(d[5]*k)+'px';pinsEl[i].style.top=(d[6]*k)+'px'})}
function audit(){
  var p=pinP(aud),N=ISS.length,idx=p*(N-1)*1.08,k=page.offsetWidth/1280,vh=view.offsetHeight,max=Math.max(0,page.offsetHeight-vh);
  var vw=view.offsetWidth,mx=Math.max(0,page.offsetWidth-vw);
  var tg=function(i){return clamp(ISS[i][6]*k-vh*.42,0,max)},tx=function(i){return clamp(ISS[i][5]*k-vw*.55,0,mx)};
  var i0=Math.min(N-1,Math.floor(idx)),i1=Math.min(N-1,i0+1),f=clamp(idx-i0),e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
  page.style.transform='translate('+(-(tx(i0)+(tx(i1)-tx(i0))*e)).toFixed(1)+'px,'+(-(tg(i0)+(tg(i1)-tg(i0))*e)).toFixed(1)+'px)';
  var on=Math.min(N-1,Math.round(idx));
  if(on!==cur){cur=on;cards.forEach(function(c,j){c.classList.toggle('on',j===on)});pinsEl.forEach(function(q,j){q.classList.toggle('on',j===on)});[].forEach.call(dots.children,function(b,j){b.classList.toggle('on',j===on)});$('aN').textContent=on+1}
}

/* ---------- 03 the three pain points: before, then the redesign ---------- */
var RD=$('redesign'),RT=$('rtrack'),RS=[].slice.call(RD.querySelectorAll('.rsl')),RN=[].slice.call(document.querySelectorAll('#rnav button')),rIdx=-1;
var RSET=RS.map(function(sl,k){
  var cv=sl.querySelector('.cv'),seg=sl.querySelector('.seg'),sp=seg.querySelectorAll('span'),knob=seg.querySelector('b'),st=-1;
  function set(a){if(a===st)return;st=a;cv.classList.toggle('after',a===1);sp[0].classList.toggle('on',a===0);sp[1].classList.toggle('on',a===1);knob.style.width=sp[a].offsetWidth+'px';knob.style.transform='translateX('+(sp[a].offsetLeft-4)+'px)'}
  sp[0].addEventListener('click',function(){jumpTo(RD,(k+.12)/RS.length)});sp[1].addEventListener('click',function(){jumpTo(RD,(k+.7)/RS.length)});
  set(0);return set;
});
RN.forEach(function(b,k){b.addEventListener('click',function(){jumpTo(RD,(k+.05)/RS.length)})});
function redesign(){var r=RD.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
  var p=pinP(RD),N=RS.length,x=Math.min(N-.0001,p*N),k=Math.floor(x),q=x-k;
  if(k!==rIdx){rIdx=k;RT.style.transform='translateX('+(-k*100)+'%)';RS.forEach(function(sl,j){sl.classList.toggle('on',j===k)});RN.forEach(function(b,j){b.classList.toggle('on',j===k)})}
  RSET.forEach(function(set,j){set(j<k?1:j>k?0:(q>.42?1:0))});
  RN.forEach(function(b,j){b.querySelector('b').style.width=(j<k?100:j>k?0:Math.min(100,q/.85*100))+'%'})}
var CH=[redesign];

/* ---------- side by side: both pages scroll together, top to bottom ---------- */
var CP=$('compare'),cA=$('cmpA'),cB=$('cmpB');
function compare(){if(!CP)return;var r=CP.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;var p=pinP(CP);
  [cA,cB].forEach(function(im){var v=im.parentNode,max=Math.max(0,im.offsetHeight-v.offsetHeight);im.style.transform='translateY('+(-max*p).toFixed(1)+'px)'})}
CH.push(compare);
var tk=false;function frame(){tk=false;audit();CH.forEach(function(f){f()})}
addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',function(){placePins();cur=-1;frame()});
var im=page.querySelector('img');if(im.complete)placePins();im.addEventListener('load',function(){placePins();frame()});
placePins();frame();

/* ---------- 02 the plan: impact against effort ---------- */
var REC=[
 ['Size, fit and stock',.3,.93,''],['Images in one carousel',.6,.86,''],['Delivery date and help',.2,.77,''],
 ['Hierarchy and type',.14,.5,'later'],['One reading order',.34,.42,'later'],['Save for later',.1,.33,'later'],['A trail back',.22,.22,'later'],
 ['Style quiz',.86,.62,'ext lf'],['Detail hotspots',.54,.56,'ext'],['Shop the look',.74,.42,'ext lf']
];
var mx=$('mx');
REC.forEach(function(r,i){var d=document.createElement('span');d.className='dot '+r[3];d.style.left=(6+r[1]*88)+'%';d.style.bottom=(6+r[2]*86)+'%';d.style.transitionDelay=(.55+i*.11)+'s';d.innerHTML='<i></i><span>'+r[0]+'</span>';mx.appendChild(d)});
onView(mx,function(t){t.classList.add('go')},.35);


/* ---------- choreography for the plan and the engagement cards ---------- */
function cho(box,list){if(!box)return;box.classList.add('cho');list.forEach(function(g){[].forEach.call(box.querySelectorAll(g[0]),function(e,i){if(g[3])e.setAttribute('data-a',g[3]);else e.setAttribute('data-a','');e.style.setProperty('--d',(g[1]+i*g[2]).toFixed(2)+'s')})});onView(box,function(t){t.classList.add('go')},.3)}
var dbs=document.querySelector('.doubts');
if(dbs){[].forEach.call(dbs.querySelectorAll('.doubt'),function(c,k){var b=.25+k*.15;[].forEach.call(c.querySelectorAll('.iss span'),function(e,i){e.setAttribute('data-a','pop');e.style.setProperty('--d',(b+.35+i*.08).toFixed(2)+'s')});var w=c.querySelector('.win');if(w){w.setAttribute('data-a','');w.style.setProperty('--d',(b+.6)+'s');w.style.setProperty('--dl',(b+.6)+'s')}});dbs.classList.add('cho');onView(dbs,function(t){t.classList.add('go')},.25)}
cho(document.querySelector('.polish'),[['b',.1,0],['span',.25,.1]]);
var lns=document.querySelector('.lanes');if(lns){[].forEach.call(lns.querySelectorAll('.lane'),function(l,k){l.querySelector('h4').style.setProperty('--dl',(.3+k*.25)+'s')});cho(lns,[['.lane li',.45,.07]])}
var xs=document.querySelector('.xs');if(xs){[].forEach.call(xs.querySelectorAll('.x'),function(x,k){x.querySelector('.vis').style.setProperty('--dl',(k*.12)+'s')});cho(xs,[['.qq',.7,0],['.x h3',.35,.12],['.x .tx p',.45,.12],['.x .tl',.6,.12],['.vis .hs',1,0],['.stlv .n',1.1,.12,'pop']])}
/* ---------- 04 hotspots answer a tap as well as a hover ---------- */
function fitTip(h){var t=h.querySelector('.tip'),bx=h.closest('figure,.vis');if(!t||!bx)return;h.classList.remove('dn','up');if(h.dataset.side==null)h.dataset.side=h.classList.contains('lf')?'l':'r';h.classList.toggle('lf',h.dataset.side==='l');
  var B=bx.getBoundingClientRect(),r=t.getBoundingClientRect(),pad=8;
  if(r.right>B.right-pad||r.left<B.left+pad){h.classList.toggle('lf');r=t.getBoundingClientRect();
    if(r.right>B.right-pad||r.left<B.left+pad){h.classList.remove('lf');h.classList.add(h.getBoundingClientRect().top-B.top>B.height*.6?'up':'dn');r=t.getBoundingClientRect();var dx=0;if(r.right>B.right-pad)dx=B.right-pad-r.right;if(r.left+dx<B.left+pad)dx=B.left+pad-r.left;t.style.transform='translateX(calc(-50% + '+dx+'px))';return}}
  t.style.transform=''}
document.querySelectorAll('.hs').forEach(function(h){['mouseenter','focus'].forEach(function(ev){h.addEventListener(ev,function(){fitTip(h)})})});
document.querySelectorAll('.hs').forEach(function(h){h.addEventListener('click',function(e){e.stopPropagation();var on=!h.classList.contains('on');fitTip(h);document.querySelectorAll('.hs.on').forEach(function(x){x.classList.remove('on')});h.classList.toggle('on',on)})});
document.addEventListener('click',function(){document.querySelectorAll('.hs.on').forEach(function(x){x.classList.remove('on')})});

/* ---------- 05 the product page ---------- */
var pdp=$('pdp'),pdpw=$('pdpw');
var SZ=['00','0','1','2','3','4','5','6','7','8'],IT=['42','44','46','48','50','52','54','56','58','60'],US=['XXS','XS','S','M','L','XL','XXL','3XL','4XL','5XL'];
var CHEST=[84,88,92,96,100,106,112,118,124,128],WAIST=[72,76,80,84,88,94,100,105,112,116];
var COL=[['Black','#111',[0,2,2,2,1,2,2,2,0,2],'black'],['Navy','#232a45',[2,2,2,1,2,2,2,0,0,2],'navy'],['Blue','#1f5fd6',[0,2,2,2,2,2,2,2,1,0],'blue'],['Red','#b8141f',[0,2,2,2,2,1,2,0,0,0],'red'],['Orange','#e2481c',[0,0,2,2,1,2,0,0,0,0],'orange'],['Yellow','#e0b10f',[0,0,2,2,2,2,1,0,0,0],'yellow'],['White','#f2f2f0',[2,2,1,2,2,2,2,2,0,0],'white']];
var S={col:0,size:-1,unit:'m',bag:[]};
var IMG=function(i){return'../img/moncler/c-'+COL[i][3]+'.jpg'};
var sws=$('sws'),sizes=$('sizes'),popS=$('popS'),bbw=$('bbw');
function lab(i){return S.unit==='it'?IT[i]:S.unit==='us'?US[i]:SZ[i]}
function flash(t){var m=$('msg');m.textContent=t;m.classList.add('on');clearTimeout(flash.t);flash.t=setTimeout(function(){m.classList.remove('on')},2600)}
function pops(which,on){if(on===undefined)on=!popS.classList.contains('on');popS.classList.toggle('on',on);$('ddS').setAttribute('aria-expanded',on);$('bbw').classList.toggle('open',on)}
function closePops(){pops(popS,false)}
$('ddS').addEventListener('click',function(e){e.stopPropagation();pops(popS)});
popS.addEventListener('click',function(e){e.stopPropagation()});
pdpw.addEventListener('click',closePops);
COL.forEach(function(c,i){var b=document.createElement('button');b.innerHTML='<img src="'+IMG(i)+'" alt="" loading="lazy">';b.title=c[0];b.setAttribute('aria-label',c[0]);b.addEventListener('click',function(){S.col=i;if(S.size>=0&&!COL[i][2][S.size])S.size=-1;render()});sws.appendChild(b)});
document.querySelectorAll('#unit button').forEach(function(b){b.addEventListener('click',function(){S.unit=b.dataset.u;render()})});
function pick(i){if(!COL[S.col][2][i]){flash('Size '+lab(i)+' is sold out in '+COL[S.col][0].toLowerCase()+'. Try Find in store.');return false}S.size=i;render();return true}
function render(){
  var c=COL[S.col];
  [].forEach.call(sws.children,function(b,i){b.classList.toggle('on',i===S.col);b.setAttribute('aria-pressed',i===S.col)});
  $('colN').textContent=c[0];$('bbI').src=IMG(S.col);$('gl').classList.toggle('alt',S.col!==0);
  var still=$('still'),src=IMG(S.col);if(still.getAttribute('src')!==src){still.style.opacity=0;setTimeout(function(){still.src=src;still.alt='Maya jacket in '+c[0].toLowerCase();still.style.opacity=1},180)}
  $('bbM').textContent='£950 · '+c[0]+' · '+(S.size<0?'Choose your size':'Size '+lab(S.size));$('szL').textContent=S.size<0?'':lab(S.size);$('addBtn').textContent=S.size<0?'Select size':'Add to bag';
  document.querySelectorAll('#unit button').forEach(function(b){b.classList.toggle('on',b.dataset.u===S.unit)});
  sizes.innerHTML='';SZ.forEach(function(s,i){var b=document.createElement('button');var st=c[2][i];b.className=(st?'':'out')+(i===S.size?' on':'');b.innerHTML=lab(i)+(st===1?'<small>Last one</small>':'');b.setAttribute('aria-label','Size '+lab(i)+(st?st===1?', last one':'':', sold out'));b.addEventListener('click',function(){if(pick(i))setTimeout(closePops,220)});sizes.appendChild(b)});
  $('gtab').innerHTML=SZ.map(function(s,i){return'<tr'+(i===S.size?' class="on"':'')+'><td>'+s+'</td><td>'+IT[i]+'</td><td>'+US[i]+'</td><td>'+CHEST[i]+'</td><td>'+WAIST[i]+'</td></tr>'}).join('');
  stores();fms();
}
/* the bag */
function bagView(){var B=$('bagB');$('bagN').textContent=S.bag.length;$('bagN').classList.toggle('on',S.bag.length>0);
  if(!S.bag.length){B.innerHTML='<p class="bagn">Your shopping bag is empty.</p>';$('bagT').textContent='£0';return}
  var t=0;B.innerHTML=S.bag.slice().reverse().map(function(x){t+=x.p;return'<div class="bagi"><img src="'+x.img+'" alt=""><div>'+x.n+'<span>'+x.d+'</span><span>£'+x.p.toLocaleString('en-GB')+'</span></div></div>'}).join('')+'<p class="bagn">'+($('pack').checked?'Presented in Signature packaging. ':'')+'Free delivery by '+fd(wd(3))+'. Free returns within 20 days.</p>';
  $('bagT').textContent='£'+t.toLocaleString('en-GB')}
function add(){if(S.size<0){pops(popS,true);sizes.classList.remove('shake');void sizes.offsetWidth;sizes.classList.add('shake');return}
  closePops();S.bag.push({n:'Maya Short Down Jacket',d:COL[S.col][0]+', size '+lab(S.size),p:950,img:IMG(S.col)});bagView();open('bag')}
$('addBtn').addEventListener('click',function(e){e.stopPropagation();add()});
$('hrt').addEventListener('click',function(){var on=this.classList.toggle('on');this.setAttribute('aria-pressed',on);flash(on?'Saved to your wishlist.':'Removed from your wishlist.')});
/* dates */
function wd(n){var d=new Date(),k=0;while(k<n){d.setDate(d.getDate()+1);if(d.getDay()%6)k++}return d}
function fd(d){return d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}
document.querySelectorAll('.dd2').forEach(function(e){e.textContent=fd(wd(3))});document.querySelectorAll('.dd1').forEach(function(e){e.textContent=fd(wd(1))});document.querySelectorAll('.dwd').forEach(function(e){e.textContent=wd(3).toLocaleDateString('en-GB',{weekday:'long'})});
$('dop').addEventListener('change',function(e){var v=+e.target.value,t=v===0?'Free delivery by '+fd(wd(3)):v===1?'Next day delivery by '+fd(wd(1)):'Collect free at New Bond Street';$('dlvS').firstChild.textContent=t;$('dlvS').querySelector('.dd2')&&($('dlvS').querySelector('.dd2').textContent='')});
/* boutiques */
var STO=[['New Bond Street, London','Open today until 7pm',[2,2,2,2,1,2,2,1,0,2]],['Harrods, London','Open today until 9pm',[0,2,1,2,0,2,2,0,0,1]],['King Street, Manchester','Open today until 6pm',[0,1,0,2,0,1,0,0,0,0]]];
function stores(){var l=$('stl2');$('stSz').textContent=S.size<0?'Choose a size to see what each boutique has.':'Maya, '+COL[S.col][0].toLowerCase()+', size '+lab(S.size)+'.';
  $('stS').textContent=S.size<0?'Reserve it and try it on in a boutique.':STO[0][2][S.size]?'In stock at New Bond Street, '+COL[S.col][0].toLowerCase()+', size '+lab(S.size)+'.':'Not at New Bond Street. See other boutiques.';
  l.innerHTML=STO.map(function(s,i){var a=S.size<0?2:s[2][S.size];var tx=S.size<0?'':a===2?'In stock':a===1?'Last one':'Not in stock';return'<div class="store"><div>'+s[0]+'<span>'+s[1]+'</span></div><div style="display:flex;align-items:center;gap:14px"><span class="st'+(a?'':' no')+'">'+tx+'</span><button data-res="'+i+'"'+(S.size<0||!a?' disabled':'')+'>Reserve</button></div></div>'}).join('');
  l.querySelectorAll('[data-res]').forEach(function(b){b.addEventListener('click',function(){b.textContent='Reserved';b.disabled=true;$('stSz').textContent='Held for you at '+STO[+b.dataset.res][0]+' for 48 hours.'})})}
/* find my size */
var FF=0;
function fms(){var c=+$('fmR').value;$('fmC').textContent=c+' cm';var i=0;while(i<SZ.length-1&&CHEST[i]<c)i++;i=Math.min(SZ.length-1,i+FF);var ok=COL[S.col][2][i];$('fmRec').textContent='We suggest size '+lab(i)+(ok?'.':', sold out in '+COL[S.col][0].toLowerCase()+'.');$('fmUse').dataset.i=i;$('fmUse').disabled=!ok;$('fmUse').style.opacity=ok?1:.35}
$('fmR').addEventListener('input',fms);
document.querySelectorAll('#fmF button').forEach(function(b){b.addEventListener('click',function(){FF=+b.dataset.f;document.querySelectorAll('#fmF button').forEach(function(x){x.classList.toggle('on',x===b)});fms()})});
$('fmUse').addEventListener('click',function(){if(pick(+this.dataset.i)){closeAll();flash('Size '+lab(S.size)+' selected.')}});
/* drawers */
var scrim=$('scrim');
function closeAll(){pdpw.querySelectorAll('.drw.on').forEach(function(e){e.classList.remove('on')});scrim.classList.remove('on')}
function open(id){closeAll();closePops();var e=$(id);e.classList.add('on');scrim.classList.add('on');e.querySelector('.bd').scrollTop=0;e.setAttribute('tabindex','-1');setTimeout(function(){e.focus({preventScroll:true})},60)}
pdpw.querySelectorAll('[data-open]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();open(b.dataset.open)})});
pdpw.querySelectorAll('[data-close]').forEach(function(b){b.addEventListener('click',closeAll)});
scrim.addEventListener('click',closeAll);
pdpw.addEventListener('keydown',function(e){if(e.key==='Escape'){closeAll();closePops()}});
var ANS={'Which size should I take?':function(){return S.size<0?'The Maya has a regular fit. Between two sizes, take the smaller for a close fit or the larger to layer. Find my size will suggest one.':'Size '+lab(S.size)+' fits a '+CHEST[S.size]+' cm chest. With the regular fit, it leaves room for a fine knit underneath.'},'Is it warm enough for skiing?':function(){return'It is down filled and warm, made for cold city days. For the slopes, our Grenoble collection adds waterproofing and a snow skirt.'},'Can I collect it today?':function(){return'Yes. New Bond Street has it in stock. Reserve it in Find in store and we will hold it for 48 hours.'}};
$('chatB').addEventListener('click',function(e){var b=e.target.closest('.chips button');if(!b)return;var q=b.textContent,box=$('chatB'),ch=box.querySelector('.chips');var m=document.createElement('div');m.className='m me';m.textContent=q;box.insertBefore(m,ch);b.remove();setTimeout(function(){var r=document.createElement('div');r.className='m';r.textContent=ANS[q]();box.insertBefore(r,ch)},650)});
/* the gallery */
var gtr=$('gtr'),figs=gtr.children;
function gcur(){var x=gtr.scrollLeft,best=0;for(var i=0;i<figs.length;i++){if(Math.abs(figs[i].offsetLeft-x)<Math.abs(figs[best].offsetLeft-x))best=i}return best}
function gupd(){var max=gtr.scrollWidth-gtr.clientWidth,w=gtr.clientWidth/gtr.scrollWidth;$('gprog').style.width=(w*100)+'%';$('gprog').style.left=(max>0?gtr.scrollLeft/max*(1-w)*100:0)+'%'}
gtr.addEventListener('scroll',function(){requestAnimationFrame(gupd)},{passive:true});addEventListener('resize',gupd);
function gto(d){var i=Math.max(0,Math.min(figs.length-1,gcur()+d));gtr.scrollTo({left:figs[i].offsetLeft,behavior:RM?'auto':'smooth'})}
$('gprev').addEventListener('click',function(){gto(-1)});$('gnext').addEventListener('click',function(){gto(1)});
(function(){var down=false,sx=0,sl=0;gtr.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.target.closest('.hs'))return;down=true;sx=e.clientX;sl=gtr.scrollLeft;gtr.classList.add('drag')});
  addEventListener('pointermove',function(e){if(down)gtr.scrollLeft=sl-(e.clientX-sx)});
  addEventListener('pointerup',function(){if(!down)return;down=false;gtr.classList.remove('drag');gtr.scrollTo({left:figs[gcur()].offsetLeft,behavior:'smooth'})})})();
gupd();
/* the quiz, part of the page */
var QZ=[['Where will you wear it most?',[['In the city','Every day, under a grey sky'],['On the mountain','Snow, wind and real cold'],['Both','From the office to the slopes']]],['Which finish do you prefer?',[['Glossy','The signature laqué shine'],['Matte','Quieter and understated']]],['And the hood?',[['Clean and detachable','Snap it off when you don’t need it'],['Trimmed with fur','Extra warmth around the face']]]];
var RES={maya:['Maya Short Down Jacket','The icon. Glossy laqué, a detachable hood and a regular fit that works everywhere. You’re on its page.','../img/moncler/c-black.jpg'],fur:['Maya Fur Short Down Jacket','Everything you like about the Maya, with a fur-trimmed hood for the coldest days.','../img/moncler/r-mayafur.jpg'],mont:['Montcla Short Down Jacket','A matte finish and a quieter line, for those who prefer the understated.','../img/moncler/r-montcla.jpg']};
var qa=[];
function quiz(){var b=$('qzb'),n=QZ.length;
  if(qa.length<n){var q=QZ[qa.length];b.innerHTML='<div class="fade"><div class="stp">'+(qa.length+1)+' of '+n+'<i><b style="width:'+((qa.length+1)/n*100)+'%"></b></i>'+(qa.length?'<button data-back>Back</button>':'')+'</div><h5>'+q[0]+'</h5><div class="opts">'+q[1].map(function(o,i){return'<button data-a="'+i+'">'+o[0]+'<span>'+o[1]+'</span></button>'}).join('')+'</div></div>';
    b.querySelectorAll('[data-a]').forEach(function(x){x.addEventListener('click',function(){qa.push(+x.dataset.a);quiz()})});var bk=b.querySelector('[data-back]');if(bk)bk.addEventListener('click',function(){qa.pop();quiz()});return}
  var k=qa[2]===1?'fur':qa[1]===1?'mont':'maya',r=RES[k],why=[QZ[0][1][qa[0]][0],QZ[1][1][qa[1]][0],QZ[2][1][qa[2]][0]].join(', ').toLowerCase();
  b.innerHTML='<div class="fade"><div class="stp">Your Moncler<i><b style="width:100%"></b></i><button data-k="again">Start again</button></div><div class="res"><img src="'+r[2]+'" alt=""><div><b>'+r[0]+'</b><p>'+r[1]+'</p><div class="ac">'+(k==='maya'?'<button class="mbtn" data-k="pick">Select size</button>':'<button class="mbtn" data-k="view">Discover</button>')+'</div><div class="why">Because you chose '+why+'.</div></div></div></div>';
  b.querySelector('[data-k="again"]').addEventListener('click',function(){qa=[];quiz()});
  var p=b.querySelector('[data-k="pick"]');if(p)p.addEventListener('click',function(e){e.stopPropagation();pops(popS,true)});
  var v=b.querySelector('[data-k="view"]');if(v)v.addEventListener('click',function(){v.textContent='Concept only';v.disabled=true});
}
function qzFix(){var b=$('qzb'),keep=qa.slice(),mx=0;b.style.minHeight='';
  [[],[0],[0,0],[0,0,0],[2,0,1],[0,1,0]].forEach(function(st){qa=st.slice();quiz();mx=Math.max(mx,b.offsetHeight)});
  qa=keep;quiz();b.style.minHeight=mx+'px'}
quiz();qzFix();addEventListener('resize',function(){clearTimeout(qzFix.t);qzFix.t=setTimeout(qzFix,200)});
if(document.fonts)document.fonts.ready.then(qzFix);
function toQuiz(){pdp.scrollTo({top:$('fq').offsetTop-70,behavior:RM?'auto':'smooth'})}

$('quizBtn').addEventListener('click',toQuiz);
document.querySelectorAll('[data-quiz]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();$('try').scrollIntoView({behavior:RM?'auto':'smooth'});setTimeout(toQuiz,RM?0:900)})});
document.querySelectorAll('[data-look]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();$('try').scrollIntoView({behavior:RM?'auto':'smooth'});setTimeout(function(){pdp.scrollTo({top:document.querySelector('.stl').offsetTop-70,behavior:RM?'auto':'smooth'})},RM?0:900)})});
document.querySelectorAll('[data-noop]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault()})});
/* shop the look: one editorial panel */
var LK=[['Maya Short Down Jacket','£950',55,30,1],['Shield sunglasses','£395',51,8],['Ribbed zip-up cardigan','£790',50,19],['Wool gabardine trousers','£590',47,63],['Trailgrip leather boots','£850',62,92]];
var ol=$('stl'),lk=$('lk');
LK.forEach(function(it,i){var pt=document.createElement('button');pt.className='pt';pt.style.left=it[2]+'%';pt.style.top=it[3]+'%';pt.textContent=i+1;pt.setAttribute('aria-label',it[0]);lk.appendChild(pt);
  var li=document.createElement('li');li.innerHTML='<i>0'+(i+1)+'</i><span>'+it[0]+'</span><em>'+it[1]+'</em>'+(it[4]?'<button disabled>On this page</button>':'<button>Add</button>');ol.appendChild(li);
  function hi(on){pt.classList.toggle('on',on);li.classList.toggle('on',on)}
  [pt,li].forEach(function(e){e.addEventListener('mouseenter',function(){hi(true)});e.addEventListener('mouseleave',function(){hi(false)})});
  pt.addEventListener('click',function(e){e.stopPropagation();hi(true);setTimeout(function(){hi(false)},1400)});
  var ab=li.querySelector('button');if(!it[4])ab.addEventListener('click',function(e){e.stopPropagation();S.bag.push({n:it[0],d:'One size',p:+it[1].replace(/\D/g,''),img:'../img/moncler/p-full.jpg'});bagView();ab.textContent='Added';ab.disabled=true;open('bag')})});
/* material hotspots open a short story, the way a boutique would explain it */
var INFO={laque:['The fabric','Nylon laqué','../img/moncler/p-fabric.jpg','The Maya is crafted from nylon laqué, inside and out: the lacquered nylon behind Moncler’s signature shine. It keeps the jacket light for the warmth it gives, and gives the down a smooth, glossy shell.',['Exterior, lining and hood lining in nylon laqué','100% polyamide','A lacquered, high-shine finish']],
 down:['The filling','Traceable down','../img/moncler/d-quilt.jpg','Filled with 90% down and 10% feather for warmth without weight. Moncler sources its down under its DIST protocol, which traces it back to the farm and checks animal welfare along the way.',['90% down, 10% feather','Warmth without bulk','Traced under the DIST protocol']],
 boudin:['The construction','Boudin quilting','../img/moncler/d-boudin.jpg','The Maya’s iconic boudin quilting: wide, rounded channels that keep the down evenly spread, so the warmth stays where it should and the jacket holds its strong silhouette.',['Iconic boudin quilting','Down kept evenly spread','A strong, structured silhouette']],
 pocket:['A brand signature','The sleeve pocket','../img/moncler/d-pocket.jpg','The classic flap patch pocket on the sleeve, with the felt logo patch on top. Moncler calls it a brand signature: the one detail you recognise from across the street.',['Flap patch pocket on the sleeve','Snap closure','Felt logo patch']],
 fit:['Size and fit','A regular fit','../img/moncler/d-fit.jpg','Fitted through the shoulders and chest, with a boxy waistline and an adjustable drawstring hem. It measures 67 cm from collar to hem in a size 3, which the model wears at 185 cm.',['Regular fit','67 cm from collar to hem','Adjustable cuffs and hem']]};
pdp.querySelectorAll('.hs[data-info]').forEach(function(h){h.addEventListener('click',function(e){e.stopPropagation();var d=INFO[h.dataset.info];$('infoB').innerHTML='<div class="ifo" style="display:flex;flex-direction:column;gap:16px"><img src="'+d[2]+'" alt=""><div><span class="ey">'+d[0]+'</span><h5>'+d[1]+'</h5></div><p>'+d[3]+'</p><ul>'+d[4].map(function(x){return'<li>'+x+'</li>'}).join('')+'</ul></div>';open('info')})});
bagView();render();
})();

/* ---------- inside the portfolio: section links, the bar's tone, deep links ---------- */
(function(){ if(window.top===window) return;
  var links=[].map.call(document.querySelectorAll('.nav ul a'),function(a){return {id:a.getAttribute('href').slice(1),label:a.textContent}});
  var secs=links.map(function(l){return document.getElementById(l.id)}),cur,tone;
  parent.postMessage({cs:'nav',links:links},'*');parent.postMessage({cs:'ready'},'*');
  function upd(){var y=innerHeight*.35,on=null;secs.forEach(function(el,i){if(el&&el.getBoundingClientRect().top<y)on=links[i].id});
    if(on!==cur){cur=on;parent.postMessage({cs:'active',id:on},'*')}
    var el=document.elementFromPoint(innerWidth/2,1),bg='';
    while(el&&el!==document.documentElement){var c=getComputedStyle(el).backgroundColor,v=(c.match(/[\d.]+/g)||[]).map(Number);
      if(v.length>=3&&!(v.length>3&&v[3]<.9)&&Math.max(v[0],v[1],v[2])-Math.min(v[0],v[1],v[2])<24){bg=c;break}el=el.parentElement}
    bg=bg||getComputedStyle(document.body).backgroundColor;
    if(bg!==tone){tone=bg;var m=bg.match(/\d+(\.\d+)?/g)||[255,255,255],L=(.2126*m[0]+.7152*m[1]+.0722*m[2])/255;parent.postMessage({cs:'tone',bg:L<.45?'rgb(0,0,0)':'rgb(255,255,255)',dark:L<.45},'*')}}
  var tT;addEventListener('scroll',function(){upd();clearTimeout(tT);tT=setTimeout(upd,1150)},{passive:true});upd();setInterval(upd,600);
  addEventListener('message',function(e){var d=e.data||{};if(d.cs==='play')document.documentElement.classList.remove('hold');if(d.cs==='go'){var el=document.getElementById(d.id);if(el)el.scrollIntoView({behavior:'smooth'})}});
})();

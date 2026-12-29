const root=document.documentElement,$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* Versalhöhe messen und Schlusslogo auf Satzbreite setzen */
const logo=document.querySelector('.foot .logo');
function fit(){
  const c=document.createElement('canvas').getContext('2d');
  c.font='900 200px '+getComputedStyle(logo).fontFamily;
  root.style.setProperty('--cap',(c.measureText('H').actualBoundingBoxAscent/200).toFixed(3));
  /* Alle Zahlen gleich hoch, damit die Titel auf einer Linie stehen: der längste Text gibt das Mass */
  const F=$$('.fig');F.forEach(f=>f.style.flex='');
  root.classList.toggle('stage',innerWidth>=1000);
  if($$('.map').some(m=>m.querySelector('dl').getBoundingClientRect().bottom>m.getBoundingClientRect().bottom-24))root.classList.remove('stage');
  if(stage.matches){const h=Math.floor(Math.min(...F.map(f=>f.clientHeight)));F.forEach(f=>f.style.flex=`0 0 ${h}px`)}
  logo.style.fontSize='100px';logo.style.width='max-content';
  const w=logo.getBoundingClientRect().width,room=logo.parentElement.clientWidth-2*parseFloat(getComputedStyle(logo.parentElement).paddingLeft);
  logo.style.width='';logo.style.fontSize=(100*room/w)+'px';
}

/* Zurück-Geste auf dem Handy: ein Eintrag im Verlauf, damit sie zuerst Karte oder Menü schliesst */
const phone=matchMedia('(max-width:899px),(pointer:coarse) and (max-height:500px)');
const layered=()=>!!(history.state&&history.state.layer);
const layer=()=>{if(phone.matches&&!layered())history.pushState({layer:1},'')};
const unlayer=()=>{if(layered())history.back()};
if(layered())history.replaceState(null,'');
addEventListener('popstate',()=>{if(layered())return;const o=opened();if(o)o.toggle(false);if(menuOn())menu(false)});

/* Bilderkarussell */
$$('.map').forEach(m=>{
  const p=m.querySelector('.plate'),b=$$('.ctrl button',m);
  const idx=()=>Math.round(p.scrollLeft/p.clientWidth);
  const sync=()=>{b[0].disabled=idx()<=0;b[1].disabled=idx()>=3};
  m.slide=d=>{p.scrollTo({left:Math.max(0,Math.min(3,idx()+d))*p.clientWidth,behavior:calm||zoom?'instant':'smooth'});if(zoom){sync();show()}};
  b.forEach(x=>x.onclick=()=>m.slide(+x.dataset.d));
  /* Popup */
  const txt=m.querySelector('.text'),x=m.querySelector('.close'),rest=$$('.snap').filter(s=>s!==m);
  /* Handy: vergrösserte Karte in eigener Ebene, at = angetippte Stelle als Anteil */
  let zoom=null;
  const show=()=>{
    const i=$$('img',p)[idx()],z=zoom.firstChild;z.alt=i.alt;z.src=i.currentSrc||i.src;
    const big=new Image();big.onload=()=>{if(zoom&&$$('img',p)[idx()]===i)z.src=big.src};big.src=i.src;
  };
  const enlarge=at=>{
    zoom=document.createElement('div');zoom.className='zoom';zoom.tabIndex=0;zoom.setAttribute('role','group');zoom.setAttribute('aria-label','Vergrösserte Karte, verschiebbar');
    zoom.append(new Image());m.append(zoom);m.classList.add('zoomed');show();
    zoom.scrollTo(at[0]*zoom.scrollWidth-zoom.clientWidth/2,at[1]*zoom.scrollHeight-zoom.clientHeight/2);
  };
  m.toggle=(on,at=[.5,.5])=>{
    if(on===m.classList.contains('open')||busy)return;
    if(on&&phone.matches){enlarge(at);m.setAttribute('role','dialog');m.setAttribute('aria-modal','true')}
    else if(on){
      const r=p.getBoundingClientRect(),W=root.clientWidth,H=innerHeight,s=Math.min((H-32)/r.height,W/r.width);
      const w=r.width*s,h=r.height*s,L=(W-w)/2,T=(H-h)/2,side=L>=64;
      p.style.transform=`translate(${L-r.left}px,${T-r.top}px) scale(${s})`;
      b.forEach((e,i)=>{const q=e.getBoundingClientRect();
        const cx=side?(i?L+w+36:L-36):W/2+(i?36:-36),cy=side?H/2:Math.min(H-28,T+h+36);
        e.style.transform=`translate(${cx-q.left-22}px,${cy-q.top-22}px)`});
      m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
    }else if(zoom){zoom.remove();zoom=null;m.classList.remove('zoomed');m.removeAttribute('role');m.removeAttribute('aria-modal')}
    else{
      p.style.transform='';b.forEach(e=>e.style.transform='');m.removeAttribute('role');m.removeAttribute('aria-modal');
      m.classList.add('closing');setTimeout(()=>m.classList.remove('closing'),800);
    }
    m.classList.toggle('open',on);root.classList.toggle('pop',on);txt.inert=on;rest.forEach(s=>s.inert=on);
    (on?x:p).focus({preventScroll:true});
    on?layer():unlayer();
  };
  p.onclick=e=>{const r=p.getBoundingClientRect();m.toggle(!m.classList.contains('open'),e?[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]:undefined)};
  p.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();p.onclick()}};
  x.onclick=()=>m.toggle(false);
  m.addEventListener('click',e=>{if(e.target===m)m.toggle(false)});
  m.addEventListener('touchmove',e=>{if(m.classList.contains('open')&&!p.contains(e.target)&&!(zoom&&zoom.contains(e.target))&&e.touches.length<2)e.preventDefault()},{passive:false});
  p.addEventListener('scroll',sync,{passive:true});sync();
});

/* Vom Einstieg zur ersten Karte fährt die Seite von selbst, ab dort scrollt der Browser normal
   (Fahrt nur auf grossen Bildschirmen mit genug Höhe) */
const stage={get matches(){return root.classList.contains('stage')}};
const maxY=()=>root.scrollHeight-innerHeight;
const stops=()=>$$('.snap').map(e=>Math.min(e.offsetParent===document.body||!e.offsetParent?e.offsetTop:e.offsetTop+e.offsetParent.offsetTop,maxY()));
const near=()=>{const s=stops();return s.reduce((a,v,i)=>Math.abs(v-scrollY)<Math.abs(s[a]-scrollY)?i:a,0)};
const opened=()=>document.querySelector('.map.open');
let busy=false,run=0,lastT=0,lastD=0,tail=0,peak=0;
const onHero=()=>scrollY<stops()[1]-1;
function go(i,D=900,done){
  const s=stops();i=Math.max(0,Math.min(s.length-1,i));const a=scrollY,z=s[i];
  if(busy||Math.abs(z-a)<1)return;
  if(calm){scrollTo(0,z);done&&done();return}
  busy=true;const t0=performance.now(),my=++run;
  (function f(t){if(my!==run)return;const k=Math.min(1,Math.max(0,(t-t0)/D));scrollTo(0,a+(z-a)*ease(k));if(k<1)requestAnimationFrame(f);else{busy=false;done&&done()}})(t0);
}
addEventListener('wheel',e=>{
  if(menuOn()){if(!e.ctrlKey&&!inMenu(e))e.preventDefault();return}
  if(opened()){if(!e.target.closest('.zoom')&&Math.abs(e.deltaX)<=Math.abs(e.deltaY)&&!e.ctrlKey)e.preventDefault();return}
  if(!stage.matches||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if(busy||root.classList.contains('intro')){e.preventDefault();lastT=performance.now();lastD=Math.abs(e.deltaY);peak=Math.max(peak,lastD);return}
  const now=performance.now(),d=Math.abs(e.deltaY),fresh=now-lastT>140||d>lastD*1.6+4; /* Nachlauf des Trackpads ignorieren */
  lastT=now;lastD=d;
  if(now<tail&&!fresh&&e.deltaY>0&&d<peak*.8){e.preventDefault();return}
  if(e.deltaY>0&&onHero()){e.preventDefault();peak=d;go(1,900,()=>tail=performance.now()+1500)}
},{passive:false});
/* Leichtes Einrasten: hält man nahe an einer Ansicht an, gleitet die Seite das letzte Stück hin.
   Nur zu einer Ansicht, der man näher gekommen ist, nie zurück zu der, die man gerade verlässt. */
const NAH=.18; /* Reichweite als Anteil der Bildschirmhöhe: grösser = stärker */
let from=null,idle,touch=false,gliding=false;
function settle(){
  const y0=from;from=null;
  if(y0===null||calm||busy||touch||!stage.matches||menuOn()||opened()||root.classList.contains('intro'))return;
  const a=scrollY,z=stops()[near()],gap=Math.abs(z-a);
  if(gap<1||gap>innerHeight*NAH||Math.abs(z-y0)<=gap)return;
  gliding=true;const t0=performance.now(),my=++run;
  (function f(t){if(my!==run)return;const k=Math.min(1,Math.max(0,(t-t0)/500));scrollTo(0,a+(z-a)*ease(k));if(k<1)requestAnimationFrame(f);else gliding=false})(t0);
}
const wait=()=>{clearTimeout(idle);idle=setTimeout(settle,160)};
/* Jede Eingabe bricht das Gleiten sofort ab */
const input=()=>{if(gliding){run++;gliding=false}if(from===null)from=scrollY;wait()};
addEventListener('wheel',input,{passive:true});
addEventListener('keydown',e=>{if(/^(Arrow(Up|Down)|Page| $)/.test(e.key))input()});
addEventListener('touchstart',()=>{touch=true;input()},{passive:true});
['touchend','touchcancel'].forEach(n=>addEventListener(n,()=>{touch=false;wait()},{passive:true}));
addEventListener('scroll',()=>{if(from!==null)wait()},{passive:true});
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||root.classList.contains('intro'))return;
  if(menuOn()){
    if(e.key==='Escape'){menu(false);burger.focus();return}
    const d={ArrowDown:1,ArrowUp:-1}[e.key],n=links.length,i=links.indexOf(document.activeElement);
    if(d)links[i<0?(d>0?0:n-1):(i+d+n)%n].focus();
    if(d||/^(Page|Home|End)/.test(e.key)||(e.key===' '&&e.target!==burger))e.preventDefault();
    return;
  }
  const o=opened(),m=o||$$('.snap')[near()];
  if(e.key==='Escape'&&o){o.toggle(false);return}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(m.slide){e.preventDefault();m.slide(e.key==='ArrowRight'?1:-1)}return}
  if(o){if(/^(Arrow|Page|Home|End)/.test(e.key))e.preventDefault();return}
  if(!stage.matches)return;
  const onBtn=e.target.closest('a,button');
  const d={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key]||(e.key===' '&&!onBtn?(e.shiftKey?-1:1):0);
  if(d&&busy)e.preventDefault();
  else if(d>0&&onHero()){e.preventDefault();go(1)}
});
/* Menü */
const burger=document.querySelector('.burger'),nav=document.querySelector('.menu'),links=$$('a',nav),first=document.querySelector('.map');
const menuOn=()=>root.classList.contains('nav-open');
/* Nur eine Liste, die länger ist als der Bildschirm, darf scrollen */
const inMenu=e=>nav.contains(e.target)&&nav.scrollHeight>nav.clientHeight;
let menuT;
function menu(on,then){
  if(on===menuOn())return;
  clearTimeout(menuT);run++;busy=false; /* laufende Fahrt anhalten */
  if(on){
    const id=$$('.snap')[near()].id;
    links.forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    $$('.plate img:first-child').forEach(i=>i.loading='eager'); /* Ziel ist beim Sprung schon da */
  }else if(!calm){busy=true;menuT=setTimeout(()=>{busy=false;root.classList.remove('quick');then&&then()},then?400:800)}
  root.classList.toggle('quick',!!then);
  root.classList.toggle('nav-open',on);
  burger.setAttribute('aria-expanded',on);burger.setAttribute('aria-label',on?'Menü schliessen':'Menü');
  $$('main,footer').forEach(e=>e.inert=on);
  if(calm&&then)then();
  if(on)layer();else if(!then)unlayer();
}
/* Sprung: zuerst schliesst das Menü, dann fährt die Seite schnell zur Karte */
const mark=h=>{if(layered())history.replaceState(null,'',h);else if(location.hash!==h)history.pushState(null,'',h)}; /* Adresse zum Teilen und für die Zurück-Taste */
const jump=m=>menu(false,()=>{mark('#'+m.id);go($$('.snap').indexOf(m),650,()=>requestAnimationFrame(()=>root.classList.remove('down')));m.querySelector('.plate,h3').focus({preventScroll:true})});
burger.onclick=()=>menu(!menuOn());
nav.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();jump(document.querySelector(a.hash));
});
/* Klick auf den sichtbaren Rest der Seite schliesst */
document.addEventListener('click',e=>{if(menuOn()&&!nav.contains(e.target)&&!burger.contains(e.target))menu(false)});
document.addEventListener('touchmove',e=>{if(menuOn()&&e.touches.length<2&&!inMenu(e))e.preventDefault()},{passive:false});
/* Sichtbar, sobald die erste Karte oben ankommt */
let lastY=scrollY;
const past=()=>{root.classList.toggle('past',menuOn()||first.getBoundingClientRect().top<84);
  if(Math.abs(scrollY-lastY)>6){root.classList.toggle('down',scrollY>lastY);lastY=scrollY}};
addEventListener('scroll',past,{passive:true});
document.querySelector('.go').onclick=e=>{e.preventDefault();mark('#kirschblueten');stage.matches?go(1):document.getElementById('kirschblueten').scrollIntoView({behavior:calm?'auto':'smooth'})};
let rt;addEventListener('resize',()=>{const o=opened();if(o&&!o.classList.contains('zoomed'))o.toggle(false);clearTimeout(rt);rt=setTimeout(fit,120)});

/* Parallax: Zahlen laufen beim Verlassen der Ansicht voraus (nie über den Text), der Schluss wird aufgedeckt */
const figs=$$('.fig span'),foot=document.querySelector('.foot'),footer=document.querySelector('footer');
function par(){
  if(calm)return;
  figs.forEach(f=>{const r=f.closest('.map').getBoundingClientRect();
    f.style.transform=stage.matches&&r.bottom>0&&r.top<innerHeight?`translateY(${(Math.min(0,r.top)*.45).toFixed(1)}px)`:''});
  const r=footer.getBoundingClientRect(),hid=Math.max(0,Math.min(1,(r.bottom-innerHeight)/r.height));
  foot.style.transform=`translateY(${(-hid*70).toFixed(2)}%)`;
}
addEventListener('scroll',par,{passive:true});

/* Intro: 1 s Stand, dann schrumpft das Logo zum Titel, während die schwarze Fläche hochfährt */
async function intro(){
  if(!root.classList.contains('intro'))return;
  if('scrollRestoration' in history)history.scrollRestoration='manual';scrollTo(0,0);
  const L=$$('.hero h1>span'),box=()=>L.map(s=>s.getBoundingClientRect()),A=box();
  root.classList.remove('big');const B=box();root.classList.add('ready');
  const o=i=>({duration:1150,delay:1000+i*70,easing:'cubic-bezier(.76,0,.24,1)',fill:'both'});
  L.forEach((s,i)=>s.animate([{transform:`translate(${A[i].left-B[i].left}px,${A[i].top-B[i].top}px) scale(${A[i].height/B[i].height})`},{transform:'none'}],o(i)));
  $$('.dot').forEach(d=>d.animate([{opacity:1},{opacity:0}],{duration:250,delay:1000,fill:'both'}));
  document.querySelector('.kreis').animate([{transform:`translateY(${innerHeight*.35}px)`},{transform:'none'}],o(2));
  document.querySelector('.intro-text').animate([{transform:`translateY(${innerHeight*.15}px)`},{transform:'none'}],o(2));
  await document.querySelector('.cover').animate([{transform:'none'},{transform:'translateY(-100%)'}],o(2)).finished;
  root.classList.remove('intro');if('scrollRestoration' in history)history.scrollRestoration='auto';try{sessionStorage.setItem('intro','1')}catch(e){}
}
const ready=Promise.race([document.fonts.load('900 100px "Big Shoulders Display"').then(()=>document.fonts.ready),new Promise(r=>setTimeout(r,1500))]);
ready.then(()=>{fit();
  /* Direktlink: nach dem Vermessen genau auf die Ansicht setzen, ausser es wurde schon gescrollt */
  const t=/^#[\w-]+$/.test(location.hash)&&document.querySelector(location.hash+'.snap'),nav0=performance.getEntriesByType('navigation')[0];
  if(t&&(!nav0||nav0.type==='navigate'))scrollTo(0,stops()[$$('.snap').indexOf(t)]);
  par();past();root.classList.remove('down');intro()});
document.fonts.addEventListener('loadingdone',fit);

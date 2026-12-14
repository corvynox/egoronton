/* A single vector scene: draw, fold, wind up, release, and follow the flight. */
(() => {
  'use strict';
  const scene = document.querySelector('.tg-studio');
  if (!scene) return;
  const gallery = scene.closest('.tg-gallery');
  const get = name => scene.querySelector(`[data-studio="${name}"]`);
  const n = Object.fromEntries(['head','blink','left-arm','right-arm','paper','paper-base','fold-left','fold-right','drawing','duck','duck-color','crease','pencil','trail','spark'].map(k => [k,get(k)]));
  const clamp = x => Math.max(0,Math.min(1,x));
  const mix = (a,b,t) => a+(b-a)*t;
  const ease = x => { x=clamp(x);return x*x*(3-2*x); };
  const ramp = (t,a,b) => ease((t-a)/(b-a));
  const point = (a,b,t) => ({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
  const attr = (el,name,value) => el.setAttribute(name,String(value));
  const opacity = (el,value) => attr(el,'opacity',value.toFixed(3));
  const polygon = pts => 'M'+pts.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z';
  const shape = (a,b,t) => a.map((p,i)=>p.map((v,j)=>mix(v,b[i][j],t)));
  const start={x:245,y:132}, paperHome={x:258,y:215};
  const routes = [
    [start,{x:340,y:55},{x:420,y:80},{x:453,y:27}],
    [start,{x:420,y:117},{x:375,y:261},{x:457,y:305}],
    [start,{x:352,y:23},{x:210,y:26},{x:32,y:54}],
    [start,{x:430,y:165},{x:450,y:63},{x:348,y:26}],
    [start,{x:350,y:55},{x:438,y:224},{x:454,y:190}],
    [start,{x:325,y:29},{x:160,y:37},{x:31,y:188}]
  ];
  let route=0,time=0,frame=null,previous=null,running=false,lastPhase='',lastRoute=-1;
  const length=n.duck.getTotalLength();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function curve(t) {
    const [a,b,c,d]=routes[route],s=1-t;
    return {x:s*s*s*a.x+3*s*s*t*b.x+3*s*t*t*c.x+t*t*t*d.x,y:s*s*s*a.y+3*s*s*t*b.y+3*s*t*t*c.y+t*t*t*d.y};
  }
  function chooseRoute() {
    // A non-zero offset prevents the same exit on consecutive throws.
    route=(route+1+Math.floor(Math.random()*(routes.length-1)))%routes.length;
  }
  function paint(t) {
    const draw=ramp(t,.5,3.6), foldA=ramp(t,4.35,5.35),foldB=ramp(t,5.4,6.5),fold=ramp(t,4.35,6.5);
    const release=8.35, flight=clamp((t-release)/3.65);
    const phase=t<4.35?'drawing':t<6.5?'folding':t<release?'throwing':t<12?'flying':'resting';
    if(phase!==lastPhase){scene.dataset.phase=phase;lastPhase=phase;}
    if(route!==lastRoute){scene.dataset.flight=String(route);lastRoute=route;}
    const penPoint=n.duck.getPointAtLength(length*draw);
    const tip={x:paperHome.x+penPoint.x,y:paperHome.y+penPoint.y};
    let right={x:tip.x+5,y:tip.y-17},left={x:214,y:235},paper={...paperHome},angle=0,size=1;
    let pencil={...tip},pencilAngle=20;
    if(t>3.6){
      const park=ramp(t,3.65,4.25);
      pencil=point(tip,{x:338,y:246},park);pencil.y-=Math.sin(park*Math.PI)*38;
      pencilAngle=mix(20,80,park);
      right={x:pencil.x+5,y:pencil.y-17};
    }
    if(t>=4.35&&t<6.5){
      left=point({x:214,y:235},{x:256,y:215},foldA);
      right=point({x:paperHome.x+47,y:paperHome.y-26},{x:paperHome.x-12,y:paperHome.y},foldB);
      right=point({x:343,y:229},right,ramp(t,4.35,4.65));
    }
    if(t>=6.5&&t<release){
      const lift=ramp(t,6.5,7.6),throwing=ramp(t,7.95,release);
      paper=point(paperHome,{x:186,y:114},lift);
      paper=point(paper,start,throwing);
      angle=mix(0,-35,lift);angle=mix(angle,-22,throwing);
      right={x:paper.x-12,y:paper.y+3};
      left=point({x:256,y:215},{x:110,y:225},ramp(t,6.5,7.1));
    }
    if(t>=release){
      paper=curve(1-Math.pow(1-flight,1.15));
      const u=1-Math.pow(1-flight,1.15),a=curve(Math.max(0,u-.002)),b=curve(Math.min(1,u+.002));
      angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
      angle=mix(-22,angle,ramp(flight,0,.08));
      size=1-.48*ramp(flight,.18,1);
      const rest=ramp(t,8.7,10.5);
      right=point({x:start.x-12,y:start.y+3},{x:173,y:225},rest);
      left={x:110,y:225};
      const trail=[];
      for(let i=0;i<16;i++){const p=curve(Math.max(0,u-.13+i*.13/15));trail.push(`${i?'L':'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`);}
      attr(n.trail,'d',trail.join(' '));
      opacity(n.trail,.5*ramp(flight,0,.1)*(1-ramp(flight,.65,1)));
    } else opacity(n.trail,0);
    if(t>12.2){
      const reset=ramp(t,12.2,13.4),first=n.duck.getPointAtLength(0);
      const firstTip={x:paperHome.x+first.x,y:paperHome.y+first.y};
      pencil=point({x:338,y:246},firstTip,reset);
      pencil.y-=Math.sin(reset*Math.PI)*22;
      pencilAngle=mix(80,20,reset);
      right=point(right,{x:firstTip.x+5,y:firstTip.y-17},reset);
      left=point(left,{x:214,y:235},reset);
    }
    // Sheet corners become the same four plane vertices, with sequential wings.
    attr(n['paper-base'],'d',polygon(shape([[-48,-32],[48,-32],[48,32],[-48,32]],[[-32,-25],[48,0],[-32,25],[-16,0]],fold)));
    attr(n['fold-left'],'d',polygon(shape([[-48,-32],[-48,32],[-48,32]],[[-32,-25],[48,0],[-16,0]],foldA)));
    attr(n['fold-right'],'d',polygon(shape([[48,-32],[48,32],[48,32]],[[-32,25],[48,0],[-16,0]],foldB)));
    opacity(n['fold-left'],foldA);opacity(n['fold-right'],foldB);opacity(n.crease,foldB);
    opacity(n.drawing,1-ramp(t,4.35,5.35));
    attr(n.duck,'stroke-dashoffset',1-draw);
    opacity(n['duck-color'],.45*ramp(t,3.45,3.7));
    const appear=ramp(t,0,.35),fade=1-ramp(flight,.65,1);
    opacity(n.paper,appear*fade);
    attr(n.paper,'transform',`translate(${paper.x.toFixed(2)} ${paper.y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${size.toFixed(3)})`);
    attr(n.pencil,'transform',`translate(${pencil.x.toFixed(2)} ${pencil.y.toFixed(2)}) rotate(${pencilAngle.toFixed(2)})`);
    attr(n['right-arm'],'d',`M160 146Q${mix(195,right.x,.35).toFixed(2)} ${Math.max(148,(right.y+146)/2+16).toFixed(2)} ${right.x.toFixed(2)} ${right.y.toFixed(2)}`);
    attr(n['left-arm'],'d',`M116 147Q${((116+left.x)/2-5).toFixed(2)} ${Math.max(185,left.y-6).toFixed(2)} ${left.x.toFixed(2)} ${left.y.toFixed(2)}`);
    const nod=t<6.5?8+Math.sin(t*2)*1.5:mix(8,-12,ramp(t,6.5,8.35))*(1-ramp(t,11.6,12.8))+8*ramp(t,12.8,13.4);
    attr(n.head,'transform',`rotate(${nod.toFixed(2)} 140 115)`);
    opacity(n.blink,[.25,3.95,7.35,10.8,12.6].some(x=>Math.abs(t-x)<.075)?1:0);
    opacity(n.spark,ramp(t,3.6,3.8)*(1-ramp(t,3.85,4.2)));
  }
  function tick(now){
    frame=null;
    if(!running)return;
    const dt=previous===null?0:Math.min((now-previous)/1000,.05);previous=now;
    time+=dt;if(time>=13.4){time%=13.4;chooseRoute();}
    paint(time);frame=requestAnimationFrame(tick);
  }
  function sync(){
    const next=gallery.classList.contains('is-moving')&&!document.hidden&&!reduce.matches;
    if(next===running)return;
    running=next;previous=null;
    if(frame!==null)cancelAnimationFrame(frame);frame=null;
    if(running)frame=requestAnimationFrame(tick);
  }
  new MutationObserver(sync).observe(gallery,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
  // A composed still is available before motion starts and for reduced motion.
  paint(2.8);sync();
})();

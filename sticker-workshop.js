/* Jointed arms, hinged paper, and one clock shared with the gallery motion control. */
(() => {
  'use strict';
  const scene=document.querySelector('.tg-studio');
  if(!scene)return;
  const gallery=scene.closest('.tg-gallery'),svg=scene.querySelector('svg');
  const n=Object.fromEntries([...scene.querySelectorAll('[data-studio]')].map(el=>[el.dataset.studio,el]));
  const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const ramp=(t,a,b)=>ease((t-a)/(b-a));
  const point=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
  const attr=(el,key,val)=>el.setAttribute(key,String(val));
  const opacity=(el,v)=>attr(el,'opacity',v.toFixed(3));
  const rad=Math.PI/180;
  const rot=(p,deg,origin={x:140,y:230})=>{const a=deg*rad,x=p.x-origin.x,y=p.y-origin.y;return{x:origin.x+x*Math.cos(a)-y*Math.sin(a),y:origin.y+x*Math.sin(a)+y*Math.cos(a)};};
  const poly=pts=>'M'+pts.map(p=>`${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('L')+'Z';
  const P=(x,y)=>({x,y});
  const stack=P(247,245),held=P(247,197),park=P(282,246),release=P(243,129);
  const REST_L=P(110,225),REST_R=P(176,224);
  const duration=18,launch=12.05,land=16.2;
  const endpoints=[P(445,35),P(446,304),P(35,48),P(356,31),P(447,195),P(34,181)];
  let time=0,frame=null,previous=null,running=false,route=0,style=0,phase='',lastRoute=-1;
  let pendingTarget=null,target=null,lastPaper=release,playful=0;
  let flight=[release,P(330,30),P(410,110),endpoints[0]];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function curve(t){const[a,b,c,d]=flight,s=1-t;return P(s*s*s*a.x+3*s*s*t*b.x+3*s*t*t*c.x+t*t*t*d.x,s*s*s*a.y+3*s*s*t*b.y+3*s*t*t*c.y+t*t*t*d.y);}
  function planFlight(){
    const end=pendingTarget||endpoints[route];target=pendingTarget;pendingTarget=null;
    flight=[release,P(325,45+(route%3)*25),P(end.x<200?255:440,route%2?300:38),end];
  }
  // Two rigid segments keep the wrist connected as the shoulder bends forward.
  function arm(el,shoulder,hand,side){
    const dx=hand.x-shoulder.x,dy=hand.y-shoulder.y,d=Math.max(.01,Math.hypot(dx,dy));
    const a=64,b=76,c=Math.min(d,a+b-.01),along=(a*a-b*b+c*c)/(2*c);
    const high=Math.sqrt(Math.max(0,a*a-along*along)),ux=dx/d,uy=dy/d;
    const elbow=P(shoulder.x+ux*along-uy*high*side,shoulder.y+uy*along+ux*high*side);
    attr(el,'d',`M${shoulder.x.toFixed(2)} ${shoulder.y.toFixed(2)}Q${elbow.x.toFixed(2)} ${elbow.y.toFixed(2)} ${hand.x.toFixed(2)} ${hand.y.toFixed(2)}`);
  }
  // Project a hinge rotation: crease endpoints remain fixed throughout.
  function hinge(a,b,p,t){
    const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;
    const along=(p.x-a.x)*ux+(p.y-a.y)*uy,across=-(p.x-a.x)*uy+(p.y-a.y)*ux;
    return P(a.x+along*ux-across*uy*Math.cos(t*Math.PI),a.y+along*uy+across*ux*Math.cos(t*Math.PI)-Math.sin(t*Math.PI)*Math.abs(across)*.55);
  }
  function paint(t){
    const bend=23*ramp(t,0,1.15)*(1-ramp(t,10.8,11.8));
    const shoulderL=rot(P(116,147),bend),shoulderR=rot(P(160,146),bend);
    const lift=ramp(t,1.3,2.4),a=ramp(t,7,8),b=ramp(t,8.1,9.1),close=ramp(t,9.2,10),open=ramp(t,10,10.8);
    let paper=point(stack,held,lift),angle=mix(-4,-12,lift),sy=mix(.18,1,lift),size=1;
    let left=point(REST_L,P(207.32,251.02),ramp(t,.2,1.2));
    let pencil={...park},pencilAngle=80,right;
    const world=p=>{const q=rot(P(p.x*size,p.y*sy*size),angle,P(0,0));return P(paper.x+q.x,paper.y+q.y);};
    const grip=(tip,angle)=>{const q=rot(P(0,-18),angle,P(0,0));return P(tip.x+q.x,tip.y+q.y);};
    right=point(REST_R,grip(park,80),ramp(t,.3,1.3));
    const topA=P(10,-30),nose=P(40,0),topCorner=hinge(topA,nose,P(40,-30),a);
    const bottomA=P(10,30),bottomCorner=hinge(bottomA,nose,P(40,30),b);
    if(t>=1.3){
      left=world(P(-40,18));
      const drawT=Math.max(0,t-2.4);
      // The pencil moves on the hidden face; no drawing is exposed or revealed.
      const scribble=P(8*Math.sin(drawT*(3.2+style*.6)),7*Math.sin(drawT*(5.1+style*.4)));
      const drawTip=world(scribble);
      pencil=point(park,drawTip,lift);pencil.y-=Math.sin(lift*Math.PI)*22;
      pencilAngle=mix(80,18,lift);right=grip(pencil,pencilAngle);
    }
    if(t>=5.8){
      const lastT=5.8-2.4,at=world(P(8*Math.sin(lastT*(3.2+style*.6)),7*Math.sin(lastT*(5.1+style*.4))));
      const put=ramp(t,5.8,6.6);
      pencil=point(at,park,put);pencil.y-=Math.sin(put*Math.PI)*22;pencilAngle=mix(18,80,put);
      right=grip(pencil,pencilAngle);
    }
    if(t>=6.6&&t<8.1)right=point(grip(park,80),world(topCorner),ramp(t,6.6,7));
    if(t>=8.1&&t<9.2)right=point(world(topCorner),world(bottomCorner),ramp(t,8.1,8.35));
    if(t>=9.2&&t<10.8){
      sy=mix(1,.12,close)+.88*open;
      right=point(world(bottomCorner),world(P(-22,0)),ramp(t,9.2,9.6));
      left=world(P(-40,18*(1-close)));
      if(t>=10){right=world(P(-22,20*open*(1-ramp(t,10.55,10.8))));left=world(P(-35,-18*open));}
    }
    if(t>=10.8&&t<launch){
      const wind=ramp(t,10.8,11.6),throwing=ramp(t,11.7,launch);
      paper=point(held,P(188,113),wind);paper=point(paper,release,throwing);sy=1;
      angle=mix(-12,-43,wind);angle=mix(angle,-22,throwing);
      right=world(P(-22,0));left=point(world(P(-35,-18)),REST_L,ramp(t,10.8,11.35));
    }
    let travel=0;
    if(t>=launch){
      const u=clamp((t-launch)/(land-launch));travel=1-Math.pow(1-u,1.15);
      paper=curve(travel);const before=curve(Math.max(0,travel-.002)),after=curve(Math.min(1,travel+.002));
      angle=mix(-22,Math.atan2(after.y-before.y,after.x-before.x)/rad,ramp(u,0,.08));
      angle+=Math.sin(playful*18)*playful*10;sy=1;size=1-.43*ramp(u,.2,1);
      const releasedGrip=rot(P(-22,0),-22,P(0,0));
      right=point(P(release.x+releasedGrip.x,release.y+releasedGrip.y),REST_R,ramp(t,12.3,13.8));left=REST_L;
      const path=[];for(let i=0;i<16;i++){const p=curve(Math.max(0,travel-.12+i*.008));path.push(`${i?'L':'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`);}
      attr(n.trail,'d',path.join(' '));opacity(n.trail,.5*ramp(u,0,.1)*(1-ramp(u,.65,1)));
      opacity(n.paper,1-ramp(u,.72,1));
    }else{opacity(n.paper,1);opacity(n.trail,0);}
    const current=t<1.3?'reaching':t<2.4?'lifting':t<5.8?'drawing':t<6.6?'putting-pencil-down':t<10.8?'folding':t<launch?'throwing':t<land?'flying':'resting';
    if(current!==phase){scene.dataset.phase=current;phase=current;}
    if(route!==lastRoute){scene.dataset.flight=String(route);lastRoute=route;}
    attr(n.body,'transform',`rotate(${bend.toFixed(2)} 140 230)`);
    attr(n['leg-left'],'d',`M122 225Q${(113-7*bend/23).toFixed(2)} 302 121 365Q108 367 104 375Q122 375 124 366`);
    attr(n['leg-right'],'d',`M160 225Q${(166+6*bend/23).toFixed(2)} 301 170 365Q184 368 188 375Q171 375 168 366`);
    const gaze=t<10.8?5+Math.sin(t*1.4)*1.3:-8*(1-ramp(t,15,17.5))+5*ramp(t,17.5,18);
    attr(n.head,'transform',`rotate(${gaze.toFixed(2)} 140 115)`);
    opacity(n.blink,[.4,3.1,6.7,11.5,15.1,17.8].some(v=>Math.abs(t-v)<.07)?1:0);
    const plane=t>=10;
    attr(n['paper-base'],'d',poly(plane?[P(-40,-23),P(40,0),P(-40,23),P(-22,0)]:[P(-40,-30),topA,nose,bottomA,P(-40,30)]));
    attr(n['fold-left'],'d',poly(plane?[P(-40,-23),P(40,0),P(-22,0)]:[topA,nose,topCorner]));
    attr(n['fold-right'],'d',poly(plane?[P(-40,23),P(40,0),P(-22,0)]:[bottomA,nose,bottomCorner]));
    attr(n['fold-left'],'fill',a>.5?'#d5eaf1':'#fff9e9');attr(n['fold-right'],'fill',b>.5?'#e4f0f2':'#fff9e9');
    opacity(n.crease,close);
    attr(n.paper,'transform',`translate(${paper.x.toFixed(2)} ${paper.y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${size.toFixed(3)} ${(sy*size).toFixed(3)})`);
    attr(n.pencil,'transform',`translate(${pencil.x.toFixed(2)} ${pencil.y.toFixed(2)}) rotate(${pencilAngle.toFixed(2)})`);
    arm(n['right-arm'],shoulderR,right,1);arm(n['left-arm'],shoulderL,left,1);
    attr(n['left-hand'],'cx',left.x.toFixed(2));attr(n['left-hand'],'cy',left.y.toFixed(2));
    attr(n['right-hand'],'cx',right.x.toFixed(2));attr(n['right-hand'],'cy',right.y.toFixed(2));
    // Drawing hand stays behind the sheet, then moves in front to fold and throw.
    opacity(n['front-right-arm'],t>=6.6?1:0);attr(n['front-right-arm'],'d',n['right-arm'].getAttribute('d'));
    opacity(n['right-hand'],t>=6.6?1:0);
    const marker=pendingTarget||target;
    if(marker){attr(n.target,'transform',`translate(${marker.x.toFixed(2)} ${marker.y.toFixed(2)})`);opacity(n.target,pendingTarget ? .65 : .65*(1-ramp(t,land-.3,land+.6)));}else opacity(n.target,0);
    opacity(n.spark,playful*.8);attr(n.spark,'transform',`translate(${paper.x.toFixed(2)} ${paper.y.toFixed(2)})`);
    lastPaper=paper;
  }
  function tick(now){
    frame=null;if(!running)return;
    const dt=previous===null?0:Math.min((now-previous)/1000,.05);previous=now;
    const old=time;time+=dt;playful=Math.max(0,playful-dt);
    if(old<10.8&&time>=10.8)planFlight();
    if(time>=duration){time%=duration;route=(route+1+Math.floor(Math.random()*5))%6;style=(style+1)%3;target=null;}
    paint(time);frame=requestAnimationFrame(tick);
  }
  function sync(){
    const next=gallery.classList.contains('is-moving')&&!document.hidden&&!reduce.matches;
    if(next===running)return;
    running=next;previous=null;if(frame!==null)cancelAnimationFrame(frame);frame=null;
    if(running)frame=requestAnimationFrame(tick);
  }
  scene.addEventListener('click',event=>{
    let p;
    if(event.detail===0)p=endpoints[(route+1)%endpoints.length];
    else{const matrix=svg.getScreenCTM();if(!matrix)return;const q=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());p=P(Math.max(35,Math.min(445,q.x)),Math.max(30,Math.min(320,q.y)));}
    if(time>=launch&&time<land&&Math.hypot(p.x-lastPaper.x,p.y-lastPaper.y)<40)playful=1;
    else pendingTarget=p;
    paint(time);
  });
  new MutationObserver(sync).observe(gallery,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
  paint(0);sync();
})();

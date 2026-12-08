(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const scene=$('scene'), figure=$('figure'), head=$('head'), arm=$('throw-arm');
  const craft=$('craft'), wake=$('wake'), blink=$('blink'), surprise=$('surprise');
  const control=$('motion'), preference=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const ramp=(t,a,b)=>smooth((t-a)/(b-a));
  const bump=(t,a,b,c)=>ramp(t,a,b)*(1-ramp(t,b,c));
  const rad=Math.PI/180, duration=12;
  let time=0, variation=0, frame=null, previous=null, running=!preference.matches;
  let visible=true, oneShot=false, pointer=0, look=0, greeting=0;
  const rotate=(p,angle,origin={x:140,y:230})=>{
    const a=angle*rad,dx=p.x-origin.x,dy=p.y-origin.y;
    return {x:origin.x+dx*Math.cos(a)-dy*Math.sin(a),y:origin.y+dx*Math.sin(a)+dy*Math.cos(a)};
  };
  function sample(keys,t){
    for(let i=1;i<keys.length;i++)if(t<keys[i][0])return mix(keys[i-1][1],keys[i][1],smooth((t-keys[i-1][0])/(keys[i][0]-keys[i-1][0])));
    return keys[keys.length-1][1];
  }
  function pose(t,v){
    const wind=bump(t,1,1.9,2.5), follow=bump(t,2.1,2.55,3.8);
    const duck=v===1?bump(t,6.25,7.05,8.2):0;
    const hat=v===2?bump(t,7.1,7.6,9.5):0;
    const retrieve=v===2?bump(t,8.8,9.5,10.6):0;
    const a=sample([[0,20],[1,20],[1.9,-140],[2.35,-35],[2.7,-12],[4,15],[6,20],[7.3,20],[12,20]],t);
    const b=sample([[0,-80],[1,-80],[1.9,-45],[2.35,5],[2.7,14],[4,-35],[6,-80],[12,-80]],t);
    return {a:mix(a,-104,retrieve),b:mix(b,-35,retrieve),body:3*wind-2*follow-9*duck,
      bob:Math.sin(t*Math.PI/2)*.7+29*duck,tilt:4*wind-6*follow+12*duck-9*hat,duck,hat,retrieve};
  }
  function wrist(p){
    const elbow={x:160+37*Math.cos(p.a*rad),y:146+37*Math.sin(p.a*rad)};
    const hand={x:elbow.x+42*Math.cos((p.a+p.b)*rad),y:elbow.y+42*Math.sin((p.a+p.b)*rad)};
    if(p.retrieve){
      const target=rotate({x:140,y:21},p.tilt,{x:140,y:115});
      elbow.x=mix(elbow.x,181,p.retrieve);elbow.y=mix(elbow.y,85,p.retrieve);
      hand.x=mix(hand.x,target.x,p.retrieve);hand.y=mix(hand.y,target.y,p.retrieve);
    }
    const world=rotate(hand,p.body);world.y+=p.bob;
    return {elbow,hand,world};
  }
  function cubic(a,b,c,d,t){const k=1-t;return{x:k*k*k*a.x+3*k*k*t*b.x+3*k*t*t*c.x+t*t*t*d.x,y:k*k*k*a.y+3*k*k*t*b.y+3*k*t*t*c.y+t*t*t*d.y};}
  function buildFlight(v){
    const start=wrist(pose(2.35,v)).world;
    const landing=pose(7.3,v);
    let hat=rotate({x:140,y:21},landing.tilt,{x:140,y:115});hat=rotate(hat,landing.body);hat.y+=landing.bob;
    const end=v===2?hat:wrist(landing).world;
    const nodes=[start,{x:397,y:40},{x:447,y:147},{x:296,y:v===1?87:184},end];
    const controls=nodes.slice(0,-1).map((a,i)=>{
      const b=nodes[i+1],prev=nodes[Math.max(0,i-1)],next=nodes[Math.min(4,i+2)];
      return [{x:a.x+(b.x-prev.x)/6,y:a.y+(b.y-prev.y)/6},{x:b.x-(next.x-a.x)/6,y:b.y-(next.y-a.y)/6}];
    });
    return {nodes,controls};
  }
  const flights=[0,1,2].map(buildFlight);
  function trajectory(u,v){
    const {nodes,controls}=flights[v];
    const z=clamp(u)*4,i=Math.min(3,Math.floor(z));return cubic(nodes[i],...controls[i],nodes[i+1],z-i);
  }
  function paint(t){
    const p=pose(t,variation),w=wrist(p);
    figure.setAttribute('transform',`translate(0 ${p.bob}) rotate(${p.body} 140 230)`);
    arm.setAttribute('d',`M160 146 Q${w.elbow.x} ${w.elbow.y} ${w.hand.x} ${w.hand.y}`);
    const tracking=t>2.35&&t<7.3?Math.sin((t-2.35)/4.95*Math.PI)*-9:look;
    const hello=Math.sin(greeting*12)*greeting*4;
    head.setAttribute('transform',`rotate(${p.tilt+tracking+hello} 140 115)`);
    $('free-arm').setAttribute('d',`M116 147 Q${106-13*p.duck} ${184-15*p.duck} ${101-20*p.duck} ${226-21*p.duck}`);
    const hipL=rotate({x:122,y:226},p.body),hipR=rotate({x:160,y:226},p.body);
    $('leg-left').setAttribute('d',`M${hipL.x} ${hipL.y+p.bob} Q${120-24*p.duck} 301 121 365 Q108 367 104 375 Q122 375 124 366`);
    $('leg-right').setAttribute('d',`M${hipR.x} ${hipR.y+p.bob} Q${161+25*p.duck} 300 170 365 Q184 368 188 375 Q171 375 168 366`);
    const blinkAt=[.55,4.6,8.1,8.45,11.2];
    blink.setAttribute('opacity',blinkAt.some(at=>Math.abs(t-at)<.075)?'1':'0');
    surprise.setAttribute('opacity',String(Math.max(p.hat,p.duck)*.8));
    let pos=w.world,angle=-25+p.a+p.b+60+p.body,size=.85,trail=[];
    if(t>=2.35&&t<7.3){
      const u=(t-2.35)/4.95;
      // Constant segment timing, continuous Bezier joins and a soft landing.
      const travel=1-Math.pow(1-u,1.22);
      pos=trajectory(travel,variation);
      const before=trajectory(Math.max(0,travel-.001),variation),after=trajectory(Math.min(1,travel+.001),variation);
      angle=Math.atan2(after.y-before.y,after.x-before.x)/rad;
      angle=mix(5+pose(2.35,variation).body,angle,ramp(u,0,.04));
      angle=mix(angle,variation===2?12+pose(7.3,variation).tilt:-25,ramp(u,.90,1));
      size=.85-.22*Math.sin(Math.PI*u);
      for(let i=0;i<16;i++){const q=trajectory(Math.max(0,travel-.07+i*.0035),variation);trail.push(`${i?'L':'M'}${q.x.toFixed(2)} ${q.y.toFixed(2)}`);}
      wake.setAttribute('opacity',String(.32*ramp(u,0,.08)*(1-ramp(u,.85,1))));
    }else{
      wake.setAttribute('opacity','0');
      if(variation===2&&t>=7.3&&t<9.5){
        // The plane lands on his hair, then the hand reaches up to collect it.
        let hat=rotate({x:140,y:21},p.tilt+tracking+hello,{x:140,y:115});hat=rotate(hat,p.body);hat.y+=p.bob;
        const take=ramp(t,9.15,9.5);pos={x:mix(hat.x,w.world.x,take),y:mix(hat.y,w.world.y,take)};
        angle=mix(12+p.tilt,-25,take);
      }
    }
    craft.setAttribute('transform',`translate(${pos.x} ${pos.y}) rotate(${angle}) scale(${size})`);
    wake.setAttribute('d',trail.join(' '));
    scene.dataset.reaction=['catch','dodge','hat'][variation];
  }
  function tick(now){
    frame=null;if(!running||document.hidden||!visible)return;
    const dt=previous===null?0:Math.min((now-previous)/1000,.05);previous=now;
    time+=dt;look=mix(look,pointer,1-Math.exp(-dt*5));greeting=Math.max(0,greeting-dt);
    if(time>=duration){time%=duration;variation=(variation+1)%3;if(oneShot){oneShot=false;running=false;time=0;}}
    paint(time);
    if(running)frame=requestAnimationFrame(tick);else sync();
  }
  function sync(){
    if(frame!==null)cancelAnimationFrame(frame);frame=null;previous=null;
    control.classList.toggle('stopped',!running);
    control.setAttribute('aria-label',running?'Pause animation':'Play animation');
    control.title=running?'Pause animation':'Play animation';
    if(running&&!document.hidden&&visible)frame=requestAnimationFrame(tick);
  }
  control.addEventListener('click',()=>{running=!running;oneShot=running&&preference.matches;sync();});
  scene.addEventListener('click',()=>{
    greeting=1;
    if(!running){running=true;oneShot=preference.matches;sync();}
    else if(time<1||time>10.6){time=.9;}
  });
  scene.addEventListener('pointermove',event=>{if(event.pointerType==='touch')return;const box=scene.getBoundingClientRect();pointer=clamp((event.clientX-box.left)/box.width)*8-4;},{passive:true});
  scene.addEventListener('pointerleave',()=>{pointer=0;});
  preference.addEventListener('change',e=>{running=!e.matches;oneShot=false;if(e.matches){time=0;paint(time);}sync();});
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;sync();},{threshold:0}).observe(scene);
  paint(0);scene.disabled=false;control.hidden=false;sync();
})();

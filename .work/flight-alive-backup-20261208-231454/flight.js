(() => {
  'use strict';
  const course = document.querySelector('#course');
  const craft = document.querySelector('#craft');
  const wake = document.querySelector('#wake');
  const control = document.querySelector('#motion');
  const label = control.querySelector('.state-text');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const figure = document.querySelector('#figure');
  const arm = document.querySelector('#throw-arm');
  const length = course.getTotalLength();
  const duration = 7600;
  let phase = 0, running = !preference.matches, frame = null, previous = null;
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => { const x = clamp(v); return x*x*(3-2*x); };
  const mix = (a,b,t) => a+(b-a)*t;
  const point = d => course.getPointAtLength(Math.max(0, Math.min(length,d)));
  const rotate = (p, origin, degrees) => {
    const r=degrees*Math.PI/180, x=p.x-origin.x, y=p.y-origin.y;
    return {x:origin.x+x*Math.cos(r)-y*Math.sin(r), y:origin.y+x*Math.sin(r)+y*Math.cos(r)};
  };
  function pose(t) {
    // Hold, anticipation, quick release, follow-through, then a soft catch.
    if (t < .12) { const q=ease(t/.12); return {arm:-25*q, body:2*q}; }
    if (t < .20) { const q=ease((t-.12)/.08); return {arm:mix(-25,12,q), body:mix(2,-1.5,q)}; }
    if (t < .36) { const q=ease((t-.20)/.16); return {arm:mix(12,0,q),body:mix(-1.5,0,q)}; }
    if (t < .88) return {arm:0,body:0};
    const q=Math.sin(Math.PI*clamp((t-.88)/.12));
    return {arm:-9*q,body:.65*q};
  }
  function hand(pose) {
    const wrist=rotate({x:222,y:111},{x:160,y:145},pose.arm);
    const held=rotate({x:wrist.x+14,y:wrist.y-7},{x:157,y:371},pose.body);
    return held;
  }
  const releasePose=pose(.18), release=hand(releasePose);
  function paint(t) {
    const p=pose(t);
    figure.setAttribute('transform',`rotate(${p.body} 157 371)`);
    arm.setAttribute('transform',`rotate(${p.arm} 160 145)`);
    let pos, angle, size=1, d=0, trail=0;
    if (t < .18) {
      pos=hand(p); angle=-24+p.arm+p.body;
    } else if (t < .88) {
      const u=(t-.18)/.70;
      // Fast departure with a gradual deceleration into the receiving hand.
      const travel=1-Math.pow(1-u,1.55);
      d=length*travel;
      pos=point(d);
      const blend=1-ease(u/.16);
      pos={x:pos.x+(release.x-236)*blend,y:pos.y+(release.y-104)*blend};
      const ahead=point(d+.6),behind=point(d-.6);
      angle=Math.atan2(ahead.y-behind.y,ahead.x-behind.x)*180/Math.PI;
      const releaseAngle=-24+releasePose.arm+releasePose.body;
      angle=mix(releaseAngle,angle,ease(u/.06));
      angle=mix(angle,-24,ease((u-.88)/.12));
      size=1-.18*Math.sin(Math.PI*u);
      trail=ease(u/.05)*(1-ease((u-.85)/.15));
    } else {
      pos=hand(p); angle=-24+p.arm+p.body;
    }
    craft.setAttribute('transform',`translate(${pos.x} ${pos.y}) rotate(${angle}) scale(${size})`);
    const line=Array.from({length:12},(_,i)=>{
      const pt=point(d-30-25*(1-i/11));
      return `${i?'L':'M'}${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`;
    });
    wake.setAttribute('d',line.join(' '));
    wake.setAttribute('opacity',(trail*.45).toFixed(3));
  }
  function tick(now) {
    frame = null;
    if (!running || document.hidden) return;
    if (previous !== null) phase = (phase+Math.min(now-previous,64)/duration)%1;
    previous = now; paint(phase); frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (frame !== null) cancelAnimationFrame(frame);
    previous = null; frame = null;
    if (running && !document.hidden) frame = requestAnimationFrame(tick);
    control.classList.toggle('stopped',!running);
    label.textContent = running ? 'Pause flight' : 'Play flight';
  }
  control.addEventListener('click', () => { running = !running; sync(); });
  preference.addEventListener('change', e => { running = !e.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  paint(phase); control.hidden = false; sync();
})();

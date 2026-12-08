(() => {
  'use strict';
  const course = document.querySelector('#course');
  const craft = document.querySelector('#craft');
  const wake = document.querySelector('#wake');
  const control = document.querySelector('#motion');
  const label = control.querySelector('.state-text');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const length = course.getTotalLength();
  const duration = 6900, tau = 2 * Math.PI;
  let phase = .29, running = !preference.matches, frame = null, previous = null;
  const point = d => course.getPointAtLength((d % length + length) % length);
  function paint(t) {
    // Slow down beside EGOR, sweep out quickly, then bank back along a lower arc.
    const d = length * (t - .69 * Math.sin(tau*t)/tau);
    const pos = point(d), ahead = point(d + .65), behind = point(d - .65);
    const angle = Math.atan2(ahead.y-behind.y, ahead.x-behind.x)*180/Math.PI;
    const speed = (1 - Math.cos(tau*t)) / 2;
    const depth = Math.min(1, Math.max(0, (pos.x-240)/230));
    const size = 1.11 - .25*depth;
    const bank = 1 - .22*depth + .03*Math.sin(2*tau*t);
    craft.setAttribute('transform', `translate(${pos.x} ${pos.y}) rotate(${angle}) scale(${size} ${size*bank})`);
    // Leave a little air between the tail of the paper plane and its slipstream.
    const tail = 5 + speed*25, gap = 33*size;
    const line = Array.from({length:12}, (_,i) => {
      const p=point(d-gap-tail*(1-i/11)); return `${i?'L':'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
    });
    wake.setAttribute('d',line.join(' ')); wake.setAttribute('opacity',(.15+.35*speed).toFixed(3));
  }
  function tick(now) {
    frame = null;
    if (!running || document.hidden) return;
    if (previous !== null) phase = (phase+(now-previous)/duration)%1;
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

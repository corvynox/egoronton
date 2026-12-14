/* One visible animation; source evidence remains usable without JavaScript. */
(() => {
  const root = document.querySelector('#telegram-art');
  if (!root) return;
  const panels = [...root.querySelectorAll('[data-tg-panel]')];
  const choices = [...root.querySelectorAll('[data-tg-choice]')];
  const motion = root.querySelector('.tg-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = panels[0], player, generation = 0, visible = false, paused = false, failed = false;
  const cache = new Map();
  let request;
  const allowed = () => visible && !paused && !document.hidden && !reduced.matches && !document.body.classList.contains('motion-off');
  function sync() {
    const moving = allowed();
    root.classList.toggle('is-moving', moving);
    if (player) moving ? player.play() : player.pause();
    motion.textContent = paused ? 'Play animation' : 'Pause animation';
    motion.setAttribute('aria-pressed', String(paused));
    motion.disabled = reduced.matches || document.body.classList.contains('motion-off');
    if (motion.disabled) motion.textContent = 'Motion is off';
    if (failed) { motion.textContent = 'Retry animation'; motion.disabled = false; }
  }
  async function load() {
    const ticket = ++generation;
    request?.abort();
    failed = false; sync();
    player?.destroy(); player = null;
    const host = selected.querySelector('[data-animation]');
    const fallback = document.createElement('span');
    fallback.className = 'tg-fallback';
    fallback.textContent = 'UTYA';
    host.replaceChildren(fallback);
    host.removeAttribute('data-ready');
    try {
      const path = host.dataset.animation;
      const controller = new AbortController();
      request = controller;
      const timeout = setTimeout(() => controller.abort(), 12000);
      let data;
      try {
        data = cache.get(path);
        if (!data) {
          const response = await fetch(path, {signal: controller.signal});
          if (!response.ok) throw new Error('Animation unavailable');
          data = await response.json(); cache.set(path, data);
        }
      } finally { clearTimeout(timeout); }
      const lottie = await window.egorLoadLottie();
      if (ticket !== generation) return;
      player = lottie.loadAnimation({container:host, renderer:'canvas', loop:true, autoplay:false, animationData:JSON.parse(JSON.stringify(data)), rendererSettings:{dpr:Math.min(devicePixelRatio || 1, 2), clearCanvas:true}});
      player.addEventListener('DOMLoaded', () => {
        if (ticket !== generation) return;
        host.dataset.ready = 'true'; player.goToAndStop(Math.min(12, player.totalFrames-1), true); sync();
      });
      player.addEventListener('data_failed', () => { if (ticket !== generation) return; host.removeAttribute('data-ready'); failed = true; sync(); });
    } catch (_) {
      if (ticket === generation) { host.removeAttribute('data-ready'); failed = true; sync(); }
    }
  }
  function choose(button) {
    const next = panels.find(p => p.dataset.tgPanel === button.dataset.tgChoice);
    if (!next) return;
    if (next === selected) { if (failed || generation === 0) load(); return; }
    selected = next;
    panels.forEach(p => { p.hidden = p !== selected; if (p !== selected) p.querySelectorAll('details').forEach(d => d.open = false); });
    choices.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    load();
  }
  panels.forEach(p => p.hidden = p !== selected);
  root.querySelector('.tg-choices').hidden = false;
  motion.hidden = false;
  choices.forEach(button => button.addEventListener('click', () => choose(button)));
  motion.addEventListener('click', () => { if (failed) { load(); return; } paused = !paused; sync(); });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  new MutationObserver(sync).observe(document.body, {attributes:true, attributeFilter:['class']});
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible && !player && generation === 0) load();
    sync();
  }, {threshold:0});
  observer.observe(root);
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => player?.resize(), 120); }, {passive:true});
  sync();
})();

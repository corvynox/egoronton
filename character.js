'use strict';
(() => {
  const group = document.querySelector('.mood-buttons');
  const image = document.getElementById('mood-image');
  if (!group || !image) return;
  const poses = {
    seated: 'Egor sitting on a little stool, taking a well-earned break',
    confident: 'Egor standing with crossed arms and smart glasses',
    guide: 'Egor offering a friendly line-arm gesture'
  };
  let request = 0;
  group.hidden = false;
  group.addEventListener('click', async event => {
    const button = event.target.closest('[data-mood]');
    if (!button || !poses[button.dataset.mood]) return;
    const mood = button.dataset.mood;
    const ticket = ++request;
    const next = new Image();
    next.src = `assets/egor-${mood}.webp`;
    try { await next.decode(); } catch (_) { return; }
    if (ticket !== request) return;
    image.src = next.src;
    image.alt = poses[mood];
    group.querySelectorAll('button').forEach(item => {
      item.setAttribute('aria-pressed', String(item === button));
    });
  });
})();

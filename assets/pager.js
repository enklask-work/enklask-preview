// Back and next buttons, and an eased glide from one screen to the next.
// Without this script the page still snaps screen by screen, using CSS alone.
(() => {
  const screens = [...document.querySelectorAll('.cover, .step')];
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const top = (el) => Math.round(el.getBoundingClientRect().top + scrollY);
  let frame = 0;
  let heading = null; // index being glided to
  const words = root.lang === 'fr'
    ? { nav: 'Sections', back: 'Section précédente', next: 'Section suivante' }
    : { nav: 'Sections', back: 'Previous section', next: 'Next section' };

  const current = () => {
    let i = 0;
    while (i + 1 < screens.length && top(screens[i + 1]) <= scrollY + innerHeight / 2) i++;
    return i;
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    heading = null;
    root.style.scrollSnapType = root.style.scrollBehavior = '';
  };

  const go = (i) => {
    i = Math.max(0, Math.min(screens.length - 1, i));
    stop();
    const from = scrollY;
    const distance = top(screens[i]) - from;
    // snapping and CSS smooth scrolling would fight the animation
    root.style.scrollSnapType = 'none';
    root.style.scrollBehavior = 'auto';
    heading = i;
    const duration = still.matches ? 0 : 900;
    let start;
    frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
      scrollTo(0, from + distance * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
      else { stop(); update(); }
    });
    update();
  };
  const step = (by) => go((heading ?? current()) + by);

  // the buttons
  const nav = document.createElement('nav');
  nav.className = 'pager';
  nav.setAttribute('aria-label', words.nav);
  const [back, next] = [[words.back, '↑', -1], [words.next, '↓', 1]].map(([label, arrow, by]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.textContent = arrow;
    button.addEventListener('click', () => step(by));
    return nav.appendChild(button);
  });
  document.body.append(nav);

  const signup = document.querySelector('.float-cta');

  // aria-disabled rather than disabled, so keyboard focus is not lost at either end
  function update() {
    const i = heading ?? current();
    back.setAttribute('aria-disabled', i === 0);
    next.setAttribute('aria-disabled', i === screens.length - 1);
    // no need for the floating button on a screen that has its own
    signup.hidden = Boolean(screens[i].querySelector('.cta'));
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  // is there more of the current screen to read in this direction? (only on very small windows)
  const overflows = (by) => {
    const box = screens[current()].getBoundingClientRect();
    return by > 0 ? box.bottom > innerHeight + 2 : box.top < -2;
  };

  // one wheel turn or trackpad swipe moves one screen; the rest of its momentum is ignored
  let last = 0;
  let size = 0;
  addEventListener('wheel', (e) => {
    if (root.classList.contains('signing-up') || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const by = Math.sign(e.deltaY);
    const fresh = e.timeStamp - last > 200 || Math.abs(e.deltaY) > size * 1.5;
    last = e.timeStamp;
    size = Math.abs(e.deltaY);
    if (heading === null && overflows(by)) return;
    e.preventDefault();
    if (heading === null && fresh) step(by);
  }, { passive: false });

  addEventListener('keydown', (e) => {
    if (root.classList.contains('signing-up') || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select')) return;
    if (e.key === ' ' && e.target.closest('button, a')) return;
    const by = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (!by || (heading === null && overflows(by))) return;
    e.preventDefault();
    step(by);
  });

  // switching language keeps you on the same screen
  for (const link of document.querySelectorAll('.langs a')) {
    link.addEventListener('click', () => { link.hash = current() || ''; });
  }
  const wanted = screens[Number(location.hash.slice(1) || NaN)];
  if (wanted) addEventListener('load', () => wanted.scrollIntoView({ behavior: 'instant' }));

  // a finger takes over from the glide
  addEventListener('touchstart', (e) => { if (!e.target.closest('.pager')) stop(); }, { passive: true });
})();

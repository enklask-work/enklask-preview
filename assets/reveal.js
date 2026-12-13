// Slide each screen's elements in as it arrives, again on every visit. Without this script, or with reduced motion, the page is simply static.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // selector, direction it comes from
  const groups = [
    ['.step > .eyebrow, .step > h2, .step > .lead', 'up'],
    ['.step:nth-of-type(odd) > figure', 'left'],
    ['.step:nth-of-type(even) > figure, .dark figure', 'right'],
    ['.split > .shot', 'left'],
    ['.split > div', 'right'],
    ['.card:first-child', 'left'],
    ['.card:last-child', 'right'],
    ['.end > *', 'up'],
  ];

  const from = new Map(); // element -> direction; a later selector wins
  for (const [selector, direction] of groups) {
    for (const el of document.querySelectorAll(selector)) from.set(el, direction);
  }
  const screens = new Map(); // screen -> its animated elements
  for (const [el, direction] of from) {
    const screen = el.closest('.step');
    if (!screens.has(screen)) screens.set(screen, []);
    screens.get(screen).push({ el, classes: ['reveal', `from-${direction}`], timer: 0 });
  }

  const hide = (items) => {
    for (const item of items) {
      clearTimeout(item.timer);
      item.el.style.transitionDelay = '';
      item.el.classList.remove('in');
      item.el.classList.add(...item.classes);
    }
  };

  const show = (items) => {
    items.forEach((item, order) => {
      if (!item.el.classList.contains('reveal') || item.el.classList.contains('in')) return;
      const delay = order * 130;
      item.el.style.transitionDelay = `${delay}ms`;
      item.el.classList.add('in');
      // drop the classes afterwards so hover effects keep their own timing
      item.timer = setTimeout(() => {
        item.el.classList.remove('in', ...item.classes);
        item.el.style.transitionDelay = '';
      }, delay + 900);
    });
  };

  // play once the screen reaches the middle of the window, reset once it has fully left
  const arrive = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) show(screens.get(target));
  }, { rootMargin: '-30% 0px -30% 0px' });
  const leave = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (!isIntersecting) hide(screens.get(target));
  }, { rootMargin: '-2px 0px -2px 0px' });

  for (const screen of screens.keys()) {
    leave.observe(screen);
    arrive.observe(screen);
  }
})();

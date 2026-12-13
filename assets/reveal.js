// Slide elements in as they scroll into view. Without this script, or with reduced motion, the page is simply static.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // selector, direction it comes from
  const groups = [
    ['.step > .num', 'pop'],
    ['.step > h2, .step > .lead', 'up'],
    ['.step:nth-of-type(odd) > figure', 'left'],
    ['.step:nth-of-type(even) > figure, .dark figure', 'right'],
    ['.split > .shot', 'left'],
    ['.split > div', 'right'],
    ['.card:first-child', 'left'],
    ['.card:last-child', 'right'],
    ['.end > *', 'up'],
  ];

  const observer = new IntersectionObserver((entries) => {
    let order = 0;
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.style.transitionDelay = `${order++ * 90}ms`;
      target.classList.add('in');
      // drop the classes afterwards so hover effects keep their own timing
      target.addEventListener('transitionend', function done(e) {
        if (e.target !== target) return;
        target.removeEventListener('transitionend', done);
        target.classList.remove('reveal', 'in', 'from-up', 'from-left', 'from-right', 'from-pop');
        target.style.transitionDelay = '';
      });
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  for (const [selector, from] of groups) {
    for (const el of document.querySelectorAll(selector)) {
      // leave alone what is already on screen, so nothing blinks out
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.classList.add('reveal', `from-${from}`);
      observer.observe(el);
    }
  }
})();

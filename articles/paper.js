(() => {
  // The indicator ends at the final paragraph, before recommendations and footer.
  const line = document.querySelector('.paper-progress');
  const end = document.getElementById('article-end');
  const cover = document.querySelector('.paper-intro img');
  if (!line || !end) return;
  let raf = 0, distance = 1, depth = 1;
  const draw = () => {
    raf = 0;
    line.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / distance)) + ')';
    if (cover) cover.style.setProperty('--cover-progress', String(Math.min(1, Math.max(0, scrollY / depth))));
  };
  const measure = () => {
    distance = Math.max(1, end.getBoundingClientRect().top + scrollY - innerHeight * .8);
    if (cover) depth = Math.max(1, cover.offsetTop + cover.offsetHeight);
    draw();
  };
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  new ResizeObserver(measure).observe(document.querySelector('main'));
  measure();
})();

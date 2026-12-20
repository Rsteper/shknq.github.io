(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('[data-reveal]');
  const progress = document.getElementById('progressBar');
  const heroPhoto = document.querySelector('.hero__photo img');
  const hero = document.querySelector('.hero');
  const heroGlow = document.querySelector('.hero__glow');

  if (reducedMotion) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -45px 0px' });

  revealItems.forEach((item) => observer.observe(item));

  if (hero && heroGlow && window.matchMedia('(pointer:fine)').matches) {
    let glowFrame = 0;
    let pointer = { x: 0, y: 0 };

    hero.addEventListener('pointermove', (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (glowFrame) return;

      glowFrame = window.requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        heroGlow.style.setProperty('--glow-x', `${pointer.x - bounds.left}px`);
        heroGlow.style.setProperty('--glow-y', `${pointer.y - bounds.top}px`);
        heroGlow.style.opacity = '.96';
        glowFrame = 0;
      });
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      heroGlow.style.opacity = '.42';
    }, { passive: true });

    document.querySelectorAll('.button, .header-cta').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const bounds = button.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - .5) * 8;
        const y = ((event.clientY - bounds.top) / bounds.height - .5) * 6;
        button.style.setProperty('--mag-x', `${x.toFixed(1)}px`);
        button.style.setProperty('--mag-y', `${y.toFixed(1)}px`);
      }, { passive: true });

      button.addEventListener('pointerleave', () => {
        button.style.setProperty('--mag-x', '0px');
        button.style.setProperty('--mag-y', '0px');
      }, { passive: true });
    });
  }

  let ticking = false;
  const updateScrollEffects = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
    if (heroPhoto) heroPhoto.style.setProperty('--hero-shift', `${Math.min(75, window.scrollY * 0.1)}px`);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollEffects);
      ticking = true;
    }
  }, { passive: true });
  updateScrollEffects();
})();

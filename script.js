(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('[data-reveal]');
  const progress = document.getElementById('progressBar');
  const hero = document.querySelector('.hero');
  const heroGlow = document.querySelector('.hero__glow');
  const heroFrame = document.getElementById('heroFrame');
  const copyEmailButton = document.getElementById('copyEmailButton');
  const copyToast = document.getElementById('copyToast');
  const copyToastMessage = document.getElementById('copyToastMessage');
  const copyToastClose = document.getElementById('copyToastClose');
  let toastTimer = 0;
  let toastExitTimer = 0;

  if (!reducedMotion && heroFrame) {
    let isBlue = false;
    window.setInterval(() => {
      isBlue = !isBlue;
      heroFrame.classList.toggle('is-blue', isBlue);
    }, 5200);
  }

  const clearToastTimers = () => {
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastExitTimer);
    toastTimer = 0;
    toastExitTimer = 0;
  };

  const dismissToast = () => {
    if (!copyToast || copyToast.hidden) return;
    clearToastTimers();
    copyToast.classList.remove('is-visible');
    copyToast.classList.add('is-leaving');
    toastExitTimer = window.setTimeout(() => {
      copyToast.hidden = true;
      copyToast.classList.remove('is-leaving', 'is-error');
      if (document.activeElement === copyToastClose && copyEmailButton) copyEmailButton.focus();
      toastExitTimer = 0;
    }, reducedMotion ? 0 : 280);
  };

  const showToast = (kind) => {
    if (!copyToast || !copyToastMessage) return;
    clearToastTimers();
    copyToastMessage.textContent = kind === 'success'
      ? 'Електронну адресу скопійовано!'
      : 'Не вдалося скопіювати адресу. Спробуй ще раз.';
    copyToast.classList.toggle('is-error', kind === 'error');
    copyToast.classList.remove('is-leaving');
    copyToast.hidden = false;
    copyToast.classList.add('is-visible');
    toastTimer = window.setTimeout(dismissToast, 2500);
  };

  const fallbackCopy = (value) => {
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.setAttribute('aria-hidden', 'true');
    field.style.position = 'fixed';
    field.style.top = '0';
    field.style.left = '-9999px';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    field.setSelectionRange(0, field.value.length);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    field.remove();
    return copied;
  };

  if (copyEmailButton) {
    copyEmailButton.addEventListener('click', async () => {
      const email = 'bocanoleksandr@gmail.com';
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch { copied = false; }
      if (!copied) copied = fallbackCopy(email);
      showToast(copied ? 'success' : 'error');
    });
  }
  if (copyToastClose) copyToastClose.addEventListener('click', dismissToast);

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
  }, { threshold: 0.14, rootMargin: '0px 0px -38px 0px' });

  revealItems.forEach((item) => observer.observe(item));

  const finePointer = window.matchMedia('(pointer:fine)').matches;
  if (finePointer && hero && heroGlow) {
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

    hero.addEventListener('pointerleave', () => { heroGlow.style.opacity = '.42'; }, { passive: true });

    document.querySelectorAll('.button, .header-link').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        const bounds = element.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - .5) * 8;
        const y = ((event.clientY - bounds.top) / bounds.height - .5) * 6;
        element.style.setProperty('--mag-x', `${x.toFixed(1)}px`);
        element.style.setProperty('--mag-y', `${y.toFixed(1)}px`);
      }, { passive: true });

      element.addEventListener('pointerleave', () => {
        element.style.setProperty('--mag-x', '0px');
        element.style.setProperty('--mag-y', '0px');
      }, { passive: true });
    });
  }

  let ticking = false;
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (progress) progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  updateProgress();
})();

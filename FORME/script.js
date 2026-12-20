(() => {
  const modelUid = '97947fc2a58b4e8b8ffa95e827a792e6';
  const iframe = document.getElementById('porscheViewer');
  const status = document.getElementById('modelStatus');
  const progressBar = document.getElementById('progressBar');
  const hero = document.querySelector('.hero');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = themeToggle && themeToggle.querySelector('.theme-toggle__icon');
  const themeLabel = themeToggle && themeToggle.querySelector('.theme-toggle__label');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const setTheme = (theme, save = true) => {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    if (themeMeta) themeMeta.setAttribute('content', isDark ? '#101211' : '#f3f2ef');
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
    }
    if (themeIcon) themeIcon.textContent = isDark ? '☼' : '◐';
    if (themeLabel) themeLabel.textContent = isDark ? 'Світла тема' : 'Темна тема';
    if (save) {
      try { localStorage.setItem('forme-theme', isDark ? 'dark' : 'light'); } catch {}
    }
  };
  setTheme(document.documentElement.dataset.theme || 'light', false);
  if (themeToggle) themeToggle.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  const inquiryDialog = document.getElementById('inquiryDialog');
  const inquiryOpen = document.getElementById('inquiryOpen');
  const inquiryClose = document.getElementById('inquiryClose');
  const inquiryBack = document.getElementById('inquiryBack');
  const inquiryOptions = inquiryDialog && inquiryDialog.querySelector('.inquiry-dialog__options');
  const inquiryDetails = document.getElementById('inquiryDetails');
  const serviceCatalog = [
    {
      category: '01 / КУЗОВ · КОРЕКЦІЯ',
      title: 'Корекція лаку',
      description: 'Одноетапне полірування, щоб повернути кузову чисте відбиття та зменшити легкі сліди використання.',
      includes: ['Делікатна підготовка кузова', 'Тест ділянки й корекція лаку', 'Фінішний захисний шар'],
      priceUah: 9900,
      priceUsd: 220
    },
    {
      category: '02 / КУЗОВ · ЗАХИСТ',
      title: 'Керамічний захист',
      description: 'Підготовка поверхні й нанесення керамічного покриття для гладкого фінішу та простішого догляду.',
      includes: ['Очищення та підготовка лаку', 'Знежирення поверхні', 'Нанесення захисного покриття'],
      priceUah: 18000,
      priceUsd: 400
    },
    {
      category: '03 / САЛОН · ЧИСТОТА',
      title: 'Детейлінг салону',
      description: 'Глибоке очищення основних матеріалів салону з делікатним підходом до шкіри й текстилю.',
      includes: ['Очищення сидінь і поверхонь', 'Догляд за шкірою та пластиком', 'Фінальне прибирання й ароматизація'],
      priceUah: 6500,
      priceUsd: 145
    }
  ];
  const resetInquiry = () => {
    if (!inquiryOptions || !inquiryDetails) return;
    inquiryOptions.hidden = false;
    inquiryDetails.hidden = true;
    document.getElementById('inquiryTitle').innerHTML = 'Оберіть<br>послугу.';
    document.getElementById('inquiryIntro').textContent = 'Оберіть напрям — покажу деталі й орієнтовну вартість.';
  };
  const showServiceDetails = (index) => {
    const item = serviceCatalog[index - 1];
    if (!item || !inquiryDialog || !inquiryOptions || !inquiryDetails) return;
    inquiryOptions.hidden = true;
    inquiryDetails.hidden = false;
    document.getElementById('inquiryTitle').textContent = item.title;
    document.getElementById('inquiryIntro').textContent = item.description;
    document.getElementById('inquiryCategory').textContent = item.category;
    document.getElementById('inquiryServiceTitle').textContent = 'Що входить';
    document.getElementById('inquiryServiceDescription').textContent = item.description;
    const list = document.getElementById('inquiryServiceIncludes');
    list.replaceChildren(...item.includes.map((text) => {
      const row = document.createElement('li');
      row.textContent = text;
      return row;
    }));
    document.getElementById('inquiryPriceUah').textContent = 'від ' + new Intl.NumberFormat('uk-UA').format(item.priceUah) + ' ₴';
    document.getElementById('inquiryPriceUsd').textContent = '≈ $' + item.priceUsd;
  };
  if (inquiryDialog) {
    resetInquiry();
    if (inquiryOpen) inquiryOpen.addEventListener('click', () => {
      resetInquiry();
      inquiryDialog.showModal();
    });
    if (inquiryClose) inquiryClose.addEventListener('click', () => inquiryDialog.close());
    if (inquiryBack) inquiryBack.addEventListener('click', resetInquiry);
    inquiryDialog.addEventListener('click', (event) => {
      if (event.target === inquiryDialog) inquiryDialog.close();
    });
    inquiryDialog.querySelectorAll('[data-service-index]').forEach((choice) => {
      choice.addEventListener('click', () => showServiceDetails(Number(choice.dataset.serviceIndex)));
    });
    document.querySelectorAll('[data-open-service]').forEach((button) => {
      button.addEventListener('click', () => {
        resetInquiry();
        inquiryDialog.showModal();
        showServiceDetails(Number(button.dataset.openService));
      });
    });
  }
  document.documentElement.classList.add('js-ready');
  const revealItems = document.querySelectorAll('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -28px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  }
  let viewerApi = null;
  let cameraPath = null;
  let lastCameraUpdate = 0;
  let cameraFrame = 0;

  const setStatus = (message) => {
    if (status) status.textContent = message;
  };

  if (iframe && window.Sketchfab) {
    const client = new Sketchfab(iframe);
    client.init(modelUid, {
      autostart: 1,
      preload: 1,
      transparent: 1,
      camera: 0,
      ui_controls: 0,
      ui_general_controls: 0,
      ui_infos: 0,
      ui_watermark: 1,
      ui_stop: 0,
      ui_hint: 0,
      ui_settings: 0,
      ui_help: 0,
      ui_inspector: 0,
      ui_vr: 0,
      ui_ar: 0,
      ui_fullscreen: 0,
      ui_annotations: 0,
      ui_animations: 0,
      dnt: 1,
      success: (api) => {
        viewerApi = api;
        api.start();
        api.addEventListener('viewerready', () => {
          if (status) status.classList.add('is-hidden');
          api.setUserInteraction(false);
          api.getCameraLookAt((error, camera) => {
            if (error || !camera) return;
            const target = camera.target;
            const dx = camera.position[0] - target[0];
            const dy = camera.position[1] - target[1];
            const dz = camera.position[2] - target[2];
            const radius = Math.max(Math.sqrt(dx * dx + dz * dz), .1);
            // The default Sketchfab camera looks at the nose. Its dominant
            // horizontal component identifies the car's forward axis; use the
            // other component to keep the camera on the driver's side.
            const frontAxis = Math.abs(dx) >= Math.abs(dz) ? 'x' : 'z';
            const forwardComponent = frontAxis === 'x' ? dx : dz;
            const sideComponent = frontAxis === 'x' ? dz : dx;
            const forwardSign = Math.sign(forwardComponent) || 1;
            const sideSign = Math.sign(sideComponent) || -1;
            // Begin close to a rear view, with enough driver's side visible to
            // read the door and rear quarter. The scroll ends at a clean side view.
            const rearAngle = 22 * Math.PI / 180;
            const rearBackOffset = Math.cos(rearAngle) * radius;
            const rearSideOffset = Math.sin(rearAngle) * radius;
            const startX = frontAxis === 'x' ? -forwardSign * rearBackOffset : sideSign * rearSideOffset;
            const startZ = frontAxis === 'x' ? sideSign * rearSideOffset : -forwardSign * rearBackOffset;
            const endX = frontAxis === 'x' ? 0 : sideSign * radius;
            const endZ = frontAxis === 'x' ? sideSign * radius : 0;
            const startAngle = Math.atan2(startX, startZ);
            const endAngle = Math.atan2(endX, endZ);
            let angleDelta = endAngle - startAngle;
            if (angleDelta > Math.PI) angleDelta -= Math.PI * 2;
            if (angleDelta < -Math.PI) angleDelta += Math.PI * 2;
            cameraPath = { target, radius, dy, startAngle, angleDelta };
            const rearPosition = [
              target[0] + Math.sin(startAngle) * radius,
              target[1] + dy,
              target[2] + Math.cos(startAngle) * radius
            ];
            api.setCameraLookAt(rearPosition, target, .55);
            updateCameraFromScroll();
          });
        });
      },
      error: () => setStatus('3D-модель не завантажилась · перевір інтернет-з’єднання')
    });
  } else {
    setStatus('Для 3D-моделі потрібне підключення до інтернету');
  }

  function updateCameraFromScroll() {
    cameraFrame = 0;
    if (!viewerApi || !cameraPath) return;
    const scrollSpan = Math.max((hero ? hero.offsetHeight : window.innerHeight) * .82, 1);
    const scrollAmount = hero ? Math.max(0, -hero.getBoundingClientRect().top) : window.scrollY;
    const rawTurn = Math.min(1, scrollAmount / scrollSpan);
    if (hero) hero.classList.toggle('is-headlights-visible', rawTurn > .48);
    if (reducedMotion) return;
    const now = performance.now();
    if (now - lastCameraUpdate < 32) return;
    lastCameraUpdate = now;

    const easedTurn = 1 - Math.pow(1 - rawTurn, 2.7);
    const angle = cameraPath.startAngle + cameraPath.angleDelta * easedTurn;
    const target = cameraPath.target;
    const nextPosition = [
      target[0] + Math.sin(angle) * cameraPath.radius,
      target[1] + cameraPath.dy,
      target[2] + Math.cos(angle) * cameraPath.radius
    ];
    viewerApi.setCameraLookAt(nextPosition, target, .08);
  }

  window.addEventListener('scroll', () => {
    if (!cameraFrame) cameraFrame = window.requestAnimationFrame(updateCameraFromScroll);
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (progressBar) progressBar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, ratio)) + ')';
  }, { passive: true });
})();

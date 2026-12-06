(() => {
  document.documentElement.classList.add('js-enabled');
  const birthday = new Date(2026, 11, 8, 0, 0, 0, 0);
  const birthdayEnd = new Date(2026, 11, 9, 0, 0, 0, 0);
  const countdownLabel = document.getElementById('countdownLabel');
  const countdownClock = document.getElementById('countdownClock');
  const countdownUnits = Object.fromEntries([...document.querySelectorAll('[data-unit]')].map((node) => [node.dataset.unit, node]));
  function updateCountdown() {
    const now = new Date();
    if (now >= birthday && now < birthdayEnd) {
      countdownLabel.textContent = 'IT’S YOUR DAY — LET THE CELEBRATION BEGIN';
      countdownClock.setAttribute('aria-label', 'It is Fernandez’s birthday today');
      Object.values(countdownUnits).forEach((node) => { node.textContent = '00'; });
      return;
    }
    if (now >= birthdayEnd) {
      countdownLabel.textContent = 'THE CELEBRATION MAY END. THE GOOD STUFF DOESN’T.';
      countdownClock.setAttribute('aria-label', 'A birthday keepsake for Fernandez');
      Object.values(countdownUnits).forEach((node) => { node.textContent = '✦'; });
      return;
    }
    const remaining = Math.max(0, birthday.getTime() - now.getTime());
    const seconds = Math.floor(remaining / 1000);
    const values = { days: Math.floor(seconds / 86400), hours: Math.floor((seconds % 86400) / 3600), minutes: Math.floor((seconds % 3600) / 60), seconds: seconds % 60 };
    Object.entries(values).forEach(([unit, value]) => { if (countdownUnits[unit]) countdownUnits[unit].textContent = String(value).padStart(2, '0'); });
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
  const scene = document.getElementById('scene');
  const giftModel = document.getElementById('giftModel');
  const openGiftButton = document.getElementById('openGift');
  const openGiftLabel = document.getElementById('openGiftLabel');
  const giftMessage = document.getElementById('giftMessage');
  const wishButton = document.getElementById('wishButton');
  const wishToast = document.getElementById('wishToast');
  let yaw = -29, pitch = -11, dragging = false, moved = false, lastX = 0, lastY = 0, startX = 0, startY = 0, toastTimer = 0;
  function renderGift() { giftModel.style.transform = `translate(-50%, -45%) scale(var(--gift-scale)) rotateX(${pitch}deg) rotateY(${yaw}deg)`; }
  function setGiftOpen(open) {
    scene.classList.toggle('is-open', open);
    openGiftButton.setAttribute('aria-expanded', String(open));
    openGiftLabel.textContent = open ? 'Close the surprise' : 'Open your surprise';
    giftMessage.setAttribute('aria-hidden', String(!open));
    if (open) burstAtElement(scene, 0.5, 0.48, 82);
  }
  openGiftButton.addEventListener('click', () => setGiftOpen(!scene.classList.contains('is-open')));
  scene.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    dragging = true; moved = false; lastX = startX = event.clientX; lastY = startY = event.clientY; scene.classList.add('is-dragging');
    try { scene.setPointerCapture(event.pointerId); } catch (_) {}
  });
  scene.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - lastX, dy = event.clientY - lastY;
    if (Math.abs(event.clientX - startX) + Math.abs(event.clientY - startY) > 5) moved = true;
    yaw += dx * 0.55; pitch = Math.max(-28, Math.min(20, pitch - dy * 0.34)); lastX = event.clientX; lastY = event.clientY; renderGift();
  });
  function endDrag(event) {
    if (!dragging) return;
    dragging = false; scene.classList.remove('is-dragging');
    try { scene.releasePointerCapture(event.pointerId); } catch (_) {}
    if (!moved) { yaw += 8; renderGift(); }
  }
  scene.addEventListener('pointerup', endDrag);
  scene.addEventListener('pointercancel', endDrag);
  scene.addEventListener('lostpointercapture', () => { dragging = false; scene.classList.remove('is-dragging'); });
  function announceWish() {
    wishToast.classList.add('is-visible'); window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => wishToast.classList.remove('is-visible'), 3000);
  }
  wishButton.addEventListener('click', (event) => { burstAtPoint(event.clientX, event.clientY, 74); announceWish(); });
  const storyGrid = document.getElementById('storyGrid');
  const storyStage = document.getElementById('storyStage');
  const storyStageNumber = document.getElementById('storyStageNumber');
  const storyStageLabel = document.getElementById('storyStageLabel');
  const storyProgressFill = document.getElementById('storyProgressFill');
  const storyChapters = [...document.querySelectorAll('.story-chapter')];
  function activateChapter(chapter) {
    if (!chapter || !storyStage) return;
    const chapterNumber = Number(chapter.dataset.chapter) || 1;
    storyStage.dataset.active = String(chapterNumber);
    if (storyStageNumber) storyStageNumber.textContent = String(chapterNumber).padStart(2, '0');
    if (storyStageLabel) storyStageLabel.textContent = chapter.dataset.stageLabel || `CHAPTER ${chapterNumber}`;
    storyChapters.forEach((item) => { item.classList.toggle('is-active', item === chapter); if (item === chapter) item.classList.add('is-visible'); });
  }
  if ('IntersectionObserver' in window && storyChapters.length) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.12 });
    const chapterObserver = new IntersectionObserver((entries) => {
      const candidates = entries.filter((entry) => entry.isIntersecting);
      if (!candidates.length) return;
      candidates.sort((a, b) => b.intersectionRatio - a.intersectionRatio); activateChapter(candidates[0].target);
    }, { rootMargin: '-38% 0px -38% 0px', threshold: 0.01 });
    storyChapters.forEach((chapter) => { revealObserver.observe(chapter); chapterObserver.observe(chapter); });
  } else storyChapters.forEach((chapter) => chapter.classList.add('is-visible'));
  let storyScrollScheduled = false;
  function updateStoryProgress() {
    if (!storyGrid) return;
    const bounds = storyGrid.getBoundingClientRect();
    const scrollable = Math.max(1, storyGrid.offsetHeight - window.innerHeight);
    const travelled = Math.min(scrollable, Math.max(0, -bounds.top));
    const progress = travelled / scrollable;
    if (storyProgressFill) storyProgressFill.style.transform = `scaleX(${progress})`;
    if (storyStage) storyStage.style.setProperty('--story-drift', `${Math.sin(progress * Math.PI) * 10}px`);
  }
  window.addEventListener('scroll', () => {
    if (storyScrollScheduled) return;
    storyScrollScheduled = true;
    window.requestAnimationFrame(() => { updateStoryProgress(); storyScrollScheduled = false; });
  }, { passive: true });
  window.addEventListener('resize', updateStoryProgress, { passive: true });
  updateStoryProgress();
  const canvas = document.getElementById('stardust');
  const ctx = canvas.getContext('2d', { alpha: true });
  const stars = [], particles = [];
  const colors = ['#f4d9a5', '#e9c18c', '#c7a8ca', '#f2e9d9', '#f0a87f'];
  let width = 0, height = 0, dpr = 1, pointerX = 0, pointerY = 0, frame = 0;
  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(115, Math.max(58, Math.floor((width * height) / 11500)));
    stars.length = 0;
    for (let i = 0; i < count; i += 1) stars.push({ x: Math.random() * width, y: Math.random() * height, radius: Math.random() * 1.25 + 0.25, phase: Math.random() * Math.PI * 2, speed: Math.random() * 0.0009 + 0.00025, drift: Math.random() * 0.12 + 0.025, depth: Math.random() * 0.9 + 0.1 });
  }
  function burstAtPoint(clientX, clientY, amount) {
    const x = Number.isFinite(clientX) ? clientX : width * 0.5, y = Number.isFinite(clientY) ? clientY : height * 0.5;
    for (let i = 0; i < amount; i += 1) {
      const angle = (Math.PI * 2 * i / amount) + (Math.random() - 0.5) * 0.22, speed = Math.random() * 3.8 + 1.2;
      particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - Math.random() * 1.8, gravity: Math.random() * 0.055 + 0.025, size: Math.random() * 4 + 1.5, life: 1, decay: Math.random() * 0.009 + 0.006, rotation: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 0.16, color: colors[Math.floor(Math.random() * colors.length)], shape: Math.random() > 0.55 ? 'rect' : 'circle' });
    }
  }
  function burstAtElement(element, xRatio, yRatio, amount) {
    const rect = element.getBoundingClientRect(); burstAtPoint(rect.left + rect.width * xRatio, rect.top + rect.height * yRatio, amount);
  }
  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    for (const star of stars) {
      const twinkle = 0.28 + ((Math.sin(now * star.speed + star.phase) + 1) * 0.32);
      const parallaxX = (pointerX - width / 2) * star.depth * 0.008, parallaxY = (pointerY - height / 2) * star.depth * 0.008;
      const x = (star.x + parallaxX + now * star.drift * 0.002) % width, y = (star.y + parallaxY + height) % height;
      ctx.beginPath(); ctx.fillStyle = `rgba(238, 216, 183, ${twinkle})`; ctx.arc(x, y, star.radius, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i]; p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.vx *= 0.993; p.rotation += p.spin; p.life -= p.decay;
      if (p.life <= 0 || p.y > height + 24) { particles.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
      if (p.shape === 'rect') ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
      else { ctx.beginPath(); ctx.arc(0, 0, p.size * 0.7, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    frame = window.requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('pointermove', (event) => { pointerX = event.clientX; pointerY = event.clientY; }, { passive: true });
  resizeCanvas(); frame = window.requestAnimationFrame(draw);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.cancelAnimationFrame(frame);
    else frame = window.requestAnimationFrame(draw);
  });
})();
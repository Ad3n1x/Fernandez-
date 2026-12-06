(() => {
  document.documentElement.classList.add('js-enabled');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     countdown — with a tick flash whenever a digit changes
  ---------------------------------------------------------- */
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
    Object.entries(values).forEach(([unit, value]) => {
      const node = countdownUnits[unit];
      if (!node) return;
      const next = String(value).padStart(2, '0');
      if (node.textContent !== next) {
        node.textContent = next;
        node.classList.remove('is-tick');
        void node.offsetWidth;
        node.classList.add('is-tick');
      }
    });
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  /* ----------------------------------------------------------
     split titles into masked words
  ---------------------------------------------------------- */
  function splitWords(root) {
    let index = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const word = document.createElement('span');
            word.className = 'word';
            const inner = document.createElement('span');
            inner.className = 'word-inner';
            inner.textContent = part;
            inner.style.setProperty('--wd', `${(index * 0.06).toFixed(2)}s`);
            index += 1;
            word.appendChild(inner);
            frag.appendChild(word);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(root);
  }
  document.querySelectorAll('[data-split]').forEach(splitWords);

  /* ----------------------------------------------------------
     stage messenger — a message at each stage of the page
  ---------------------------------------------------------- */
  const messenger = document.getElementById('stageMessenger');
  const messengerIndex = document.getElementById('messengerIndex');
  const messengerName = document.getElementById('messengerName');
  const messengerText = document.getElementById('messengerText');
  let messengerTimer = 0;
  let lastMessengerId = '';
  function showMessenger(id, label, name, message) {
    if (!messenger || id === lastMessengerId) return;
    lastMessengerId = id;
    messengerIndex.textContent = label;
    messengerName.textContent = name;
    messengerText.textContent = message;
    messenger.classList.remove('is-visible');
    void messenger.offsetWidth;
    messenger.classList.add('is-visible');
    window.clearTimeout(messengerTimer);
    messengerTimer = window.setTimeout(() => {
      messenger.classList.remove('is-visible');
    }, 4600);
  }
  function startStageObserver() {
    const stageElements = [...document.querySelectorAll('[data-stage]')];
    if (!stageElements.length) return;
    if (!('IntersectionObserver' in window)) {
      const first = stageElements[0];
      showMessenger(first.dataset.stage, `STAGE ${String(first.dataset.stage).padStart(2, '0')}`, first.dataset.stageName, first.dataset.message);
      return;
    }
    const ratios = new Map();
    const pick = () => {
      let best = null;
      let bestRatio = 0;
      ratios.forEach((ratio, el) => { if (ratio > bestRatio) { bestRatio = ratio; best = el; } });
      if (!best || bestRatio <= 0) return;
      const stage = best.dataset.stage;
      showMessenger(`stage-${stage}`, `STAGE ${String(stage).padStart(2, '0')}`, best.dataset.stageName || '', best.dataset.message || '');
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) ratios.set(entry.target, entry.intersectionRatio);
        else ratios.delete(entry.target);
      });
      pick();
    }, { threshold: [0, 0.15, 0.3, 0.45, 0.6] });
    stageElements.forEach((el) => observer.observe(el));
  }

  /* ----------------------------------------------------------
     reveals — started once the loader lifts
  ---------------------------------------------------------- */
  function startReveals() {
    const chapterSplits = new Set([...document.querySelectorAll('.story-chapter [data-split]')]);
    const targets = [...document.querySelectorAll('[data-reveal],[data-split]')].filter((el) => !chapterSplits.has(el));
    const groups = new Map();
    targets.forEach((el) => {
      const scope = el.closest('section, footer, header') || document.body;
      const arr = groups.get(scope) || [];
      arr.push(el);
      groups.set(scope, arr);
    });
    groups.forEach((arr) => arr.forEach((el, i) => el.style.setProperty('--rd', `${(i * 0.09).toFixed(2)}s`)));
    if (!('IntersectionObserver' in window)) { targets.forEach((el) => el.classList.add('is-revealed')); startStageObserver(); return; }
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -5% 0px' });
    targets.forEach((el) => observer.observe(el));
    startStageObserver();
  }

  /* ----------------------------------------------------------
     loader — the opening stage, with its own messages
  ---------------------------------------------------------- */
  const loader = document.getElementById('loader');
  const loaderFill = document.getElementById('loaderFill');
  const loaderStatus = document.getElementById('loaderStatus');
  const loaderCount = document.getElementById('loaderCount');
  const loaderMessages = ['SETTING THE SCENE', 'POLISHING THE STARS', 'FOLDING THE WISHES', 'LIGHTING THE CANDLES', 'WAKING THE CONFETTI'];
  let loaderFinished = false;
  let loaderProgress = 0;
  let loaderMessageIndex = 0;
  function swapLoaderStatus() {
    loaderMessageIndex = (loaderMessageIndex + 1) % loaderMessages.length;
    if (!loaderStatus) return;
    loaderStatus.classList.remove('is-swap');
    void loaderStatus.offsetWidth;
    loaderStatus.textContent = loaderMessages[loaderMessageIndex];
    loaderStatus.classList.add('is-swap');
  }
  function finishLoader() {
    if (loaderFinished) return;
    loaderFinished = true;
    if (loaderFill) loaderFill.style.width = '100%';
    if (loaderCount) loaderCount.textContent = '100%';
    if (loaderStatus) loaderStatus.textContent = 'READY FOR YOU';
    document.body.classList.add('is-loaded');
    if (loader) {
      loader.classList.add('is-done');
      window.setTimeout(() => { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 1400);
    }
    startReveals();
  }
  if (reducedMotion || !loader) {
    finishLoader();
  } else {
    const progressTimer = window.setInterval(() => {
      loaderProgress = Math.min(100, loaderProgress + Math.random() * 17 + 8);
      if (loaderFill) loaderFill.style.width = `${Math.round(loaderProgress)}%`;
      if (loaderCount) loaderCount.textContent = `${Math.round(loaderProgress)}%`;
      if (loaderProgress >= 100) {
        window.clearInterval(progressTimer);
        window.setTimeout(finishLoader, 480);
      }
    }, 240);
    const statusTimer = window.setInterval(swapLoaderStatus, 620);
    window.setTimeout(() => { window.clearInterval(statusTimer); }, 3400);
    window.setTimeout(finishLoader, 4200);
  }

  /* ----------------------------------------------------------
     gift scene
  ---------------------------------------------------------- */
  const scene = document.getElementById('scene');
  const giftModel = document.getElementById('giftModel');
  const openGiftButton = document.getElementById('openGift');
  const openGiftLabel = document.getElementById('openGiftLabel');
  const giftMessage = document.getElementById('giftMessage');
  const wishButton = document.getElementById('wishButton');
  const wishToast = document.getElementById('wishToast');
  let yaw = -29, pitch = -11, dragging = false, moved = false, lastX = 0, lastY = 0, startX = 0, startY = 0, toastTimer = 0;
  function renderGift() { giftModel.style.transform = `translate(-50%, -45%) scale(var(--gift-scale)) rotateX(${pitch}deg) rotateY(${yaw}deg)`; }
  const giftCards = [...document.querySelectorAll('.gift-card')];
  let activeCard = 0;
  let dealTimer = 0;
  function renderCards() {
    giftCards.forEach((card, i) => {
      card.classList.toggle('is-front', i === activeCard);
      card.classList.toggle('is-queued', i > activeCard);
      card.classList.toggle('is-dealt', i < activeCard);
      card.style.setProperty('--d', String(Math.max(1, i - activeCard)));
      if (i === activeCard) card.removeAttribute('inert');
      else card.setAttribute('inert', '');
    });
  }
  giftCards.forEach((card) => {
    const next = card.querySelector('.card-next');
    if (!next) return;
    next.addEventListener('click', () => {
      if (!scene.classList.contains('is-open')) return;
      activeCard = activeCard < giftCards.length - 1 ? activeCard + 1 : 0;
      renderCards();
    });
  });
  renderCards();
  function setGiftOpen(open) {
    scene.classList.toggle('is-open', open);
    openGiftButton.setAttribute('aria-expanded', String(open));
    openGiftLabel.textContent = open ? 'Close the surprise' : 'Open your surprise';
    giftMessage.setAttribute('aria-hidden', String(!open));
    if (open) {
      activeCard = 0;
      renderCards();
      giftMessage.classList.add('is-dealing');
      window.clearTimeout(dealTimer);
      dealTimer = window.setTimeout(() => giftMessage.classList.remove('is-dealing'), 1800);
      const rect = scene.getBoundingClientRect();
      burstAtElement(scene, 0.5, 0.5, 150);
      window.setTimeout(() => burstAtElement(scene, 0.5, 0.4, 85), 300);
      window.setTimeout(() => {
        burstAtPoint(rect.left + rect.width * 0.16, rect.top + rect.height * 0.14, 55);
        burstAtPoint(rect.left + rect.width * 0.84, rect.top + rect.height * 0.14, 55);
      }, 620);
    } else {
      window.clearTimeout(dealTimer);
      giftMessage.classList.remove('is-dealing');
      activeCard = 0;
      renderCards();
    }
  }
  openGiftButton.addEventListener('click', () => setGiftOpen(!scene.classList.contains('is-open')));
  scene.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    dragging = true; moved = false; lastX = startX = event.clientX; lastY = startY = event.clientY; scene.classList.add('is-dragging');
    try { scene.setPointerCapture(event.pointerId); } catch (_) {}
  });
  scene.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse' && !dragging) {
      const rect = scene.getBoundingClientRect();
      scene.style.setProperty('--px', ((event.clientX - rect.left) / rect.width - 0.5).toFixed(3));
      scene.style.setProperty('--py', ((event.clientY - rect.top) / rect.height - 0.5).toFixed(3));
    }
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
  scene.addEventListener('pointerleave', () => {
    scene.style.setProperty('--px', 0);
    scene.style.setProperty('--py', 0);
  });

  /* ----------------------------------------------------------
     wish — with a running wish counter
  ---------------------------------------------------------- */
  let wishCount = 0;
  function announceWish() {
    wishCount += 1;
    wishToast.textContent = wishCount === 1
      ? 'A wish, sent straight to the universe. ✦'
      : `Wish №${wishCount} sent straight to the universe. ✦`;
    wishToast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => wishToast.classList.remove('is-visible'), 3200);
  }
  wishButton.addEventListener('click', (event) => { burstAtPoint(event.clientX, event.clientY, 88); announceWish(); });

  /* ----------------------------------------------------------
     story — stage label, stage message, number roll
  ---------------------------------------------------------- */
  const storyGrid = document.getElementById('storyGrid');
  const storyStage = document.getElementById('storyStage');
  const storyStageNumber = document.getElementById('storyStageNumber');
  const storyStageLabel = document.getElementById('storyStageLabel');
  const storyProgressFill = document.getElementById('storyProgressFill');
  const stageMessage = document.getElementById('stageMessage');
  const storyChapters = [...document.querySelectorAll('.story-chapter')];
  function activateChapter(chapter) {
    if (!chapter || !storyStage) return;
    const chapterNumber = Number(chapter.dataset.chapter) || 1;
    const previous = storyStage.dataset.active;
    storyStage.dataset.active = String(chapterNumber);
    if (storyStageNumber && previous !== String(chapterNumber)) {
      storyStageNumber.textContent = String(chapterNumber).padStart(2, '0');
      storyStageNumber.classList.remove('is-roll');
      void storyStageNumber.offsetWidth;
      storyStageNumber.classList.add('is-roll');
    }
    if (storyStageLabel) storyStageLabel.textContent = chapter.dataset.stageLabel || `CHAPTER ${chapterNumber}`;
    if (stageMessage && chapter.dataset.stageMessage) {
      stageMessage.classList.remove('is-swap');
      void stageMessage.offsetWidth;
      stageMessage.textContent = chapter.dataset.stageMessage;
      stageMessage.classList.add('is-shown', 'is-swap');
    }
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
  } else {
    storyChapters.forEach((chapter) => chapter.classList.add('is-visible'));
    if (stageMessage) stageMessage.classList.add('is-shown');
  }

  /* ----------------------------------------------------------
     story scroll progress + hero parallax
  ---------------------------------------------------------- */
  const scrollProgress = document.getElementById('scrollProgress');
  const heroVisual = document.querySelector('.hero-visual');
  let storyScrollScheduled = false;
  function updateStoryProgress() {
    if (storyGrid) {
      const bounds = storyGrid.getBoundingClientRect();
      const scrollable = Math.max(1, storyGrid.offsetHeight - window.innerHeight);
      const travelled = Math.min(scrollable, Math.max(0, -bounds.top));
      const progress = travelled / scrollable;
      if (storyProgressFill) storyProgressFill.style.transform = `scaleX(${progress})`;
      if (storyStage) storyStage.style.setProperty('--story-drift', `${Math.sin(progress * Math.PI) * 10}px`);
    }
    if (scrollProgress) {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      scrollProgress.style.transform = `scaleX(${Math.min(1, doc.scrollTop / max)})`;
    }
    if (heroVisual && !reducedMotion) {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.3) heroVisual.style.transform = `translateY(${(y * 0.07).toFixed(1)}px)`;
    }
  }
  window.addEventListener('scroll', () => {
    if (storyScrollScheduled) return;
    storyScrollScheduled = true;
    window.requestAnimationFrame(() => { updateStoryProgress(); storyScrollScheduled = false; });
  }, { passive: true });
  window.addEventListener('resize', updateStoryProgress, { passive: true });
  updateStoryProgress();

  /* ----------------------------------------------------------
     candle easter egg — blow it out for a message
  ---------------------------------------------------------- */
  const birthdayCake = document.getElementById('birthdayCake');
  if (birthdayCake && storyStage) {
    birthdayCake.addEventListener('click', () => {
      const blown = storyStage.classList.toggle('is-blown');
      if (blown) {
        showMessenger('candle-out', 'NOTE', 'THE CANDLE', 'Wish granted — the candle already knows. ✦');
      } else {
        showMessenger('candle-lit', 'NOTE', 'THE CANDLE', 'Lit again. Take all the time you need.');
        burstAtElement(birthdayCake, 0.5, 0.16, 30);
      }
    });
  }

  /* ----------------------------------------------------------
     stardust canvas — stars, confetti, spark shapes, cursor
  ---------------------------------------------------------- */
  const canvas = document.getElementById('stardust');
  const ctx = canvas.getContext('2d', { alpha: true });
  const cursorGlow = document.getElementById('cursorGlow');
  const stars = [], particles = [];
  const colors = ['#f4d9a5', '#e9c18c', '#c7a8ca', '#f2e9d9', '#f0a87f'];
  let width = 0, height = 0, dpr = 1, pointerX = 0, pointerY = 0, frame = 0;
  let cursorX = -100, cursorY = -100, cursorTargetX = -100, cursorTargetY = -100;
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
    const shapes = ['rect', 'circle', 'spark'];
    for (let i = 0; i < amount; i += 1) {
      const angle = (Math.PI * 2 * i / amount) + (Math.random() - 0.5) * 0.22, speed = Math.random() * 3.8 + 1.2;
      particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - Math.random() * 1.8, gravity: Math.random() * 0.055 + 0.025, size: Math.random() * 4 + 1.5, life: 1, decay: Math.random() * 0.009 + 0.006, rotation: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 0.16, color: colors[Math.floor(Math.random() * colors.length)], shape: shapes[Math.floor(Math.random() * shapes.length)] });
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
      else if (p.shape === 'spark') {
        const s = p.size * 1.5;
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.42, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.42, 0); ctx.closePath(); ctx.fill();
      } else { ctx.beginPath(); ctx.arc(0, 0, p.size * 0.7, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (cursorGlow && !reducedMotion) {
      cursorX += (cursorTargetX - cursorX) * 0.16;
      cursorY += (cursorTargetY - cursorY) * 0.16;
      cursorGlow.style.transform = `translate3d(${cursorX.toFixed(1)}px, ${cursorY.toFixed(1)}px, 0)`;
    }
    frame = window.requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('pointermove', (event) => {
    pointerX = event.clientX; pointerY = event.clientY;
    cursorTargetX = event.clientX; cursorTargetY = event.clientY;
    if (event.pointerType === 'mouse' && !document.body.classList.contains('has-cursor')) document.body.classList.add('has-cursor');
  }, { passive: true });
  document.addEventListener('pointerover', (event) => {
    if (!cursorGlow || !(event.target instanceof Element)) return;
    const hot = event.target.closest('a, button, .scene, .birthday-cake');
    cursorGlow.classList.toggle('is-hot', Boolean(hot));
  }, { passive: true });
  resizeCanvas(); frame = window.requestAnimationFrame(draw);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.cancelAnimationFrame(frame);
    else frame = window.requestAnimationFrame(draw);
  });

  /* ----------------------------------------------------------
     magnetic buttons
  ---------------------------------------------------------- */
  if (!reducedMotion && window.matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.primary-button, .wish-button').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.2;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.32;
        button.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }
})();

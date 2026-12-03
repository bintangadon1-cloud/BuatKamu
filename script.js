(() => {
  const envelopeStage = document.getElementById('envelope-stage');
  const flowerStage = document.getElementById('flower-stage');
  const flowerLayer = document.getElementById('flowerLayer');
  const photoWall = document.getElementById('photo-wall');
  const scrollHint = document.getElementById('scrollHint');
  const loadingScreen = document.getElementById('loadingScreen');
  const loveTab = document.getElementById('loveTab');
  const loveModal = document.getElementById('loveModal');
  const loveModalClose = document.getElementById('loveModalClose');
  const loveYes = document.getElementById('loveYes');
  const loveNo = document.getElementById('loveNo');
  const loveAnswer = document.getElementById('loveAnswer');
  const loveAnswerYes = document.getElementById('loveAnswerYes');
  const loveAnswerNo = document.getElementById('loveAnswerNo');
  const bgSong = document.getElementById('bgSong');
  const openEnvelope = document.getElementById('openEnvelope');
  const musicToggle = document.getElementById('musicToggle');
  const canvas = document.getElementById('particles');

  const OPEN_MS = 900;
  const FLOWER_MS = 4200;
  const LOADING_MS = 2600;

  let transitionStarted = false;
  let opened = false;
  let flowScrollRaf = 0;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function flowerSvg(color) {
    const accent = color === '#fff8f3' ? '#f7c7d5' : '#fff4f8';
    return `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g fill="${color}">
        <ellipse cx="32" cy="14" rx="10" ry="16"/>
        <ellipse cx="32" cy="50" rx="10" ry="16"/>
        <ellipse cx="14" cy="32" rx="16" ry="10"/>
        <ellipse cx="50" cy="32" rx="16" ry="10"/>
        <ellipse cx="19" cy="19" rx="11" ry="11" transform="rotate(45 19 19)"/>
        <ellipse cx="45" cy="19" rx="11" ry="11" transform="rotate(-45 45 19)"/>
        <ellipse cx="19" cy="45" rx="11" ry="11" transform="rotate(-45 19 45)"/>
        <ellipse cx="45" cy="45" rx="11" ry="11" transform="rotate(45 45 45)"/>
      </g>
      <circle cx="32" cy="32" r="8" fill="${accent}"/>
      <circle cx="32" cy="32" r="4" fill="#f2b6c8"/>
    </svg>`;
  }

  function makeFlowers() {
    flowerLayer.replaceChildren();
    const colors = ['#f7a7bd', '#fff8f3', '#f8d7df', '#ffd9e6', '#f4c2d0', '#fff'];
    const count = reduceMotion ? 34 : Math.max(64, Math.min(118, Math.floor(window.innerWidth / 11)));
    for (let i = 0; i < count; i++) {
      const flower = document.createElement('span');
      const size = Math.round(38 + Math.random() * 72);
      const color = colors[Math.floor(Math.random() * colors.length)];
      flower.className = 'flower';
      flower.innerHTML = flowerSvg(color);
      flower.style.setProperty('--x', `${Math.random() * 106 - 3}%`);
      flower.style.setProperty('--y', `${Math.random() * 112 - 6}%`);
      flower.style.setProperty('--size', `${size}px`);
      flower.style.setProperty('--r', `${Math.round(Math.random() * 90 - 45)}deg`);
      flower.style.setProperty('--delay', `${(Math.random() * 1.8 + i * 0.012).toFixed(3)}s`);
      flower.style.setProperty('--float-time', `${(4.8 + Math.random() * 3.8).toFixed(2)}s`);
      flowerLayer.appendChild(flower);
    }
  }

  function startFlowScroll() {
    const photoItems = Array.from(document.querySelectorAll('.photo-item'));
    const wallItems = Array.from(document.querySelectorAll('.wall-item'));
    if (!photoItems.length) return;

    photoItems.forEach((item, index) => {
      item.style.animation = 'none';
      item.style.transitionProperty = 'opacity';
      item.dataset.depth = (0.05 + (index % 3) * 0.045).toFixed(3);
      item.style.transform = 'translate(0px, 0px) rotate(0deg)';
    });

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        });
      }, { root: photoWall, threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
      wallItems.forEach((item) => revealObserver.observe(item));
    } else {
      wallItems.forEach((item) => item.classList.add('in-view'));
    }

    if (scrollHint) {
      scrollHint.classList.remove('hidden');
      const hideHint = () => {
        if (photoWall.scrollTop > 32) {
          scrollHint.classList.add('hidden');
          photoWall.removeEventListener('scroll', hideHint);
        }
      };
      photoWall.addEventListener('scroll', hideHint, { passive: true });
    }

    const startedAt = performance.now();
    let smoothScroll = photoWall.scrollTop;

    function frame(now) {
      const elapsed = (now - startedAt) / 1000;
      smoothScroll += (photoWall.scrollTop - smoothScroll) * 0.09;

      photoItems.forEach((item, index) => {
        const speed = 0.42 + (index % 3) * 0.055;
        const phase = elapsed * speed + index * 0.86;
        const x = Math.sin(phase) * (7 + index % 2 * 3);
        const y = Math.cos(phase * 0.82) * (9 + index % 3 * 2);
        const rotate = Math.sin(phase * 0.64) * 0.55;
        const depth = reduceMotion ? 0 : Number(item.dataset.depth) * (0.75 + index * 0.09);
        const parallax = smoothScroll * depth;
        item.style.transform = `translate(${x.toFixed(2)}px, ${(y + parallax).toFixed(2)}px) rotate(${rotate.toFixed(3)}deg)`;
      });

      flowScrollRaf = window.requestAnimationFrame(frame);
    }

    window.cancelAnimationFrame(flowScrollRaf);
    flowScrollRaf = window.requestAnimationFrame(frame);
  }

  function startRomanceTransition() {
    if (transitionStarted) return;
    transitionStarted = true;

    flowerLayer.classList.add('fade-out');
    loadingScreen.classList.add('show');

    window.setTimeout(() => {
      envelopeStage.classList.remove('active');
      envelopeStage.setAttribute('inert', '');
      flowerStage.classList.remove('active');
      flowerStage.setAttribute('inert', '');
      photoWall.classList.add('active');
      photoWall.removeAttribute('inert');
      photoWall.scrollTop = 0;
      document.body.dataset.stage = 'photo-wall';
      startFlowScroll();
    }, LOADING_MS);

    window.setTimeout(() => {
      loadingScreen.classList.remove('show');
    }, LOADING_MS + 300);
  }

  function onEnvelopeOpen() {
    if (opened) return;
    opened = true;
    openEnvelope.disabled = true;
    openEnvelope.classList.add('open');

    window.setTimeout(() => {
      flowerStage.classList.add('active');
      flowerStage.removeAttribute('inert');
      document.body.dataset.stage = 'flower';
      makeFlowers();
      window.setTimeout(startRomanceTransition, FLOWER_MS);
    }, OPEN_MS);
  }

  openEnvelope.addEventListener('click', onEnvelopeOpen);

  function openLoveModal() {
    loveModal.classList.add('open');
    loveModal.setAttribute('aria-hidden', 'false');
    loveTab.setAttribute('aria-expanded', 'true');
    photoWall.classList.add('modal-open');
    window.setTimeout(() => loveModalClose.focus({ preventScroll: true }), 80);
  }

  function closeLoveModal() {
    loveModal.classList.remove('open');
    loveModal.setAttribute('aria-hidden', 'true');
    loveTab.setAttribute('aria-expanded', 'false');
    photoWall.classList.remove('modal-open');
    loveTab.focus({ preventScroll: true });
  }

  loveTab.addEventListener('click', openLoveModal);
  loveModalClose.addEventListener('click', closeLoveModal);
  loveModal.addEventListener('click', (event) => {
    if (event.target.hasAttribute('data-close')) closeLoveModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && loveModal.classList.contains('open')) closeLoveModal();
  });

  loveYes.addEventListener('click', () => {
    loveAnswer.textContent = loveAnswerYes.textContent.trim();
    loveAnswer.classList.add('show', 'is-happy');
    loveAnswer.classList.remove('is-playful');
    setMusic(true);
    burstHearts();
  });

  loveNo.addEventListener('click', () => {
    loveAnswer.textContent = loveAnswerNo.textContent.trim();
    loveAnswer.classList.add('show', 'is-playful');
    loveAnswer.classList.remove('is-happy');
    loveYes.classList.remove('is-pulse');
    void loveYes.offsetWidth;
    loveYes.classList.add('is-pulse');
    window.setTimeout(() => loveYes.classList.remove('is-pulse'), 1300);
  });

  function burstHearts() {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    for (let i = 0; i < 18; i++) {
      particles.push({
        kind: 'heart',
        x: cx + (Math.random() - 0.5) * 140,
        y: cy + (Math.random() - 0.5) * 90,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -1.2 - Math.random() * 2.2,
        life: 1,
        decay: 0.008 + Math.random() * 0.006,
        size: 6 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.08,
        color: i % 3 === 0 ? '#ffd7e3' : '#f7a7bd'
      });
    }
  }

  const ctx = canvas.getContext('2d');
  let particles = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let raf = 0;

  function resizeParticles() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnParticle(forceHeart = false) {
    const photoStage = document.body.dataset.stage === 'photo-wall';
    const kind = forceHeart || Math.random() < 0.42 ? 'heart' : 'star';
    particles.push({
      kind,
      x: Math.random() * width,
      y: height + 18 + Math.random() * 80,
      vx: (Math.random() - 0.5) * (photoStage ? 0.42 : 0.24),
      vy: -(0.35 + Math.random() * (photoStage ? 1.1 : 0.65)),
      life: 1,
      decay: 0.0028 + Math.random() * 0.0042,
      size: kind === 'heart' ? 4 + Math.random() * 8 : 1.2 + Math.random() * 3.4,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.035,
      color: kind === 'heart' ? (Math.random() < 0.78 ? '#f7a7bd' : '#ffd7e3') : '#fff4f8'
    });
  }

  function drawHeart(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.25);
    ctx.bezierCurveTo(x, y, x - size * 0.5, y, x - size * 0.5, y + size * 0.25);
    ctx.bezierCurveTo(x - size * 0.5, y + size * 0.5, x, y + size * 0.78, x, y + size);
    ctx.bezierCurveTo(x, y + size * 0.78, x + size * 0.5, y + size * 0.5, x + size * 0.5, y + size * 0.25);
    ctx.bezierCurveTo(x + size * 0.5, y, x, y, x, y + size * 0.25);
    ctx.fill();
  }

  function drawStar(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? size : size * 0.28;
      const a = (Math.PI / 4) * i;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, size * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    const photoStage = document.body.dataset.stage === 'photo-wall';
    const maxParticles = reduceMotion ? 34 : photoStage ? 130 : 62;
    const rate = reduceMotion ? 0.018 : photoStage ? 0.16 : 0.075;

    if (particles.length < maxParticles && Math.random() < rate) spawnParticle();

    particles = particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy -= 0.0012;
      p.rot += p.vr;
      p.life -= p.decay;

      if (p.life <= 0) return false;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life) * (p.kind === 'heart' ? 0.82 : 0.72);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.kind === 'heart' ? 12 : 8;

      if (p.kind === 'heart') drawHeart(0, 0, p.size, p.color);
      else drawStar(0, 0, p.size, p.color);

      ctx.restore();
      return true;
    });

    raf = window.requestAnimationFrame(tick);
  }

  resizeParticles();
  for (let i = 0; i < 24; i++) {
    spawnParticle(i % 3 === 0);
    particles[particles.length - 1].y = Math.random() * height;
  }
  window.addEventListener('resize', resizeParticles);
  raf = window.requestAnimationFrame(tick);

  document.addEventListener('pointerdown', (event) => {
    if (document.body.dataset.stage !== 'photo-wall') return;
    const target = event.target;
    if (target && target.closest && target.closest('#musicToggle')) return;
    const x = event.clientX;
    const y = event.clientY;
    for (let i = 0; i < 5; i++) {
      particles.push({
        kind: 'heart',
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -1.1 - Math.random() * 1.4,
        life: 1,
        decay: 0.012 + Math.random() * 0.01,
        size: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.06,
        color: '#f7a7bd'
      });
    }
  });

  let musicOn = false;

  bgSong.volume = 0.55;

  function updateMusicUI(on) {
    musicOn = on;
    musicToggle.setAttribute('aria-pressed', String(on));
    musicToggle.setAttribute('aria-label', on ? 'Stop music' : 'Play music');
    const playLabel = musicToggle.dataset.playLabel || 'Music';
    const stopLabel = musicToggle.dataset.stopLabel || 'Stop';
    musicToggle.querySelector('.music-text').textContent = on ? stopLabel : playLabel;
  }

  function startMusic() {
    const playPromise = bgSong.play();
    if (playPromise && playPromise.catch) playPromise.catch(() => {});
  }

  function stopMusic() {
    bgSong.pause();
  }

  function setMusic(on) {
    updateMusicUI(on);
    if (on) startMusic(); else stopMusic();
  }

  function removeAutoplayStart() {
    document.removeEventListener('pointerdown', onFirstGesture);
    document.removeEventListener('touchstart', onFirstGesture);
    document.removeEventListener('keydown', onFirstGesture);
  }

  function onFirstGesture(event) {
    removeAutoplayStart();
    const target = event && event.target;
    if (target && target.closest && target.closest('#musicToggle')) return;
    if (bgSong.paused) startMusic();
  }

  bgSong.addEventListener('play', () => {
    updateMusicUI(true);
    removeAutoplayStart();
  });
  bgSong.addEventListener('pause', () => updateMusicUI(false));

  musicToggle.addEventListener('click', () => setMusic(!musicOn));

  startMusic();
  document.addEventListener('pointerdown', onFirstGesture, { passive: true });
  document.addEventListener('touchstart', onFirstGesture, { passive: true });
  document.addEventListener('keydown', onFirstGesture);

  window.addEventListener('pagehide', () => {
    window.cancelAnimationFrame(raf);
    window.cancelAnimationFrame(flowScrollRaf);
    stopMusic();
  });
})();

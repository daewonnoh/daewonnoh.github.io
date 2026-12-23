// 듀얼 레이어 인라인 SVG 애니메이션 플레이어
// - 정적 레이어(backdrop): 씬 전환 시 1회만 렌더
// - 동적 레이어(drawing): rAF로 약 60fps 갱신
// - IntersectionObserver(30% 가시성), prefers-reduced-motion, beforeprint 지원

const FADE_SEC = 0.45;
const HOLD_SEC = 2.8;
const FRAME_INTERVAL = 1000 / 62;

export function mountResearchFigure(root, config, opts = {}) {
  const stage = root.querySelector('.rf-stage');
  const backdrop = stage.querySelector('.rf-svg-backdrop');
  const drawing = stage.querySelector('.rf-svg-drawing');
  const captionEl = root.querySelector('.rf-caption');
  const dotsWrap = root.querySelector('.rf-dots');
  const pauseBtn = root.querySelector('.rf-pause-local');

  const scenes = config.scenes;
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let sceneIndex = 0;
  let elapsed = 0;
  let phase = 'fadein'; // fadein | play | hold | fadeout
  let inView = true;
  let localPaused = reducedMotion;
  let globalPaused = Boolean(opts.startPaused);
  let rafId = null;
  let lastTs = 0;
  let lastCaption = '';

  const isPaused = () => localPaused || globalPaused;

  function renderDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = scenes
      .map(
        (sc, i) =>
          `<button type="button" class="rf-dot${i === sceneIndex ? ' is-active' : ''}" data-scene-idx="${i}" aria-label="${i + 1}번째 장면: ${sc.label}"></button>`,
      )
      .join('');
    dotsWrap.querySelectorAll('.rf-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.sceneIdx);
        if (idx >= 0 && idx < scenes.length) {
          goToScene(idx, true);
        }
      });
    });
  }

  function updatePauseLabel() {
    if (!pauseBtn) return;
    const paused = isPaused();
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.setAttribute('aria-label', paused ? '애니메이션 재생' : '애니메이션 일시정지');
    pauseBtn.textContent = paused ? '▶' : '‖';
  }

  function setCaption(text) {
    if (!captionEl || text === lastCaption) return;
    lastCaption = text;
    captionEl.textContent = text;
  }

  function applyBackdrop() {
    const scene = scenes[sceneIndex];
    backdrop.innerHTML = scene.backdrop();
    stage.setAttribute('aria-label', `${config.title} — ${scene.label}`);
  }

  function renderFrame(t) {
    const scene = scenes[sceneIndex];
    const progress = Math.max(0, Math.min(1, t / scene.seconds));
    drawing.innerHTML = scene.draw(progress, t);
    if (typeof scene.caption === 'function') {
      setCaption(scene.caption(progress));
    }
  }

  function setOpacity(val) {
    backdrop.style.opacity = val;
    drawing.style.opacity = val;
  }

  function goToScene(idx, fromUser = false) {
    sceneIndex = ((idx % scenes.length) + scenes.length) % scenes.length;
    applyBackdrop();
    renderDots();
    if (isPaused() && fromUser) {
      elapsed = scenes[sceneIndex].seconds;
      phase = 'hold';
      setOpacity('1');
      renderFrame(elapsed);
      return;
    }
    elapsed = 0;
    phase = 'fadein';
    setOpacity('0.15');
    renderFrame(0);
    if (fromUser && localPaused) {
      // 사용자가 씬 도트를 눌렀고 reduced motion이 아니면 재생 상태로 전환하지 않고 완결 프레임 표시
      elapsed = scenes[sceneIndex].seconds;
      setOpacity('1');
      renderFrame(elapsed);
    }
  }

  function finish() {
    const scene = scenes[sceneIndex];
    elapsed = scene.seconds;
    phase = 'hold';
    setOpacity('1');
    renderFrame(scene.seconds);
  }

  function tick(ts) {
    rafId = null;
    if (isPaused() || !inView) return;

    if (!lastTs) lastTs = ts;
    const dtMs = ts - lastTs;
    if (dtMs < FRAME_INTERVAL) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    lastTs = ts;
    const dt = Math.min(0.1, dtMs / 1000);
    const scene = scenes[sceneIndex];

    if (phase === 'fadein') {
      elapsed += dt;
      const p = Math.min(1, elapsed / FADE_SEC);
      setOpacity(String(0.15 + 0.85 * p));
      renderFrame(0);
      if (elapsed >= FADE_SEC) {
        phase = 'play';
        elapsed = 0;
        setOpacity('1');
      }
    } else if (phase === 'play') {
      elapsed += dt;
      renderFrame(Math.min(scene.seconds, elapsed));
      if (elapsed >= scene.seconds) {
        phase = 'hold';
        elapsed = 0;
      }
    } else if (phase === 'hold') {
      elapsed += dt;
      if (elapsed >= HOLD_SEC) {
        phase = 'fadeout';
        elapsed = 0;
      }
    } else if (phase === 'fadeout') {
      elapsed += dt;
      const p = Math.min(1, elapsed / FADE_SEC);
      setOpacity(String(Math.max(0.15, 1 - 0.85 * p)));
      if (elapsed >= FADE_SEC) {
        goToScene(sceneIndex + 1, false);
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  function ensureRunning() {
    if (isPaused() || !inView) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTs = 0;
      return;
    }
    if (rafId === null) {
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  // 초기화: opening still은 완성 직전/완성 상태로 깔끔하게 보여주고 잠시 뒤 재생
  applyBackdrop();
  renderDots();
  if (localPaused || globalPaused) {
    finish();
  } else {
    renderFrame(scenes[0].seconds * 0.65);
    setOpacity('1');
    const delayMs = 900 + (opts.index || 0) * 600;
    setTimeout(() => {
      if (!isPaused() && inView) {
        elapsed = 0;
        phase = 'play';
        ensureRunning();
      }
    }, delayMs);
  }

  if (pauseBtn) {
    updatePauseLabel();
    pauseBtn.addEventListener('click', () => {
      localPaused = !localPaused;
      updatePauseLabel();
      ensureRunning();
    });
  }

  // IntersectionObserver (화면 30% 이상 보일 때만 재생)
  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          inView = entry.isIntersecting && entry.intersectionRatio >= 0.3;
          ensureRunning();
        });
      },
      { threshold: [0, 0.3, 0.6] },
    );
    io.observe(stage);
  }

  // 인쇄 시 완성 프레임으로 고정
  window.addEventListener('beforeprint', finish);

  return {
    setGlobalPaused(val) {
      globalPaused = Boolean(val);
      updatePauseLabel();
      ensureRunning();
    },
    goToScene,
    finish,
  };
}

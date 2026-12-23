import { mountResearchFigure } from './engine.js';
import { llmWikiFigure } from './llm-wiki.js';
import { literaryTheoryFigure } from './literary-theory.js';

const REGISTRY = {
  'llm-wiki': llmWikiFigure,
  'literary-theory': literaryTheoryFigure,
};

function createCardMarkup(config) {
  const linksHtml = (config.links || [])
    .map(
      (l) =>
        `<a class="rf-pill" href="${l.href}" target="_blank" rel="noopener noreferrer">${l.label}</a>`,
    )
    .join('');

  return `
    <figure class="rf-figure">
      <div class="rf-stage" role="img" aria-label="${config.title}">
        <svg class="rf-svg-backdrop" viewBox="0 0 480 240" aria-hidden="true" focusable="false"></svg>
        <svg class="rf-svg-drawing" viewBox="0 0 480 240" aria-hidden="true" focusable="false"></svg>
      </div>
      <div class="rf-controls-bar">
        <p class="rf-caption" aria-live="polite"></p>
        <div class="rf-meta-controls">
          <div class="rf-dots" aria-label="장면 선택"></div>
          <button type="button" class="rf-pause-local" aria-label="애니메이션 일시정지" aria-pressed="false">‖</button>
        </div>
      </div>
    </figure>
    <div class="rf-body">
      <p class="rf-eyebrow">${config.eyebrow}</p>
      <h3 class="rf-title">${config.title}</h3>
      <p class="rf-desc">${config.description}</p>
      ${linksHtml ? `<div class="rf-links">${linksHtml}</div>` : ''}
    </div>
  `;
}

export function initResearchFigures(root = document) {
  const cards = Array.from(root.querySelectorAll('[data-research-figure]'));
  const players = [];

  cards.forEach((card, index) => {
    const key = card.dataset.researchFigure;
    const config = REGISTRY[key];
    if (!config) return;
    card.classList.add('rf-card');
    card.innerHTML = createCardMarkup(config);
    players.push(mountResearchFigure(card, config, { index }));
  });

  const globalPauseBtn = root.querySelector('.rf-global-pause');
  if (globalPauseBtn && players.length > 0) {
    let allPaused = false;
    globalPauseBtn.addEventListener('click', () => {
      allPaused = !allPaused;
      players.forEach((p) => p.setGlobalPaused(allPaused));
      globalPauseBtn.setAttribute('aria-pressed', String(allPaused));
      globalPauseBtn.textContent = allPaused ? '▶ 전체 재생' : '‖ 전체 일시정지';
    });
  }

  return players;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initResearchFigures());
  } else {
    initResearchFigures();
  }
}

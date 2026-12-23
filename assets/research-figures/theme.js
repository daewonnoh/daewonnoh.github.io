// 공통 컬러·타이포·SVG 헬퍼 (daewonnoh.github.io 에디토리얼 라이트 톤)
export const COLORS = {
  stage: '#FFFCF8',       // --surface
  stageDeep: '#F7F3EF',   // --paper
  stageSoft: '#EFEAE2',   // 부드러운 카드/노드 채우기
  grid: 'rgba(31, 58, 95, 0.12)',
  white: '#1F3A5F',       // 라이트 배경에서의 기본 잉크(네이비)
  ink: '#111111',         // --ink
  mist: '#5A6C84',        // 보조 텍스트/선 (네이비 그레이)
  mistDim: 'rgba(31, 58, 95, 0.34)',
  mistFaint: 'rgba(31, 58, 95, 0.14)',
  gold: '#1554D1',        // --accent-electric (핵심 통찰·조율·활성)
  goldSoft: 'rgba(21, 84, 209, 0.11)',
  ember: '#B84A39',       // 차분한 테라코타/버건디 (트러블·마찰·제동)
  emberSoft: 'rgba(184, 74, 57, 0.12)',
};

export const FONT = `'Noto Serif KR', 'Pretendard', system-ui, -apple-system, sans-serif`;
export const FONT_SANS = `'Pretendard', system-ui, -apple-system, sans-serif`;

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, start, end) => clamp((t - start) / (end - start));

export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t) => {
  const x = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export function fmt(n) {
  return Number(n).toFixed(2);
}

export function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function el(tag, attrs = {}, content = '') {
  const a = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k}="${esc(v)}"`)
    .join(' ');
  if (!content && content !== 0) {
    return `<${tag}${a ? ' ' + a : ''}/>`;
  }
  return `<${tag}${a ? ' ' + a : ''}>${content}</${tag}>`;
}

export function txt(x, y, text, opts = {}) {
  const {
    size = 10,
    fill = COLORS.white,
    anchor = 'middle',
    weight = 500,
    opacity = 1,
    family = FONT_SANS,
    baseline = 'middle',
    letterSpacing = 0,
  } = opts;
  return el(
    'text',
    {
      x: fmt(x),
      y: fmt(y),
      fill,
      'font-size': size,
      'font-weight': weight,
      'font-family': family,
      'text-anchor': anchor,
      'dominant-baseline': baseline,
      'letter-spacing': letterSpacing || undefined,
      opacity: opacity < 1 ? fmt(opacity) : undefined,
    },
    esc(text),
  );
}

export function dotGrid(x0, y0, w, h, step = 20, r = 0.8) {
  let out = '';
  for (let y = y0; y <= y0 + h; y += step) {
    for (let x = x0; x <= x0 + w; x += step) {
      out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${COLORS.grid}"/>`;
    }
  }
  return out;
}

export function stageDefs(prefix) {
  return `<defs>
    <radialGradient id="${prefix}-glow-gold" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${COLORS.gold}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${COLORS.gold}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${prefix}-glow-ember" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${COLORS.ember}" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="${COLORS.ember}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${prefix}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${COLORS.stage}"/>
      <stop offset="100%" stop-color="${COLORS.stageDeep}"/>
    </linearGradient>
    <marker id="${prefix}-arrow-mist" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M1,1 L7,4 L1,7 Z" fill="${COLORS.mist}"/>
    </marker>
    <marker id="${prefix}-arrow-gold" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
      <path d="M1,1 L7,4 L1,7 Z" fill="${COLORS.gold}"/>
    </marker>
  </defs>`;
}

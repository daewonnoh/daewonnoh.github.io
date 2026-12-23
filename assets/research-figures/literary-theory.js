// 논문 2: 「AI는 문학 이론을 어떻게 다시 쓰는가? - 기술공생 시대의 포스트휴머니즘 미학」
// 『영주어문』 제62집, 2026
// 3개 씬: cognitiveAssemblage / technosymbiosis / posthumanAesthetics
import {
  COLORS,
  FONT_SANS,
  clamp,
  lerp,
  seg,
  easeOutCubic,
  easeInOutCubic,
  easeOutBack,
  fmt,
  txt,
  dotGrid,
  stageDefs,
} from './theme.js';

// ------------------------------------------------------------
// Scene 1: cognitiveAssemblage — 단일 저자 → 네트워크화된 저자(인지 집합체)
// ------------------------------------------------------------
const cognitiveAssemblage = {
  id: 'cognitive-assemblage',
  label: '단일 저자에서 인지 집합체로',
  seconds: 11,
  backdrop() {
    return `${stageDefs('ca')}
      <rect width="480" height="240" fill="url(#ca-bg)"/>
      ${dotGrid(18, 26, 444, 188, 24, 0.7)}

      <!-- 좌측: 근대 단일 저자 모델 -->
      <rect x="20" y="34" width="136" height="174" rx="6" fill="rgba(31,58,95,0.03)" stroke="${COLORS.mistDim}" stroke-dasharray="3 3"/>
      ${txt(88, 49, '단일 저자 모델', { size: 9, fill: COLORS.mist, weight: 700 })}
      ${txt(88, 195, '폐쇄된 천재 · 원천', { size: 7.8, fill: COLORS.mist })}

      <!-- 우측: 인지 집합체(Cognitive Assemblage) -->
      <rect x="174" y="34" width="286" height="174" rx="6" fill="rgba(255,252,248,0.88)" stroke="rgba(31,58,95,0.22)"/>
      ${txt(317, 49, '네트워크화된 저자 (인지 집합체)', { size: 9, fill: COLORS.white, weight: 700 })}

      ${txt(20, 18, '01 · COGNITIVE ASSEMBLAGE', { size: 8.5, fill: COLORS.mist, anchor: 'start', weight: 700, letterSpacing: '0.8' })}
      ${txt(460, 18, '분산된 행위성', { size: 8.5, fill: COLORS.gold, anchor: 'end', weight: 600 })}
    `;
  },
  draw(p) {
    let s = '';

    // 좌측: 단일 저자 → 텍스트 (단선적 직렬 구조)
    const leftP = easeOutCubic(seg(p, 0.0, 0.3));
    s += `<circle cx="88" cy="96" r="${fmt(18 * Math.max(0.2, leftP))}" fill="${COLORS.stageSoft}" stroke="${COLORS.white}" stroke-width="1.5"/>`;
    s += txt(88, 96, '저자', { size: 8.8, fill: COLORS.white, weight: 700, opacity: leftP });
    s += `<line x1="88" y1="114" x2="88" y2="${fmt(lerp(114, 146, leftP))}" stroke="${COLORS.mist}" stroke-width="1.4" marker-end="url(#ca-arrow-mist)"/>`;
    s += `<rect x="60" y="148" width="56" height="24" rx="4" fill="${COLORS.stage}" stroke="${COLORS.mist}" stroke-width="1" opacity="${fmt(leftP)}"/>`;
    s += txt(88, 160, '텍스트', { size: 8.5, fill: COLORS.mist, weight: 600, opacity: leftP });

    // 중앙 전환 화살표
    const bridgeP = easeOutCubic(seg(p, 0.14, 0.32));
    s += `<line x1="156" y1="120" x2="${fmt(lerp(156, 174, bridgeP))}" y2="120" stroke="${COLORS.gold}" stroke-width="1.5" marker-end="url(#ca-arrow-gold)" opacity="${fmt(bridgeP)}"/>`;

    // 우측: 인지 집합체 네트워크
    const center = { x: 317, y: 122 };
    const ring = [
      { x: 244, y: 86, label: '인간 연구자', fill: COLORS.stage, stroke: COLORS.white },
      { x: 390, y: 86, label: 'LLM 에이전트', fill: COLORS.goldSoft, stroke: COLORS.gold },
      { x: 238, y: 158, label: '아카이브', fill: COLORS.stageSoft, stroke: COLORS.mist },
      { x: 396, y: 158, label: '인터페이스', fill: COLORS.emberSoft, stroke: COLORS.ember },
      { x: 317, y: 178, label: '독자 · 비평가', fill: COLORS.stage, stroke: COLORS.white },
    ];

    const expandP = easeInOutCubic(seg(p, 0.2, 0.56));
    const linkP = easeOutCubic(seg(p, 0.45, 0.8));

    // 외곽 노드 간 공진화 연결선
    const mesh = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [0, 3], [1, 2]];
    mesh.forEach(([a, b], i) => {
      const lp = clamp(linkP * 1.4 - i * 0.09);
      if (lp <= 0) return;
      const na = ring[a];
      const nb = ring[b];
      const ax = lerp(center.x, na.x, expandP);
      const ay = lerp(center.y, na.y, expandP);
      const bx = lerp(center.x, nb.x, expandP);
      const by = lerp(center.y, nb.y, expandP);
      s += `<line x1="${fmt(ax)}" y1="${fmt(ay)}" x2="${fmt(lerp(ax, bx, lp))}" y2="${fmt(lerp(ay, by, lp))}" stroke="${i === 0 ? COLORS.gold : COLORS.mistDim}" stroke-width="${i === 0 ? 1.5 : 0.9}" opacity="0.8"/>`;
    });

    // 중심과의 방사형 연결
    ring.forEach((n) => {
      const nx = lerp(center.x, n.x, expandP);
      const ny = lerp(center.y, n.y, expandP);
      s += `<line x1="${center.x}" y1="${center.y}" x2="${fmt(nx)}" y2="${fmt(ny)}" stroke="${COLORS.mistDim}" stroke-width="1" stroke-dasharray="2 2" opacity="${fmt(expandP)}"/>`;
    });

    // 신호 펄스 이동 (후반부)
    if (p > 0.62) {
      ring.forEach((n, i) => {
        const pt = (p * 2.2 + i * 0.2) % 1;
        const px = lerp(n.x, center.x, pt);
        const py = lerp(n.y, center.y, pt);
        s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="2.2" fill="${COLORS.gold}" opacity="0.85"/>`;
      });
    }

    // 중심 노드: 공저된 텍스트 / 의미
    const cScale = easeOutBack(seg(p, 0.22, 0.45));
    s += `<circle cx="${center.x}" cy="${center.y}" r="${fmt(22 * cScale)}" fill="url(#ca-glow-gold)" opacity="${fmt(expandP)}"/>`;
    s += `<circle cx="${center.x}" cy="${center.y}" r="${fmt(18 * cScale)}" fill="${COLORS.stage}" stroke="${COLORS.gold}" stroke-width="1.8"/>`;
    s += txt(center.x, center.y, '공진화', { size: 8, fill: COLORS.gold, weight: 700, opacity: cScale });

    // 외곽 노드
    ring.forEach((n, i) => {
      const nx = lerp(center.x, n.x, expandP);
      const ny = lerp(center.y, n.y, expandP);
      const a = easeOutCubic(seg(p, 0.24 + i * 0.05, 0.48 + i * 0.05));
      if (a <= 0) return;
      s += `<rect x="${fmt(nx - 32)}" y="${fmt(ny - 10)}" width="64" height="20" rx="10" fill="${n.fill}" stroke="${n.stroke}" stroke-width="1.2" opacity="${fmt(a)}"/>`;
      s += txt(nx, ny, n.label, { size: 7.5, fill: n.stroke === COLORS.gold ? COLORS.gold : n.stroke === COLORS.ember ? COLORS.ember : COLORS.white, weight: 700, opacity: a });
    });

    return s;
  },
  caption(p) {
    if (p < 0.34) return '전통 문학 이론은 단일한 인간 저자를 텍스트의 유일한 기원으로 상정했습니다.';
    if (p < 0.68) return 'AI 시대에는 인간·LLM·아카이브·독자가 얽힌 ‘인지 집합체’가 저자성을 나눕니다.';
    return '저자는 고립된 천재가 아니라 네트워크 속에서 공진화하는 행위자입니다.';
  },
};

// ------------------------------------------------------------
// Scene 2: technosymbiosis — 기술공생(Technosymbiosis) 공진화 루프
// ------------------------------------------------------------
const technosymbiosis = {
  id: 'technosymbiosis',
  label: '기술공생의 공진화 루프',
  seconds: 11,
  backdrop() {
    return `${stageDefs('ts')}
      <rect width="480" height="240" fill="url(#ts-bg)"/>
      ${dotGrid(18, 26, 444, 188, 24, 0.7)}

      <!-- 이중 궤도 가이드 -->
      <ellipse cx="176" cy="122" rx="92" ry="56" fill="none" stroke="${COLORS.mistFaint}" stroke-dasharray="3 3"/>
      <ellipse cx="304" cy="122" rx="92" ry="56" fill="none" stroke="${COLORS.mistFaint}" stroke-dasharray="3 3"/>

      ${txt(144, 52, '인간 사유 · 해석', { size: 8.8, fill: COLORS.white, weight: 700 })}
      ${txt(336, 52, '기계 연산 · 생성', { size: 8.8, fill: COLORS.gold, weight: 700 })}
      ${txt(240, 198, '상호 변형 · 기술공생(Technosymbiosis)', { size: 8.2, fill: COLORS.mist, weight: 600 })}

      ${txt(20, 18, '02 · TECHNOSYMBIOSIS LOOP', { size: 8.5, fill: COLORS.mist, anchor: 'start', weight: 700, letterSpacing: '0.8' })}
      ${txt(460, 18, '인간 ⇄ 기계 공진화', { size: 8.5, fill: COLORS.gold, anchor: 'end', weight: 600 })}
    `;
  },
  draw(p) {
    let s = '';

    // 교차 영역(벤 다이어그램 중심): 기술공생 지대
    const overlapP = easeOutCubic(seg(p, 0.15, 0.65));
    s += `<circle cx="240" cy="122" r="${fmt(lerp(18, 42, overlapP))}" fill="url(#ts-glow-gold)" opacity="${fmt(overlapP * 0.9)}"/>`;
    s += `<ellipse cx="240" cy="122" rx="${fmt(lerp(14, 28, overlapP))}" ry="${fmt(lerp(24, 46, overlapP))}" fill="${COLORS.goldSoft}" stroke="${COLORS.gold}" stroke-width="1.1" stroke-dasharray="3 2" opacity="${fmt(overlapP)}"/>`;

    // 인간(좌) 궤도 이동 노드
    const a1 = -Math.PI / 2 + p * Math.PI * 2;
    const hX = 176 + Math.cos(a1) * 92;
    const hY = 122 + Math.sin(a1) * 56;
    // 기계(우) 반대 위상 궤도 이동 노드
    const a2 = Math.PI / 2 - p * Math.PI * 2;
    const mX = 304 + Math.cos(a2) * 92;
    const mY = 122 + Math.sin(a2) * 56;

    // 궤도 하이라이트 호
    const trailP = seg(p, 0.05, 0.95);
    s += `<ellipse cx="176" cy="122" rx="92" ry="56" fill="none" stroke="${COLORS.white}" stroke-width="1.5" opacity="${fmt(0.25 + trailP * 0.45)}"/>`;
    s += `<ellipse cx="304" cy="122" rx="92" ry="56" fill="none" stroke="${COLORS.gold}" stroke-width="1.5" opacity="${fmt(0.25 + trailP * 0.45)}"/>`;

    // 중심 공생 라벨
    s += `<rect x="206" y="112" width="68" height="20" rx="10" fill="${COLORS.stage}" stroke="${COLORS.gold}" stroke-width="1.1" opacity="${fmt(overlapP)}"/>`;
    s += txt(240, 122, '기술공생', { size: 8.2, fill: COLORS.gold, weight: 700, opacity: overlapP });

    // 단계별 키워드 태그
    const tags = [
      { x: 112, y: 122, text: '질문·비평', color: COLORS.white, at: 0.12 },
      { x: 368, y: 122, text: '확률·변주', color: COLORS.gold, at: 0.24 },
      { x: 240, y: 76, text: '번역·마찰', color: COLORS.ember, at: 0.45 },
      { x: 240, y: 168, text: '새 이론', color: COLORS.gold, at: 0.68 },
    ];
    tags.forEach((t) => {
      const a = easeOutCubic(seg(p, t.at, t.at + 0.18));
      if (a <= 0) return;
      s += `<rect x="${t.x - 28}" y="${t.y - 9}" width="56" height="18" rx="4" fill="${COLORS.stage}" stroke="${t.color}" stroke-width="0.9" opacity="${fmt(a)}"/>`;
      s += txt(t.x, t.y, t.text, { size: 7.4, fill: t.color, weight: 700, opacity: a });
    });

    // 두 궤도 위를 도는 행위자 점
    s += `<circle cx="${fmt(hX)}" cy="${fmt(hY)}" r="6" fill="${COLORS.white}" stroke="${COLORS.stage}" stroke-width="1.5"/>`;
    s += `<circle cx="${fmt(mX)}" cy="${fmt(mY)}" r="6" fill="${COLORS.gold}" stroke="${COLORS.stage}" stroke-width="1.5"/>`;

    // 두 점 사이 간헐적 연결(공명)
    const dist = Math.hypot(hX - mX, hY - mY);
    if (dist < 140) {
      const cA = clamp((140 - dist) / 100);
      s += `<line x1="${fmt(hX)}" y1="${fmt(hY)}" x2="${fmt(mX)}" y2="${fmt(mY)}" stroke="${COLORS.ember}" stroke-width="1.2" stroke-dasharray="2 2" opacity="${fmt(cA)}"/>`;
    }

    return s;
  },
  caption(p) {
    if (p < 0.34) return '인간의 해석적 질문과 기계의 확률적 생성이 별개의 궤도에서 출발합니다.';
    if (p < 0.68) return '두 궤도가 겹치는 지점에서 번역과 마찰이 일어나며 서로를 변형합니다.';
    return '이 순환적 공진화가 문학 이론을 다시 쓰는 ‘기술공생’의 동력입니다.';
  },
};

// ------------------------------------------------------------
// Scene 3: posthumanAesthetics — 고전 미학 경계 해체와 포스트휴먼 미학 좌표
// ------------------------------------------------------------
const posthumanAesthetics = {
  id: 'posthuman-aesthetics',
  label: '포스트휴먼 미학 좌표의 재편',
  seconds: 11,
  backdrop() {
    return `${stageDefs('pa')}
      <rect width="480" height="240" fill="url(#pa-bg)"/>
      ${dotGrid(18, 26, 444, 188, 24, 0.7)}

      <!-- 좌표축 -->
      <line x1="80" y1="122" x2="400" y2="122" stroke="${COLORS.mistDim}" stroke-width="1"/>
      <line x1="240" y1="42" x2="240" y2="202" stroke="${COLORS.mistDim}" stroke-width="1"/>

      ${txt(74, 122, '인간 중심', { size: 7.8, fill: COLORS.mist, anchor: 'end', weight: 600 })}
      ${txt(406, 122, '비인간·기계', { size: 7.8, fill: COLORS.gold, anchor: 'start', weight: 700 })}
      ${txt(240, 34, '원본성 · 독창성', { size: 7.8, fill: COLORS.mist, weight: 600 })}
      ${txt(240, 212, '변주 · 관계성', { size: 7.8, fill: COLORS.gold, weight: 700 })}

      ${txt(20, 18, '03 · POSTHUMANIST AESTHETICS', { size: 8.5, fill: COLORS.mist, anchor: 'start', weight: 700, letterSpacing: '0.8' })}
      ${txt(460, 18, '미학적 경계의 확장', { size: 8.5, fill: COLORS.gold, anchor: 'end', weight: 600 })}
    `;
  },
  draw(p) {
    let s = '';

    // 고전 미학의 경계 상자 (초반 선명 → 점차 점선/해체)
    const dissolveP = easeInOutCubic(seg(p, 0.25, 0.62));
    s += `<rect x="116" y="64" width="124" height="58" rx="4" fill="rgba(31,58,95,0.06)" stroke="${COLORS.white}" stroke-width="${fmt(lerp(1.5, 0.8, dissolveP))}" stroke-dasharray="${dissolveP > 0.2 ? '4 3' : ''}" opacity="${fmt(lerp(0.95, 0.35, dissolveP))}"/>`;
    s += txt(178, 93, '고전 미학 경계', { size: 7.6, fill: COLORS.white, weight: 700, opacity: lerp(0.9, 0.4, dissolveP) });

    // 확장되는 포스트휴먼 미학 필드
    const fieldP = easeOutCubic(seg(p, 0.38, 0.82));
    if (fieldP > 0) {
      const rx = lerp(40, 148, fieldP);
      const ry = lerp(24, 68, fieldP);
      s += `<ellipse cx="256" cy="128" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${COLORS.goldSoft}" stroke="${COLORS.gold}" stroke-width="1.3" opacity="${fmt(fieldP * 0.9)}"/>`;
    }

    // 이동하는 개념 좌표들
    const pts = [
      { label: '저자성', x0: 152, y0: 78, x1: 292, y1: 146, c: COLORS.gold },
      { label: '창의성', x0: 196, y0: 84, x1: 318, y1: 96, c: COLORS.gold },
      { label: '진정성', x0: 162, y0: 108, x1: 274, y1: 168, c: COLORS.ember },
      { label: '독해', x0: 214, y0: 110, x1: 336, y1: 152, c: COLORS.white },
    ];

    const moveP = easeInOutCubic(seg(p, 0.28, 0.78));
    pts.forEach((pt, i) => {
      const x = lerp(pt.x0, pt.x1, moveP);
      const y = lerp(pt.y0, pt.y1, moveP);
      if (moveP > 0.05) {
        s += `<line x1="${pt.x0}" y1="${pt.y0}" x2="${fmt(x)}" y2="${fmt(y)}" stroke="${pt.c}" stroke-width="1" stroke-dasharray="2 2" opacity="${fmt(0.45 * moveP)}"/>`;
      }
      const r = 4.5 + (i < 2 ? moveP * 1.5 : 0);
      s += `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" fill="${pt.c}" stroke="${COLORS.stage}" stroke-width="1.2"/>`;
      s += `<rect x="${fmt(x - 18)}" y="${fmt(y - 19)}" width="36" height="12" rx="3" fill="${COLORS.stage}" opacity="0.88"/>`;
      s += txt(x, y - 13, pt.label, { size: 7.2, fill: pt.c, weight: 700 });
    });

    return s;
  },
  caption(p) {
    if (p < 0.34) return '고전 미학은 인간 중심·원본성이라는 좁은 사분면 안에 문학을 가두었습니다.';
    if (p < 0.68) return 'AI 생성 텍스트의 등장은 저자성·창의성·진정성의 경계를 흔듭니다.';
    return '포스트휴먼 미학은 비인간·변주·관계성을 포괄하는 열린 좌표로 이동합니다.';
  },
};

export const literaryTheoryFigure = {
  id: 'literary-theory',
  eyebrow: '2026 · 『영주어문』 제62집',
  title: 'AI는 문학 이론을 어떻게 다시 쓰는가? - 기술공생 시대의 포스트휴머니즘 미학',
  description:
    '단일 저자 개념을 넘어선 인지 집합체, 인간과 기계의 기술공생 공진화 루프, 그리고 포스트휴먼 미학 좌표로의 전환을 3개 장면으로 시각화합니다.',
  links: [
    { label: 'KCI 논문 ↗', href: 'https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART003310661' },
  ],
  scenes: [cognitiveAssemblage, technosymbiosis, posthumanAesthetics],
};

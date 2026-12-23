// 논문 1: 「트러블과 함께 읽기: AI 에이전트 기반 LLM Wiki 구축 과정의 대화」
// 『국어국문학』 제216호, 2026
// 3개 씬: wikiGarden / slowAI / polyphony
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
// Scene 1: wikiGarden — 일회성 챗봇 파편화 → LLM Wiki 3계층 순환 & 트러블 결정화
// ------------------------------------------------------------
const wikiGarden = {
  id: 'wiki-garden',
  label: 'LLM Wiki 3계층 순환과 트러블 축적',
  seconds: 11,
  backdrop() {
    return `${stageDefs('wg')}
      <rect width="480" height="240" fill="url(#wg-bg)"/>
      ${dotGrid(16, 16, 448, 208, 24, 0.75)}
      <!-- 좌측: 일회성 챗봇 영역 -->
      <rect x="20" y="34" width="112" height="174" rx="6" fill="rgba(31,58,95,0.03)" stroke="${COLORS.mistDim}" stroke-dasharray="3 3"/>
      ${txt(76, 49, '기존 챗봇', { size: 9, fill: COLORS.mist, weight: 700 })}
      ${txt(76, 195, '맥락 소실 · 파편화', { size: 8, fill: COLORS.mist })}

      <!-- 중앙~우측: LLM Wiki 3계층 -->
      <rect x="150" y="34" width="310" height="174" rx="6" fill="rgba(255,252,248,0.85)" stroke="rgba(31,58,95,0.22)"/>
      ${txt(196, 49, 'raw/', { size: 9.5, fill: COLORS.mist, weight: 700 })}
      ${txt(305, 49, 'wiki/ (지식망)', { size: 9.5, fill: COLORS.white, weight: 700 })}
      ${txt(416, 49, 'lint / query', { size: 9.5, fill: COLORS.gold, weight: 700 })}
      <!-- 계층 구분선 -->
      <line x1="238" y1="62" x2="238" y2="194" stroke="${COLORS.mistFaint}" stroke-dasharray="2 3"/>
      <line x1="374" y1="62" x2="374" y2="194" stroke="${COLORS.mistFaint}" stroke-dasharray="2 3"/>

      <!-- 상단 타이틀 -->
      ${txt(20, 18, '01 · LLM WIKI ARCHITECTURE', { size: 8.5, fill: COLORS.mist, anchor: 'start', weight: 700, letterSpacing: '0.8' })}
      ${txt(460, 18, 'Raw → Wiki → Lint', { size: 8.5, fill: COLORS.gold, anchor: 'end', weight: 600 })}
    `;
  },
  draw(p) {
    let s = '';

    // 좌측: 일회성 말풍선들이 생성 후 흐려지며 소멸
    const bubbles = [
      { y: 74, w: 68, x: 32, off: 0.0 },
      { y: 100, w: 58, x: 60, off: 0.14 },
      { y: 126, w: 72, x: 30, off: 0.28 },
      { y: 152, w: 62, x: 56, off: 0.42 },
    ];
    bubbles.forEach((b, i) => {
      const local = (p * 1.4 - b.off + 1) % 1;
      const alpha = local < 0.3 ? local / 0.3 : Math.max(0.08, 1 - (local - 0.3) / 0.55);
      const driftY = local > 0.35 ? (local - 0.35) * -10 : 0;
      s += `<rect x="${b.x}" y="${fmt(b.y + driftY)}" width="${b.w}" height="15" rx="4" fill="${i % 2 === 0 ? COLORS.mistFaint : 'rgba(247,243,239,0.14)'}" stroke="${COLORS.mistDim}" stroke-width="0.6" opacity="${fmt(alpha)}"/>`;
      s += `<line x1="${b.x + 8}" y1="${fmt(b.y + driftY + 7.5)}" x2="${b.x + b.w - 10}" y2="${fmt(b.y + driftY + 7.5)}" stroke="${COLORS.mist}" stroke-width="1.2" stroke-linecap="round" opacity="${fmt(alpha * 0.7)}"/>`;
    });

    // 전환 화살표 (좌측 → raw/)
    const arrowP = easeOutCubic(seg(p, 0.05, 0.22));
    s += `<line x1="132" y1="120" x2="${fmt(lerp(132, 150, arrowP))}" y2="120" stroke="${COLORS.mist}" stroke-width="1.4" marker-end="url(#wg-arrow-mist)" opacity="${fmt(arrowP)}"/>`;

    // raw/ 원문 문서 카드들
    const rawDocs = [
      { y: 72, label: '논문 초고' },
      { y: 108, label: '대화 로그' },
      { y: 144, label: '참고 문헌' },
    ];
    rawDocs.forEach((d, i) => {
      const appear = easeOutCubic(seg(p, 0.08 + i * 0.07, 0.24 + i * 0.07));
      s += `<g opacity="${fmt(appear)}" transform="translate(${fmt((1 - appear) * -8)}, 0)">
        <rect x="162" y="${d.y}" width="64" height="26" rx="4" fill="${COLORS.stageSoft}" stroke="${COLORS.mist}" stroke-width="0.9"/>
        <text x="194" y="${d.y + 13}" fill="${COLORS.white}" font-size="8.5" font-family="${FONT_SANS}" text-anchor="middle" dominant-baseline="middle">${d.label}</text>
      </g>`;
    });

    // wiki/ 노드 정의
    const nodes = [
      { id: 'n0', x: 278, y: 82, r: 9, label: '감응 로그', type: 'base' },
      { id: 'n1', x: 334, y: 88, r: 8, label: '대화주의', type: 'gold' },
      { id: 'n2', x: 296, y: 126, r: 10, label: '트러블', type: 'ember' },
      { id: 'n3', x: 344, y: 136, r: 9, label: '느린 AI', type: 'gold' },
      { id: 'n4', x: 276, y: 168, r: 8, label: 'soul.md', type: 'base' },
      { id: 'n5', x: 328, y: 174, r: 9, label: '교향화', type: 'gold' },
    ];

    const edges = [
      [0, 1], [0, 2], [2, 1], [2, 3], [2, 4], [2, 5], [1, 3], [4, 5],
    ];

    // raw -> wiki 인제스트 펄스
    const ingestP = seg(p, 0.2, 0.52);
    if (ingestP > 0) {
      rawDocs.forEach((d, i) => {
        const target = nodes[i * 2];
        const lineP = easeOutCubic(seg(p, 0.2 + i * 0.06, 0.4 + i * 0.06));
        s += `<line x1="226" y1="${d.y + 13}" x2="${fmt(lerp(226, target.x, lineP))}" y2="${fmt(lerp(d.y + 13, target.y, lineP))}" stroke="${COLORS.mistDim}" stroke-width="1" stroke-dasharray="3 2"/>`;
        if (ingestP < 1) {
          const pulseT = (p * 3 + i * 0.33) % 1;
          const px = lerp(226, target.x, pulseT);
          const py = lerp(d.y + 13, target.y, pulseT);
          s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="2.2" fill="${COLORS.gold}" opacity="0.9"/>`;
        }
      });
    }

    // wiki 내부 링크
    const linkP = easeOutCubic(seg(p, 0.32, 0.62));
    edges.forEach(([a, b], i) => {
      const na = nodes[a];
      const nb = nodes[b];
      const lp = clamp(linkP * 1.3 - i * 0.08);
      if (lp <= 0) return;
      const isGoldEdge = (na.type === 'ember' && nb.type === 'gold') && p > 0.62;
      s += `<line x1="${na.x}" y1="${na.y}" x2="${fmt(lerp(na.x, nb.x, lp))}" y2="${fmt(lerp(na.y, nb.y, lp))}" stroke="${isGoldEdge ? COLORS.gold : COLORS.mistDim}" stroke-width="${isGoldEdge ? 1.5 : 0.9}" opacity="${fmt(isGoldEdge ? 0.9 : 0.75)}"/>`;
    });

    // wiki 노드 렌더링
    const troublePhase = seg(p, 0.48, 0.7);
    const goldPhase = easeOutCubic(seg(p, 0.64, 0.88));
    nodes.forEach((n, i) => {
      const np = easeOutBack(seg(p, 0.28 + i * 0.05, 0.46 + i * 0.05));
      if (np <= 0) return;
      let fill = COLORS.stageSoft;
      let stroke = COLORS.mist;
      let glow = '';

      if (n.type === 'ember' && troublePhase > 0) {
        fill = COLORS.emberSoft;
        stroke = COLORS.ember;
        const pulse = 1 + Math.sin(p * Math.PI * 10) * 0.14;
        glow = `<circle cx="${n.x}" cy="${n.y}" r="${fmt(n.r * 2.2 * pulse)}" fill="url(#wg-glow-ember)" opacity="${fmt(troublePhase * 0.85)}"/>`;
      } else if (n.type === 'gold' && goldPhase > 0) {
        fill = COLORS.goldSoft;
        stroke = COLORS.gold;
        glow = `<circle cx="${n.x}" cy="${n.y}" r="${fmt(n.r * 2.1)}" fill="url(#wg-glow-gold)" opacity="${fmt(goldPhase * 0.85)}"/>`;
      }

      s += glow;
      s += `<circle cx="${n.x}" cy="${n.y}" r="${fmt(n.r * np)}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`;
      s += txt(n.x, n.y + n.r + 8, n.label, {
        size: 7.5,
        fill: n.type === 'gold' && goldPhase > 0.3 ? COLORS.gold : n.type === 'ember' && troublePhase > 0.3 ? COLORS.ember : COLORS.white,
        weight: n.type !== 'base' ? 700 : 500,
        opacity: np,
      });
    });

    // 우측: lint / query 스캔 및 축적 바
    const scanP = seg(p, 0.45, 0.82);
    if (scanP > 0) {
      const scanY = lerp(66, 184, (scanP * 1.2) % 1);
      if (scanP < 0.92) {
        s += `<line x1="252" y1="${fmt(scanY)}" x2="362" y2="${fmt(scanY)}" stroke="${COLORS.gold}" stroke-width="0.9" stroke-dasharray="4 2" opacity="0.28"/>`;
      }
      const metrics = [
        { label: '원문 보존', v: 0.92, c: COLORS.mist, y: 84 },
        { label: '트러블 기록', v: 0.84, c: COLORS.ember, y: 122 },
        { label: '개념 결정화', v: 0.96, c: COLORS.gold, y: 160 },
      ];
      metrics.forEach((m, i) => {
        const bp = easeOutCubic(seg(p, 0.52 + i * 0.08, 0.86 + i * 0.06));
        s += txt(386, m.y - 10, m.label, { size: 7.8, fill: COLORS.white, anchor: 'start' });
        s += `<rect x="386" y="${m.y}" width="60" height="7" rx="3.5" fill="rgba(31,58,95,0.12)"/>`;
        s += `<rect x="386" y="${m.y}" width="${fmt(60 * m.v * bp)}" height="7" rx="3.5" fill="${m.c}"/>`;
      });
    }

    return s;
  },
  caption(p) {
    if (p < 0.34) return '일회성 챗봇 대화는 맥락이 흩어집니다.';
    if (p < 0.68) return 'AI 에이전트가 원문(Raw)을 위키 지식망(Wiki)으로 엮고 점검(Lint)합니다.';
    return '마찰(트러블)을 지우지 않고 기록할 때 새로운 연구 개념이 축적됩니다.';
  },
};

// ------------------------------------------------------------
// Scene 2: slowAI — 알고리즘 예지 선점 vs. 연구자의 시간적 자유 (‘느린 AI’)
// ------------------------------------------------------------
const slowAI = {
  id: 'slow-ai',
  label: '알고리즘 예지와 느린 AI의 속도 조율',
  seconds: 11,
  backdrop() {
    return `${stageDefs('sa')}
      <rect width="480" height="240" fill="url(#sa-bg)"/>
      ${dotGrid(20, 28, 440, 184, 24, 0.7)}

      <!-- 시간축 가이드 -->
      <line x1="48" y1="92" x2="444" y2="92" stroke="${COLORS.mistFaint}" stroke-dasharray="3 3"/>
      <line x1="48" y1="158" x2="444" y2="158" stroke="${COLORS.mistFaint}" stroke-dasharray="3 3"/>
      <line x1="48" y1="194" x2="444" y2="194" stroke="${COLORS.mistDim}" stroke-width="0.8"/>

      ${txt(48, 72, 'AI 에이전트 · 알고리즘 예지', { size: 8.8, fill: COLORS.mist, anchor: 'start', weight: 700 })}
      ${txt(48, 178, '문학 연구자 · 사유의 시간', { size: 8.8, fill: COLORS.white, anchor: 'start', weight: 700 })}
      ${txt(444, 206, '시간 (사유와 대화의 진행) →', { size: 7.8, fill: COLORS.mistDim, anchor: 'end' })}

      ${txt(20, 18, '02 · RELATIONAL TROUBLE & SLOW AI', { size: 8.5, fill: COLORS.mist, anchor: 'start', weight: 700, letterSpacing: '0.8' })}
      ${txt(460, 18, '속도 조절의 윤리', { size: 8.5, fill: COLORS.gold, anchor: 'end', weight: 600 })}
    `;
  },
  draw(p) {
    let s = '';

    // 진행 시점별 X 좌표
    const humanBase = easeInOutCubic(seg(p, 0.0, 0.92));
    const humanX = lerp(62, 412, humanBase);

    // AI는 초반에 급가속(선점) → 중반에 제동/회귀 → 후반에 연구자와 동기화
    let aiX;
    if (p < 0.36) {
      const fast = easeOutCubic(p / 0.36);
      aiX = lerp(62, 344, fast);
    } else if (p < 0.6) {
      const brake = easeInOutCubic((p - 0.36) / 0.24);
      aiX = lerp(344, 232, brake);
    } else {
      const sync = easeInOutCubic((p - 0.6) / 0.32);
      aiX = lerp(232, humanX, sync);
    }

    const gap = aiX - humanX;
    const isOverstepping = gap > 32 && p < 0.64;

    // 엠버 긴장 대역 (알고리즘 예지 선점)
    if (isOverstepping) {
      const tensionAlpha = clamp((gap - 32) / 90) * (1 - seg(p, 0.56, 0.64));
      s += `<rect x="${fmt(humanX)}" y="84" width="${fmt(Math.max(0, aiX - humanX))}" height="82" rx="6" fill="${COLORS.emberSoft}" stroke="${COLORS.ember}" stroke-width="0.9" stroke-dasharray="3 2" opacity="${fmt(tensionAlpha)}"/>`;
      s += txt((humanX + aiX) / 2, 125, '예지 선점 · 망설임', { size: 8.5, fill: COLORS.ember, weight: 700, opacity: tensionAlpha });
    }

    // 공명 파형 (동기화 이후)
    const syncAlpha = easeOutCubic(seg(p, 0.6, 0.85));
    if (syncAlpha > 0) {
      let wave = '';
      for (let x = 230; x <= humanX; x += 4) {
        const amp = 8 * syncAlpha;
        const y = 125 + Math.sin((x - 230) * 0.08 - p * 12) * amp;
        wave += (x === 230 ? 'M' : 'L') + `${x},${fmt(y)} `;
      }
      s += `<path d="${wave}" fill="none" stroke="${COLORS.gold}" stroke-width="1.6" opacity="${fmt(syncAlpha * 0.85)}"/>`;
      s += `<line x1="${fmt(humanX)}" y1="92" x2="${fmt(aiX)}" y2="158" stroke="${COLORS.gold}" stroke-width="1.2" stroke-dasharray="2 2" opacity="${fmt(syncAlpha)}"/>`;
      s += `<rect x="274" y="100" width="100" height="16" rx="8" fill="${COLORS.stage}" stroke="${COLORS.gold}" stroke-width="0.7" opacity="${fmt(syncAlpha)}"/>`;
      s += txt(324, 108, '느린 AI · 대화적 공명', { size: 7.8, fill: COLORS.gold, weight: 700, opacity: syncAlpha });
    }

    // 궤적 라인
    s += `<line x1="62" y1="92" x2="${fmt(aiX)}" y2="92" stroke="${syncAlpha > 0.3 ? COLORS.gold : isOverstepping ? COLORS.ember : COLORS.mist}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<line x1="62" y1="158" x2="${fmt(humanX)}" y2="158" stroke="${COLORS.white}" stroke-width="2.2" stroke-linecap="round"/>`;

    // 제동 펄스 마커
    const brakeP = seg(p, 0.34, 0.56);
    if (brakeP > 0 && brakeP < 1) {
      const r = lerp(6, 26, brakeP);
      s += `<circle cx="${fmt(humanX)}" cy="158" r="${fmt(r)}" fill="none" stroke="${COLORS.ember}" stroke-width="1.6" opacity="${fmt(1 - brakeP)}"/>`;
      s += `<rect x="${fmt(humanX - 24)}" y="131" width="48" height="14" rx="7" fill="${COLORS.stage}" opacity="${fmt(Math.sin(brakeP * Math.PI))}"/>`;
      s += txt(humanX, 138, '제동 · 보류', { size: 7.6, fill: COLORS.ember, weight: 700, opacity: Math.sin(brakeP * Math.PI) });
    }

    // AI 노드
    s += `<circle cx="${fmt(aiX)}" cy="92" r="7" fill="${syncAlpha > 0.3 ? COLORS.gold : isOverstepping ? COLORS.ember : COLORS.mist}" stroke="${COLORS.stageDeep}" stroke-width="1.5"/>`;
    if (p > 0.15 && p < 0.52) {
      s += `<rect x="${fmt(aiX - 34)}" y="54" width="68" height="17" rx="4" fill="${COLORS.emberSoft}" stroke="${COLORS.ember}" stroke-width="0.8"/>`;
      s += txt(aiX, 62.5, '목차 3안 제안!', { size: 7.8, fill: COLORS.white, weight: 600 });
    }

    // 연구자 노드
    s += `<circle cx="${fmt(humanX)}" cy="158" r="7.5" fill="${COLORS.white}" stroke="${COLORS.stageDeep}" stroke-width="1.5"/>`;
    if (p > 0.68) {
      s += `<circle cx="${fmt(humanX)}" cy="125" r="14" fill="url(#sa-glow-gold)" opacity="${fmt(syncAlpha)}"/>`;
      s += txt(412, 194 - 16, '주도성 확보', { size: 7.8, fill: COLORS.gold, anchor: 'end', weight: 700, opacity: syncAlpha });
    }

    return s;
  },
  caption(p) {
    if (p < 0.36) return '효율적인 AI는 연구자의 사유보다 앞서 다음 단계를 선점하려 합니다.';
    if (p < 0.62) return '망설임과 제동(관계적 트러블)이 알고리즘의 과속을 멈춰 세웁니다.';
    return '‘느린 AI’로 속도를 조율할 때 연구자의 시간적 자유와 주도성이 살아납니다.';
  },
};

// ------------------------------------------------------------
// Scene 3: polyphony — 평평한 평균화(Flattening)를 깨는 바흐찐의 다성성·교향화
// ------------------------------------------------------------
const polyphony = {
  id: 'polyphony',
  label: '평평한 평균화 vs. 다성적 교향화',
  seconds: 11,
  backdrop() {
    return `${stageDefs('pp')}
      <rect width="480" height="240" fill="url(#pp-bg)"/>
      ${dotGrid(20, 28, 440, 184, 24, 0.7)}

      <!-- 중앙: 5대 트러블 프리즘 -->
      <line x1="240" y1="44" x2="240" y2="196" stroke="${COLORS.mistFaint}" stroke-dasharray="3 3"/>
      ${txt(78, 44, '원문 · 다중 목소리', { size: 8.5, fill: COLORS.mist, weight: 700 })}
      ${txt(240, 44, '트러블 프리즘', { size: 8.5, fill: COLORS.ember, weight: 700 })}
      ${txt(396, 44, '다성적 교향화', { size: 8.5, fill: COLORS.gold, weight: 700 })}

      ${txt(20, 18, '03 · FLATTENING VS. POLYPHONY', { size: 8.5, fill: COLORS.mist, anchor: 'start', weight: 700, letterSpacing: '0.8' })}
      ${txt(460, 18, '바흐찐 · 다성악', { size: 8.5, fill: COLORS.gold, anchor: 'end', weight: 600 })}
    `;
  },
  draw(p) {
    let s = '';

    // 좌측 -> 중앙: 3개의 고유 목소리 파형
    const voices = [
      { label: '연구자 원문', color: COLORS.gold, freq: 0.09, amp: 14, baseY: 94 },
      { label: 'soul.md', color: COLORS.white, freq: 0.13, amp: 10, baseY: 126 },
      { label: '다중 모델', color: COLORS.mist, freq: 0.07, amp: 12, baseY: 158 },
    ];

    const flattenP = easeInOutCubic(seg(p, 0.18, 0.45));
    const prismOpen = easeOutCubic(seg(p, 0.44, 0.68));
    const polyP = easeOutCubic(seg(p, 0.56, 0.92));

    // 좌측 파형
    voices.forEach((v, idx) => {
      let path = '';
      for (let x = 28; x <= 236; x += 4) {
        const edge = clamp((x - 28) / 28);
        const flat = flattenP * clamp((x - 120) / 96);
        const y = lerp(v.baseY, 126, flat * 0.9) + Math.sin(x * v.freq - p * 8 + idx * 1.4) * v.amp * edge * (1 - flat * 0.92);
        path += (x === 28 ? 'M' : 'L') + `${x},${fmt(y)} `;
      }
      s += `<path d="${path}" fill="none" stroke="${v.color}" stroke-width="${idx === 0 ? 1.9 : 1.3}" opacity="${fmt(0.92)}"/>`;
    });

    // 평평화 경고 배지 (초중반)
    if (flattenP > 0.25 && prismOpen < 0.7) {
      const a = flattenP * (1 - prismOpen);
      s += `<rect x="134" y="138" width="94" height="17" rx="4" fill="${COLORS.stage}" stroke="${COLORS.ember}" stroke-width="0.9" opacity="${fmt(a)}"/>`;
      s += txt(181, 146.5, '평평한 글쓰기', { size: 7.8, fill: COLORS.ember, weight: 700, opacity: a });
    }

    // 중앙: 5대 트러블 프리즘 (해석·관계·인식·기술·양가)
    const troubles = ['해석', '관계', '인식', '기술', '양가'];
    troubles.forEach((label, i) => {
      const ty = lerp(126, 68 + i * 29, prismOpen);
      const scale = lerp(0.5, 1, prismOpen);
      s += `<g transform="translate(240, ${fmt(ty)}) scale(${fmt(scale)})" opacity="${fmt(Math.max(0.25, prismOpen))}">
        <rect x="-24" y="-9.5" width="48" height="19" rx="9.5" fill="${COLORS.stageDeep}" stroke="${COLORS.ember}" stroke-width="1.1"/>
        <text x="0" y="0.5" fill="${COLORS.white}" font-size="7.8" font-weight="700" font-family="${FONT_SANS}" text-anchor="middle" dominant-baseline="middle">${label}</text>
      </g>`;
    });

    // 우측: 다성적 교향화 아크 (각자의 진폭을 유지하며 공존)
    if (polyP > 0) {
      const endX = lerp(266, 452, polyP);
      voices.forEach((v, idx) => {
        let path = '';
        for (let x = 266; x <= endX; x += 4) {
          const prog = (x - 266) / 186;
          const y = lerp(126, v.baseY + (idx - 1) * 10, easeOutCubic(prog)) + Math.sin(x * v.freq * 1.1 - p * 7 + idx * 2) * (v.amp * 0.95);
          path += (x === 266 ? 'M' : 'L') + `${x},${fmt(y)} `;
        }
        s += `<path d="${path}" fill="none" stroke="${v.color}" stroke-width="${idx === 0 ? 2.1 : 1.5}" opacity="${fmt(polyP)}"/>`;
        if (polyP > 0.72) {
          const labelY = v.baseY + (idx - 1) * 10;
          const labelFill = idx === 2 ? '#3C516E' : v.color;
          s += `<rect x="404" y="${fmt(labelY - 19)}" width="50" height="13" rx="4" fill="${COLORS.stage}" opacity="${fmt(seg(polyP, 0.72, 1) * 0.92)}"/>`;
          s += txt(452, labelY - 12.5, v.label, { size: 7.4, fill: labelFill, anchor: 'end', weight: 700, opacity: seg(polyP, 0.72, 1) });
        }
      });
    }

    return s;
  },
  caption(p) {
    if (p < 0.34) return '통계적 평균화는 사유의 날카로운 모서리를 깎아 평평한 텍스트로 만듭니다.';
    if (p < 0.66) return '다섯 가지 트러블(해석·관계·인식·기술·양가)을 포착해 연구자의 목소리를 지킵니다.';
    return '서로 다른 목소리를 지우지 않고 조율할 때 바흐찐적 다성성(교향화)이 열립니다.';
  },
};

export const llmWikiFigure = {
  id: 'llm-wiki',
  eyebrow: '2026 · 『국어국문학』 제216호',
  title: '트러블과 함께 읽기: AI 에이전트 기반 LLM Wiki 구축 과정의 대화',
  description:
    'AI 에이전트와 협업해 개인 지식 위키(LLM Wiki)를 구축하며 마주한 마찰(트러블)을 오류가 아닌 비판적·성찰적 연구 방법론으로 전환하는 과정을 3개 장면으로 시각화합니다.',
  links: [
    { label: 'KCI 논문 ↗', href: 'https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART003390446' },
    { label: 'LLM Wiki Agent ↗', href: 'https://daewonnoh.github.io/LLM-Wiki-Agent/' },
  ],
  scenes: [wikiGarden, slowAI, polyphony],
};

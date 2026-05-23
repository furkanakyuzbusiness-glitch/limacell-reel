// scenes.jsx — Limacell battery conversion reel
// 9:16 vertical. Three scenes:
//   0:00–0:04  Scene 1: 3-tekerli kargo aracı
//   0:04–0:07  Scene 2: 45 Ah jel akü (eski)
//   0:07–0:12  Scene 3: BİZ NE YAPTIK → 105 Ah Lityum Demir Fosfat

const GREEN = '#C8F12F';
const BG = '#0a0a0a';
const WHITE = '#FFFFFF';
const DIM = '#3a3a3a';

// ── Helpers ─────────────────────────────────────────────────────────────────

// Spring-ish ease using a tuned interpolate
const spring = (t) => {
  // overshoot + settle
  const c = 1.6;
  if (t >= 1) return 1;
  return 1 + Math.exp(-6 * t) * -Math.cos(t * 9) + (Math.exp(-6 * t) * c * 0); // simple overshoot
};

// Simple "pop" easing: overshoot, settle
const popEase = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  // damped oscillation
  return 1 - Math.exp(-5 * t) * Math.cos(t * 8.5);
};

// ── Background grid (subtle, animated) ──────────────────────────────────────

function BackgroundGrid() {
  const t = useTime();
  // slowly drifting grid
  const offset = (t * 14) % 80;
  return (
    <div style={{
      position: 'absolute', inset: 0,
      backgroundImage:
        `linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
         linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)`,
      backgroundSize: '80px 80px',
      backgroundPosition: `0px ${offset}px, ${offset}px 0px`,
      maskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, #000 40%, transparent 95%)',
      WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, #000 40%, transparent 95%)',
      pointerEvents: 'none',
    }} />
  );
}

// ── Top chrome: brand + scene counter ───────────────────────────────────────

function TopChrome() {
  const t = useTime();
  let scene = 1;
  if (t >= 4 && t < 7) scene = 2;
  else if (t >= 7) scene = 3;

  return (
    <div style={{
      position: 'absolute', top: 60, left: 60, right: 60,
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      zIndex: 20,
    }}>
      {/* limacell wordmark */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: GREEN,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 0 20px ${GREEN}55`,
        }}>
          <div style={{
            width: 14, height: 18,
            background: BG,
            clipPath: 'polygon(40% 0, 100% 0, 60% 50%, 100% 50%, 0 100%, 40% 50%, 0 50%)',
          }} />
        </div>
        <div style={{
          color: WHITE,
          fontFamily: 'Inter, system-ui, sans-serif',
          fontWeight: 900,
          fontSize: 28,
          letterSpacing: '-0.04em',
        }}>
          limacell
        </div>
      </div>

      {/* scene counter */}
      <div style={{
        display: 'flex', gap: 8, alignItems: 'center',
      }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            width: i === scene ? 28 : 10,
            height: 10,
            borderRadius: 5,
            background: i === scene ? GREEN : 'rgba(255,255,255,0.15)',
            transition: 'all 280ms cubic-bezier(.4,.6,.2,1.2)',
            boxShadow: i === scene ? `0 0 12px ${GREEN}88` : 'none',
          }} />
        ))}
      </div>
    </div>
  );
}

// ── Bottom chrome: progress bar + timecode ──────────────────────────────────

function BottomChrome() {
  const { time, duration } = useTimeline();
  const pct = clamp((time / duration) * 100, 0, 100);

  return (
    <div style={{
      position: 'absolute', bottom: 80, left: 60, right: 60,
      zIndex: 20,
    }}>
      {/* Timecode row */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 18,
        fontFamily: 'JetBrains Mono, ui-monospace, monospace',
        color: 'rgba(255,255,255,0.6)',
        fontSize: 22,
        letterSpacing: '0.05em',
      }}>
        <span>
          <span style={{ color: GREEN, fontWeight: 700 }}>●</span>
          &nbsp;&nbsp;REC&nbsp;&nbsp;{time.toFixed(2).padStart(5, '0')}s
        </span>
        <span>{duration.toFixed(2)}s</span>
      </div>

      {/* Progress bar */}
      <div style={{
        position: 'relative',
        height: 6,
        background: 'rgba(255,255,255,0.1)',
        borderRadius: 3,
        overflow: 'visible',
      }}>
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: `${pct}%`,
          background: GREEN,
          borderRadius: 3,
          boxShadow: `0 0 16px ${GREEN}88`,
        }} />
        {/* Scene tick marks */}
        {[4/12, 7/12].map((p, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${p * 100}%`,
            top: -6, bottom: -6,
            width: 2,
            background: 'rgba(255,255,255,0.25)',
          }} />
        ))}
        {/* Playhead dot */}
        <div style={{
          position: 'absolute',
          left: `${pct}%`,
          top: '50%',
          width: 18, height: 18,
          marginLeft: -9, marginTop: -9,
          background: WHITE,
          borderRadius: 9,
          boxShadow: `0 0 20px ${GREEN}, 0 0 0 4px ${GREEN}33`,
        }} />
      </div>
    </div>
  );
}

// ── Cargo vehicle SVG (3-wheel) ─────────────────────────────────────────────

function CargoVehicle({ size = 1, animated = true }) {
  const { localTime, duration, progress } = useSprite();
  // subtle hover after entry
  const hoverY = animated ? Math.sin(localTime * 2.2) * 6 : 0;
  // wheel rotation
  const wheelRot = animated ? localTime * 360 : 0;

  return (
    <div style={{
      position: 'absolute',
      left: '50%', top: '46%',
      transform: `translate(-50%, -50%) translateY(${hoverY}px) scale(${size})`,
    }}>
      <svg width="720" height="480" viewBox="0 0 720 480" fill="none">
        {/* Ground shadow */}
        <ellipse cx="360" cy="420" rx="260" ry="14"
          fill={GREEN} opacity="0.18" />

        {/* CARGO BOX (rear) */}
        <g>
          <rect x="80" y="120" width="380" height="240"
            rx="10"
            fill="none" stroke={WHITE} strokeWidth="6" />
          {/* Door split */}
          <line x1="270" y1="130" x2="270" y2="350"
            stroke={WHITE} strokeWidth="4" strokeOpacity="0.5" />
          {/* Handles */}
          <rect x="245" y="225" width="14" height="30" fill={GREEN} />
          <rect x="281" y="225" width="14" height="30" fill={GREEN} />
          {/* Top hatch */}
          <rect x="120" y="100" width="300" height="22"
            fill={WHITE} />
          {/* limacell stamp inside cargo */}
          <text x="135" y="200"
            fill={GREEN}
            fontFamily="Inter, sans-serif"
            fontWeight="900"
            fontSize="32"
            letterSpacing="-1">
            limacell
          </text>
          <line x1="135" y1="215" x2="245" y2="215" stroke={GREEN} strokeWidth="3" />
          <text x="135" y="265"
            fill={WHITE}
            opacity="0.55"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="500"
            fontSize="16"
            letterSpacing="2">
            CARGO • TR
          </text>
        </g>

        {/* CABIN (front) */}
        <g>
          <path d="M 460 360 L 460 200 Q 460 170 490 170 L 580 170 Q 600 170 610 188 L 645 270 Q 650 280 650 295 L 650 360 Z"
            fill="none" stroke={WHITE} strokeWidth="6" strokeLinejoin="round" />
          {/* Windshield */}
          <path d="M 478 250 L 478 195 Q 478 185 488 185 L 575 185 Q 588 185 595 198 L 622 255 Z"
            fill={GREEN} opacity="0.85" />
          {/* Door line */}
          <line x1="525" y1="270" x2="525" y2="360" stroke={WHITE} strokeWidth="4" strokeOpacity="0.5" />
          {/* Headlight */}
          <circle cx="630" cy="320" r="10" fill={GREEN} />
        </g>

        {/* WHEELS — 1 front, 2 rear (3 total) */}
        {/* Rear wheel left */}
        <g transform={`rotate(${wheelRot} 160 380)`}>
          <circle cx="160" cy="380" r="48" fill={BG} stroke={WHITE} strokeWidth="6" />
          <circle cx="160" cy="380" r="18" fill={WHITE} />
          <line x1="160" y1="335" x2="160" y2="425" stroke={GREEN} strokeWidth="3" />
          <line x1="115" y1="380" x2="205" y2="380" stroke={GREEN} strokeWidth="3" />
        </g>
        {/* Rear wheel right */}
        <g transform={`rotate(${wheelRot} 380 380)`}>
          <circle cx="380" cy="380" r="48" fill={BG} stroke={WHITE} strokeWidth="6" />
          <circle cx="380" cy="380" r="18" fill={WHITE} />
          <line x1="380" y1="335" x2="380" y2="425" stroke={GREEN} strokeWidth="3" />
          <line x1="335" y1="380" x2="425" y2="380" stroke={GREEN} strokeWidth="3" />
        </g>
        {/* Front wheel */}
        <g transform={`rotate(${wheelRot} 580 380)`}>
          <circle cx="580" cy="380" r="48" fill={BG} stroke={WHITE} strokeWidth="6" />
          <circle cx="580" cy="380" r="18" fill={WHITE} />
          <line x1="580" y1="335" x2="580" y2="425" stroke={GREEN} strokeWidth="3" />
          <line x1="535" y1="380" x2="625" y2="380" stroke={GREEN} strokeWidth="3" />
        </g>

        {/* "3" wheel callout */}
        <g>
          <circle cx="270" cy="450" r="22" fill={GREEN} />
          <text x="270" y="460" fill={BG} textAnchor="middle"
            fontFamily="Inter, sans-serif" fontWeight="900" fontSize="28">3</text>
        </g>
      </svg>
    </div>
  );
}

// ── Battery SVGs ────────────────────────────────────────────────────────────

function OldBattery() {
  const { localTime } = useSprite();
  // slight wobble — feels heavy & tired
  const wobble = Math.sin(localTime * 1.6) * 2;
  return (
    <div style={{
      position: 'absolute', left: '50%', top: '44%',
      transform: `translate(-50%, -50%) rotate(${wobble}deg)`,
    }}>
      <svg width="540" height="420" viewBox="0 0 540 420" fill="none">
        {/* shadow */}
        <ellipse cx="270" cy="380" rx="200" ry="12" fill="#fff" opacity="0.08" />

        {/* terminals */}
        <rect x="120" y="40" width="80" height="40" rx="4" fill="#6a6a6a" />
        <rect x="340" y="40" width="80" height="40" rx="4" fill="#6a6a6a" />
        {/* + / - symbols */}
        <line x1="160" y1="50" x2="160" y2="70" stroke="#aaa" strokeWidth="4" />
        <line x1="150" y1="60" x2="170" y2="60" stroke="#aaa" strokeWidth="4" />
        <line x1="370" y1="60" x2="390" y2="60" stroke="#aaa" strokeWidth="4" />

        {/* body */}
        <rect x="80" y="80" width="380" height="280" rx="14"
          fill="#1a1a1a" stroke="#5a5a5a" strokeWidth="5" />

        {/* cells outline */}
        <line x1="155" y1="100" x2="155" y2="340" stroke="#3a3a3a" strokeWidth="3" />
        <line x1="231" y1="100" x2="231" y2="340" stroke="#3a3a3a" strokeWidth="3" />
        <line x1="308" y1="100" x2="308" y2="340" stroke="#3a3a3a" strokeWidth="3" />
        <line x1="385" y1="100" x2="385" y2="340" stroke="#3a3a3a" strokeWidth="3" />

        {/* worn label */}
        <rect x="120" y="170" width="300" height="100" rx="6"
          fill="#2a2a2a" stroke="#4a4a4a" strokeWidth="2" />
        <text x="270" y="215" textAnchor="middle"
          fill="#888"
          fontFamily="Inter, sans-serif" fontWeight="900" fontSize="42">
          GEL
        </text>
        <text x="270" y="250" textAnchor="middle"
          fill="#666"
          fontFamily="JetBrains Mono, monospace" fontWeight="500" fontSize="16" letterSpacing="3">
          12V • LEAD-ACID
        </text>

        {/* drips / wear marks */}
        <path d="M 100 90 Q 105 110 100 130" stroke="#4a3a2a" strokeWidth="3" fill="none" opacity="0.7" />
        <circle cx="445" cy="320" r="6" fill="#3a2a1a" opacity="0.6" />
      </svg>
    </div>
  );
}

function NewBattery({ glow = 1 }) {
  const { localTime } = useSprite();
  // gentle pulse
  const pulse = 0.85 + Math.sin(localTime * 3) * 0.15;
  const hoverY = Math.sin(localTime * 2.0) * 6;

  return (
    <div style={{
      position: 'absolute', left: '50%', top: '44%',
      transform: `translate(-50%, -50%) translateY(${hoverY}px)`,
      filter: `drop-shadow(0 0 ${30 * glow * pulse}px ${GREEN})`,
    }}>
      <svg width="540" height="420" viewBox="0 0 540 420" fill="none">
        {/* glow halo */}
        <ellipse cx="270" cy="220" rx="260" ry="180" fill={GREEN} opacity={0.10 * pulse} />

        {/* terminals */}
        <rect x="120" y="40" width="80" height="40" rx="4" fill={GREEN} />
        <rect x="340" y="40" width="80" height="40" rx="4" fill={WHITE} />
        <line x1="160" y1="50" x2="160" y2="70" stroke={BG} strokeWidth="5" />
        <line x1="150" y1="60" x2="170" y2="60" stroke={BG} strokeWidth="5" />
        <line x1="370" y1="60" x2="390" y2="60" stroke={BG} strokeWidth="5" />

        {/* body */}
        <rect x="80" y="80" width="380" height="280" rx="22"
          fill={BG} stroke={GREEN} strokeWidth="5" />
        <rect x="92" y="92" width="356" height="256" rx="16"
          fill="none" stroke={WHITE} strokeWidth="1" strokeOpacity="0.2" />

        {/* charge segments */}
        {[0, 1, 2, 3, 4].map(i => (
          <rect key={i}
            x={110 + i * 67} y={120}
            width="50" height="200" rx="6"
            fill={GREEN}
            opacity={0.4 + (Math.sin(localTime * 4 + i * 0.6) + 1) * 0.3}
          />
        ))}

        {/* lightning bolt */}
        <path d="M 270 145 L 230 235 L 270 235 L 250 305 L 310 215 L 270 215 Z"
          fill={WHITE} stroke={BG} strokeWidth="2" />

        {/* badge */}
        <rect x="170" y="335" width="200" height="32" rx="16" fill={GREEN} />
        <text x="270" y="357" textAnchor="middle"
          fill={BG}
          fontFamily="JetBrains Mono, monospace" fontWeight="800" fontSize="14" letterSpacing="3">
          LiFePO₄ • 12V
        </text>

        {/* sparkle dots */}
        {[[40, 60], [490, 100], [50, 280], [490, 340]].map(([x, y], i) => {
          const o = (Math.sin(localTime * 3 + i * 1.7) + 1) * 0.5;
          return <circle key={i} cx={x} cy={y} r={4} fill={GREEN} opacity={o} />;
        })}
      </svg>
    </div>
  );
}

// ── Animated number counter ─────────────────────────────────────────────────

function CountUp({ from, to, start, end, ease = Easing.easeOutCubic, suffix = '', style }) {
  const t = useTime();
  let n = from;
  if (t >= start && t <= end) {
    const local = (t - start) / (end - start);
    n = from + (to - from) * ease(clamp(local, 0, 1));
  } else if (t > end) {
    n = to;
  }
  return <span style={style}>{Math.round(n)}{suffix}</span>;
}

// ── Word-by-word kinetic typography ─────────────────────────────────────────

function WordsPop({ words, baseStart = 0, perWord = 0.15, x, y, fontSize = 120,
                   color = WHITE, accentIndices = [], align = 'center' }) {
  const { localTime } = useSprite();
  return (
    <div style={{
      position: 'absolute',
      left: x, top: y,
      transform: `translate(${align === 'center' ? '-50%' : '0'}, 0)`,
      display: 'flex', flexWrap: 'nowrap', gap: `0 ${Math.round(fontSize * 0.16)}px`,
      whiteSpace: 'nowrap',
      justifyContent: align === 'center' ? 'center' : 'flex-start',
      alignItems: 'baseline',
    }}>
      {words.map((w, i) => {
        const wordStart = baseStart + i * perWord;
        const t = clamp((localTime - wordStart) / 0.35, 0, 1);
        const ease = popEase(t);
        const opacity = t > 0 ? 1 : 0;
        const scale = 0.6 + 0.4 * ease;
        const ty = (1 - ease) * 30;
        const isAccent = accentIndices.includes(i);
        return (
          <span key={i} style={{
            display: 'inline-block',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontWeight: 900,
            fontSize,
            color: isAccent ? GREEN : color,
            letterSpacing: '-0.04em',
            lineHeight: 1,
            opacity,
            transform: `translateY(${ty}px) scale(${scale})`,
            textShadow: isAccent ? `0 0 30px ${GREEN}88` : 'none',
            willChange: 'transform, opacity',
          }}>
            {w}
          </span>
        );
      })}
    </div>
  );
}

// ── Scene 1: 3-wheel cargo vehicle (0:00–0:04) ──────────────────────────────

function Scene1() {
  const { localTime } = useSprite();
  // Spring entry on vehicle
  const entryT = clamp(localTime / 0.6, 0, 1);
  const vScale = 0.3 + 0.7 * popEase(entryT);

  return (
    <>
      {/* Caption above */}
      <div style={{
        position: 'absolute',
        left: 60, right: 60, top: 200,
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-block',
          padding: '10px 22px',
          background: 'transparent',
          border: `2px solid ${GREEN}`,
          borderRadius: 999,
          color: GREEN,
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: '0.2em',
          opacity: clamp(localTime / 0.4, 0, 1),
          transform: `translateY(${(1 - clamp(localTime / 0.4, 0, 1)) * 20}px)`,
        }}>
          SAHNE 01 — ARAÇ
        </div>
      </div>

      {/* The vehicle */}
      <div style={{
        position: 'absolute', inset: 0,
        transform: `scale(${vScale})`,
        transformOrigin: 'center 46%',
      }}>
        <CargoVehicle />
      </div>

      {/* Kinetic words below */}
      <WordsPop
        words={['3', 'TEKERLİ']}
        baseStart={0.8}
        perWord={0.18}
        x={540} y={1180}
        fontSize={140}
        accentIndices={[0]}
      />
      <WordsPop
        words={['KARGO', 'ARACI']}
        baseStart={1.4}
        perWord={0.18}
        x={540} y={1370}
        fontSize={120}
      />

      {/* Subtitle */}
      <div style={{
        position: 'absolute',
        left: 60, right: 60, top: 1570,
        textAlign: 'center',
        color: 'rgba(255,255,255,0.55)',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontWeight: 500,
        fontSize: 28,
        lineHeight: 1.4,
        opacity: clamp((localTime - 2.0) / 0.5, 0, 1),
      }}>
        Müşterimizin <span style={{ color: WHITE, fontWeight: 700 }}>kargo dağıtımı</span> yaptığı araç
      </div>
    </>
  );
}

// ── Scene 2: 45 Ah jel akü (0:04–0:07) ──────────────────────────────────────

function Scene2() {
  const { localTime } = useSprite();

  // slide-in from right (vehicle slid OUT to right, this slides IN from right)
  const slideT = Easing.easeOutQuad(clamp(localTime / 0.7, 0, 1));
  const tx = (1 - slideT) * 700;

  return (
    <>
      {/* Caption */}
      <div style={{
        position: 'absolute',
        left: 60, right: 60, top: 200,
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-block',
          padding: '10px 22px',
          border: `2px solid rgba(255,255,255,0.4)`,
          borderRadius: 999,
          color: 'rgba(255,255,255,0.7)',
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: '0.2em',
          opacity: clamp(localTime / 0.4, 0, 1),
        }}>
          SAHNE 02 — ORİJİNAL AKÜ
        </div>
      </div>

      <div style={{
        position: 'absolute', inset: 0,
        transform: `translateX(${tx}px)`,
        opacity: clamp(localTime / 0.4, 0, 1),
      }}>
        <OldBattery />
      </div>

      {/* Big "45" reading */}
      <div style={{
        position: 'absolute',
        left: 540, top: 1080,
        transform: 'translate(-50%, 0)',
        display: 'flex', alignItems: 'baseline', gap: 16,
        opacity: clamp((localTime - 0.8) / 0.5, 0, 1),
      }}>
        <span style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontWeight: 900,
          fontSize: 280,
          color: 'rgba(255,255,255,0.85)',
          letterSpacing: '-0.06em',
          lineHeight: 0.85,
        }}>45</span>
        <span style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontWeight: 700,
          fontSize: 80,
          color: 'rgba(255,255,255,0.5)',
          letterSpacing: '-0.03em',
        }}>Ah</span>
      </div>

      <WordsPop
        words={['JEL', 'AKÜ']}
        baseStart={1.4}
        perWord={0.25}
        x={540} y={1380}
        fontSize={140}
        color="rgba(255,255,255,0.85)"
      />

      {/* Subtitle */}
      <div style={{
        position: 'absolute',
        left: 60, right: 60, top: 1560,
        textAlign: 'center',
        color: 'rgba(255,255,255,0.45)',
        fontFamily: 'JetBrains Mono, monospace',
        fontWeight: 500,
        fontSize: 24,
        letterSpacing: '0.15em',
        opacity: clamp((localTime - 1.8) / 0.4, 0, 1),
      }}>
        AĞIR • SINIRLI • ESKİ TEKNOLOJİ
      </div>
    </>
  );
}

// ── Scene 3: "BİZ NE YAPTIK?" → 105 Ah LiFePO₄ (0:07–0:12) ──────────────────

function Scene3() {
  const { localTime } = useSprite();

  // Phase 1 (0–1.5s): BIG "BİZ NE YAPTIK?" question pops, scales 1.5→1
  const qOut = localTime > 1.5;
  const qT = clamp(localTime / 0.45, 0, 1);
  const qScale = 1.5 + (1 - 1.5) * Easing.easeOutBack(qT);
  const qOpacity = qOut ? clamp(1 - (localTime - 1.5) / 0.3, 0, 1) : clamp(localTime / 0.2, 0, 1);

  // Phase 2 (1.5s+): new battery appears
  const batteryStart = 1.4;
  const bT = clamp((localTime - batteryStart) / 0.7, 0, 1);
  const bScale = 0.5 + 0.5 * popEase(bT);
  const bOpacity = clamp((localTime - batteryStart) / 0.5, 0, 1);

  // Counter runs 2.0s → 3.0s, from 45 → 105
  const counterStart = 2.0;
  const counterEnd = 3.1;

  // Final reveal of "LİTYUM DEMİR FOSFAT" at 3.2s
  const finalStart = 3.3;

  // Lightning flash at 1.5 (when question disappears + battery arrives)
  const flashT = clamp((localTime - 1.4) / 0.4, 0, 1);
  const flashOpacity = flashT < 1 ? (1 - flashT) * 0.85 : 0;

  return (
    <>
      {/* Caption */}
      <div style={{
        position: 'absolute',
        left: 60, right: 60, top: 200,
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-block',
          padding: '10px 22px',
          background: GREEN,
          borderRadius: 999,
          color: BG,
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 800,
          fontSize: 24,
          letterSpacing: '0.2em',
          opacity: clamp((localTime - 1.8) / 0.4, 0, 1),
          boxShadow: `0 0 24px ${GREEN}88`,
        }}>
          SAHNE 03 — ÇÖZÜM
        </div>
      </div>

      {/* Flash overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: GREEN,
        opacity: flashOpacity * 0.18,
        pointerEvents: 'none',
      }} />

      {/* Big question */}
      {qOpacity > 0 && (
        <div style={{
          position: 'absolute',
          left: '50%', top: '38%',
          transform: `translate(-50%, -50%) scale(${qScale})`,
          opacity: qOpacity,
          textAlign: 'center',
          width: '90%',
        }}>
          <div style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontWeight: 900,
            fontSize: 180,
            lineHeight: 0.95,
            color: GREEN,
            letterSpacing: '-0.05em',
            textShadow: `0 0 40px ${GREEN}, 0 0 80px ${GREEN}66`,
          }}>
            BİZ NE<br/>YAPTIK?
          </div>
        </div>
      )}

      {/* New battery */}
      {bOpacity > 0 && (
        <div style={{
          position: 'absolute', inset: 0,
          transform: `scale(${bScale})`,
          transformOrigin: 'center 44%',
          opacity: bOpacity,
        }}>
          <NewBattery />
        </div>
      )}

      {/* Counter / final readout */}
      {localTime >= counterStart && (
        <div style={{
          position: 'absolute',
          left: 540, top: 1060,
          transform: 'translate(-50%, 0)',
          display: 'flex', alignItems: 'baseline', gap: 16,
        }}>
          <span style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontWeight: 900,
            fontSize: 320,
            color: GREEN,
            letterSpacing: '-0.06em',
            lineHeight: 0.85,
            textShadow: `0 0 40px ${GREEN}aa, 0 0 80px ${GREEN}55`,
            fontVariantNumeric: 'tabular-nums',
          }}>
            <CountUp
              from={45} to={105}
              start={counterStart} end={counterEnd}
              ease={Easing.easeOutCubic}
              style={{ display: 'inline-block', minWidth: '3ch', textAlign: 'right' }}
            />
          </span>
          <span style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontWeight: 700,
            fontSize: 90,
            color: WHITE,
            letterSpacing: '-0.03em',
          }}>Ah</span>
        </div>
      )}

      {/* "LİTYUM DEMİR FOSFAT" */}
      {localTime >= finalStart && (
        <WordsPop
          words={['LİTYUM', 'DEMİR', 'FOSFAT']}
          baseStart={finalStart}
          perWord={0.12}
          x={540} y={1450}
          fontSize={88}
          color={WHITE}
        />
      )}

      {/* Subtitle: jump indicator */}
      {localTime >= counterEnd && (
        <div style={{
          position: 'absolute',
          left: 60, right: 60, top: 1620,
          textAlign: 'center',
          opacity: clamp((localTime - counterEnd) / 0.4, 0, 1),
          display: 'flex', justifyContent: 'center', gap: 12,
          alignItems: 'center',
        }}>
          <span style={{
            color: 'rgba(255,255,255,0.5)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 26, fontWeight: 700, letterSpacing: '0.1em',
          }}>+60 Ah</span>
          <span style={{
            color: GREEN,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 26, fontWeight: 800, letterSpacing: '0.1em',
            padding: '4px 12px',
            border: `2px solid ${GREEN}`,
            borderRadius: 8,
          }}>+%133 KAPASİTE</span>
        </div>
      )}
    </>
  );
}

// ── Scene transition flash ──────────────────────────────────────────────────

function Transition({ at, duration = 0.25 }) {
  const t = useTime();
  if (t < at - 0.05 || t > at + duration) return null;
  const local = (t - (at - 0.05)) / (duration + 0.05);
  const op = local < 0.3 ? local / 0.3 : 1 - (local - 0.3) / 0.7;
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: WHITE,
      opacity: clamp(op, 0, 1) * 0.4,
      pointerEvents: 'none',
      mixBlendMode: 'screen',
    }} />
  );
}

// ── Live timestamp label for review ─────────────────────────────────────────

function LiveLabel() {
  const t = useTime();
  React.useEffect(() => {
    const root = document.querySelector('[data-video-root]');
    if (root) root.setAttribute('data-screen-label', `t=${t.toFixed(1)}s`);
  }, [Math.floor(t)]);
  return null;
}

// ── Root ────────────────────────────────────────────────────────────────────

function LimacellReel() {
  return (
    <Stage width={1080} height={1920} duration={12} background={BG} persistKey="limacell">
      <BackgroundGrid />
      <TopChrome />

      <Sprite start={0} end={4}>
        <Scene1 />
      </Sprite>

      <Sprite start={4} end={7}>
        <Scene2 />
      </Sprite>

      <Sprite start={7} end={12}>
        <Scene3 />
      </Sprite>

      <Transition at={4} />
      <Transition at={7} />

      <BottomChrome />
      <LiveLabel />
    </Stage>
  );
}

Object.assign(window, {
  LimacellReel,
  // shared helpers/constants for overlay-scenes.jsx
  GREEN, BG, WHITE, DIM,
  popEase,
  WordsPop, CountUp,
});

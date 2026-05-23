// overlay-scenes.jsx — Reels-style overlays designed to sit on top of a video.
// Reuses popEase, WordsPop, CountUp, etc. from scenes.jsx (loaded first).

// Pull shared helpers/constants from window (each Babel script has its own scope).
const { GREEN, BG, WHITE, popEase, WordsPop, CountUp } = window;

// ── Chrome (top brand + scene counter, bottom timecode) ─────────────────────

function OverlayTopChrome() {
  const t = useTime();
  let scene = 1;
  if (t >= 4 && t < 7) scene = 2;
  else if (t >= 7) scene = 3;
  return (
    <div style={{
      position: 'absolute', top: 60, left: 60, right: 60,
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      zIndex: 20, pointerEvents: 'none',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 18px 10px 12px',
        background: 'rgba(10,10,10,0.55)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 999,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: GREEN,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 0 18px ${GREEN}66`,
        }}>
          <div style={{
            width: 14, height: 18,
            background: BG,
            clipPath: 'polygon(40% 0, 100% 0, 60% 50%, 100% 50%, 0 100%, 40% 50%, 0 50%)',
          }} />
        </div>
        <div style={{
          color: WHITE, fontWeight: 900, fontSize: 26,
          letterSpacing: '-0.04em',
        }}>limacell</div>
      </div>

      <div style={{
        display: 'flex', gap: 8, alignItems: 'center',
        padding: '12px 16px',
        background: 'rgba(10,10,10,0.55)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 999,
      }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            width: i === scene ? 24 : 8,
            height: 8, borderRadius: 4,
            background: i === scene ? GREEN : 'rgba(255,255,255,0.25)',
            transition: 'all 280ms cubic-bezier(.4,.6,.2,1.2)',
            boxShadow: i === scene ? `0 0 10px ${GREEN}88` : 'none',
          }} />
        ))}
      </div>
    </div>
  );
}

function OverlayBottomChrome() {
  const { time, duration } = useTimeline();
  const pct = clamp((time / duration) * 100, 0, 100);
  return (
    <div style={{
      position: 'absolute', bottom: 60, left: 60, right: 60,
      zIndex: 20, pointerEvents: 'none',
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 14,
        fontFamily: 'JetBrains Mono, ui-monospace, monospace',
        color: 'rgba(255,255,255,0.85)',
        fontSize: 20, fontWeight: 600, letterSpacing: '0.08em',
        textShadow: '0 2px 8px rgba(0,0,0,0.6)',
      }}>
        <span>
          <span style={{ color: GREEN }}>●</span>&nbsp;&nbsp;LIVE&nbsp;&nbsp;{time.toFixed(2).padStart(5,'0')}s
        </span>
        <span style={{ color: 'rgba(255,255,255,0.55)' }}>{duration.toFixed(2)}s</span>
      </div>
      <div style={{
        position: 'relative', height: 4,
        background: 'rgba(255,255,255,0.18)',
        borderRadius: 2, overflow: 'visible',
      }}>
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: `${pct}%`,
          background: GREEN,
          borderRadius: 2,
          boxShadow: `0 0 12px ${GREEN}88`,
        }} />
        <div style={{
          position: 'absolute', left: `${pct}%`, top: '50%',
          width: 16, height: 16, marginLeft: -8, marginTop: -8,
          background: WHITE, borderRadius: 8,
          boxShadow: `0 0 16px ${GREEN}, 0 0 0 4px ${GREEN}33`,
        }} />
      </div>
    </div>
  );
}

// ── Compact icon overlays (smaller / chip-like so video shows through) ──────

function VehicleChip() {
  const { localTime } = useSprite();
  const entryT = clamp(localTime / 0.5, 0, 1);
  const ease = popEase(entryT);
  const scale = 0.5 + 0.5 * ease;
  const opacity = ease;
  const hoverY = Math.sin(localTime * 2.2) * 4;
  const wheelRot = localTime * 220;

  return (
    <div style={{
      position: 'absolute',
      left: '50%', top: 660,
      transform: `translate(-50%, 0) translateY(${hoverY}px) scale(${scale})`,
      opacity,
      transformOrigin: 'center',
    }}>
      <div style={{
        padding: '36px 40px',
        background: 'rgba(10,10,10,0.55)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: `1.5px solid ${GREEN}44`,
        borderRadius: 28,
        boxShadow: `0 0 40px ${GREEN}22, 0 30px 60px rgba(0,0,0,0.5)`,
      }}>
        <svg width="540" height="320" viewBox="0 0 720 480" fill="none">
          <ellipse cx="360" cy="420" rx="240" ry="10" fill={GREEN} opacity="0.18" />
          {/* cargo box */}
          <rect x="80" y="120" width="380" height="240" rx="10"
            fill="none" stroke={WHITE} strokeWidth="6" />
          <line x1="270" y1="130" x2="270" y2="350" stroke={WHITE} strokeWidth="4" strokeOpacity="0.5" />
          <rect x="245" y="225" width="14" height="30" fill={GREEN} />
          <rect x="281" y="225" width="14" height="30" fill={GREEN} />
          <rect x="120" y="100" width="300" height="22" fill={WHITE} />
          <text x="135" y="200" fill={GREEN} fontFamily="Inter, sans-serif"
            fontWeight="900" fontSize="34" letterSpacing="-1">limacell</text>
          <line x1="135" y1="215" x2="245" y2="215" stroke={GREEN} strokeWidth="3" />
          <text x="135" y="270" fill={WHITE} opacity="0.55"
            fontFamily="JetBrains Mono, monospace" fontWeight="500" fontSize="18" letterSpacing="3">
            CARGO • TR
          </text>
          {/* cabin */}
          <path d="M 460 360 L 460 200 Q 460 170 490 170 L 580 170 Q 600 170 610 188 L 645 270 Q 650 280 650 295 L 650 360 Z"
            fill="none" stroke={WHITE} strokeWidth="6" strokeLinejoin="round" />
          <path d="M 478 250 L 478 195 Q 478 185 488 185 L 575 185 Q 588 185 595 198 L 622 255 Z"
            fill={GREEN} opacity="0.85" />
          <line x1="525" y1="270" x2="525" y2="360" stroke={WHITE} strokeWidth="4" strokeOpacity="0.5" />
          <circle cx="630" cy="320" r="10" fill={GREEN} />
          {/* wheels */}
          {[160, 380, 580].map(cx => (
            <g key={cx} transform={`rotate(${wheelRot} ${cx} 380)`}>
              <circle cx={cx} cy="380" r="48" fill="#0a0a0a" stroke={WHITE} strokeWidth="6" />
              <circle cx={cx} cy="380" r="18" fill={WHITE} />
              <line x1={cx} y1="335" x2={cx} y2="425" stroke={GREEN} strokeWidth="3" />
              <line x1={cx-45} y1="380" x2={cx+45} y2="380" stroke={GREEN} strokeWidth="3" />
            </g>
          ))}
          {/* "3" callout */}
          <circle cx="270" cy="450" r="22" fill={GREEN} />
          <text x="270" y="460" fill={BG} textAnchor="middle"
            fontFamily="Inter, sans-serif" fontWeight="900" fontSize="28">3</text>
        </svg>
      </div>
    </div>
  );
}

function OldBatteryChip() {
  const { localTime } = useSprite();
  const entryT = clamp(localTime / 0.6, 0, 1);
  const scale = 0.7 + 0.3 * Easing.easeOutCubic(entryT);
  const opacity = entryT;
  const wobble = Math.sin(localTime * 1.6) * 1.5;
  return (
    <div style={{
      position: 'absolute',
      left: '50%', top: 700,
      transform: `translate(-50%, 0) scale(${scale}) rotate(${wobble}deg)`,
      opacity,
    }}>
      <div style={{
        padding: '34px 50px',
        background: 'rgba(10,10,10,0.6)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: '1.5px solid rgba(255,255,255,0.22)',
        borderRadius: 28,
        boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
      }}>
        <svg width="380" height="300" viewBox="0 0 540 420" fill="none">
          <rect x="120" y="40" width="80" height="40" rx="4" fill="#6a6a6a" />
          <rect x="340" y="40" width="80" height="40" rx="4" fill="#6a6a6a" />
          <line x1="160" y1="50" x2="160" y2="70" stroke="#aaa" strokeWidth="4" />
          <line x1="150" y1="60" x2="170" y2="60" stroke="#aaa" strokeWidth="4" />
          <line x1="370" y1="60" x2="390" y2="60" stroke="#aaa" strokeWidth="4" />
          <rect x="80" y="80" width="380" height="280" rx="14"
            fill="#1a1a1a" stroke="#6a6a6a" strokeWidth="5" />
          {[155, 231, 308, 385].map(x => (
            <line key={x} x1={x} y1="100" x2={x} y2="340" stroke="#3a3a3a" strokeWidth="3" />
          ))}
          <rect x="120" y="170" width="300" height="100" rx="6"
            fill="#2a2a2a" stroke="#4a4a4a" strokeWidth="2" />
          <text x="270" y="215" textAnchor="middle" fill="#aaa"
            fontFamily="Inter, sans-serif" fontWeight="900" fontSize="42">GEL</text>
          <text x="270" y="250" textAnchor="middle" fill="#777"
            fontFamily="JetBrains Mono, monospace" fontWeight="500" fontSize="16" letterSpacing="3">
            12V • LEAD-ACID
          </text>
        </svg>
      </div>
    </div>
  );
}

function NewBatteryChip() {
  const { localTime } = useSprite();
  const entryT = clamp(localTime / 0.5, 0, 1);
  const scale = 0.6 + 0.4 * popEase(entryT);
  const opacity = entryT;
  const pulse = 0.85 + Math.sin(localTime * 3) * 0.15;
  const hoverY = Math.sin(localTime * 2.0) * 4;
  return (
    <div style={{
      position: 'absolute',
      left: '50%', top: 700,
      transform: `translate(-50%, 0) scale(${scale}) translateY(${hoverY}px)`,
      opacity,
      filter: `drop-shadow(0 0 ${28 * pulse}px ${GREEN})`,
    }}>
      <div style={{
        padding: '34px 50px',
        background: 'rgba(10,10,10,0.65)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: `1.5px solid ${GREEN}`,
        borderRadius: 28,
        boxShadow: `0 0 40px ${GREEN}55, 0 30px 60px rgba(0,0,0,0.5)`,
      }}>
        <svg width="380" height="300" viewBox="0 0 540 420" fill="none">
          <ellipse cx="270" cy="220" rx="260" ry="180" fill={GREEN} opacity={0.10 * pulse} />
          <rect x="120" y="40" width="80" height="40" rx="4" fill={GREEN} />
          <rect x="340" y="40" width="80" height="40" rx="4" fill={WHITE} />
          <line x1="160" y1="50" x2="160" y2="70" stroke={BG} strokeWidth="5" />
          <line x1="150" y1="60" x2="170" y2="60" stroke={BG} strokeWidth="5" />
          <line x1="370" y1="60" x2="390" y2="60" stroke={BG} strokeWidth="5" />
          <rect x="80" y="80" width="380" height="280" rx="22"
            fill={BG} stroke={GREEN} strokeWidth="5" />
          {[0,1,2,3,4].map(i => (
            <rect key={i} x={110 + i * 67} y={120} width="50" height="200" rx="6"
              fill={GREEN}
              opacity={0.4 + (Math.sin(localTime * 4 + i * 0.6) + 1) * 0.3} />
          ))}
          <path d="M 270 145 L 230 235 L 270 235 L 250 305 L 310 215 L 270 215 Z"
            fill={WHITE} stroke={BG} strokeWidth="2" />
          <rect x="170" y="335" width="200" height="32" rx="16" fill={GREEN} />
          <text x="270" y="357" textAnchor="middle" fill={BG}
            fontFamily="JetBrains Mono, monospace" fontWeight="800" fontSize="14" letterSpacing="3">
            LiFePO₄ • 12V
          </text>
        </svg>
      </div>
    </div>
  );
}

// ── Scenes ──────────────────────────────────────────────────────────────────

function OverlayScene1() {
  const { localTime } = useSprite();
  return (
    <>
      {/* Top scene chip */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 220,
        textAlign: 'center',
        opacity: clamp(localTime / 0.4, 0, 1),
        transform: `translateY(${(1 - clamp(localTime / 0.4, 0, 1)) * 20}px)`,
      }}>
        <div style={{
          display: 'inline-block', padding: '10px 22px',
          border: `2px solid ${GREEN}`, borderRadius: 999,
          color: GREEN,
          background: 'rgba(10,10,10,0.5)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700, fontSize: 22, letterSpacing: '0.2em',
        }}>
          SAHNE 01 — ARAÇ
        </div>
      </div>

      <VehicleChip />

      <WordsPop
        words={['3', 'TEKERLİ']}
        baseStart={0.8} perWord={0.18}
        x={540} y={1230}
        fontSize={140}
        accentIndices={[0]}
      />
      <WordsPop
        words={['KARGO', 'ARACI']}
        baseStart={1.4} perWord={0.18}
        x={540} y={1410}
        fontSize={120}
      />

      <div style={{
        position: 'absolute', left: 60, right: 60, top: 1620,
        textAlign: 'center',
        color: 'rgba(255,255,255,0.8)',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontWeight: 500, fontSize: 28, lineHeight: 1.4,
        opacity: clamp((localTime - 2.0) / 0.5, 0, 1),
        textShadow: '0 2px 12px rgba(0,0,0,0.7)',
      }}>
        Müşterimizin <span style={{ color: WHITE, fontWeight: 800 }}>kargo dağıtımı</span> yaptığı araç
      </div>
    </>
  );
}

function OverlayScene2() {
  const { localTime } = useSprite();
  const slideT = Easing.easeOutQuad(clamp(localTime / 0.7, 0, 1));
  return (
    <>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 220,
        textAlign: 'center',
        opacity: clamp(localTime / 0.4, 0, 1),
      }}>
        <div style={{
          display: 'inline-block', padding: '10px 22px',
          border: '2px solid rgba(255,255,255,0.5)', borderRadius: 999,
          color: 'rgba(255,255,255,0.85)',
          background: 'rgba(10,10,10,0.5)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700, fontSize: 22, letterSpacing: '0.2em',
        }}>
          SAHNE 02 — ORİJİNAL AKÜ
        </div>
      </div>

      <div style={{
        position: 'absolute', inset: 0,
        transform: `translateX(${(1 - slideT) * 700}px)`,
        opacity: slideT,
      }}>
        <OldBatteryChip />
      </div>

      {/* 45 Ah big readout */}
      <div style={{
        position: 'absolute', left: 540, top: 1130,
        transform: 'translate(-50%, 0)',
        display: 'flex', alignItems: 'baseline', gap: 14,
        opacity: clamp((localTime - 0.8) / 0.5, 0, 1),
        textShadow: '0 4px 24px rgba(0,0,0,0.7)',
      }}>
        <span style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontWeight: 900, fontSize: 240,
          color: 'rgba(255,255,255,0.9)',
          letterSpacing: '-0.06em', lineHeight: 0.85,
        }}>45</span>
        <span style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontWeight: 700, fontSize: 72,
          color: 'rgba(255,255,255,0.55)',
        }}>Ah</span>
      </div>

      <WordsPop
        words={['JEL', 'AKÜ']}
        baseStart={1.4} perWord={0.25}
        x={540} y={1420}
        fontSize={130}
        color="rgba(255,255,255,0.92)"
      />

      <div style={{
        position: 'absolute', left: 60, right: 60, top: 1620,
        textAlign: 'center',
        color: 'rgba(255,255,255,0.7)',
        fontFamily: 'JetBrains Mono, monospace',
        fontWeight: 600, fontSize: 22, letterSpacing: '0.18em',
        opacity: clamp((localTime - 1.8) / 0.4, 0, 1),
        textShadow: '0 2px 8px rgba(0,0,0,0.7)',
      }}>
        AĞIR • SINIRLI • ESKİ TEKNOLOJİ
      </div>
    </>
  );
}

function OverlayScene3() {
  const { localTime } = useSprite();

  const qOut = localTime > 1.4;
  const qT = clamp(localTime / 0.45, 0, 1);
  const qScale = 1.5 + (1 - 1.5) * Easing.easeOutBack(qT);
  const qOpacity = qOut ? clamp(1 - (localTime - 1.4) / 0.3, 0, 1) : clamp(localTime / 0.2, 0, 1);

  const batteryStart = 1.3;
  const counterStart = 1.9;
  const counterEnd = 3.0;
  const finalStart = 3.2;

  const flashT = clamp((localTime - 1.3) / 0.4, 0, 1);
  const flashOpacity = flashT < 1 ? (1 - flashT) * 0.85 : 0;

  return (
    <>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 220,
        textAlign: 'center',
        opacity: clamp((localTime - 1.8) / 0.4, 0, 1),
      }}>
        <div style={{
          display: 'inline-block', padding: '10px 22px',
          background: GREEN, borderRadius: 999,
          color: BG,
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 800, fontSize: 22, letterSpacing: '0.2em',
          boxShadow: `0 0 24px ${GREEN}88`,
        }}>
          SAHNE 03 — ÇÖZÜM
        </div>
      </div>

      {/* Flash */}
      <div style={{
        position: 'absolute', inset: 0,
        background: GREEN, opacity: flashOpacity * 0.22,
        pointerEvents: 'none',
      }} />

      {/* "BİZ NE YAPTIK?" */}
      {qOpacity > 0 && (
        <div style={{
          position: 'absolute',
          left: '50%', top: '40%',
          transform: `translate(-50%, -50%) scale(${qScale})`,
          opacity: qOpacity,
          textAlign: 'center', width: '90%',
        }}>
          <div style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontWeight: 900, fontSize: 170, lineHeight: 0.95,
            color: GREEN,
            letterSpacing: '-0.05em',
            textShadow: `0 0 40px ${GREEN}, 0 0 80px ${GREEN}66, 0 6px 24px rgba(0,0,0,0.8)`,
          }}>
            BİZ NE<br/>YAPTIK?
          </div>
        </div>
      )}

      {/* New battery */}
      {localTime >= batteryStart && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <Sprite start={0} end={Infinity} keepMounted>
            <NewBatteryChipDelayed start={batteryStart} />
          </Sprite>
        </div>
      )}

      {/* Counter */}
      {localTime >= counterStart && (
        <div style={{
          position: 'absolute', left: 540, top: 1110,
          transform: 'translate(-50%, 0)',
          display: 'flex', alignItems: 'baseline', gap: 14,
          textShadow: `0 6px 30px rgba(0,0,0,0.8)`,
        }}>
          <span style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontWeight: 900, fontSize: 280,
            color: GREEN,
            letterSpacing: '-0.06em', lineHeight: 0.85,
            textShadow: `0 0 40px ${GREEN}aa, 0 0 80px ${GREEN}55`,
            fontVariantNumeric: 'tabular-nums',
          }}>
            <CountUp from={45} to={105}
              start={counterStart} end={counterEnd}
              ease={Easing.easeOutCubic}
              style={{ display: 'inline-block', minWidth: '3ch', textAlign: 'right' }}
            />
          </span>
          <span style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontWeight: 700, fontSize: 80, color: WHITE,
          }}>Ah</span>
        </div>
      )}

      {/* "LİTYUM DEMİR FOSFAT" */}
      {localTime >= finalStart && (
        <WordsPop
          words={['LİTYUM', 'DEMİR', 'FOSFAT']}
          baseStart={finalStart} perWord={0.12}
          x={540} y={1480}
          fontSize={80}
          color={WHITE}
        />
      )}

      {/* +%133 capacity */}
      {localTime >= counterEnd && (
        <div style={{
          position: 'absolute', left: 60, right: 60, top: 1640,
          opacity: clamp((localTime - counterEnd) / 0.4, 0, 1),
          display: 'flex', justifyContent: 'center', gap: 12, alignItems: 'center',
        }}>
          <span style={{
            color: 'rgba(255,255,255,0.7)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 24, fontWeight: 700, letterSpacing: '0.1em',
            textShadow: '0 2px 8px rgba(0,0,0,0.7)',
          }}>+60 Ah</span>
          <span style={{
            color: GREEN,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 24, fontWeight: 800, letterSpacing: '0.1em',
            padding: '4px 12px',
            background: 'rgba(10,10,10,0.55)',
            border: `2px solid ${GREEN}`, borderRadius: 8,
            boxShadow: `0 0 16px ${GREEN}55`,
          }}>+%133 KAPASİTE</span>
        </div>
      )}
    </>
  );
}

// helper: delay the battery chip's local-time clock so its entry animation
// runs from the moment it should appear (1.3s into scene3), not from t=0.
function NewBatteryChipDelayed({ start }) {
  const t = useTime();
  // synthesize a "local time" from outer time so NewBatteryChip animates from 0
  return (
    <SpriteContext.Provider value={{
      localTime: Math.max(0, t - 7 - start),
      duration: 5 - start,
      progress: clamp((t - 7 - start) / (5 - start), 0, 1),
      visible: true,
    }}>
      <NewBatteryChip />
    </SpriteContext.Provider>
  );
}

// ── Scene transitions ──────────────────────────────────────────────────────

function OverlayTransition({ at, duration = 0.25 }) {
  const t = useTime();
  if (t < at - 0.05 || t > at + duration) return null;
  const local = (t - (at - 0.05)) / (duration + 0.05);
  const op = local < 0.3 ? local / 0.3 : 1 - (local - 0.3) / 0.7;
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: WHITE,
      opacity: clamp(op, 0, 1) * 0.35,
      pointerEvents: 'none',
      mixBlendMode: 'screen',
    }} />
  );
}

// ── Live timestamp for review ───────────────────────────────────────────────

function OverlayLiveLabel() {
  const t = useTime();
  React.useEffect(() => {
    const root = document.querySelector('[data-video-root]');
    if (root) root.setAttribute('data-screen-label', `t=${t.toFixed(1)}s`);
  }, [Math.floor(t)]);
  return null;
}

// ── Root: video + overlays ─────────────────────────────────────────────────

function LimacellVideoReel() {
  return (
    <VideoStage
      src="assets/limacell.mp4"
      width={1080}
      height={1920}
      persistKey="limacell-vid"
    >
      <OverlayTopChrome />

      <Sprite start={0} end={4}>
        <OverlayScene1 />
      </Sprite>
      <Sprite start={4} end={7}>
        <OverlayScene2 />
      </Sprite>
      <Sprite start={7} end={12}>
        <OverlayScene3 />
      </Sprite>

      <OverlayTransition at={4} />
      <OverlayTransition at={7} />

      <OverlayBottomChrome />
      <OverlayLiveLabel />
    </VideoStage>
  );
}

Object.assign(window, { LimacellVideoReel });

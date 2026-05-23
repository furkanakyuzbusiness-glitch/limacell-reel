// video-stage.jsx — Video-backed timeline stage
// Plays an HTML5 <video> behind children, and pipes its currentTime
// into the same TimelineContext that animations.jsx uses, so every
// existing <Sprite> / useTime() / useSprite() works unmodified.

function VideoStage({
  src,
  poster,
  width = 1080,
  height = 1920,
  // override durationMs if you want; otherwise reads from video metadata
  duration: durationProp,
  startMuted = true,
  persistKey = 'videostage',
  children,
}) {
  const stageRef = React.useRef(null);
  const videoRef = React.useRef(null);
  const [time, setTime] = React.useState(0);
  const [duration, setDuration] = React.useState(durationProp || 12);
  const [playing, setPlaying] = React.useState(false);
  const [muted, setMuted] = React.useState(startMuted);
  const [scale, setScale] = React.useState(1);
  const [ready, setReady] = React.useState(false);
  const [hoverTime, setHoverTime] = React.useState(null);

  // restore last playhead
  React.useEffect(() => {
    try {
      const v = parseFloat(localStorage.getItem(persistKey + ':t') || '0');
      if (isFinite(v) && videoRef.current) {
        videoRef.current.currentTime = clamp(v, 0, duration);
      }
    } catch {}
    // eslint-disable-next-line
  }, [ready]);

  React.useEffect(() => {
    try { localStorage.setItem(persistKey + ':t', String(time)); } catch {}
  }, [time, persistKey]);

  // auto-scale to viewport
  React.useEffect(() => {
    if (!stageRef.current) return;
    const el = stageRef.current;
    const measure = () => {
      const barH = 60;
      const s = Math.min(
        el.clientWidth / width,
        (el.clientHeight - barH) / height
      );
      setScale(Math.max(0.05, s));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [width, height]);

  // video event wiring
  const onTimeUpdate = () => {
    if (videoRef.current) setTime(videoRef.current.currentTime);
  };
  const onLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(durationProp || videoRef.current.duration || 12);
      setReady(true);
    }
  };
  const onPlay = () => setPlaying(true);
  const onPause = () => setPlaying(false);

  const togglePlay = () => {
    const v = videoRef.current; if (!v) return;
    if (v.paused) { v.play().catch(()=>{}); } else { v.pause(); }
  };
  const seek = (t) => {
    const v = videoRef.current; if (!v) return;
    const nt = clamp(t, 0, duration);
    v.currentTime = nt;
    setTime(nt);
  };
  const resetVideo = () => seek(0);

  // keyboard
  React.useEffect(() => {
    const onKey = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (e.code === 'ArrowLeft') seek((videoRef.current?.currentTime || 0) - (e.shiftKey ? 1 : 0.1));
      else if (e.code === 'ArrowRight') seek((videoRef.current?.currentTime || 0) + (e.shiftKey ? 1 : 0.1));
      else if (e.key === '0' || e.code === 'Home') seek(0);
      else if (e.key === 'm' || e.key === 'M') setMuted(m => !m);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [duration]);

  const displayTime = hoverTime != null ? hoverTime : time;
  const ctxValue = React.useMemo(
    () => ({ time: displayTime, duration, playing, setTime: seek, setPlaying: togglePlay }),
    [displayTime, duration, playing]
  );

  return (
    <div
      ref={stageRef}
      style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center',
        background: '#000',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div style={{
        flex: 1, width: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', minHeight: 0,
      }}>
        <div style={{
          width, height,
          position: 'relative',
          transform: `scale(${scale})`,
          transformOrigin: 'center',
          flexShrink: 0,
          background: '#0a0a0a',
          overflow: 'hidden',
          borderRadius: 24,
          boxShadow: '0 30px 120px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04)',
        }}>
          {/* Video layer */}
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            muted={muted}
            playsInline
            preload="auto"
            onTimeUpdate={onTimeUpdate}
            onLoadedMetadata={onLoadedMetadata}
            onPlay={onPlay}
            onPause={onPause}
            onClick={togglePlay}
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: 'cover',
              zIndex: 0,
              background: '#000',
            }}
          />

          {/* Subtle vignette + readability scrim for overlays */}
          <div style={{
            position: 'absolute', inset: 0,
            background:
              'radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%), ' +
              'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 78%, rgba(0,0,0,0.6) 100%)',
            zIndex: 1,
            pointerEvents: 'none',
          }} />

          {/* Overlay layer */}
          <div style={{
            position: 'absolute', inset: 0,
            zIndex: 10,
            pointerEvents: 'none',
          }}>
            <TimelineContext.Provider value={ctxValue}>
              {children}
            </TimelineContext.Provider>
          </div>

          {/* Big center play button when paused */}
          {!playing && (
            <button
              onClick={togglePlay}
              style={{
                position: 'absolute',
                left: '50%', top: '50%',
                transform: 'translate(-50%, -50%)',
                width: 180, height: 180,
                borderRadius: '50%',
                background: 'rgba(200, 241, 47, 0.92)',
                border: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 20,
                boxShadow: '0 0 60px rgba(200, 241, 47, 0.6)',
              }}
              title="Oynat (space)"
            >
              <svg width="64" height="64" viewBox="0 0 14 14">
                <path d="M3 2l9 5-9 5V2z" fill="#0a0a0a"/>
              </svg>
            </button>
          )}

          {/* Mute toggle */}
          <button
            onClick={(e) => { e.stopPropagation(); setMuted(m => !m); }}
            style={{
              position: 'absolute',
              right: 40, bottom: 200,
              width: 72, height: 72,
              borderRadius: 36,
              background: 'rgba(10,10,10,0.55)',
              border: '1px solid rgba(255,255,255,0.18)',
              backdropFilter: 'blur(8px)',
              color: '#fff',
              cursor: 'pointer',
              zIndex: 25,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            title="Sessiz (M)"
          >
            {muted ? (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M11 5L6 9H2v6h4l5 4V5z" fill="#fff"/>
                <line x1="16" y1="9" x2="22" y2="15" stroke="#fff" strokeWidth="2"/>
                <line x1="22" y1="9" x2="16" y2="15" stroke="#fff" strokeWidth="2"/>
              </svg>
            ) : (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M11 5L6 9H2v6h4l5 4V5z" fill="#fff"/>
                <path d="M15 9c1.5 1 1.5 5 0 6" stroke="#fff" strokeWidth="2" fill="none"/>
                <path d="M18 6c3 2 3 10 0 12" stroke="#fff" strokeWidth="2" fill="none"/>
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* External scrubber */}
      <PlaybackBar
        time={displayTime}
        duration={duration}
        playing={playing}
        onPlayPause={togglePlay}
        onReset={resetVideo}
        onSeek={seek}
        onHover={setHoverTime}
      />
    </div>
  );
}

Object.assign(window, { VideoStage });

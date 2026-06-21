// Village — design system shared by all agent pages.
// Aligned with the validated screens (Calendrier, Tâches, Activité, Réglages):
//   · Multi-radial pastel background with drifting blobs (no flat gray)
//   · Glass header (centered "Village" + Famille B13)
//   · Floating glass tab-bar at the bottom (pill, blurred)
//   · Translucent cards so the colorful bg shows through
//   · iPhone bezel preview shell

window.VillageSystem = (() => {
  const colors = {
    // Surfaces
    surface:      'rgba(255,255,255,0.55)',   // glass cards (let the bg show)
    surfaceStrong:'rgba(255,255,255,0.70)',
    surfaceQuiet: 'rgba(255,255,255,0.32)',
    surfaceSolid: '#ffffff',
    line:         'rgba(255,255,255,0.7)',    // glass border
    lineSoft:     'rgba(60,40,55,0.08)',

    // Ink (matches validated screens — soft warm mauve)
    ink:        'oklch(30% 0.025 320)',
    inkSoft:    'oklch(42% 0.022 320)',
    muted:      'oklch(55% 0.020 320)',
    mutedSoft:  'oklch(68% 0.015 320)',

    // Brand
    sage:     'oklch(56% 0.10 150)',
    sageDeep: 'oklch(38% 0.09 150)',
    sageBg:   'oklch(92% 0.05 150)',

    // Status
    warn:    'oklch(62% 0.13 35)',
    warnBg:  'oklch(86% 0.08 35)',
    info:    'oklch(60% 0.12 240)',
    danger:  'oklch(58% 0.16 25)',

    // Accent (used in the validated screens for tab-bar active state)
    accent:     'oklch(56% 0.10 340)',
    accentSoft: 'oklch(72% 0.07 340)',

    // Agent accents — each agent owns a hue
    alfred:   { tint: 'oklch(60% 0.09 240)', tintBg: 'oklch(92% 0.04 240)', tintDeep: 'oklch(38% 0.10 240)', emoji: '🛠️',  name: 'Alfred',    sub: 'Majordome anti-charge mentale' },
    remi:     { tint: 'oklch(65% 0.10 70)',  tintBg: 'oklch(92% 0.05 70)',  tintDeep: 'oklch(40% 0.10 65)',  emoji: '🍽️',  name: 'Rémi',      sub: 'Repas & courses' },
    aristote: { tint: 'oklch(60% 0.09 290)', tintBg: 'oklch(92% 0.04 290)', tintDeep: 'oklch(38% 0.10 290)', emoji: '📚',  name: 'Aristote',  sub: 'Précepteur des enfants' },
    fran:     { tint: 'oklch(62% 0.13 345)', tintBg: 'oklch(92% 0.06 345)', tintDeep: 'oklch(40% 0.13 345)', emoji: '🧸',  name: 'Fran',      sub: 'Garde & activités' },
    meredith: { tint: 'oklch(58% 0.11 25)',  tintBg: 'oklch(92% 0.05 25)',  tintDeep: 'oklch(40% 0.13 25)',  emoji: '🩺',  name: 'Meredith',  sub: 'Santé de la famille' }
  };

  const radii = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };
  const fonts = {
    display: '"Instrument Serif", "Iowan Old Style", Charter, Georgia, serif',
    body:    '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
    mono:    '"SF Mono", ui-monospace, Menlo, monospace'
  };

  // ─── Phone shell ────────────────────────────────────────────────────────
  // Static frame (multi-radial bg + drifting blobs + glass header + scroll
  // area + floating tab-bar). Page content lives inside <Scroll> as children.
  const Phone = ({ children, agent = 'alfred', style }) => (
    <div className="vs-phone" data-agent={agent} style={style}>
      <div className="vs-blob vs-blob-a" />
      <div className="vs-blob vs-blob-b" />
      <TopBar />
      {children}
      <div className="vs-bottom-fade" />
      <TabBar />
    </div>
  );

  // ─── TopBar : matches validated .header (icon-btn / brand / actions) ──
  const TopBar = () => (
    <div className="vs-header">
      <button className="vs-icon-btn" aria-label="Menu">
        <Icon name="menu" size={18} />
      </button>
      <div className="vs-brand">
        <span className="vs-brand-mark">Village</span>
        <span className="vs-brand-sub">Famille B13</span>
      </div>
      <div className="vs-header-actions">
        <button className="vs-icon-btn vs-has-dot" aria-label="Notifications">
          <Icon name="bell" size={18} />
        </button>
        <button className="vs-icon-btn" aria-label="Réglages">
          <Icon name="settings" size={18} />
        </button>
      </div>
    </div>
  );

  // ─── TabBar : floating glass pill at the bottom ───────────────────────
  // Defaults to Accueil (single source of truth across all agent pages).
  const TabBar = ({ active = 'accueil' }) => {
    const tabs = [
      { id: 'accueil',  label: 'Accueil',    icon: 'home' },
      { id: 'taches',   label: 'Tâches',     icon: 'check' },
      { id: 'calendar', label: 'Calendrier', icon: 'cal' },
      { id: 'activite', label: 'Activité',   icon: 'pulse' }
    ];
    return (
      <nav className="vs-tabbar" aria-label="Navigation principale">
        {tabs.map(t => (
          <button key={t.id} className={`vs-tab${t.id === active ? ' vs-tab-active' : ''}`}>
            <span className="vs-tab-icon">
              <Icon name={t.icon} size={20} />
            </span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    );
  };

  // ─── Scrollable content area ──────────────────────────────────────────
  // Fills the phone behind the floating header/tabbar; reserves space for
  // both so content doesn't sit under the chrome.
  const Scroll = ({ children, style }) => (
    <div className="vs-scroll"
         style={style}>
      {children}
    </div>
  );

  // ─── Icons (inline SVG, line style) ───────────────────────────────────
  const Icon = ({ name, size = 18, color = 'currentColor', strokeWidth = 1.6 }) => {
    const props = {
      width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
      stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round'
    };
    const P = {
      menu:     <><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></>,
      bell:     <><path d="M6 8a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" /><path d="M10 19a2 2 0 0 0 4 0" /></>,
      settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" /></>,
      home:     <><path d="M3 9.5 12 4l9 5.5V19a1 1 0 0 1-1 1h-4v-6h-8v6H4a1 1 0 0 1-1-1V9.5Z" /></>,
      check:    <><rect x="4" y="4" width="16" height="16" rx="2.5" /><path d="M8 12l3 3 5-6" /></>,
      cal:      <><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 9.5h18M8 3v4M16 3v4" /></>,
      pulse:    <><path d="M3 12h4l2-5 4 10 2-5h6" /></>,
      arrowLeft:<><path d="M15 18l-6-6 6-6" /></>,
      plus:     <><path d="M12 5v14M5 12h14" /></>,
      gear:     <><circle cx="12" cy="12" r="3" /><path d="M19.4 15l-1.6-.9.1-1.1V12l-.1-1 1.6-.9-1.4-2.4-1.6.9-1.7-1V5.6L13 5h-2l0 .6-.2 1.3-1.7 1-1.6-.9-1.4 2.4L7.7 11l-.1 1v1l.1 1.1-1.6.9 1.4 2.4 1.6-.9 1.7 1V19l.2 0h2l.2-.6.2-1.3 1.7-1 1.6.9 1.4-2.4Z" /></>,
      sparkle:  <><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" /></>,
      clock:    <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
      drag:     <><circle cx="9" cy="6" r="1.4" /><circle cx="9" cy="12" r="1.4" /><circle cx="9" cy="18" r="1.4" /><circle cx="15" cy="6" r="1.4" /><circle cx="15" cy="12" r="1.4" /><circle cx="15" cy="18" r="1.4" /></>,
      book:     <><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2" /><path d="M4 5v16" /><path d="M9 7h6M9 11h6" /></>,
      x:        <><path d="M6 6l12 12M18 6 6 18" /></>,
      dot:      <circle cx="12" cy="12" r="3" />,
      phone:    <><path d="M5 4h3l2 5-2 1a11 11 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></>,
      filter:   <><path d="M3 5h18M6 12h12M10 19h4" /></>
    };
    return <svg {...props}>{P[name] || P.dot}</svg>;
  };

  // ─── UI primitives ────────────────────────────────────────────────────
  const Section = ({ label, action, children, gap = 10, mt = 22 }) => (
    <div style={{ marginTop: mt }}>
      <div style={{
        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
        padding: '0 22px', marginBottom: 10
      }}>
        <div style={{
          fontFamily: fonts.mono, fontSize: 10.5, letterSpacing: '0.10em',
          color: colors.muted, textTransform: 'uppercase'
        }}>{label}</div>
        {action && <div style={{
          fontSize: 12, color: colors.accent, fontWeight: 500
        }}>{action}</div>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap, padding: '0 18px' }}>
        {children}
      </div>
    </div>
  );

  // Glass card (matches .task / .event in validated screens)
  const Card = ({ children, style, padding = 14, onClick, accent }) => (
    <div onClick={onClick} className="vs-card" style={{
      padding, position: 'relative', overflow: 'hidden',
      ...(accent ? { borderLeft: `3px solid ${accent}`, paddingLeft: padding - 3 } : {}),
      ...style
    }}>{children}</div>
  );

  const Pill = ({ children, color = colors.sageDeep, bg = colors.sageBg, style }) => (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      fontSize: 10.5, fontWeight: 600, color, background: bg,
      padding: '3px 9px', borderRadius: 999, letterSpacing: '0.005em',
      ...style
    }}>{children}</span>
  );

  const Bullet = ({ color }) => (
    <span style={{
      width: 8, height: 8, borderRadius: 999,
      background: color || colors.accent, flexShrink: 0
    }} />
  );

  // Agent-specific section header (back button + agent avatar + name + cta)
  const AgentHeader = ({ agent, compact = false }) => {
    const a = colors[agent];
    return (
      <div style={{
        padding: '6px 22px 14px', display: 'flex',
        alignItems: 'flex-start', gap: 12
      }}>
        <button style={{
          width: 32, height: 32, borderRadius: 999, border: '1px solid rgba(255,255,255,0.7)',
          background: 'rgba(255,255,255,0.55)', display: 'grid', placeItems: 'center',
          cursor: 'pointer', flexShrink: 0, marginTop: 4,
          color: colors.inkSoft, backdropFilter: 'blur(24px) saturate(170%)',
        }}>
          <Icon name="arrowLeft" size={14} />
        </button>
        <div style={{
          width: compact ? 40 : 52, height: compact ? 40 : 52, borderRadius: radii.md,
          background: a.tintBg, display: 'grid', placeItems: 'center',
          fontSize: compact ? 22 : 26, flexShrink: 0, marginTop: 2,
          border: `1px solid rgba(255,255,255,0.7)`,
        }}>{a.emoji}</div>
        <div style={{ flex: 1, minWidth: 0, paddingTop: 4 }}>
          <div style={{
            fontFamily: fonts.display, fontSize: 30, lineHeight: 1, color: colors.ink,
            letterSpacing: '-0.015em', fontStyle: 'italic',
          }}>{a.name}</div>
          <div style={{
            fontSize: 12.5, color: colors.muted, marginTop: 4, letterSpacing: '0.005em'
          }}>{a.sub}</div>
        </div>
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: a.tintBg, color: a.tintDeep,
          padding: '7px 11px 7px 9px', borderRadius: 999,
          border: '1px solid rgba(255,255,255,0.7)',
          fontSize: 12, fontWeight: 600, cursor: 'pointer', marginTop: 4,
          backdropFilter: 'blur(24px) saturate(170%)',
        }}>
          <Icon name="gear" size={13} color={a.tintDeep} strokeWidth={1.7} />
          Configurer
        </button>
      </div>
    );
  };

  // Section title in the agent page ("room label" of the palais mental)
  const RoomLabel = ({ children, icon, accent }) => (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8, padding: '0 22px',
      marginTop: 22, marginBottom: 10
    }}>
      {icon && <span style={{ fontSize: 14, color: accent || colors.accent }}>{icon}</span>}
      <span style={{
        fontFamily: fonts.display, fontStyle: 'italic', fontSize: 18,
        color: colors.ink, letterSpacing: '-0.005em'
      }}>{children}</span>
      <span style={{ flex: 1, height: 1, background: 'rgba(60,40,55,0.10)' }} />
    </div>
  );

  // ─── DeviceShell : iPhone bezel + Dynamic Island + status bar + home ──
  // Injects all chrome CSS the first time it renders.
  const DeviceShell = ({ children }) => {
    React.useEffect(() => {
      const id = 'village-shell-css';
      if (document.getElementById(id)) return;
      const s = document.createElement('style');
      s.id = id;
      s.textContent = `
        :root {
          --vs-bg-pale-lavender: oklch(96% 0.022 290);
          --vs-bg-mauve-rose:    oklch(94% 0.038 340);
          --vs-bg-warm-peach:    oklch(96% 0.030 25);
          --vs-blob-pink:        oklch(82% 0.13 350);
          --vs-blob-lavender:    oklch(83% 0.10 280);
          --vs-blob-cream:       oklch(91% 0.055 65);
          --vs-fg:        ${colors.ink};
          --vs-fg-soft:   ${colors.inkSoft};
          --vs-muted:     ${colors.muted};
          --vs-muted-2:   ${colors.mutedSoft};
          --vs-accent:    ${colors.accent};
          --vs-glass-bg:        rgba(255, 255, 255, 0.36);
          --vs-glass-bg-strong: rgba(255, 255, 255, 0.55);
          --vs-glass-bg-quiet:  rgba(255, 255, 255, 0.22);
          --vs-glass-border:    rgba(255, 255, 255, 0.7);
          --vs-glass-shadow:    0 8px 32px -10px rgba(80, 50, 90, 0.15), 0 2px 6px -2px rgba(80, 50, 90, 0.08);
          --vs-glass-blur:      blur(24px) saturate(170%);
        }
        html, body { margin: 0; padding: 0; height: 100%; }
        body {
          font-family: ${fonts.body}; color: var(--vs-fg);
          -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;
          background:
            radial-gradient(at 30% 20%, oklch(94% 0.045 290) 0%, transparent 50%),
            radial-gradient(at 70% 80%, oklch(94% 0.050 25) 0%, transparent 50%),
            linear-gradient(180deg, var(--vs-bg-pale-lavender) 0%, var(--vs-bg-mauve-rose) 100%);
          min-height: 100vh; display: grid; place-items: center;
          padding: 40px 20px;
        }
        .ds-device {
          position: relative; box-sizing: border-box; width: 390px; height: 844px;
          border-radius: 56px; background: #0e0a14; padding: 12px;
          box-shadow:
            0 50px 100px -30px rgba(60,30,80,0.4),
            0 30px 60px -20px rgba(80,40,100,0.25),
            inset 0 0 0 2px rgba(255,255,255,0.12),
            0 0 0 8px rgba(0,0,0,0.4);
        }
        .ds-device::before {
          content: ''; position: absolute; inset: 4px; border-radius: 52px;
          border: 1px solid rgba(255,255,255,0.06); pointer-events: none; z-index: 40;
        }
        .ds-screen {
          position: relative; width: 100%; height: 100%;
          border-radius: 44px; overflow: hidden; background: black;
          isolation: isolate;
        }
        .ds-island {
          position: absolute; top: 11px; left: 50%; transform: translateX(-50%);
          width: 120px; height: 35px; background: #000; border-radius: 20px;
          z-index: 30; pointer-events: none;
        }
        .ds-status {
          position: absolute; top: 0; left: 0; right: 0; height: 54px;
          padding: 18px 32px 0; display: flex; justify-content: space-between;
          align-items: center; font-size: 16px; font-weight: 600;
          color: var(--vs-fg); z-index: 25; letter-spacing: -0.01em;
          pointer-events: none; font-family: ${fonts.body};
        }
        .ds-status-right { display: flex; gap: 6px; align-items: center; }
        .ds-home-indicator {
          position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%);
          width: 134px; height: 5px; background: var(--vs-fg); opacity: 0.45;
          border-radius: 3px; z-index: 30; pointer-events: none;
        }

        /* ─── Phone (the page itself, inside the device screen) ─── */
        .vs-phone {
          position: relative; width: 100%; height: 100%;
          font-family: ${fonts.body}; color: var(--vs-fg);
          overflow: hidden; isolation: isolate;
          background:
            radial-gradient(80% 60% at 20% 12%, var(--vs-blob-lavender) 0%, transparent 60%),
            radial-gradient(70% 55% at 85% 30%, var(--vs-blob-cream) 0%, transparent 60%),
            radial-gradient(95% 70% at 50% 100%, var(--vs-blob-pink) 0%, transparent 65%),
            linear-gradient(180deg, var(--vs-bg-pale-lavender) 0%, var(--vs-bg-mauve-rose) 55%, var(--vs-bg-warm-peach) 100%);
        }
        .vs-blob {
          position: absolute; border-radius: 50%; filter: blur(60px);
          z-index: 0; pointer-events: none;
          animation: vs-drift 18s ease-in-out infinite alternate;
        }
        .vs-blob-a { width: 280px; height: 280px; background: var(--vs-blob-pink);    opacity: 0.45; top: 30%; left: -80px; }
        .vs-blob-b { width: 320px; height: 320px; background: var(--vs-blob-lavender); opacity: 0.40; bottom: 10%; right: -100px; animation-delay: -9s; }
        @keyframes vs-drift {
          0%   { transform: translate(0, 0) scale(1); }
          100% { transform: translate(20px, -30px) scale(1.08); }
        }

        /* ─── Header (.vs-header) — matches validated .header ─── */
        .vs-header {
          position: absolute; left: 0; right: 0; top: 54px;
          padding: 14px 22px 4px;
          display: flex; align-items: center; justify-content: space-between;
          z-index: 15;
        }
        .vs-icon-btn {
          width: 44px; height: 44px; border: 1px solid rgba(255,255,255,0.5);
          background: var(--vs-glass-bg-quiet);
          -webkit-backdrop-filter: var(--vs-glass-blur);
          backdrop-filter: var(--vs-glass-blur);
          border-radius: 14px; display: grid; place-items: center;
          color: var(--vs-fg-soft); cursor: pointer;
          transition: background 200ms ease;
        }
        .vs-icon-btn:hover { background: var(--vs-glass-bg); }
        .vs-brand { display: flex; align-items: baseline; gap: 8px; flex: 1; justify-content: center; }
        .vs-brand-mark {
          font-family: ${fonts.display}; font-style: italic; font-size: 22px;
          line-height: 1; color: var(--vs-fg); letter-spacing: -0.01em;
        }
        .vs-brand-sub {
          font-size: 11px; color: var(--vs-muted);
          letter-spacing: 0.08em; text-transform: uppercase; font-weight: 500;
        }
        .vs-header-actions { display: flex; gap: 8px; }
        .vs-has-dot { position: relative; }
        .vs-has-dot::after {
          content: ''; position: absolute; top: 11px; right: 12px;
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--vs-accent);
          box-shadow: 0 0 0 2px rgba(255,255,255,0.7);
        }

        /* ─── Scroll area ─── */
        .vs-scroll {
          position: absolute; inset: 0;
          padding-top: 130px;   /* 54 status + ~62 header + 14 gap */
          padding-bottom: 120px; /* tabbar (70 + 24 bottom) + safe gap */
          overflow-y: auto; overflow-x: hidden;
          scrollbar-width: none; z-index: 1;
        }
        .vs-scroll::-webkit-scrollbar { display: none; }

        /* ─── Glass card ─── */
        .vs-card {
          background: var(--vs-glass-bg);
          -webkit-backdrop-filter: var(--vs-glass-blur);
          backdrop-filter: var(--vs-glass-blur);
          border: 1px solid var(--vs-glass-border);
          border-radius: 18px;
          box-shadow: var(--vs-glass-shadow);
          transition: transform 220ms ease, background 220ms ease;
        }
        .vs-card:hover { background: var(--vs-glass-bg-strong); }

        /* ─── Tabbar ─── */
        .vs-bottom-fade {
          position: absolute; left: 0; right: 0; bottom: 0; height: 130px;
          background: linear-gradient(180deg, transparent 0%, oklch(94% 0.035 25 / 0.4) 60%, oklch(94% 0.04 25 / 0.7) 100%);
          pointer-events: none; z-index: 5;
        }
        .vs-tabbar {
          position: absolute; left: 12px; right: 12px; bottom: 24px;
          height: 70px;
          background: var(--vs-glass-bg-strong);
          -webkit-backdrop-filter: blur(30px) saturate(180%);
          backdrop-filter: blur(30px) saturate(180%);
          border: 1px solid var(--vs-glass-border);
          border-radius: 28px;
          display: grid; grid-template-columns: repeat(4, 1fr);
          padding: 0 8px;
          box-shadow: 0 -2px 10px rgba(80, 50, 90, 0.08), 0 10px 30px -10px rgba(80, 50, 90, 0.15);
          z-index: 20;
        }
        .vs-tab {
          border: none; background: transparent;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 4px;
          color: var(--vs-muted-2); cursor: pointer;
          font-family: ${fonts.body}; font-size: 10.5px; font-weight: 500;
          letter-spacing: 0.02em; padding: 0; height: 100%;
          transition: color 200ms; min-height: 44px;
        }
        .vs-tab-active { color: var(--vs-accent); }
        .vs-tab-active .vs-tab-icon { background: rgba(150, 80, 110, 0.10); }
        .vs-tab-icon {
          width: 38px; height: 26px; border-radius: 999px;
          display: grid; place-items: center;
          transition: background 200ms;
        }

        @media (max-width: 460px) {
          body { padding: 0; min-height: 100dvh; display: block; background: black; }
          .ds-device {
            width: 100vw; height: 100dvh; border-radius: 0; padding: 0;
            box-shadow: none;
          }
          .ds-device::before { display: none; }
          .ds-screen { border-radius: 0; }
        }
      `;
      document.head.appendChild(s);
    }, []);
    return (
      <div className="ds-device">
        <div className="ds-screen">
          {children}
          <div className="ds-status">
            <span>9:41</span>
            <span className="ds-status-right">
              <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="0.5" /><rect x="4.7" y="5" width="3" height="6" rx="0.5" /><rect x="9.4" y="2.5" width="3" height="8.5" rx="0.5" /><rect x="14.1" y="0" width="3" height="11" rx="0.5" /></svg>
              <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor"><path d="M8 0a13.4 13.4 0 0 0-8 2.7l1.3 1.6A11.2 11.2 0 0 1 8 2c2.5 0 4.8.8 6.7 2.3L16 2.7A13.4 13.4 0 0 0 8 0Zm0 4a9.4 9.4 0 0 0-5.7 1.9l1.4 1.7A7.2 7.2 0 0 1 8 6.1c1.6 0 3 .5 4.3 1.5L13.7 6A9.4 9.4 0 0 0 8 4Zm0 4a5.4 5.4 0 0 0-3.4 1.2L8 11l3.4-1.8A5.4 5.4 0 0 0 8 8Z" /></svg>
              <svg width="27" height="12" viewBox="0 0 27 12" fill="none">
                <rect x="0.5" y="0.5" width="22" height="11" rx="3" stroke="currentColor" strokeOpacity="0.4" />
                <rect x="2" y="2" width="19" height="8" rx="1.5" fill="currentColor" />
                <rect x="24" y="4" width="2" height="4" rx="1" fill="currentColor" fillOpacity="0.4" />
              </svg>
            </span>
          </div>
          <div className="ds-home-indicator" />
        </div>
      </div>
    );
  };

  return {
    colors, radii, fonts,
    Phone, TopBar, TabBar, Icon, Section, Card, Pill, Bullet,
    AgentHeader, Scroll, RoomLabel, DeviceShell
  };
})();

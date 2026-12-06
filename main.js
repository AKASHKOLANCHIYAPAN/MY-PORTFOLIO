/**
 * main.js — UI State, Dual-Theme / Motion Toggles, Filters, Copy Cards & Live IST Clock
 */

const STATIC_SCHEMATICS = {
  'ml-intern': `
    <svg viewBox="0 0 320 240" fill="none" class="blueprint-svg">
      <circle cx="72" cy="120" r="34" stroke="currentColor" stroke-width="1.3"/>
      <circle cx="160" cy="120" r="40" stroke="var(--accent)" stroke-width="1.5"/>
      <circle cx="248" cy="120" r="34" stroke="var(--status)" stroke-width="1.3"/>
      <line x1="38" y1="120" x2="282" y2="120" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3" opacity="0.6"/>
      <rect x="152" y="112" width="16" height="16" fill="var(--accent)" opacity="0.8"/>
      <text x="52" y="176" fill="currentColor" font-family="JetBrains Mono, monospace" font-size="9">INGEST</text>
      <text x="142" y="176" fill="var(--accent)" font-family="JetBrains Mono, monospace" font-size="9">CALIBRATE</text>
      <text x="230" y="176" fill="var(--status)" font-family="JetBrains Mono, monospace" font-size="9">DEPLOY</text>
    </svg>
  `,
  'multi-agent': `
    <svg viewBox="0 0 320 240" fill="none" class="blueprint-svg">
      <polygon points="160,36 254,186 66,186" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="5 3"/>
      <circle cx="160" cy="36" r="14" fill="var(--bg)" stroke="var(--status)" stroke-width="1.6"/>
      <circle cx="254" cy="186" r="14" fill="var(--bg)" stroke="var(--accent)" stroke-width="1.6"/>
      <circle cx="66" cy="186" r="14" fill="var(--bg)" stroke="var(--amber)" stroke-width="1.6"/>
      <circle cx="160" cy="136" r="18" stroke="currentColor" stroke-width="1.1" opacity="0.5"/>
      <text x="122" y="18" fill="var(--status)" font-family="JetBrains Mono, monospace" font-size="9">TREND AGENT</text>
      <text x="218" y="214" fill="var(--accent)" font-family="JetBrains Mono, monospace" font-size="9">CONTENT LLaMA</text>
      <text x="24" y="214" fill="var(--amber)" font-family="JetBrains Mono, monospace" font-size="9">DISTRIBUTE</text>
    </svg>
  `,
  'cnn-paddy': `
    <svg viewBox="0 0 320 240" fill="none" class="blueprint-svg">
      <polygon points="48,60 104,42 104,178 48,196" stroke="currentColor" stroke-width="1.3" fill="var(--accent-soft)"/>
      <polygon points="118,72 164,56 164,164 118,180" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-soft)"/>
      <polygon points="180,86 218,74 218,150 180,162" stroke="var(--status)" stroke-width="1.4"/>
      <polygon points="234,102 264,94 264,136 234,144" stroke="var(--amber)" stroke-width="1.5"/>
      <rect x="64" y="92" width="24" height="24" stroke="var(--amber)" stroke-width="1.5"/>
      <line x1="88" y1="92" x2="234" y2="102" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
      <line x1="88" y1="116" x2="234" y2="136" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
      <text x="48" y="216" fill="currentColor" font-family="JetBrains Mono, monospace" font-size="9">CONV2D FEATURE STACK // STREAMLIT</text>
    </svg>
  `,
  cefm: `
    <svg viewBox="0 0 320 240" fill="none" class="blueprint-svg">
      <polygon points="160,38 258,74 160,110 62,74" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-soft)"/>
      <polygon points="160,82 258,118 160,154 62,118" stroke="currentColor" stroke-width="1.3"/>
      <polygon points="160,126 258,162 160,198 62,162" stroke="var(--status)" stroke-width="1.3"/>
      <circle cx="160" cy="30" r="6" fill="var(--status)"/>
      <line x1="62" y1="74" x2="62" y2="162" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.5"/>
      <line x1="258" y1="74" x2="258" y2="162" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.5"/>
    </svg>
  `,
  kumaran: `
    <svg viewBox="0 0 320 240" fill="none" class="blueprint-svg">
      <polygon points="160,42 250,76 160,110 70,76" stroke="currentColor" stroke-width="1.3"/>
      <polygon points="160,92 250,126 160,160 70,126" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-soft)"/>
      <polygon points="160,142 250,176 160,210 70,176" stroke="currentColor" stroke-width="1.3"/>
      <ellipse cx="160" cy="36" rx="46" ry="14" stroke="var(--amber)" stroke-width="1.3"/>
      <text x="128" y="39" fill="var(--amber)" font-family="JetBrains Mono, monospace" font-size="9">EN / LOCALE</text>
    </svg>
  `,
  'self-balancing': `
    <svg viewBox="0 0 320 240" fill="none" class="blueprint-svg">
      <line x1="56" y1="196" x2="264" y2="196" stroke="currentColor" stroke-width="1" opacity="0.45"/>
      <circle cx="116" cy="170" r="26" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="204" cy="170" r="26" stroke="currentColor" stroke-width="1.5"/>
      <line x1="116" y1="170" x2="204" y2="170" stroke="var(--accent)" stroke-width="2"/>
      <rect x="130" y="64" width="60" height="96" transform="rotate(-6 160 170)" stroke="var(--accent)" stroke-width="1.5" fill="var(--accent-soft)"/>
      <rect x="142" y="48" width="36" height="14" transform="rotate(-6 160 170)" stroke="var(--status)" stroke-width="1.5"/>
      <line x1="160" y1="30" x2="160" y2="170" stroke="var(--amber)" stroke-width="1" stroke-dasharray="4 3"/>
      <text x="108" y="218" fill="currentColor" font-family="JetBrains Mono, monospace" font-size="9">MPU6050 // PID AXIS</text>
    </svg>
  `,
  protoberg: `
    <svg viewBox="0 0 320 240" fill="none" class="blueprint-svg">
      <polygon points="160,40 232,80 232,160 160,200 88,160 88,80" stroke="currentColor" stroke-width="1.5"/>
      <polygon points="160,68 206,94 206,146 160,172 114,146 114,94" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-soft)"/>
      <line x1="160" y1="40" x2="160" y2="120" stroke="currentColor" stroke-width="1"/>
      <line x1="232" y1="80" x2="160" y2="120" stroke="currentColor" stroke-width="1"/>
      <line x1="88" y1="80" x2="160" y2="120" stroke="currentColor" stroke-width="1"/>
      <circle cx="160" cy="120" r="10" fill="var(--status)"/>
    </svg>
  `,
  powerbi: `
    <svg viewBox="0 0 320 240" fill="none" class="blueprint-svg">
      <line x1="56" y1="188" x2="264" y2="188" stroke="currentColor" stroke-width="1.2"/>
      <rect x="72" y="132" width="24" height="56" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-soft)"/>
      <rect x="112" y="96" width="24" height="92" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-soft)"/>
      <rect x="152" y="114" width="24" height="74" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-soft)"/>
      <rect x="192" y="68" width="24" height="120" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-soft)"/>
      <rect x="232" y="102" width="24" height="86" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-soft)"/>
      <path d="M84 118 L124 82 L164 100 L204 54 L244 88" stroke="var(--amber)" stroke-width="2" fill="none"/>
    </svg>
  `,
  eyantra: `
    <svg viewBox="0 0 320 240" fill="none" class="blueprint-svg">
      <rect x="116" y="172" width="88" height="22" stroke="currentColor" stroke-width="1.5"/>
      <line x1="160" y1="172" x2="124" y2="108" stroke="var(--accent)" stroke-width="3"/>
      <line x1="124" y1="108" x2="206" y2="68" stroke="var(--status)" stroke-width="2.5"/>
      <circle cx="160" cy="172" r="7" fill="var(--accent)"/>
      <circle cx="124" cy="108" r="7" fill="var(--status)"/>
      <circle cx="206" cy="68" r="8" fill="var(--amber)"/>
      <text x="108" y="216" fill="currentColor" font-family="JetBrains Mono, monospace" font-size="9">STAGE-2 RIG // 3-DOF</text>
    </svg>
  `,
};

function renderStaticBlueprint(containerEl, kind) {
  if (!containerEl) return;
  containerEl.innerHTML = STATIC_SCHEMATICS[kind] || STATIC_SCHEMATICS['cefm'];
}

/**
 * Animate Live Metrics Strip immediately on load (never stuck at 0).
 */
function initMetricsCountUp(isStatic) {
  const nodes = document.querySelectorAll('.metric-value[data-count-target]');
  nodes.forEach((el) => {
    const target = parseFloat(el.dataset.countTarget || '0');
    const pad = parseInt(el.dataset.countPad || '0', 10);
    const decimals = parseInt(el.dataset.countDecimals || '0', 10);
    const suffix = el.dataset.countSuffix || '';

    const formatVal = (val) => {
      if (decimals > 0) return `${val.toFixed(decimals)}${suffix}`;
      const rounded = Math.round(val);
      return `${String(rounded).padStart(pad, '0')}${suffix}`;
    };

    if (isStatic || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = formatVal(target);
      return;
    }

    const duration = 760;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatVal(target * eased);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatVal(target);
      }
    };
    requestAnimationFrame(step);
  });
}

/**
 * Live local IST clock (Asia/Kolkata).
 */
function initIstClock() {
  const clockEl = document.getElementById('istClock');
  if (!clockEl) return;

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const update = () => {
    const timeStr = formatter.format(new Date());
    clockEl.textContent = `${timeStr} IST`;
    clockEl.setAttribute('datetime', timeStr);
  };
  update();
  setInterval(update, 1000);
}

/**
 * Copy-to-Clipboard buttons with instant "Copied ✓" micro-feedback.
 */
function initCopyButtons() {
  const buttons = document.querySelectorAll('.copy-btn[data-copy]');
  buttons.forEach((btn) => {
    let resetTimer = null;
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.querySelector('.copy-label');
      if (!value || !label) return;

      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          copied = true;
        }
      } catch (e) {
        copied = false;
      }

      if (!copied) {
        try {
          const area = document.createElement('textarea');
          area.value = value;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          copied = document.execCommand('copy');
          document.body.removeChild(area);
        } catch (err) {
          copied = false;
        }
      }

      if (copied) {
        btn.classList.add('is-copied');
        label.textContent = 'Copied ✓';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.classList.remove('is-copied');
          label.textContent = 'Copy';
        }, 1800);
      }
    });
  });
}

/**
 * Scroll reveal and active section highlighting.
 */
function initScrollObservers() {
  document.documentElement.classList.add('js-ready');

  const reveals = document.querySelectorAll('.reveal-item');
  if ('IntersectionObserver' in window) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    reveals.forEach((el) => revObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  const navLinks = Array.from(document.querySelectorAll('.header-nav .nav-link'));
  const sectionIds = ['experience', 'projects', 'capabilities', 'contact'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px' }
    );
    sections.forEach((sec) => navObs.observe(sec));
  }
}

/**
 * Mobile Navigation Drawer.
 */
function initMobileDrawer() {
  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (!btn || !drawer) return;

  const toggle = (forceState) => {
    const open = typeof forceState === 'boolean' ? forceState : drawer.hidden;
    drawer.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  };

  btn.addEventListener('click', () => toggle());
  drawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => toggle(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) toggle(false);
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeToggleLabel');
  const motionToggle = document.getElementById('motionToggle');
  const motionLabel = document.getElementById('motionToggleLabel');

  const heroPidTelemetry = document.getElementById('heroPidTelemetry');
  const heroPidState = document.getElementById('heroPidState');
  const heroPulseCount = document.getElementById('heroPulseCount');

  const milestoneStaticEl = document.getElementById('milestoneStaticBlueprint');
  const projectStaticEl = document.getElementById('projectStaticBlueprint');

  let engine = null;

  // Sync UI state from current root attributes
  const getTheme = () => (root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  const getMotion = () => (root.getAttribute('data-motion') === 'static' ? 'static' : '3d');

  const syncThemeUI = (theme) => {
    root.setAttribute('data-theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Telemetry Dark' : 'Blueprint Light';
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    }
    if (engine && engine.supported) {
      engine.setTheme(theme);
    }
  };

  const syncMotionUI = (motion) => {
    root.setAttribute('data-motion', motion);
    const active = motion === '3d';
    if (motionLabel) {
      motionLabel.textContent = active ? '3D Active' : 'Static Blueprint';
    }
    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', String(active));
    }
    if (engine && engine.supported) {
      engine.setActive(active);
    }
  };

  // Initialize UI helpers immediately
  syncThemeUI(getTheme());
  syncMotionUI(getMotion());
  initMetricsCountUp(getMotion() === 'static');
  initIstClock();
  initCopyButtons();
  initScrollObservers();
  initMobileDrawer();

  // Render initial Static Blueprint SVGs
  renderStaticBlueprint(milestoneStaticEl, 'ml-intern');
  renderStaticBlueprint(projectStaticEl, 'cefm');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = getTheme() === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem('akash_theme', next);
      } catch (e) {}
      syncThemeUI(next);
    });
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      const next = getMotion() === '3d' ? 'static' : '3d';
      try {
        localStorage.setItem('akash_motion', next);
      } catch (e) {}
      syncMotionUI(next);
    });
  }

  // =========================================================================
  // Section 01 — Milestones Schematic Sync
  // =========================================================================
  const milestoneCards = Array.from(document.querySelectorAll('.milestone-card[data-schematic]'));
  const milestonePills = Array.from(document.querySelectorAll('[data-milestone-trigger]'));
  const mCodeEl = document.getElementById('milestoneSchematicCode');
  const mTitleEl = document.getElementById('milestoneSchematicTitle');
  const mDescEl = document.getElementById('milestoneSchematicDesc');
  const mModeEl = document.getElementById('milestoneSchematicMode');

  const activateMilestone = (kind) => {
    const card = milestoneCards.find((c) => c.dataset.schematic === kind);
    if (!card) return;
    milestoneCards.forEach((c) => c.classList.toggle('is-active', c === card));
    milestonePills.forEach((p) => p.classList.toggle('is-active', p.dataset.milestoneTrigger === kind));

    if (mCodeEl) mCodeEl.textContent = card.dataset.schematicCode || '';
    if (mTitleEl) mTitleEl.textContent = card.dataset.schematicTitle || '';
    if (mDescEl) mDescEl.textContent = card.dataset.schematicDesc || '';
    if (mModeEl) mModeEl.textContent = `ACTIVE MODEL: ${kind.toUpperCase()}`;

    renderStaticBlueprint(milestoneStaticEl, kind);
    if (engine && engine.supported) {
      engine.setMilestoneSchematic(kind);
    }
  };

  milestoneCards.forEach((card) => {
    const kind = card.dataset.schematic;
    card.addEventListener('mouseenter', () => activateMilestone(kind));
    card.addEventListener('focus', () => activateMilestone(kind));
    card.addEventListener('click', () => activateMilestone(kind));
  });

  milestonePills.forEach((pill) => {
    pill.addEventListener('click', () => activateMilestone(pill.dataset.milestoneTrigger));
  });

  // =========================================================================
  // Section 02 — Project Filter Pills + 3D Blueprint Morphing Sync
  // =========================================================================
  const filterPills = Array.from(document.querySelectorAll('.filter-pill[data-filter]'));
  const projectRows = Array.from(document.querySelectorAll('.project-row[data-schematic]'));
  const pCodeEl = document.getElementById('projectSchematicCode');
  const pTitleEl = document.getElementById('projectSchematicTitle');
  const pDescEl = document.getElementById('projectSchematicDesc');
  const pIndexEl = document.getElementById('projectSchematicIndex');

  const activateProjectRow = (row) => {
    if (!row || row.hidden) return;
    projectRows.forEach((r) => r.classList.toggle('is-active', r === row));
    const kind = row.dataset.schematic;
    const idxText = row.querySelector('.row-index')?.textContent?.trim() || '01';

    if (pCodeEl) pCodeEl.textContent = row.dataset.schematicCode || '';
    if (pTitleEl) pTitleEl.textContent = row.dataset.schematicTitle || '';
    if (pDescEl) pDescEl.textContent = row.dataset.schematicDesc || '';
    if (pIndexEl) pIndexEl.textContent = `INDEX // ${idxText} OF 06`;

    renderStaticBlueprint(projectStaticEl, kind);
    if (engine && engine.supported) {
      engine.setProjectSchematic(kind);
    }
  };

  projectRows.forEach((row) => {
    row.addEventListener('mouseenter', () => activateProjectRow(row));
    row.addEventListener('focus', () => activateProjectRow(row));
    row.addEventListener('click', () => activateProjectRow(row));
  });

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.filter;
      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-pressed', String(active));
      });

      let activeVisible = null;
      let firstVisible = null;
      projectRows.forEach((row) => {
        const match = cat === 'all' || row.dataset.category === cat;
        row.hidden = !match;
        if (match) {
          if (!firstVisible) firstVisible = row;
          if (row.classList.contains('is-active')) activeVisible = row;
        }
      });

      if (!activeVisible && firstVisible) {
        activateProjectRow(firstVisible);
      }
    });
  });

  // =========================================================================
  // Section 04 — Footer PID Impulse Callback
  // =========================================================================
  const impulseBtn = document.getElementById('footerImpulseBtn');
  const impulseStatus = document.getElementById('footerImpulseStatus');
  let footerImpulseCount = 0;

  if (impulseBtn) {
    impulseBtn.addEventListener('click', () => {
      footerImpulseCount += 1;
      if (impulseStatus) {
        impulseStatus.textContent = `IMPULSE #${String(footerImpulseCount).padStart(2, '0')} SENT`;
      }
      if (engine && engine.supported) {
        engine.triggerFooterImpulse(impulseBtn);
      }
    });
  }

  // =========================================================================
  // Load Procedural Three.js Telemetry Engine (Graceful Static Fallback)
  // =========================================================================
  try {
    const { createTelemetryEngine } = await import('./scene3d.js');
    engine = createTelemetryEngine({
      canvas: document.getElementById('telemetryCanvas'),
      heroStageEl: document.getElementById('heroStage'),
      milestoneStageEl: document.getElementById('milestoneStage'),
      projectStageEl: document.getElementById('projectStage'),
      initialTheme: getTheme(),
      initialActive: getMotion() === '3d',
      onHeroTelemetry: ({ errDeg, stateLabel, pulseCount }) => {
        if (heroPidTelemetry) {
          heroPidTelemetry.textContent = `Kp 17.5 · Kd 5.8 · ERR +${errDeg.toFixed(2)}°`;
        }
        if (heroPidState) {
          heroPidState.textContent = stateLabel;
        }
        if (heroPulseCount && pulseCount > 0) {
          heroPulseCount.textContent = `PULSES: ${String(pulseCount).padStart(2, '0')} · 3 AGENTS`;
        }
      },
    });

    if (!engine || !engine.supported) {
      root.classList.add('no-webgl');
    } else {
      // Sync currently selected milestone & project schematic if user hovered during module fetch
      const activeMilestone = document.querySelector('.milestone-card.is-active');
      if (activeMilestone) engine.setMilestoneSchematic(activeMilestone.dataset.schematic);
      const activeProject = document.querySelector('.project-row.is-active');
      if (activeProject) engine.setProjectSchematic(activeProject.dataset.schematic);
    }
  } catch (err) {
    root.classList.add('no-webgl');
  }
});

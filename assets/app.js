/**
 * SINCHANA S — v4 3D Orbital Identity Graph & Cinematic Reel Engine
 * Pure 60fps HTML5 3D Graphics:
 *  - Volumetric drifting aurora nebula plumes
 *  - 420-star parallax field + hyperspace warp streaks on click
 *  - 3D rotating wireframe Icosahedron Core + 3 glowing gyroscope rings
 *  - Curved Bézier energy beams with streaking comet pulses
 *  - Interactive click shockwave rings
 *  - Manual Photo + Video upload/drop support for every achievement & project!
 */
(function () {
  const { PROFILE, ACHIEVEMENTS, PROJECTS, SKILL_GROUPS, CERTIFICATIONS, EDUCATION } =
    window.PORTFOLIO_DATA;
  const { icon, visualHTML } = window.PORTFOLIO_ART;

  const STORAGE_KEY = 'sinchana_portfolio_custom_photos_v1';
  const THEME_KEY = 'sinchana_orbit_theme_v1';
  const TOTAL_MS = 30000;
  const CHAPTERS = [
    { label: '01 · Cold Open', short: 'Intro', start: 0 },
    { label: '02 · The Problem', short: 'Problem', start: 5000 },
    { label: '03 · Architecture', short: 'Flow', start: 10000 },
    { label: '04 · Key Features', short: 'Features', start: 15000 },
    { label: '05 · Tools & Stack', short: 'Tools', start: 20000 },
    { label: '06 · Impact & CTA', short: 'Impact', start: 25000 },
  ];

  const THEMES = {
    obsidian: { label: 'Obsidian', swatch: '#38bdf8', a: [56, 189, 248], b: [245, 185, 66], c: [139, 92, 246] },
    aurora: { label: 'Aurora', swatch: '#34d399', a: [52, 211, 153], b: [56, 189, 248], c: [167, 139, 250] },
    amber: { label: 'Amber', swatch: '#f5b942', a: [245, 185, 66], b: [251, 113, 133], c: [251, 146, 60] },
    titanium: { label: 'Titanium', swatch: '#c7d6ec', a: [199, 214, 236], b: [96, 165, 250], c: [148, 163, 184] },
  };

  let state = {
    bootDone: false,
    route: parseRoute(),
    theme: loadTheme(),
    themeMenuOpen: false,
    drawer: null,
    activePhotoId: null,
    galleryIndex: 0,
    activeCertId: null,
    skillIndex: 0,
    skillAuto: true,
    skillShowAll: false,
    skillElapsed: 0,
    cmdQuery: '',
    customPhotos: loadPhotos(), // supports data URLs for images
    customVideos: {}, // session object URLs for manually selected project videos
    reelMode: 'auto', // 'auto' (animated 30s motion reel) | 'video' (manual mp4/webm)
    detectedVideos: {}, // tracks whether ./videos/<slug>.mp4 exists
    elapsed: 0,
    playing: true,
    speed: 1,
    soundOn: false,
    lastChapter: 0,
    toast: '',
  };

  // 3D Camera + Warp + Shockwave State
  let rotY = 0.35;
  let rotX = 0.22;
  let targetRotY = 0.35;
  let targetRotX = 0.22;
  let zoom = 1.0;
  let targetZoom = 1.0;
  let warpPower = 0; // jumps up when switching sections/projects for hyperspace feel
  let isDragging = false;
  let dragX = 0;
  let dragY = 0;
  let mouseX = 0.5;
  let mouseY = 0.5;
  let hoveredNodeId = null;
  const shockwaves = [];

  let reelRaf = null;
  let lastReelTick = 0;
  let skillTimer = null;
  let toastTimer = null;
  const SKILL_STEP_MS = 3800;

  function loadPhotos() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function savePhotos() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.customPhotos));
    } catch {
      // ignore quota
    }
  }

  function loadTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return THEMES[saved] ? saved : 'obsidian';
    } catch {
      return 'obsidian';
    }
  }

  function applyTheme(t) {
    state.theme = THEMES[t] ? t : 'obsidian';
    document.body.setAttribute('data-theme', state.theme);
    try {
      localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      // ignore
    }
    triggerWarp(0.8);
  }

  function triggerWarp(amount = 1.0) {
    warpPower = Math.min(2.2, warpPower + amount);
  }

  function spawnShockwave(x, y) {
    shockwaves.push({ x, y, r: 6, alpha: 0.9 });
  }

  function parseRoute() {
    const hash = window.location.hash || '#/';
    const m = hash.match(/^#\/project\/([a-z0-9-]+)$/i);
    if (m) return { page: 'project', slug: m[1] };
    return { page: 'home', slug: null };
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    state.toast = msg;
    clearTimeout(toastTimer);
    renderToast();
    toastTimer = setTimeout(() => {
      state.toast = '';
      renderToast();
    }, 2600);
  }

  function renderToast() {
    const old = document.getElementById('live-toast');
    if (old) old.remove();
    if (!state.toast) return;
    const el = document.createElement('div');
    el.id = 'live-toast';
    el.className = 'toast';
    el.textContent = state.toast;
    document.body.appendChild(el);
  }

  function copyEmail() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(PROFILE.email).then(
        () => showToast('Copied ' + PROFILE.email),
        () => showToast(PROFILE.email)
      );
    } else {
      showToast(PROFILE.email);
    }
  }

  function playChime(idx) {
    if (!state.soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const freqs = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
      osc.type = 'sine';
      osc.frequency.value = freqs[idx % freqs.length];
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.38);
    } catch {
      // ignore
    }
  }

  // =========================================================================
  // 3D ICOSAHEDRON WIREFRAME GEOMETRY
  // =========================================================================
  const PHI = (1 + Math.sqrt(5)) / 2;
  const icoScale = 58;
  const icoRaw = [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [(x / l) * icoScale, (y / l) * icoScale, (z / l) * icoScale];
  });
  const icoEdges = [];
  for (let i = 0; i < icoRaw.length; i++) {
    for (let j = i + 1; j < icoRaw.length; j++) {
      const d = Math.hypot(
        icoRaw[i][0] - icoRaw[j][0],
        icoRaw[i][1] - icoRaw[j][1],
        icoRaw[i][2] - icoRaw[j][2]
      );
      if (d < icoScale * 1.15) icoEdges.push([i, j]);
    }
  }

  // =========================================================================
  // 3D ORBITAL IDENTITY GRAPH NODES & EDGES
  // =========================================================================
  const graphNodes = [
    { id: 'core', label: 'SINCHANA S', tag: 'MCA · SWE', kind: 'core', x: 0, y: 0, z: 0, color: '#38bdf8', onClick: () => openDrawer('contact') },
    { id: 'sec-projects', label: 'PROJECTS', tag: '6 REELS', kind: 'sector', x: 245, y: -42, z: 65, color: '#38bdf8', onClick: () => openDrawer('projects') },
    { id: 'sec-ach', label: 'PROOF VAULT', tag: '9 ITEMS', kind: 'sector', x: -240, y: -38, z: 75, color: '#f5b942', onClick: () => openDrawer('achievements') },
    { id: 'sec-skills', label: 'SKILLS', tag: 'TECH STACK', kind: 'sector', x: 0, y: 190, z: -30, color: '#34d399', onClick: () => openDrawer('skills') },
    { id: 'sec-edu', label: 'EDUCATION', tag: '9.07 BCA', kind: 'sector', x: -18, y: -190, z: -70, color: '#a78bfa', onClick: () => openDrawer('education') },
    ...PROJECTS.map((p, i) => {
      const a = (i / PROJECTS.length) * Math.PI * 2 + 0.4;
      return {
        id: 'proj-' + p.slug,
        label: p.title.length > 22 ? p.title.slice(0, 20) + '…' : p.title,
        tag: '▶ 30s',
        kind: 'leaf',
        parent: 'sec-projects',
        x: 245 + Math.cos(a) * 148,
        y: -42 + Math.sin(a) * 126,
        z: 65 + Math.sin(a * 2) * 112,
        color: p.accent,
        onClick: () => openProject(p.slug),
      };
    }),
    ...ACHIEVEMENTS.map((ac, i) => {
      const a = (i / ACHIEVEMENTS.length) * Math.PI * 2 + 0.2;
      return {
        id: 'ach-' + ac.id,
        label: ac.shortTitle,
        tag: 'PHOTO',
        kind: 'leaf',
        parent: 'sec-ach',
        x: -240 + Math.cos(a) * 148,
        y: -38 + Math.sin(a) * 126,
        z: 75 + Math.cos(a * 2) * 112,
        color: ac.accent,
        onClick: () => openPhoto(ac.id),
      };
    }),
  ];

  const graphEdges = [
    ['core', 'sec-projects'],
    ['core', 'sec-ach'],
    ['core', 'sec-skills'],
    ['core', 'sec-edu'],
    ['sec-projects', 'sec-edu'],
    ['sec-ach', 'sec-skills'],
    ...graphNodes.filter((n) => n.parent).map((n) => [n.parent, n.id]),
  ];

  const stars = Array.from({ length: 420 }, () => ({
    x: (Math.random() - 0.5) * 2100,
    y: (Math.random() - 0.5) * 1350,
    z: (Math.random() - 0.5) * 1500,
    r: Math.random() * 1.9 + 0.35,
    alpha: Math.random() * 0.65 + 0.2,
    phase: Math.random() * Math.PI * 2,
    tint: Math.random(),
  }));

  const nodeButtons = {};

  function initNodeLayer() {
    const layer = document.getElementById('node-layer');
    if (!layer) return;
    layer.innerHTML = '';
    graphNodes.forEach((n) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `orb-node ${n.kind === 'core' ? 'core-node' : n.kind === 'sector' ? 'sector-node' : ''}`;
      btn.style.setProperty('--node-color', n.color);
      btn.innerHTML = `<span class="orb-dot"></span><span>${esc(n.label)}</span><span class="orb-tag">${esc(n.tag)}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        spawnShockwave(e.clientX, e.clientY);
        triggerWarp(0.95);
        n.onClick();
      });
      btn.addEventListener('pointerenter', () => {
        hoveredNodeId = n.id;
      });
      btn.addEventListener('pointerleave', () => {
        hoveredNodeId = null;
      });
      layer.appendChild(btn);
      nodeButtons[n.id] = btn;
    });
  }

  function project3D(x, y, z, w, h, fov, customRotY = rotY, customRotX = rotX) {
    const cosY = Math.cos(customRotY);
    const sinY = Math.sin(customRotY);
    const cosX = Math.cos(customRotX);
    const sinX = Math.sin(customRotX);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const camDist = (760 - warpPower * 90) / zoom;
    const depth = camDist + z2;
    if (depth < 50) return null;
    const scale = fov / depth;
    return { sx: w * 0.5 + x1 * scale, sy: h * 0.5 + y2 * scale, scale, z: z2 };
  }

  function startUniverseLoop() {
    const canvas = document.getElementById('universe-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      dragX = e.clientX;
      dragY = e.clientY;
      spawnShockwave(e.clientX, e.clientY);
    });
    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX / Math.max(1, window.innerWidth);
      mouseY = e.clientY / Math.max(1, window.innerHeight);
      if (!isDragging) return;
      targetRotY += (e.clientX - dragX) * 0.006;
      targetRotX = Math.max(-0.9, Math.min(0.9, targetRotX + (e.clientY - dragY) * 0.0048));
      dragX = e.clientX;
      dragY = e.clientY;
    });
    window.addEventListener('pointerup', () => {
      isDragging = false;
    });
    canvas.addEventListener(
      'wheel',
      (e) => {
        if (state.drawer || state.activePhotoId || state.route.page === 'project') return;
        targetZoom = Math.max(0.68, Math.min(1.55, targetZoom - e.deltaY * 0.00075));
      },
      { passive: true }
    );

    let t = 0;
    function frame() {
      t += 0.014;
      warpPower *= 0.94;
      if (!isDragging) {
        targetRotY += 0.0022 + warpPower * 0.008;
        targetRotX += (0.2 + (mouseY - 0.5) * 0.22 - targetRotX) * 0.018;
      }
      rotY += (targetRotY - rotY) * 0.08;
      rotX += (targetRotX - rotX) * 0.08;
      zoom += (targetZoom - zoom) * 0.08;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const fov = Math.min(w, h) * 0.94;
      const pal = THEMES[state.theme] || THEMES.obsidian;
      const [ar, ag, ab] = pal.a;
      const [br, bg2, bb] = pal.b;
      const [cr, cg, cb] = pal.c;

      // 1. Deep space base
      ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#05080f';
      ctx.fillRect(0, 0, w, h);

      // 2. Volumetric drifting aurora nebula plumes
      const drawPlume = (cx, cy, r, rgb, a) => {
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
        g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`);
        g.addColorStop(0.55, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a * 0.28})`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      };
      drawPlume(w * (0.28 + Math.sin(t * 0.22) * 0.09), h * (0.34 + Math.cos(t * 0.19) * 0.08), Math.max(w, h) * 0.48, [ar, ag, ab], 0.18);
      drawPlume(w * (0.74 + Math.cos(t * 0.17) * 0.08), h * (0.64 + Math.sin(t * 0.21) * 0.09), Math.max(w, h) * 0.44, [br, bg2, bb], 0.14);
      drawPlume(w * (0.52 + Math.sin(t * 0.14) * 0.06), h * (0.48 + Math.cos(t * 0.15) * 0.06), Math.max(w, h) * 0.36, [cr, cg, cb], 0.15);

      // 3. 420-star twinkling parallax field + warp streaks
      for (const s of stars) {
        s.z -= 1.2 + warpPower * 28;
        if (s.z < -750) s.z = 750;
        const p = project3D(s.x, s.y, s.z, w, h, fov);
        if (!p) continue;
        const twinkle = 0.65 + 0.35 * Math.sin(t * 2.4 + s.phase);
        const alpha = Math.min(1, s.alpha * twinkle * p.scale * 1.15);
        const col = s.tint > 0.78 ? `${ar},${ag},${ab}` : s.tint > 0.6 ? `${br},${bg2},${bb}` : '235,244,255';
        if (warpPower > 0.08) {
          const pPrev = project3D(s.x, s.y, s.z + 24 * warpPower + 8, w, h, fov);
          if (pPrev) {
            ctx.strokeStyle = `rgba(${col},${(alpha * 0.75).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.8, s.r * p.scale * 0.8);
            ctx.beginPath();
            ctx.moveTo(pPrev.sx, pPrev.sy);
            ctx.lineTo(p.sx, p.sy);
            ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(${col},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(0.6, s.r * p.scale), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Precision 3D orbital gyroscope rings
      const drawRing = (radius, tiltX, tiltZ, col, alpha, width, dash) => {
        ctx.save();
        if (dash) ctx.setLineDash(dash);
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= 90; i++) {
          const ang = (i / 90) * Math.PI * 2;
          let rx = Math.cos(ang) * radius;
          let ry = Math.sin(ang) * radius * Math.cos(tiltX);
          let rz = Math.sin(ang) * radius * Math.sin(tiltX);
          const rx2 = rx * Math.cos(tiltZ) - ry * Math.sin(tiltZ);
          const ry2 = rx * Math.sin(tiltZ) + ry * Math.cos(tiltZ);
          const p = project3D(rx2, ry2, rz, w, h, fov);
          if (!p) continue;
          if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = `rgba(${col},${alpha})`;
        ctx.lineWidth = width;
        ctx.stroke();
        ctx.restore();
      };
      drawRing(165, 0.72, t * 0.16, `${ar},${ag},${ab}`, 0.34, 1.3, null);
      drawRing(245, 1.18, -t * 0.11 + 0.5, `${br},${bg2},${bb}`, 0.24, 1.1, [8, 10]);
      drawRing(348, 1.38, t * 0.06 - 0.35, `${cr},${cg},${cb}`, 0.22, 1.0, null);

      // 5. Rotating 3D wireframe Icosahedron core
      const icoVerts = icoRaw.map(([vx, vy, vz]) => project3D(vx, vy, vz, w, h, fov, rotY + t * 0.65, rotX + t * 0.38));
      const coreGlow = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, 130 * zoom);
      coreGlow.addColorStop(0, `rgba(${ar},${ag},${ab},0.34)`);
      coreGlow.addColorStop(0.45, `rgba(${cr},${cg},${cb},0.12)`);
      coreGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, 130 * zoom, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(${ar},${ag},${ab},0.55)`;
      ctx.lineWidth = 1.25;
      for (const [i, j] of icoEdges) {
        const a = icoVerts[i];
        const b = icoVerts[j];
        if (!a || !b) continue;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
      for (const v of icoVerts) {
        if (!v) continue;
        ctx.fillStyle = `rgba(${br},${bg2},${bb},0.9)`;
        ctx.beginPath();
        ctx.arc(v.sx, v.sy, 2.2 * v.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Project graph nodes
      const projected = {};
      for (const n of graphNodes) {
        const bobY = n.kind === 'leaf' ? Math.sin(t * 1.6 + n.x * 0.02) * 11 : 0;
        projected[n.id] = project3D(n.x, n.y + bobY, n.z, w, h, fov);
      }

      // 7. Curved Bézier energy beams + bright comet pulses
      graphEdges.forEach(([fromId, toId], idx) => {
        const a = projected[fromId];
        const b = projected[toId];
        if (!a || !b) return;
        const lit = hoveredNodeId === fromId || hoveredNodeId === toId;
        const mx = (a.sx + b.sx) * 0.5 + (idx % 2 === 0 ? 18 : -18);
        const my = (a.sy + b.sy) * 0.5 - 22;

        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.quadraticCurveTo(mx, my, b.sx, b.sy);
        ctx.strokeStyle = lit ? `rgba(${ar},${ag},${ab},0.92)` : `rgba(${ar},${ag},${ab},0.22)`;
        ctx.lineWidth = lit ? 2.2 : 1.05;
        ctx.stroke();

        // Quadratic Bézier comet pulse
        const u = (t * 0.45 + idx * 0.19) % 1;
        const inv = 1 - u;
        const px = inv * inv * a.sx + 2 * inv * u * mx + u * u * b.sx;
        const py = inv * inv * a.sy + 2 * inv * u * my + u * u * b.sy;
        const pcol = idx % 2 === 0 ? `${ar},${ag},${ab}` : `${br},${bg2},${bb}`;
        ctx.fillStyle = `rgba(${pcol},${lit ? 1 : 0.78})`;
        ctx.beginPath();
        ctx.arc(px, py, lit ? 3.8 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      });

      // 8. Expanding shockwave rings on click
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += 4.5;
        sw.alpha *= 0.94;
        ctx.strokeStyle = `rgba(${ar},${ag},${ab},${sw.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        if (sw.alpha < 0.03) shockwaves.splice(i, 1);
      }

      // 9. Sync floating 3D HTML buttons
      const layer = document.getElementById('node-layer');
      const dim = Boolean(state.drawer || state.activePhotoId || state.activeCertId || state.route.page === 'project' || !state.bootDone);
      if (layer) layer.classList.toggle('dimmed', dim);

      for (const n of graphNodes) {
        const p = projected[n.id];
        const btn = nodeButtons[n.id];
        if (!p) { if (btn) btn.style.opacity = '0'; continue; }
        const glowR = n.kind === 'core' ? 32 * p.scale : n.kind === 'sector' ? 18 * p.scale : 10 * p.scale;
        const ng = ctx.createRadialGradient(p.sx, p.sy, 1, p.sx, p.sy, glowR);
        ng.addColorStop(0, n.color);
        ng.addColorStop(1, 'transparent');
        ctx.fillStyle = ng;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, glowR, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        if (btn) {
          const depthAlpha = Math.max(0.36, Math.min(1, (p.scale - 0.5) * 1.5));
          const bScale = n.kind === 'core' ? 1.02 : Math.max(0.76, Math.min(1.08, p.scale));
          btn.style.transform = `translate(-50%,-50%) translate(${p.sx.toFixed(1)}px,${p.sy.toFixed(1)}px) scale(${bScale.toFixed(3)})`;
          btn.style.opacity = depthAlpha.toFixed(2);
          btn.style.zIndex = String(Math.round(500 - p.z));
        }
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // =========================================================================
  // CHECK FOR USER'S MANUAL VIDEO FILE (./videos/<slug>.mp4)
  // =========================================================================
  function checkProjectVideo(slug) {
    if (state.detectedVideos[slug] !== undefined) return;
    fetch(`./videos/${slug}.mp4`, { method: 'HEAD' })
      .then((res) => {
        state.detectedVideos[slug] = res.ok;
        if (res.ok && state.route.page === 'project' && state.route.slug === slug) {
          state.reelMode = 'video';
          renderUI();
        }
      })
      .catch(() => {
        state.detectedVideos[slug] = false;
      });
  }

  // =========================================================================
  // NAVIGATION, DRAWERS & 30-SECOND PROJECT REEL
  // =========================================================================
  function stopSkillTimer() {
    if (skillTimer) {
      clearInterval(skillTimer);
      skillTimer = null;
    }
  }

  function startSkillTimer() {
    stopSkillTimer();
    if (state.drawer !== 'skills' || !state.skillAuto || state.skillShowAll) return;
    skillTimer = setInterval(() => {
      if (state.drawer !== 'skills' || !state.skillAuto || state.skillShowAll) {
        stopSkillTimer();
        return;
      }
      state.skillElapsed += 80;
      const pct = Math.min(100, (state.skillElapsed / SKILL_STEP_MS) * 100);
      const bar = document.getElementById('skill-prog-fill');
      if (bar) bar.style.width = pct + '%';
      if (state.skillElapsed >= SKILL_STEP_MS) {
        state.skillElapsed = 0;
        state.skillIndex = (state.skillIndex + 1) % SKILL_GROUPS.length;
        renderUI();
      }
    }, 80);
  }

  function openDrawer(name) {
    triggerWarp(0.65);
    state.activePhotoId = null;
    state.activeCertId = null;
    state.drawer = name;
    state.themeMenuOpen = false;
    if (name === 'skills') {
      state.skillElapsed = 0;
      state.skillAuto = true;
    }
    renderUI();
    if (name === 'skills') startSkillTimer();
    else stopSkillTimer();
    if (name === 'cmd') setTimeout(() => document.getElementById('cmd-input')?.focus(), 20);
  }

  function closeDrawer() {
    stopSkillTimer();
    state.drawer = null;
    renderUI();
  }

  function openCert(id) {
    triggerWarp(0.5);
    state.themeMenuOpen = false;
    state.activePhotoId = null;
    state.activeCertId = id;
    renderUI();
  }

  function openPhoto(id) {
    triggerWarp(0.55);
    state.themeMenuOpen = false;
    state.activePhotoId = id;
    state.galleryIndex = 0;
    renderUI();
  }

  function goUniverse() {
    stopReel();
    triggerWarp(0.7);
    state.route = { page: 'home', slug: null };
    state.drawer = null;
    state.activePhotoId = null;
    window.location.hash = '#/';
    renderUI();
  }

  function openProject(slug) {
    triggerWarp(1.3);
    state.drawer = null;
    state.activePhotoId = null;
    state.themeMenuOpen = false;
    state.route = { page: 'project', slug };
    state.elapsed = 0;
    state.lastChapter = 0;
    state.playing = true;
    const hasCustomVid = Boolean(state.customVideos[slug] || state.detectedVideos[slug]);
    state.reelMode = hasCustomVid ? 'video' : 'auto';
    window.location.hash = '#/project/' + slug;
    playChime(0);
    renderUI();
    checkProjectVideo(slug);
    if (state.reelMode === 'auto') startReel();
  }

  function stopReel() {
    if (reelRaf) {
      cancelAnimationFrame(reelRaf);
      reelRaf = null;
    }
  }

  function startReel() {
    stopReel();
    if (state.route.page !== 'project' || !state.playing || state.reelMode !== 'auto') return;
    lastReelTick = performance.now();
    const tick = (now) => {
      if (state.route.page !== 'project' || !state.playing || state.reelMode !== 'auto') {
        reelRaf = null;
        return;
      }
      state.elapsed = Math.min(TOTAL_MS, state.elapsed + (now - lastReelTick) * state.speed);
      lastReelTick = now;
      const ch = Math.min(5, Math.floor(state.elapsed / 5000));
      if (state.elapsed >= TOTAL_MS) {
        state.playing = false;
        renderUI();
        return;
      }
      if (ch !== state.lastChapter) {
        state.lastChapter = ch;
        playChime(ch);
        const host = document.getElementById('reel-scene-host');
        const lbl = document.getElementById('reel-ch-lbl');
        const project = PROJECTS.find((p) => p.slug === state.route.slug) || PROJECTS[0];
        if (host) {
          host.innerHTML = `<div class="reel-scene">${buildReelScene(project, ch)}</div>`;
          bindUI(host);
        }
        if (lbl) lbl.textContent = CHAPTERS[ch].label;
      }
      const tc = document.getElementById('reel-tc');
      if (tc) tc.textContent = `00:${String(Math.floor(Math.min(30, state.elapsed / 1000))).padStart(2, '0')} / 00:30`;
      CHAPTERS.forEach((c, i) => {
        const f = document.getElementById(`seg-fill-${i}`);
        const b = document.getElementById(`seg-btn-${i}`);
        if (f) f.style.width = `${Math.max(0, Math.min(100, ((state.elapsed - c.start) / 5000) * 100))}%`;
        if (b) b.classList.toggle('active', state.lastChapter === i);
      });
      reelRaf = requestAnimationFrame(tick);
    };
    reelRaf = requestAnimationFrame(tick);
  }

  function buildReelScene(project, ch) {
    const { reel } = project;
    const idx = PROJECTS.findIndex((p) => p.slug === project.slug);
    const nextProj = PROJECTS[(idx + 1) % PROJECTS.length];

    if (ch === 0) {
      return `
        <div class="eyebrow" style="color:${project.accent}">PROJECT ${esc(project.index)} · ${esc(project.year)} · ${esc(project.status)}</div>
        <h1 class="reel-h">${esc(project.title)}</h1>
        <p class="reel-p" style="color:${project.accent};font-weight:600">&ldquo;${esc(reel.hook)}&rdquo;</p>
        <p class="reel-p" style="font-size:14.5px;margin-top:6px">${esc(reel.tagline)}</p>
        <div class="reel-cards-4">
          ${project.metrics.map((m) => `<div class="reel-mini"><div style="font-family:var(--font-mono);font-size:19px;font-weight:700;color:${project.accent}">${esc(m.value)}</div><div style="font-size:11px;color:var(--muted);margin-top:3px">${esc(m.label)}</div></div>`).join('')}
        </div>`;
    }
    if (ch === 1) {
      return `
        <div class="eyebrow" style="color:${project.accent}">02 · THE PROBLEM</div>
        <h2 class="reel-h">${esc(reel.problem.title)}</h2>
        <p class="reel-p">${esc(reel.problem.summary)}</p>
        <div class="reel-cards-2">
          ${reel.problem.points.map((pt, i) => `<div class="reel-mini"><div style="font-family:var(--font-mono);font-size:10px;color:${project.accent}">CHALLENGE 0${i + 1}</div><div style="font-size:13.5px;margin-top:5px">${esc(pt)}</div></div>`).join('')}
        </div>`;
    }
    if (ch === 2) {
      return `
        <div class="eyebrow" style="color:${project.accent}">03 · ${esc(reel.architecture.title)}</div>
        <h2 class="reel-h" style="font-size:clamp(24px,3.6vw,38px)">${esc(reel.architecture.subtitle)}</h2>
        <div class="reel-cards-4">
          ${reel.architecture.nodes.map((n, i) => `<div class="reel-mini"><div style="font-family:var(--font-mono);font-size:9.5px;color:${project.accent}">0${i + 1} · ${esc(n.tag)}</div><div style="font-family:var(--font-display);font-size:16px;font-weight:700;margin-top:5px">${esc(n.label)}</div><div style="font-size:12px;color:var(--muted);margin-top:3px">${esc(n.sub)}</div></div>`).join('')}
        </div>`;
    }
    if (ch === 3) {
      return `
        <div class="eyebrow" style="color:${project.accent}">04 · KEY FEATURES</div>
        <h2 class="reel-h" style="font-size:clamp(24px,3.6vw,38px)">Capabilities Built</h2>
        <div class="reel-cards-2">
          ${reel.features.map((f) => `<div class="reel-mini"><div style="font-family:var(--font-display);font-size:16px;font-weight:700">${esc(f.title)}</div><div style="font-size:12.5px;color:var(--muted);margin-top:4px">${esc(f.desc)}</div></div>`).join('')}
        </div>`;
    }
    if (ch === 4) {
      return `
        <div class="eyebrow" style="color:${project.accent}">05 · TOOLS &amp; TECH STACK</div>
        <h2 class="reel-h" style="font-size:clamp(24px,3.6vw,38px)">Built With</h2>
        <div class="reel-cards-4">
          ${reel.tools.map((g) => `<div class="reel-mini"><div style="font-family:var(--font-mono);font-size:10px;color:${project.accent};text-transform:uppercase">${esc(g.group)}</div><div class="chip-row" style="margin-top:8px">${g.items.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div></div>`).join('')}
        </div>`;
    }
    return `
      <div class="eyebrow" style="color:${project.accent}">06 · IMPACT &amp; LINKS</div>
      <h2 class="reel-h">${esc(reel.impact.headline)}</h2>
      <p class="reel-p">${esc(reel.impact.summary)}</p>
      <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:10px">
        <button type="button" class="btn-accent" style="--tile-accent:${project.accent}" data-action="reel-replay">${icon('reset', 13, '#05080f')} Replay 30s</button>
        <a class="btn-line" href="${esc(project.githubUrl)}" target="_blank" rel="noreferrer">${icon('git', 13)} GitHub ${icon('arrowUpRight', 12)}</a>
        ${project.demoUrl ? `<a class="btn-line" href="${esc(project.demoUrl)}" target="_blank" rel="noreferrer">${icon('globe', 13, project.accent)} Live Demo ${icon('arrowUpRight', 12)}</a>` : ''}
        <button type="button" class="btn-line" data-project="${nextProj.slug}">Next: ${esc(nextProj.title)} ${icon('arrowRight', 13)}</button>
      </div>`;
  }

  // =========================================================================
  // UI RENDERERS
  // =========================================================================
  function renderDrawer() {
    if (!state.drawer) return '';
    if (state.drawer === 'about') {
      return `
        <div class="drawer-backdrop" data-action="close-drawer">
          <div class="drawer-panel" style="max-width:860px" data-stop="1">
            <div class="drawer-head">
              <div>
                <div class="eyebrow">About Me</div>
                <h2 class="drawer-title">${esc(PROFILE.name)} — ${esc(PROFILE.role)}</h2>
                <p class="drawer-sub">${esc(PROFILE.tagline)} · ${esc(PROFILE.location)}</p>
              </div>
              <button type="button" class="close-btn" data-action="close-drawer">${icon('x', 13)} Back to 3D</button>
            </div>
            <p style="font-size:15.5px;line-height:1.72;color:#e2e9f4">${esc(PROFILE.summary)}</p>
            <div class="reel-cards-2" style="margin-top:20px">
              <div class="reel-mini">
                <div class="eyebrow" style="color:var(--accent)">Backend &amp; Java</div>
                <div style="font-size:13.5px;color:var(--muted);margin-top:6px">Core Java, Spring Boot, Spring Data JPA, REST APIs, JWT Auth, PostgreSQL/PostGIS &amp; MySQL.</div>
              </div>
              <div class="reel-mini">
                <div class="eyebrow" style="color:#34d399">Full-Stack Web</div>
                <div style="font-size:13.5px;color:var(--muted);margin-top:6px">React.js, Next.js 16, TypeScript, HTML5, CSS3, Bootstrap, PHP/AJAX &amp; responsive UI design.</div>
              </div>
              <div class="reel-mini">
                <div class="eyebrow" style="color:#a78bfa">AI &amp; Cloud Security</div>
                <div style="font-size:13.5px;color:var(--muted);margin-top:6px">Multi-cloud IAM telemetry (AWS, Azure, GCP), OCSF, Temporal Graphs, Random Forest &amp; 2× CTF 1st Place.</div>
              </div>
              <div class="reel-mini">
                <div class="eyebrow" style="color:#f5b942">Problem Solving &amp; Leadership</div>
                <div style="font-size:13.5px;color:var(--muted);margin-top:6px">LeetCode 100 Days Badge 2026, GfG DSA practice, multiple hackathons &amp; Persona+ Club Coordinator.</div>
              </div>
            </div>
            <div class="chip-row" style="margin-top:20px">
              <span class="chip" style="color:#f5b942">2× CTF 1st Place</span>
              <span class="chip" style="color:#38bdf8">LeetCode 100d (2026)</span>
              <span class="chip" style="color:#34d399">3× NPTEL Elite</span>
              <span class="chip" style="color:#a78bfa">BCA CGPA 9.07</span>
              <span class="chip" style="color:#fb7185">MCA CGPA 8.15</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:22px">
              <button type="button" class="btn-accent" data-drawer="projects">${icon('play', 12, '#05080f')} Watch 30s Reels</button>
              <button type="button" class="btn-line" data-drawer="achievements">${icon('camera', 12)} Proof Vault</button>
              <button type="button" class="btn-line" data-drawer="education">${icon('cap', 12)} Certificates</button>
              <button type="button" class="btn-line" data-drawer="contact">${icon('mail', 12)} Contact Me</button>
            </div>
          </div>
        </div>`;
    }

    if (state.drawer === 'projects') {
      return `
        <div class="drawer-backdrop" data-action="close-drawer">
          <div class="drawer-panel" data-stop="1">
            <div class="drawer-head">
              <div>
                <div class="eyebrow">01 · Project Archive (6 Real Repos)</div>
                <h2 class="drawer-title">Click Any Title → 30s Video / Motion Reel</h2>
                <p class="drawer-sub">Drop your own <code>.mp4</code> into <code>videos/</code> (or click Upload Video inside any project) — otherwise it auto-plays a 30-second animated showcase.</p>
              </div>
              <button type="button" class="close-btn" data-action="close-drawer">${icon('x', 13)} Back to 3D</button>
            </div>
            <div class="proj-grid">
              ${PROJECTS.map(
                (p) => `
                <article class="proj-tile" style="--tile-accent:${p.accent}">
                  <div class="proj-tile-top"><span>PROJECT ${esc(p.index)} · ${esc(p.year)}</span><span>${esc(p.status)}</span></div>
                  <button type="button" class="proj-tile-title" data-project="${p.slug}">${esc(p.title)} ${icon('arrowUpRight', 16)}</button>
                  <div class="proj-tile-sub">${esc(p.subtitle)}</div>
                  <p class="proj-tile-desc">${esc(p.shortSummary)}</p>
                  <div class="chip-row">${p.stack.slice(0, 6).map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
                  <div class="tile-actions">
                    <button type="button" class="btn-accent" data-project="${p.slug}">${icon('play', 11, '#05080f')} Play 30s Reel</button>
                    <a class="btn-line" href="${esc(p.githubUrl)}" target="_blank" rel="noreferrer">${icon('git', 12)} GitHub</a>
                    ${p.demoUrl ? `<a class="btn-line" href="${esc(p.demoUrl)}" target="_blank" rel="noreferrer">${icon('globe', 12, p.accent)} Live</a>` : ''}
                  </div>
                </article>`
              ).join('')}
            </div>
          </div>
        </div>`;
    }

    if (state.drawer === 'achievements') {
      return `
        <div class="drawer-backdrop" data-action="close-drawer">
          <div class="drawer-panel" data-stop="1">
            <div class="drawer-head">
              <div>
                <div class="eyebrow">02 · Evidence Vault</div>
                <h2 class="drawer-title">LeetCode 100 Days, CTFs &amp; Hackathons</h2>
                <p class="drawer-sub">Click any card to display the full photo — replace any item with your real LinkedIn photo right inside the popup or drop it into <code>images/</code>.</p>
              </div>
              <button type="button" class="close-btn" data-action="close-drawer">${icon('x', 13)} Back to 3D</button>
            </div>
            <div class="ach-grid">
              ${ACHIEVEMENTS.map(
                (a) => `
                <button type="button" class="ach-card" style="--ach-accent:${a.accent}" data-photo="${a.id}">
                  <div class="ach-photo">
                    ${
                      Array.isArray(a.gallery) && a.gallery.length >= 4 && !state.customPhotos[a.id]
                        ? `<div class="ach-collage">${a.gallery.slice(0, 4).map((g) => `<img src="${esc(g.src)}" alt="${esc(g.label)}" loading="lazy" />`).join('')}</div>`
                        : visualHTML(a.id, a.photo, a.title, state.customPhotos[a.id])
                    }
                    <span class="ach-badge">${esc(a.badgeLabel)}</span>
                  </div>
                  <div class="ach-body">
                    <div class="ach-title">${esc(a.title)}</div>
                    <div class="ach-meta">${esc(a.category)} · Click to view / swap photo</div>
                  </div>
                </button>`
              ).join('')}
            </div>
          </div>
        </div>`;
    }

    if (state.drawer === 'skills') {
      const grp = SKILL_GROUPS[state.skillIndex % SKILL_GROUPS.length];
      const pct = Math.min(100, (state.skillElapsed / SKILL_STEP_MS) * 100);
      return `
        <div class="drawer-backdrop" data-action="close-drawer">
          <div class="drawer-panel" data-stop="1">
            <div class="drawer-head">
              <div>
                <div class="eyebrow">03 · Technical Stack · Sequential Reveal</div>
                <h2 class="drawer-title">Skills — One After Another</h2>
                <p class="drawer-sub">Cycles automatically through each category, revealing every skill one by one. Click any pill below to jump directly.</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="close-btn" data-action="toggle-skill-all">${state.skillShowAll ? 'Step-by-Step' : 'View All'}</button>
                <button type="button" class="close-btn" data-action="close-drawer">${icon('x', 13)} Back to 3D</button>
              </div>
            </div>
            ${
              state.skillShowAll
                ? `<div class="skills-grid">
                    ${SKILL_GROUPS.map(
                      (g) => `
                      <div class="skill-box" style="--box-accent:${g.accent}">
                        <div class="skill-box-head">${esc(g.title)}</div>
                        ${g.skills.map((s) => `<div class="skill-row"><span>${esc(s.name)}</span><span class="skill-lvl">${esc(s.level)}</span></div>`).join('')}
                      </div>`
                    ).join('')}
                  </div>`
                : `<div class="skills-spotlight-wrap" style="--step-color:${grp.accent}">
                    <div class="skill-steps-bar">
                      ${SKILL_GROUPS.map(
                        (g, i) => `
                        <button type="button" class="skill-step-pill ${i === state.skillIndex ? 'active' : ''}" style="--step-color:${g.accent}" data-skill-step="${i}">
                          <span>0${i + 1}</span><span>${esc(g.title)}</span>
                        </button>`
                      ).join('')}
                    </div>
                    <div class="skill-progress-track">
                      <div class="skill-progress-fill" id="skill-prog-fill" style="width:${pct}%"></div>
                    </div>
                    <div class="skill-stage-card" key="${grp.id}">
                      <div class="skill-stage-head">
                        <div>
                          <div class="eyebrow" style="color:${grp.accent}">CATEGORY 0${state.skillIndex + 1} / 0${SKILL_GROUPS.length}</div>
                          <div class="skill-stage-title">${esc(grp.title)}</div>
                        </div>
                        <span class="chip" style="color:${grp.accent}">${grp.skills.length} SKILLS</span>
                      </div>
                      <div class="skill-seq-list">
                        ${grp.skills
                          .map(
                            (s, i) => `
                          <div class="skill-seq-item" style="animation-delay:${(i * 0.22).toFixed(2)}s">
                            <span class="skill-seq-name">${esc(s.name)}</span>
                            <span class="skill-seq-lvl">${esc(s.level)}</span>
                          </div>`
                          )
                          .join('')}
                      </div>
                    </div>
                    <div class="skill-controls-row">
                      <div style="display:flex;gap:8px;flex-wrap:wrap">
                        <button type="button" class="btn-line" data-action="skill-prev">${icon('chevLeft', 14)} Prev</button>
                        <button type="button" class="btn-accent" style="--tile-accent:${grp.accent}" data-action="skill-toggle-auto">
                          ${state.skillAuto ? icon('pause', 12, '#05080f') : icon('play', 12, '#05080f')} ${state.skillAuto ? 'Pause Auto' : 'Auto-Play'}
                        </button>
                        <button type="button" class="btn-line" data-action="skill-next">Next ${icon('chevRight', 14)}</button>
                      </div>
                      <span style="font-family:var(--font-mono);font-size:11px;color:var(--dim)">Reveals 1 category every 3.8s</span>
                    </div>
                  </div>`
            }
          </div>
        </div>`;
    }

    if (state.drawer === 'education') {
      return `
        <div class="drawer-backdrop" data-action="close-drawer">
          <div class="drawer-panel" data-stop="1">
            <div class="drawer-head">
              <div><div class="eyebrow">04 · Academic Record</div><h2 class="drawer-title">Education &amp; Certifications</h2></div>
              <button type="button" class="close-btn" data-action="close-drawer">${icon('x', 13)} Back to 3D</button>
            </div>
            <div class="two-col">
              <div>
                <div class="eyebrow" style="margin-bottom:12px">Education</div>
                ${EDUCATION.map(
                  (e) => `
                  <div class="info-card">
                    <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:11px;color:var(--muted)"><span>${esc(e.period)}</span><strong style="color:var(--accent-2)">${esc(e.score)}</strong></div>
                    <div style="font-family:var(--font-display);font-size:17.5px;font-weight:700;margin-top:5px">${esc(e.degree)}</div>
                    <div style="font-size:13.5px;color:var(--muted);margin-top:2px">${esc(e.institution)}</div>
                    <div style="font-size:12px;color:var(--dim)">${esc(e.board)}</div>
                  </div>`
                ).join('')}
              </div>
              <div>
                <div class="eyebrow" style="margin-bottom:12px">Certifications (Click to View Certificate)</div>
                ${CERTIFICATIONS.map(
                  (c) => `
                  <button type="button" class="info-card cert-clickable" style="--cert-accent:${c.accent};display:flex;justify-content:space-between;align-items:center;gap:12px" data-cert="${esc(c.id)}">
                    <div>
                      <div style="font-weight:600;font-size:14.5px;color:var(--text)">${esc(c.title)}</div>
                      <div style="font-family:var(--font-mono);font-size:11px;color:var(--muted);margin-top:3px">${esc(c.issuer)} · ${esc(c.tier || 'CERTIFIED')}</div>
                    </div>
                    <span class="chip" style="color:${c.accent}">View ↗</span>
                  </button>`
                ).join('')}
              </div>
            </div>
          </div>
        </div>`;
    }

    if (state.drawer === 'contact') {
      return `
        <div class="drawer-backdrop" data-action="close-drawer">
          <div class="drawer-panel" style="max-width:740px" data-stop="1">
            <div class="drawer-head">
              <div>
                <div class="eyebrow">05 · Profile &amp; Contact</div>
                <h2 class="drawer-title">${esc(PROFILE.name)}</h2>
                <p class="drawer-sub">${esc(PROFILE.tagline)} · ${esc(PROFILE.location)}</p>
              </div>
              <button type="button" class="close-btn" data-action="close-drawer">${icon('x', 13)} Back to 3D</button>
            </div>
            <p style="font-size:15px;line-height:1.68;color:#d6e0f0">${esc(PROFILE.summary)}</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:22px">
              <button type="button" class="info-card" style="text-align:left;cursor:pointer;margin:0" data-action="copy-email">
                <div style="font-family:var(--font-mono);font-size:10px;color:var(--dim)">EMAIL (CLICK TO COPY)</div>
                <div style="font-size:14px;font-weight:600;margin-top:4px;color:var(--accent)">${esc(PROFILE.email)}</div>
              </button>
              <a class="info-card" style="margin:0" href="tel:${esc(PROFILE.phone.replace(/\s+/g, ''))}">
                <div style="font-family:var(--font-mono);font-size:10px;color:var(--dim)">PHONE</div>
                <div style="font-size:14px;font-weight:600;margin-top:4px">${esc(PROFILE.phone)}</div>
              </a>
              <a class="info-card" style="margin:0" href="${esc(PROFILE.githubUrl)}" target="_blank" rel="noreferrer">
                <div style="font-family:var(--font-mono);font-size:10px;color:var(--dim)">GITHUB</div>
                <div style="font-size:14px;font-weight:600;margin-top:4px">github.com/SinchanaS18 ↗</div>
              </a>
              <a class="info-card" style="margin:0" href="${esc(PROFILE.linkedinUrl)}" target="_blank" rel="noreferrer">
                <div style="font-family:var(--font-mono);font-size:10px;color:var(--dim)">LINKEDIN</div>
                <div style="font-size:14px;font-weight:600;margin-top:4px">linkedin.com/in/sinchanas18 ↗</div>
              </a>
            </div>
          </div>
        </div>`;
    }

    if (state.drawer === 'cmd') {
      const q = state.cmdQuery.trim().toLowerCase();
      const mp = PROJECTS.filter((p) => (p.title + ' ' + p.stack.join(' ')).toLowerCase().includes(q));
      const ma = ACHIEVEMENTS.filter((a) => (a.title + ' ' + a.category).toLowerCase().includes(q));
      const mc = CERTIFICATIONS.filter((c) => (c.title + ' ' + c.issuer).toLowerCase().includes(q));
      return `
        <div class="drawer-backdrop" data-action="close-drawer">
          <div class="cmd-panel" data-stop="1">
            <input id="cmd-input" class="cmd-input" placeholder="Search projects, LeetCode 100 Days, certificates..." value="${esc(state.cmdQuery)}" />
            <div class="cmd-list">
              ${mp.map((p) => `<button type="button" class="cmd-row" data-project="${p.slug}"><span>▶ ${esc(p.title)}</span><span style="font-family:var(--font-mono);font-size:10px;color:${p.accent}">30s REEL</span></button>`).join('')}
              ${ma.map((a) => `<button type="button" class="cmd-row" data-photo="${a.id}"><span>${esc(a.title)}</span><span style="font-family:var(--font-mono);font-size:10px;color:${a.accent}">PHOTO</span></button>`).join('')}
              ${mc.map((c) => `<button type="button" class="cmd-row" data-cert="${esc(c.id)}"><span>${esc(c.title)}</span><span style="font-family:var(--font-mono);font-size:10px;color:${c.accent}">CERT</span></button>`).join('')}
              <button type="button" class="cmd-row" data-action="copy-email"><span>Copy ${esc(PROFILE.email)}</span><span style="font-family:var(--font-mono);font-size:10px;color:var(--accent)">COPY</span></button>
            </div>
          </div>
        </div>`;
    }
    return '';
  }

  function renderLightbox() {
    if (!state.activePhotoId) return '';
    const idx = ACHIEVEMENTS.findIndex((a) => a.id === state.activePhotoId);
    const item = ACHIEVEMENTS[idx];
    if (!item) return '';
    const customSrc = state.customPhotos[item.id] || null;
    const isVideo = customSrc && customSrc.startsWith('data:video');
    const hasGallery = Array.isArray(item.gallery) && item.gallery.length > 0 && !customSrc;
    const gIdx = hasGallery ? state.galleryIndex % item.gallery.length : 0;
    const activeSrc = hasGallery ? item.gallery[gIdx].src : item.photo;
    const activeAlt = hasGallery ? item.gallery[gIdx].label : item.title;
    return `
      <div class="lightbox-backdrop" data-action="close-photo">
        <div class="lightbox-card" data-stop="1">
          <div class="lightbox-top">
            <div style="font-family:var(--font-mono);font-size:11.5px;display:flex;align-items:center;gap:10px">
              <span style="color:${item.accent};font-weight:700">${esc(item.frameCode)}</span>
              <span style="color:var(--dim)">${String(idx + 1).padStart(2, '0')} / ${String(ACHIEVEMENTS.length).padStart(2, '0')}</span>
              <span class="chip" style="color:${item.accent}">${esc(item.badgeLabel)}</span>
            </div>
            <div style="display:flex;gap:6px">
              <button type="button" class="close-btn" data-action="prev-photo">${icon('chevLeft', 14)}</button>
              <button type="button" class="close-btn" data-action="next-photo">${icon('chevRight', 14)}</button>
              <button type="button" class="close-btn" data-action="close-photo">${icon('x', 14)}</button>
            </div>
          </div>
          <div class="lightbox-grid">
            <div class="lightbox-media">
              <div class="lightbox-img-box">
                ${
                  isVideo
                    ? `<video src="${customSrc}" controls autoplay loop playsinline></video>`
                    : visualHTML(item.id, activeSrc, activeAlt, customSrc)
                }
              </div>
              ${
                hasGallery
                  ? `<div class="gallery-tabs">
                      ${item.gallery
                        .map(
                          (g, gi) =>
                            `<button type="button" class="gallery-tab ${gi === gIdx ? 'active' : ''}" style="--tab-color:${item.accent}" data-gallery-idx="${gi}">${gi + 1}. ${esc(g.label)}</button>`
                        )
                        .join('')}
                    </div>`
                  : ''
              }
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <label class="btn-line" style="cursor:pointer;border-color:${item.accent};color:${item.accent}">
                  ${icon('upload', 13, item.accent)} ${customSrc ? 'Change Photo / Video' : 'Upload My Photo / Video'}
                  <input type="file" accept="image/*,video/*" hidden id="lb-file" data-upload-id="${item.id}" />
                </label>
                ${customSrc ? `<button type="button" class="btn-line" data-reset-photo="${item.id}">${icon('reset', 12)} Reset</button>` : ''}
              </div>
            </div>
            <div class="lightbox-info">
              <div>
                <div class="eyebrow" style="color:${item.accent}">${esc(item.category)} · ${esc(item.year)}</div>
                <h2 style="font-family:var(--font-display);font-size:25px;margin-top:5px">${esc(item.title)}</h2>
                <div style="font-size:12.5px;color:var(--muted);margin-top:3px">${esc(item.organization)}</div>
              </div>
              <p style="font-size:14px;line-height:1.65;color:#dbe4f3">${esc(item.story)}</p>
              <ul style="list-style:none;display:grid;gap:8px;font-size:13px;color:#cdd8ea">
                ${item.highlights.map((h) => `<li style="display:flex;gap:8px">${icon('checkCircle', 14, item.accent)}<span>${esc(h)}</span></li>`).join('')}
              </ul>
              <div style="margin-top:auto;padding-top:10px;border-top:1px solid var(--line);font-family:var(--font-mono);font-size:10.5px;color:var(--dim)">
                Manual slot: <code>images/${esc(item.photo.split('/').pop())}</code>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderReelView(project) {
    const idx = PROJECTS.findIndex((p) => p.slug === project.slug);
    const prevProj = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
    const nextProj = PROJECTS[(idx + 1) % PROJECTS.length];
    const ch = Math.min(5, Math.floor(state.elapsed / 5000));
    state.lastChapter = ch;
    const sec = String(Math.floor(Math.min(30, state.elapsed / 1000))).padStart(2, '0');
    const done = state.elapsed >= TOTAL_MS;
    const manualVideoSrc = state.customVideos[project.slug] || (state.detectedVideos[project.slug] ? `./videos/${project.slug}.mp4` : null);
    const showVideo = state.reelMode === 'video' && Boolean(manualVideoSrc);

    return `
      <div class="reel-backdrop" style="--reel-accent:${project.accent}">
        <div class="reel-deck">
          <div class="reel-stage">
            <div class="reel-bg-img">${visualHTML(project.slug, project.heroImage, '')}</div>
            <div class="reel-hud">
              <div class="media-mode-row">
                <button type="button" class="close-btn" data-action="go-universe">${icon('arrowLeft', 12)} Back to 3D</button>
                <span id="reel-ch-lbl" style="color:${project.accent};font-weight:700">${showVideo ? 'PROJECT VIDEO' : CHAPTERS[ch].label}</span>
              </div>
              <div class="media-mode-row">
                <label class="btn-line" style="cursor:pointer;border-color:${project.accent};color:${project.accent}">
                  ${icon('upload', 12, project.accent)} ${manualVideoSrc ? 'Swap Video' : 'Upload My Video'}
                  <input type="file" accept="video/*" hidden id="reel-video-input" data-video-slug="${project.slug}" />
                </label>
                ${
                  manualVideoSrc
                    ? `<button type="button" class="btn-line" data-action="toggle-reel-mode">${showVideo ? 'Animated Reel' : 'Play Video'}</button>`
                    : `<div class="chip" id="reel-tc" style="color:${project.accent};font-weight:700">00:${sec} / 00:30</div>`
                }
              </div>
            </div>

            ${
              showVideo
                ? `<div class="reel-video-box" style="margin:20px 0">
                    <video src="${manualVideoSrc}" controls autoplay playsinline></video>
                  </div>`
                : `<div id="reel-scene-host"><div class="reel-scene">${buildReelScene(project, ch)}</div></div>`
            }

            <div style="position:relative;z-index:2;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-family:var(--font-mono);font-size:10px;color:var(--dim)">
              <span>${esc(project.role.toUpperCase())}</span>
              <span>MANUAL VIDEO SLOT: videos/${esc(project.slug)}.mp4</span>
            </div>
          </div>

          <div class="reel-controls">
            ${
              !showVideo
                ? `<div class="seg-row">
                    ${CHAPTERS.map((c, i) => {
                      const pct = Math.max(0, Math.min(100, ((state.elapsed - c.start) / 5000) * 100));
                      return `<button type="button" class="seg-btn ${ch === i ? 'active' : ''}" id="seg-btn-${i}" data-chapter="${i}"><div class="seg-track"><div class="seg-fill" id="seg-fill-${i}" style="width:${pct}%"></div></div><span class="seg-lbl">${c.short}</span></button>`;
                    }).join('')}
                  </div>`
                : ''
            }
            <div class="ctrl-row">
              <div style="display:flex;flex-wrap:wrap;gap:8px">
                ${
                  !showVideo
                    ? `<button type="button" class="btn-accent" style="--tile-accent:${project.accent}" data-action="reel-toggle">${state.playing ? icon('pause', 12, '#05080f') : icon('play', 12, '#05080f')} ${state.playing ? 'Pause' : done ? 'Replay' : 'Play'}</button>
                       <button type="button" class="btn-line" data-action="reel-replay">${icon('reset', 12)} Restart</button>
                       <button type="button" class="btn-line" data-action="reel-sound">${state.soundOn ? icon('volOn', 12, project.accent) : icon('volOff', 12)} Chime</button>`
                    : `<a class="btn-accent" style="--tile-accent:${project.accent}" href="${esc(project.githubUrl)}" target="_blank" rel="noreferrer">${icon('git', 12, '#05080f')} GitHub Repo</a>`
                }
                ${project.demoUrl ? `<a class="btn-line" href="${esc(project.demoUrl)}" target="_blank" rel="noreferrer">${icon('globe', 12, project.accent)} Live Demo</a>` : ''}
                <button type="button" class="btn-line" data-project="${prevProj.slug}">${icon('arrowLeft', 12)} Prev</button>
                <button type="button" class="btn-line" data-project="${nextProj.slug}">Next ${icon('arrowRight', 12)}</button>
              </div>
              ${
                !showVideo
                  ? `<div style="display:flex;gap:6px">
                      ${[1, 1.5, 2].map((s) => `<button type="button" class="btn-line" style="${state.speed === s ? `background:${project.accent};color:#05080f;border-color:transparent;font-weight:700` : ''}" data-speed="${s}">${s}×</button>`).join('')}
                    </div>`
                  : ''
              }
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderCertLightbox() {
    if (!state.activeCertId) return '';
    const idx = CERTIFICATIONS.findIndex((c) => c.id === state.activeCertId);
    const cert = CERTIFICATIONS[idx];
    if (!cert) return '';
    const customSrc = state.customPhotos[cert.id] || null;
    const isPdf = !customSrc && cert.fileType === 'pdf';
    return `
      <div class="lightbox-backdrop" data-action="close-cert">
        <div class="lightbox-card" data-stop="1">
          <div class="lightbox-top">
            <div style="font-family:var(--font-mono);font-size:11.5px;display:flex;align-items:center;gap:10px">
              <span style="color:${cert.accent};font-weight:700">${esc(cert.tier || 'CERTIFICATE')}</span>
              <span style="color:var(--dim)">${String(idx + 1).padStart(2, '0')} / ${String(CERTIFICATIONS.length).padStart(2, '0')}</span>
              <span class="chip" style="color:${cert.accent}">${esc(cert.year)}</span>
            </div>
            <div style="display:flex;gap:6px">
              <button type="button" class="close-btn" data-action="prev-cert">${icon('chevLeft', 14)}</button>
              <button type="button" class="close-btn" data-action="next-cert">${icon('chevRight', 14)}</button>
              <button type="button" class="close-btn" data-action="close-cert">${icon('x', 14)}</button>
            </div>
          </div>
          <div class="lightbox-grid">
            <div class="lightbox-media">
              <div class="cert-frame-box">
                ${
                  isPdf
                    ? `<iframe src="${esc(cert.file)}#view=FitH&toolbar=0" title="${esc(cert.title)} Certificate"></iframe>`
                    : customSrc
                      ? `<img src="${customSrc}" alt="${esc(cert.title)} Certificate" />`
                      : `<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;color:var(--muted);font-family:var(--font-mono);font-size:12px">
                           <div style="color:${cert.accent};font-weight:700;margin-bottom:8px">${esc(cert.title)}</div>
                           <div>Upload your GTRAC certificate image below or save it as<br><code>certificates/gtrac-ui-developer.jpg</code></div>
                         </div>`
                }
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${isPdf ? `<a class="btn-accent" style="--tile-accent:${cert.accent}" href="${esc(cert.file)}" target="_blank" rel="noreferrer">${icon('arrowUpRight', 13, '#05080f')} Open Full PDF</a>` : ''}
                <label class="btn-line" style="cursor:pointer;border-color:${cert.accent};color:${cert.accent}">
                  ${icon('upload', 13, cert.accent)} ${customSrc ? 'Change Photo' : 'Upload Certificate Photo'}
                  <input type="file" accept="image/*" hidden id="cert-file" data-upload-id="${esc(cert.id)}" />
                </label>
                ${customSrc ? `<button type="button" class="btn-line" data-reset-photo="${esc(cert.id)}">${icon('reset', 12)} Reset</button>` : ''}
              </div>
            </div>
            <div class="lightbox-info">
              <div>
                <div class="eyebrow" style="color:${cert.accent}">${esc(cert.issuer)}</div>
                <h2 style="font-family:var(--font-display);font-size:25px;margin-top:5px">${esc(cert.title)}</h2>
                <div style="font-size:12.5px;color:var(--muted);margin-top:4px">${esc(cert.period)}</div>
              </div>
              <ul style="list-style:none;display:grid;gap:10px;font-size:13.5px;color:#dbe4f3">
                <li style="display:flex;gap:8px">${icon('checkCircle', 15, cert.accent)}<span><strong>Awarded to:</strong> ${esc(PROFILE.name)}</span></li>
                <li style="display:flex;gap:8px">${icon('checkCircle', 15, cert.accent)}<span><strong>Score:</strong> ${esc(cert.score)}</span></li>
                ${cert.credits ? `<li style="display:flex;gap:8px">${icon('checkCircle', 15, cert.accent)}<span><strong>Credits:</strong> ${esc(cert.credits)}</span></li>` : ''}
                ${cert.rollNo ? `<li style="display:flex;gap:8px">${icon('checkCircle', 15, cert.accent)}<span><strong>Roll No:</strong> <code>${esc(cert.rollNo)}</code></span></li>` : ''}
              </ul>
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderUI() {
    const root = document.getElementById('app-root');
    if (!root) return;
    const activeProject =
      state.route.page === 'project'
        ? PROJECTS.find((p) => p.slug === state.route.slug) || PROJECTS[0]
        : null;
    const showUniverseCaption = !activeProject && !state.drawer && !state.activePhotoId && state.bootDone;

    root.innerHTML = `
      ${
        !state.bootDone
          ? `<div class="boot-screen" id="boot-screen">
              <button type="button" class="boot-skip" data-action="skip-boot">SKIP →</button>
              <div class="boot-line" id="bl-0"><span class="pip"></span>Initializing 3D Identity Graph · Sinchana S</div>
              <div class="boot-line" id="bl-1"><span class="pip"></span>Syncing 6 repositories from github.com/SinchanaS18</div>
              <div class="boot-line" id="bl-2"><span class="pip"></span>Mounting wireframe core, aurora plumes &amp; 420-star warp field</div>
              <div class="boot-line" id="bl-3"><span class="pip"></span>Linking manual photo/video slots &amp; 30-second motion reels</div>
              <div class="boot-name" id="boot-name">SINCHANA S</div>
              <div class="boot-sub" id="boot-sub">Software Engineer · Final-Year MCA · Mysuru</div>
            </div>`
          : ''
      }

      <header class="hud-top">
        <button type="button" class="hud-brand" data-action="go-universe">
          <span class="live-pip"></span>
          <span>SINCHANA S</span>
        </button>
        <div class="hud-actions">
          <button type="button" class="hud-pill" data-action="warp-boost">${icon('sparkles', 12)} WARP</button>
          <button type="button" class="hud-pill" data-action="copy-email">${icon('copy', 12)} EMAIL</button>
          <div class="theme-wrap">
            <button type="button" class="hud-pill" data-action="toggle-theme-menu">THEME: ${THEMES[state.theme].label.toUpperCase()}</button>
            ${
              state.themeMenuOpen
                ? `<div class="theme-menu">
                    ${Object.entries(THEMES)
                      .map(([k, v]) => `<button type="button" class="theme-option" data-theme-pick="${k}"><span class="theme-swatch" style="background:${v.swatch}"></span>${v.label}</button>`)
                      .join('')}
                  </div>`
                : ''
            }
          </div>
        </div>
      </header>

      ${
        showUniverseCaption
          ? `<aside class="universe-caption">
              <div class="universe-role">Software Engineer · Core Java &amp; Full-Stack</div>
              <h1 class="universe-headline">3D Identity Graph</h1>
              <div class="universe-stats">
                <span class="mini-stat"><strong>2×</strong> CTF 1st</span>
                <span class="mini-stat"><strong>100d</strong> LeetCode</span>
                <span class="mini-stat"><strong>9.07</strong> BCA</span>
                <span class="mini-stat"><strong>6</strong> Reels</span>
              </div>
            </aside>`
          : ''
      }

      ${activeProject ? renderReelView(activeProject) : ''}
      ${renderDrawer()}
      ${renderLightbox()}
      ${renderCertLightbox()}

      <div class="hud-bottom">
        ${showUniverseCaption ? `<div class="drag-hint">Drag to orbit 360° · Scroll to zoom · Click canvas for pulse · Click any node</div>` : ''}
        <nav class="dock" aria-label="Portfolio navigation">
          <button type="button" class="dock-item ${!activeProject && !state.drawer ? 'active' : ''}" data-action="go-universe">3D Graph</button>
          <button type="button" class="dock-item ${state.drawer === 'about' ? 'active' : ''}" data-drawer="about">About</button>
          <button type="button" class="dock-item ${state.drawer === 'projects' || activeProject ? 'active' : ''}" data-drawer="projects">Projects</button>
          <button type="button" class="dock-item ${state.drawer === 'achievements' ? 'active' : ''}" data-drawer="achievements">Proof Vault</button>
          <button type="button" class="dock-item ${state.drawer === 'skills' ? 'active' : ''}" data-drawer="skills">Skills</button>
          <button type="button" class="dock-item ${state.drawer === 'education' ? 'active' : ''}" data-drawer="education">Education</button>
          <button type="button" class="dock-item ${state.drawer === 'contact' ? 'active' : ''}" data-drawer="contact">Contact</button>
          <button type="button" class="dock-item ${state.drawer === 'cmd' ? 'active' : ''}" data-drawer="cmd">${icon('search', 12)} ⌘K</button>
        </nav>
      </div>`;

    bindUI(root);
    renderToast();
  }

  function bindUI(scope) {
    scope.querySelectorAll('[data-stop]').forEach((el) => el.addEventListener('click', (e) => e.stopPropagation()));
    scope.querySelectorAll('[data-drawer]').forEach((el) => el.addEventListener('click', () => openDrawer(el.getAttribute('data-drawer'))));
    scope.querySelectorAll('[data-project]').forEach((el) => el.addEventListener('click', () => openProject(el.getAttribute('data-project'))));
    scope.querySelectorAll('[data-photo]').forEach((el) => el.addEventListener('click', () => openPhoto(el.getAttribute('data-photo'))));
    scope.querySelectorAll('[data-gallery-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        state.galleryIndex = Number(el.getAttribute('data-gallery-idx'));
        renderUI();
      });
    });
    scope.querySelectorAll('[data-cert]').forEach((el) => el.addEventListener('click', () => openCert(el.getAttribute('data-cert'))));
    scope.querySelectorAll('[data-skill-step]').forEach((el) => {
      el.addEventListener('click', () => {
        state.skillIndex = Number(el.getAttribute('data-skill-step'));
        state.skillElapsed = 0;
        renderUI();
        startSkillTimer();
      });
    });
    scope.querySelectorAll('[data-theme-pick]').forEach((el) => {
      el.addEventListener('click', () => {
        applyTheme(el.getAttribute('data-theme-pick'));
        state.themeMenuOpen = false;
        renderUI();
      });
    });
    scope.querySelectorAll('[data-chapter]').forEach((el) => {
      el.addEventListener('click', () => {
        const i = Number(el.getAttribute('data-chapter'));
        state.elapsed = i * 5000;
        state.lastChapter = i;
        state.playing = true;
        playChime(i);
        renderUI();
        startReel();
      });
    });
    scope.querySelectorAll('[data-speed]').forEach((el) => {
      el.addEventListener('click', () => {
        state.speed = Number(el.getAttribute('data-speed'));
        renderUI();
        if (state.playing) startReel();
      });
    });
    scope.querySelectorAll('[data-reset-photo]').forEach((el) => {
      el.addEventListener('click', () => {
        delete state.customPhotos[el.getAttribute('data-reset-photo')];
        savePhotos();
        showToast('Reverted media');
        renderUI();
      });
    });

    const fileInput = scope.querySelector('#lb-file');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const id = fileInput.getAttribute('data-upload-id');
        if (file.type.startsWith('video/')) {
          const url = URL.createObjectURL(file);
          state.customPhotos[id] = url;
          showToast('Video loaded for preview!');
          renderUI();
          return;
        }
        const r = new FileReader();
        r.onload = () => {
          if (typeof r.result === 'string') {
            state.customPhotos[id] = r.result;
            savePhotos();
            showToast('Your real photo is now live!');
            renderUI();
          }
        };
        r.readAsDataURL(file);
      });
    }

    const certFile = scope.querySelector('#cert-file');
    if (certFile) {
      certFile.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const id = certFile.getAttribute('data-upload-id');
        const r = new FileReader();
        r.onload = () => {
          if (typeof r.result === 'string') {
            state.customPhotos[id] = r.result;
            savePhotos();
            showToast('Certificate photo saved!');
            renderUI();
          }
        };
        r.readAsDataURL(file);
      });
    }

    const vidInput = scope.querySelector('#reel-video-input');
    if (vidInput) {
      vidInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const slug = vidInput.getAttribute('data-video-slug');
        state.customVideos[slug] = URL.createObjectURL(file);
        state.reelMode = 'video';
        stopReel();
        showToast('Project video loaded!');
        renderUI();
      });
    }

    const cmd = scope.querySelector('#cmd-input');
    if (cmd) {
      cmd.addEventListener('input', (e) => {
        state.cmdQuery = e.target.value;
        renderUI();
        const next = document.getElementById('cmd-input');
        if (next) {
          next.focus();
          next.setSelectionRange(next.value.length, next.value.length);
        }
      });
    }

    scope.querySelectorAll('[data-action]').forEach((el) => {
      el.addEventListener('click', () => {
        const a = el.getAttribute('data-action');
        if (a === 'skip-boot') finishBoot();
        else if (a === 'go-universe') goUniverse();
        else if (a === 'warp-boost') {
          triggerWarp(1.65);
          spawnShockwave(window.innerWidth * 0.5, window.innerHeight * 0.5);
        } else if (a === 'close-drawer') closeDrawer();
        else if (a === 'close-photo') { state.activePhotoId = null; renderUI(); }
        else if (a === 'close-cert') { state.activeCertId = null; renderUI(); }
        else if (a === 'prev-cert') {
          const i = CERTIFICATIONS.findIndex((x) => x.id === state.activeCertId);
          state.activeCertId = CERTIFICATIONS[(i - 1 + CERTIFICATIONS.length) % CERTIFICATIONS.length].id;
          renderUI();
        } else if (a === 'next-cert') {
          const i = CERTIFICATIONS.findIndex((x) => x.id === state.activeCertId);
          state.activeCertId = CERTIFICATIONS[(i + 1) % CERTIFICATIONS.length].id;
          renderUI();
        } else if (a === 'toggle-skill-all') {
          state.skillShowAll = !state.skillShowAll;
          state.skillElapsed = 0;
          renderUI();
          if (!state.skillShowAll) startSkillTimer();
          else stopSkillTimer();
        } else if (a === 'skill-prev') {
          state.skillIndex = (state.skillIndex - 1 + SKILL_GROUPS.length) % SKILL_GROUPS.length;
          state.skillElapsed = 0;
          renderUI();
          startSkillTimer();
        } else if (a === 'skill-next') {
          state.skillIndex = (state.skillIndex + 1) % SKILL_GROUPS.length;
          state.skillElapsed = 0;
          renderUI();
          startSkillTimer();
        } else if (a === 'skill-toggle-auto') {
          state.skillAuto = !state.skillAuto;
          renderUI();
          if (state.skillAuto) startSkillTimer();
          else stopSkillTimer();
        }
        else if (a === 'prev-photo') {
          const i = ACHIEVEMENTS.findIndex((x) => x.id === state.activePhotoId);
          state.activePhotoId = ACHIEVEMENTS[(i - 1 + ACHIEVEMENTS.length) % ACHIEVEMENTS.length].id;
          state.galleryIndex = 0;
          renderUI();
        } else if (a === 'next-photo') {
          const i = ACHIEVEMENTS.findIndex((x) => x.id === state.activePhotoId);
          state.activePhotoId = ACHIEVEMENTS[(i + 1) % ACHIEVEMENTS.length].id;
          state.galleryIndex = 0;
          renderUI();
        } else if (a === 'toggle-theme-menu') {
          state.themeMenuOpen = !state.themeMenuOpen;
          renderUI();
        } else if (a === 'copy-email') copyEmail();
        else if (a === 'toggle-reel-mode') {
          state.reelMode = state.reelMode === 'video' ? 'auto' : 'video';
          renderUI();
          if (state.reelMode === 'auto') {
            state.playing = true;
            startReel();
          } else stopReel();
        } else if (a === 'reel-toggle') {
          if (state.elapsed >= TOTAL_MS) {
            state.elapsed = 0; state.lastChapter = 0; state.playing = true;
          } else state.playing = !state.playing;
          renderUI();
          if (state.playing) startReel();
          else stopReel();
        } else if (a === 'reel-replay') {
          state.elapsed = 0; state.lastChapter = 0; state.playing = true;
          playChime(0);
          renderUI();
          startReel();
        } else if (a === 'reel-sound') {
          state.soundOn = !state.soundOn;
          if (state.soundOn) playChime(state.lastChapter);
          renderUI();
        }
      });
    });
  }

  let bootTimers = [];
  function runBoot() {
    if (state.route.page === 'project') {
      state.bootDone = true;
      renderUI();
      checkProjectVideo(state.route.slug);
      startReel();
      return;
    }
    bootTimers = [
      setTimeout(() => document.getElementById('bl-0')?.classList.add('show'), 140),
      setTimeout(() => document.getElementById('bl-1')?.classList.add('show'), 460),
      setTimeout(() => document.getElementById('bl-2')?.classList.add('show'), 800),
      setTimeout(() => document.getElementById('bl-3')?.classList.add('show'), 1120),
      setTimeout(() => {
        document.getElementById('boot-name')?.classList.add('show');
        document.getElementById('boot-sub')?.classList.add('show');
      }, 1440),
      setTimeout(() => finishBoot(), 2350),
    ];
  }

  function finishBoot() {
    bootTimers.forEach(clearTimeout);
    bootTimers = [];
    const bs = document.getElementById('boot-screen');
    if (bs) {
      bs.classList.add('fade');
      setTimeout(() => {
        state.bootDone = true;
        triggerWarp(1.4);
        renderUI();
      }, 600);
    } else {
      state.bootDone = true;
      triggerWarp(1.4);
      renderUI();
    }
  }

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (state.drawer === 'cmd') closeDrawer();
      else openDrawer('cmd');
    } else if (e.key === 'Escape') {
      if (state.activeCertId) { state.activeCertId = null; renderUI(); }
      else if (state.activePhotoId) { state.activePhotoId = null; renderUI(); }
      else if (state.drawer) closeDrawer();
      else if (state.themeMenuOpen) { state.themeMenuOpen = false; renderUI(); }
    }
  });

  window.addEventListener('hashchange', () => {
    state.route = parseRoute();
    if (state.route.page === 'project') {
      state.elapsed = 0; state.lastChapter = 0; state.playing = true;
      renderUI();
      checkProjectVideo(state.route.slug);
      startReel();
    } else {
      stopReel();
      renderUI();
    }
  });

  applyTheme(state.theme);
  initNodeLayer();
  renderUI();
  startUniverseLoop();
  runBoot();
})();

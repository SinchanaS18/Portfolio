/**
 * Crisp inline icons + bespoke animated studio SVG fallbacks
 * for projects & achievements whose real photos aren't placed yet.
 */
window.PORTFOLIO_ART = (function () {
  function icon(name, size, color) {
    const s = size || 16;
    const c = color || 'currentColor';
    const base = `width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
    const paths = {
      play: `<polygon points="6 3 20 12 6 21 6 3" fill="${c}" stroke="${c}"></polygon>`,
      pause: `<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>`,
      arrowLeft: `<path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path>`,
      arrowRight: `<path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>`,
      arrowUpRight: `<path d="M7 7h10v10"></path><path d="M7 17 17 7"></path>`,
      search: `<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>`,
      camera: `<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path><circle cx="12" cy="13" r="3"></circle>`,
      copy: `<rect width="14" height="14" x="8" y="8" rx="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>`,
      mail: `<rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>`,
      phone: `<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>`,
      pin: `<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle>`,
      flame: `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path>`,
      trophy: `<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>`,
      shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"></path>`,
      zap: `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>`,
      timer: `<circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2 2"></path><path d="M9 2h6"></path>`,
      users: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>`,
      sparkles: `<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path>`,
      x: `<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>`,
      chevLeft: `<path d="m15 18-6-6 6-6"></path>`,
      chevRight: `<path d="m9 18 6-6-6-6"></path>`,
      zoomIn: `<circle cx="11" cy="11" r="8"></circle><line x1="21" x2="16.65" y1="21" y2="16.65"></line><line x1="11" x2="11" y1="8" y2="14"></line><line x1="8" x2="14" y1="11" y2="11"></line>`,
      zoomOut: `<circle cx="11" cy="11" r="8"></circle><line x1="21" x2="16.65" y1="21" y2="16.65"></line><line x1="8" x2="14" y1="11" y2="11"></line>`,
      frame: `<rect width="18" height="18" x="3" y="3" rx="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>`,
      upload: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" x2="12" y1="3" y2="15"></line>`,
      reset: `<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path>`,
      check: `<path d="M20 6 9 17l-5-5"></path>`,
      checkCircle: `<circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path>`,
      volOn: `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>`,
      volOff: `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="22" x2="16" y1="9" y2="15"></line><line x1="16" x2="22" y1="9" y2="15"></line>`,
      cap: `<path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path>`,
      award: `<circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>`,
      git: `<line x1="6" x2="6" y1="3" y2="15"></line><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M18 9a9 9 0 0 1-9 9"></path>`,
      globe: `<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path>`,
    };
    return `<svg ${base} style="flex-shrink:0">${paths[name] || paths.sparkles}</svg>`;
  }

  function svgFallback(id) {
    if (id === 'saferoute-ai') {
      const h = Array.from({ length: 14 }).map((_, i) => `<line x1="0" y1="${i * 40}" x2="800" y2="${i * 40}"/>`).join('');
      const v = Array.from({ length: 20 }).map((_, i) => `<line x1="${i * 44}" y1="0" x2="${i * 44}" y2="500"/>`).join('');
      return `
        <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="sr-bg" cx="50%" cy="45%" r="70%">
              <stop offset="0%" stop-color="#0f2524"/><stop offset="60%" stop-color="#071117"/><stop offset="100%" stop-color="#05080d"/>
            </radialGradient>
            <linearGradient id="sr-route" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#10b981"/><stop offset="50%" stop-color="#34d399"/><stop offset="100%" stop-color="#38bdf8"/>
            </linearGradient>
            <filter id="sr-glow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <rect width="800" height="500" fill="url(#sr-bg)"/>
          <g stroke="rgba(148,163,184,0.12)" stroke-width="1.2">${h}${v}</g>
          <circle cx="420" cy="295" r="88" fill="rgba(251,113,133,0.13)"/>
          <circle cx="420" cy="295" r="52" fill="rgba(251,113,133,0.14)" stroke="rgba(251,113,133,0.38)" stroke-dasharray="6 6"/>
          <circle cx="245" cy="145" r="62" fill="rgba(245,185,66,0.11)" stroke="rgba(245,185,66,0.28)" stroke-dasharray="5 5"/>
          <circle cx="620" cy="135" r="55" fill="none" stroke="rgba(52,211,153,0.26)"/>
          <circle cx="620" cy="135" r="95" fill="none" stroke="rgba(52,211,153,0.14)"/>
          <path d="M 110 390 C 170 320, 210 280, 290 250 C 370 220, 385 160, 470 155 C 540 150, 570 165, 620 135" fill="none" stroke="url(#sr-route)" stroke-width="7" stroke-linecap="round" filter="url(#sr-glow)"/>
          <path d="M 110 390 C 170 320, 210 280, 290 250 C 370 220, 385 160, 470 155 C 540 150, 570 165, 620 135" fill="none" stroke="#eafff6" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="10 18">
            <animate attributeName="stroke-dashoffset" from="56" to="0" dur="1.8s" repeatCount="indefinite"/>
          </path>
          <circle cx="110" cy="390" r="14" fill="#0d1b1e" stroke="#34d399" stroke-width="4"/><circle cx="110" cy="390" r="5" fill="#34d399"/>
          <circle cx="620" cy="135" r="18" fill="#0b1f24" stroke="#38bdf8" stroke-width="4"><animate attributeName="r" values="16;22;16" dur="2.6s" repeatCount="indefinite"/></circle>
          <circle cx="620" cy="135" r="6" fill="#34d399"/>
          <circle cx="290" cy="250" r="9" fill="#0a161c" stroke="#34d399" stroke-width="2.5"/><circle cx="290" cy="250" r="3" fill="#fff"/>
          <circle cx="470" cy="155" r="9" fill="#0a161c" stroke="#34d399" stroke-width="2.5"/><circle cx="470" cy="155" r="3" fill="#fff"/>
          <rect x="44" y="38" width="218" height="58" rx="14" fill="rgba(7,14,20,0.82)" stroke="rgba(52,211,153,0.4)"/>
          <text x="64" y="64" fill="#34d399" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">SAFE ROUTE · SCORE 94</text>
          <text x="64" y="83" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="10">POSTGIS · FASTAPI · OSM</text>
        </svg>`;
    }
    if (id === 'agribuzz') {
      const curves = [310, 345, 380, 415, 450]
        .map((y, i) => `<path d="M 0 ${y} Q 220 ${y - 46}, 420 ${y + 10} T 800 ${y - 20}" stroke="rgba(52,211,153,${0.14 + i * 0.05})"/>`)
        .join('');
      return `
        <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="ag-bg" cx="50%" cy="35%" r="75%">
              <stop offset="0%" stop-color="#1e2412"/><stop offset="65%" stop-color="#0d120c"/><stop offset="100%" stop-color="#070907"/>
            </radialGradient>
          </defs>
          <rect width="800" height="500" fill="url(#ag-bg)"/>
          <g fill="none" stroke-width="1.6">${curves}</g>
          <g fill="none" stroke="#f5b942" stroke-width="2" stroke-dasharray="6 6" opacity="0.65">
            <path d="M 190 190 Q 400 70 610 190"/><path d="M 190 190 L 400 280 L 610 190"/><path d="M 400 120 L 400 280"/>
          </g>
          <g font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" text-anchor="middle">
            <circle cx="400" cy="120" r="38" fill="rgba(12,17,12,0.92)" stroke="#f5b942" stroke-width="2.5"/><text x="400" y="124" fill="#f5b942">ADMIN</text>
            <circle cx="190" cy="190" r="38" fill="rgba(12,17,12,0.92)" stroke="#34d399" stroke-width="2.5"/><text x="190" y="194" fill="#34d399">FARMER</text>
            <circle cx="610" cy="190" r="38" fill="rgba(12,17,12,0.92)" stroke="#38bdf8" stroke-width="2.5"/><text x="610" y="194" fill="#38bdf8">BUYER</text>
            <circle cx="400" cy="280" r="38" fill="rgba(12,17,12,0.92)" stroke="#a78bfa" stroke-width="2.5"/><text x="400" y="284" fill="#a78bfa">WORKER</text>
          </g>
          <rect x="44" y="38" width="246" height="44" rx="12" fill="rgba(10,14,10,0.84)" stroke="rgba(245,185,66,0.38)"/>
          <text x="64" y="65" fill="#f5b942" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">4-ROLE MARKETPLACE · PHP/MYSQL</text>
        </svg>`;
    }
    if (id === 'jackie-jeans') {
      const bars = [26, 48, 72, 92, 66, 108, 78, 52, 86, 44, 62, 34]
        .map(
          (h, i) =>
            `<rect x="${220 + i * 32}" y="${250 - h / 2}" width="16" height="${h}" rx="8" fill="${
              i % 2 === 0 ? '#fb7185' : '#f5b942'
            }" opacity="0.88"><animate attributeName="height" values="${h};${Math.max(18, Math.round(h * 0.45))};${h}" dur="${1.1 + (i % 4) * 0.28}s" repeatCount="indefinite"/><animate attributeName="y" values="${250 - h / 2};${250 - Math.max(18, Math.round(h * 0.45)) / 2};${250 - h / 2}" dur="${1.1 + (i % 4) * 0.28}s" repeatCount="indefinite"/></rect>`
        )
        .join('');
      return `
        <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="jj-bg" cx="50%" cy="48%" r="72%">
              <stop offset="0%" stop-color="#331523"/><stop offset="65%" stop-color="#110c14"/><stop offset="100%" stop-color="#07070c"/>
            </radialGradient>
          </defs>
          <rect width="800" height="500" fill="url(#jj-bg)"/>
          <circle cx="400" cy="250" r="170" fill="none" stroke="rgba(251,113,133,0.16)" stroke-width="2"/>
          <circle cx="400" cy="250" r="215" fill="none" stroke="rgba(245,185,66,0.1)" stroke-width="1.5" stroke-dasharray="6 8"/>
          ${bars}
          <rect x="44" y="38" width="268" height="46" rx="12" fill="rgba(14,10,16,0.84)" stroke="rgba(251,113,133,0.42)"/>
          <text x="64" y="66" fill="#fb7185" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">AI VOICE QUIZ · NEXT.JS 16</text>
          <rect x="44" y="416" width="268" height="44" rx="12" fill="rgba(14,10,16,0.84)" stroke="rgba(245,185,66,0.34)"/>
          <text x="64" y="443" fill="#f5b942" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">LIVE ON VERCEL · WEB SPEECH</text>
        </svg>`;
    }
    if (id === 'devops-health-monitor') {
      const lines = Array.from({ length: 12 }).map((_, i) => `<line x1="0" y1="${i * 44}" x2="800" y2="${i * 44}"/>`).join('');
      return `
        <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="do-bg" cx="50%" cy="48%" r="72%">
              <stop offset="0%" stop-color="#0a2832"/><stop offset="65%" stop-color="#071219"/><stop offset="100%" stop-color="#04080d"/>
            </radialGradient>
            <filter id="do-glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <rect width="800" height="500" fill="url(#do-bg)"/>
          <g stroke="rgba(34,211,238,0.12)" stroke-width="1">${lines}</g>
          <path d="M 60 250 L 210 250 L 250 180 L 295 320 L 340 135 L 385 335 L 430 220 L 465 250 L 740 250" fill="none" stroke="#22d3ee" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" filter="url(#do-glow)"/>
          <circle cx="340" cy="135" r="9" fill="#34d399"><animate attributeName="r" values="7;13;7" dur="1.8s" repeatCount="indefinite"/></circle>
          <rect x="44" y="38" width="276" height="46" rx="12" fill="rgba(7,14,20,0.85)" stroke="rgba(34,211,238,0.4)"/>
          <text x="64" y="66" fill="#22d3ee" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">STATUS: HEALTHY · 200 OK</text>
          <rect x="44" y="416" width="290" height="44" rx="12" fill="rgba(7,14,20,0.85)" stroke="rgba(52,211,153,0.34)"/>
          <text x="64" y="443" fill="#34d399" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">DOCKER · PYTHON · GH ACTIONS</text>
        </svg>`;
    }
    if (id === 'hack-vvce-ctf') {
      const lines = Array.from({ length: 12 }).map((_, i) => `<line x1="0" y1="${i * 44}" x2="640" y2="${i * 44}"/>`).join('');
      return `
        <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="hv-bg" cx="50%" cy="46%" r="68%">
              <stop offset="0%" stop-color="#0a2436"/><stop offset="65%" stop-color="#070f18"/><stop offset="100%" stop-color="#04070b"/>
            </radialGradient>
            <linearGradient id="hv-prism" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#34d399"/>
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="url(#hv-bg)"/>
          <g stroke="rgba(56,189,248,0.12)" stroke-width="1">${lines}</g>
          <polygon points="320,86 382,190 356,338 284,338 258,190" fill="rgba(12,26,38,0.9)" stroke="url(#hv-prism)" stroke-width="4"/>
          <rect x="250" y="338" width="140" height="22" rx="6" fill="#0d1b28" stroke="#38bdf8" stroke-width="2"/>
          <line x1="298" y1="168" x2="298" y2="274" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
          <polygon points="298,172 356,192 298,214" fill="#38bdf8"/>
          <text x="320" y="396" text-anchor="middle" fill="#38bdf8" font-family="Syne, sans-serif" font-size="22" font-weight="800">1ST PLACE</text>
          <text x="320" y="424" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="11.5" letter-spacing="2">HACK VVCE CTF CHALLENGE</text>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="640" height="480" fill="#0b1019"/>
        <circle cx="320" cy="240" r="95" fill="none" stroke="#f5b942" stroke-width="3" opacity="0.6"/>
        <text x="320" y="248" text-anchor="middle" fill="#f5b942" font-family="Syne, sans-serif" font-size="28" font-weight="800">ARCHIVE</text>
      </svg>`;
  }

  function visualHTML(id, src, alt, customSrc) {
    const activeSrc = customSrc || src;
    if (!activeSrc) {
      return `<div class="visual-frame">${svgFallback(id)}</div>`;
    }
    return `<div class="visual-frame"><img src="${activeSrc}" alt="${escapeAttr(alt)}" loading="lazy" data-fallback-id="${id}" onerror="window.PORTFOLIO_ART.swapFallback(this)"/></div>`;
  }

  function escapeAttr(str) {
    return String(str || '').replace(/"/g, '&quot;');
  }

  function swapFallback(imgEl) {
    const id = imgEl.getAttribute('data-fallback-id');
    if (imgEl.parentElement) {
      imgEl.parentElement.innerHTML = svgFallback(id);
    }
  }

  return { icon, svgFallback, visualHTML, swapFallback };
})();

/* ── Network Graph Background ───────────────────────── */
(function () {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  const NODES = 55;
  const MAX_DIST = 160;
  let nodes = [];
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function mkNode() {
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - .5) * .25,
      vy: (Math.random() - .5) * .25,
      r:  Math.random() * 1.5 + .5,
    };
  }

  function init() { nodes = Array.from({ length: NODES }, mkNode); }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0) { n.x = 0; n.vx *= -1; }
      if (n.x > W) { n.x = W; n.vx *= -1; }
      if (n.y < 0) { n.y = 0; n.vy *= -1; }
      if (n.y > H) { n.y = H; n.vy *= -1; }
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const d  = Math.hypot(dx, dy);
        if (d < MAX_DIST) {
          const a = (1 - d / MAX_DIST) * .18;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0,255,136,${a})`;
          ctx.lineWidth   = .6;
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,255,136,.5)';
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => { resize(); init(); });
  resize(); init(); tick();
})();


/* ── Terminal Demo Typewriter ───────────────────────── */
(function () {
  const el = document.getElementById('term-demo');
  if (!el) return;

  const LINES = [
    { text: '$ offchat adam',                                             cls: 't-cmd',    delay: 300  },
    { text: '──────────────────────────────────────────────',             cls: 't-dim',    delay: 700  },
    { text: ' OFFCHAT │ adam [f7ae56] │ 0 peers │ LAN',                  cls: 't-status', delay: 900  },
    { text: '[20:33] OFFCHAT started. Type /help for commands.',          cls: 't-system', delay: 1200 },
    { text: '[20:35] peer found: bob [deb02f0] — LAN',                   cls: 't-peer',   delay: 2500 },
    { text: '[20:35] peer found: alice [a3b1c2] — LAN',                  cls: 't-peer',   delay: 3200 },
    { text: '$ /connect deb02f0',                                         cls: 't-cmd',    delay: 4200 },
    { text: '[20:36] connected to bob [unverified]',                      cls: 't-system', delay: 4700 },
    { text: '─── bob ──────────────────────────────────────',             cls: 't-dim',    delay: 5100 },
    { text: '[20:36] bob: no internet needed 🔥',                         cls: 't-in',     delay: 5900 },
    { text: '[20:36] bob: this is end-to-end encrypted',                  cls: 't-in',     delay: 6700 },
    { text: '→ bob › hell yeah.',                                         cls: 't-out',    delay: 7800 },
    { text: '[20:37] bob: what\'s the range?',                            cls: 't-in',     delay: 9000 },
    { text: '→ bob › same LAN for now. mesh relay next.',                 cls: 't-out',    delay: 10200},
    { text: '[20:37] bob: ship it',                                       cls: 't-in',     delay: 11400},
  ];

  const TYPE_SPEED = 18; // ms per char

  function typeLine(text, cls) {
    return new Promise(resolve => {
      const span = document.createElement('div');
      span.className = cls;
      el.appendChild(span);

      let i = 0;
      function next() {
        if (i >= text.length) { resolve(); return; }
        span.textContent += text[i++];
        el.scrollTop = el.scrollHeight;
        setTimeout(next, TYPE_SPEED + Math.random() * 12);
      }
      next();
    });
  }

  async function run() {
    el.innerHTML = '';
    for (const line of LINES) {
      await new Promise(r => setTimeout(r, line.delay - (LINES[LINES.indexOf(line) - 1]?.delay ?? 0)));
      await typeLine(line.text, line.cls);
    }
    // blinking cursor at end
    const cur = document.createElement('span');
    cur.className = 't-cursor';
    el.appendChild(cur);
    el.scrollTop = el.scrollHeight;

    // loop after pause
    setTimeout(() => run(), 4000);
  }

  // Start after a short delay so the page has painted
  setTimeout(run, 800);
})();


/* ── Load Release Info ──────────────────────────────── */
(function () {
  fetch('release-info.json')
    .then(r => r.json())
    .then(data => {
      const version = data.version ?? 'v1.0.0';
      const win     = data.windows ?? {};
      const date    = data.released_at
        ? new Date(data.released_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        : '—';

      // Nav badge
      const badge = document.getElementById('hero-version');
      if (badge) badge.textContent = version;

      // Win download card
      const dlBtn = document.getElementById('dl-win-btn');
      if (dlBtn && win.url) dlBtn.href = win.url;

      const dlVer = document.getElementById('dl-win-version');
      if (dlVer) dlVer.textContent = version;

      const dlDate = document.getElementById('dl-win-date');
      if (dlDate) dlDate.textContent = date;

      // Hero CTA
      const heroBtnWin = document.getElementById('hero-win-btn');
      if (heroBtnWin && win.url) heroBtnWin.href = win.url;

      // Release strip
      const strip = document.getElementById('release-strip');
      const tag   = document.getElementById('release-tag');
      const link  = document.getElementById('release-link');
      if (strip && data.github_releases_url) {
        strip.style.display = 'inline-flex';
        if (tag)  tag.textContent = version;
        if (link) link.href = data.github_releases_url;
      }
    })
    .catch(() => { /* local dev: silently ignore missing release-info.json */ });
})();


/* ── Smooth section reveal ──────────────────────────── */
(function () {
  const items = document.querySelectorAll('.feature-card, .download-card, .step');
  if (!('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.style.transition = 'opacity .5s ease, transform .5s ease';
        e.target.style.opacity    = '1';
        e.target.style.transform  = 'translateY(0)';
        io.unobserve(e.target);
      }
    }
  }, { threshold: 0.12 });

  for (const el of items) {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    io.observe(el);
  }
})();

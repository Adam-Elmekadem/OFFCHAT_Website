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
    { text: ' OFFCHAT │ adam │ 0 peers │ LAN',                           cls: 't-status', delay: 900  },
    { text: '[20:33] OFFCHAT started. Type /help for commands.',          cls: 't-system', delay: 1200 },
    { text: '[20:35] peer found: bob — press [1] to chat',               cls: 't-peer',   delay: 2500 },
    { text: '[20:35] peer found: alice — press [2] to chat',             cls: 't-peer',   delay: 3200 },
    { text: '  [1]  ● bob            lan   "backend dev"',               cls: 't-dim',    delay: 3800 },
    { text: '  [2]  ◐ alice          lan   (away)',                       cls: 't-dim',    delay: 4100 },
    { text: '$ 1',                                                         cls: 't-cmd',    delay: 4900 },
    { text: '[20:36] now chatting with bob [online]',                     cls: 't-system', delay: 5300 },
    { text: '─── bob ──────────────────────────────────────',             cls: 't-dim',    delay: 5700 },
    { text: '[20:36] bob: no internet needed 🔥',                         cls: 't-in',     delay: 6400 },
    { text: '[20:36] bob: this is fully encrypted btw',                   cls: 't-in',     delay: 7200 },
    { text: '→ bob › hell yeah, ChaCha20-Poly1305',                      cls: 't-out',    delay: 8300 },
    { text: '[20:37] bob: what\'s the range?',                            cls: 't-in',     delay: 9500 },
    { text: '→ bob › same LAN for now. mesh relay next.',                 cls: 't-out',    delay: 10700},
    { text: '$ /status away',                                             cls: 't-cmd',    delay: 12000},
    { text: '[20:38] status set to "away"',                               cls: 't-system', delay: 12500},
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


/* ── Load All Releases from GitHub API ──────────────── */
(function () {
  const SOURCE_REPO  = 'Adam-Elmekadem/OFFCHAT';
  const ALL_API      = `https://api.github.com/repos/${SOURCE_REPO}/releases?per_page=20`;
  const RELEASES_URL = `https://github.com/${SOURCE_REPO}/releases`;

  function fmtDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function renderReleases(releases) {
    const list = document.getElementById('releases-list');
    if (!list) return;

    if (!releases.length) {
      list.innerHTML = '<div class="releases-loading">No releases yet.</div>';
      return;
    }

    list.innerHTML = '';

    releases.forEach((release, i) => {
      const exeAsset = (release.assets ?? []).find(a => a.name.endsWith('.exe'));
      const isLatest = i === 0;

      const row = document.createElement('div');
      row.className = 'release-row' + (isLatest ? ' release-row-latest' : '');

      row.innerHTML = `
        <div class="release-row-left">
          ${isLatest ? '<span class="release-badge-latest">Latest</span>' : ''}
          <span class="release-version">${release.tag_name}</span>
          <span class="release-date">${fmtDate(release.published_at)}</span>
        </div>
        <div class="release-row-right">
          ${exeAsset
            ? `<a href="${exeAsset.browser_download_url}" class="btn ${isLatest ? 'btn-primary' : 'btn-outline'} btn-sm">
                 ⊞ Download .exe
               </a>`
            : `<span class="release-no-asset">build pending…</span>`
          }
          <a href="${release.html_url}" target="_blank" rel="noopener" class="release-changelog-link">changelog ↗</a>
        </div>
      `;

      list.appendChild(row);
    });

    // Update hero badge + hero button to latest
    const latest = releases[0];
    const latestExe = (latest.assets ?? []).find(a => a.name.endsWith('.exe'));
    const badge = document.getElementById('hero-version');
    if (badge) badge.textContent = latest.tag_name;
    const heroBtn = document.getElementById('hero-win-btn');
    if (heroBtn && latestExe) heroBtn.href = latestExe.browser_download_url;

    // Release strip
    const strip = document.getElementById('release-strip');
    const tag   = document.getElementById('release-tag');
    const link  = document.getElementById('release-link');
    if (strip) {
      strip.style.display = 'inline-flex';
      if (tag)  tag.textContent = latest.tag_name;
      if (link) link.href       = RELEASES_URL;
    }
  }

  function renderFallback(data) {
    const list = document.getElementById('releases-list');
    if (!list) return;
    const date = fmtDate(data.released_at);
    list.innerHTML = `
      <div class="release-row release-row-latest">
        <div class="release-row-left">
          <span class="release-badge-latest">Latest</span>
          <span class="release-version">${data.version ?? 'v1.0.0'}</span>
          <span class="release-date">${date}</span>
        </div>
        <div class="release-row-right">
          ${data.windows?.available && data.windows.url
            ? `<a href="${data.windows.url}" class="btn btn-primary btn-sm">⊞ Download .exe</a>`
            : `<span class="release-no-asset">build pending…</span>`}
          <a href="${data.github_releases_url ?? RELEASES_URL}" target="_blank" rel="noopener" class="release-changelog-link">changelog ↗</a>
        </div>
      </div>
    `;
    const badge = document.getElementById('hero-version');
    if (badge) badge.textContent = data.version ?? 'v1.0.0';
  }

  fetch(ALL_API, { headers: { Accept: 'application/vnd.github+json' } })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(releases => renderReleases(releases))
    .catch(() => {
      fetch('release-info.json')
        .then(r => r.json())
        .then(data => renderFallback(data))
        .catch(() => {
          const list = document.getElementById('releases-list');
          if (list) list.innerHTML = `<div class="releases-loading"><a href="${RELEASES_URL}" target="_blank">View releases on GitHub ↗</a></div>`;
        });
    });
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

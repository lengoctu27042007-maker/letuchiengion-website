/* ==========================================================================
   NCSOC // STRATEGIC CYBER COMMAND TELEMETRY ENGINE (SIMULATION SANDBOX)
   ========================================================================== */

let audioEnabled = false;
let leafletMap = null;

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();
  initBootSequence();
  initNavigation();
  initLiveTelemetryClock();
  initHeroCanvas();
  initCounters();
  initDashboard();
  initRealThreatMap();
  initThreatIntelAndMitre();
  initSocMonitoring();
  initIncidentResponse();
  initKnowledgeCenter();
  initNotificationsAndDrill();
});

/* ---------------- TACTICAL WEB AUDIO SYNTH (NO EXTERNAL FILES) ---------------- */
function playTacticalBeep(freq = 680, duration = 0.07, type = 'sine') {
  if (!audioEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (_) {}
}

/* ---------------- 1. BOOT & TOAST ---------------- */
function initBootSequence() {
  const progress = document.getElementById('boot-progress');
  const status = document.getElementById('boot-status');
  const screen = document.getElementById('boot-screen');
  const steps = [
    [35, 'MOUNTING MITRE ATT&CK v16 MATRIX...'],
    [75, 'SYNCING RFC-5737 SANDBOX TELEMETRY...'],
    [100, 'COMMAND INTERFACE ONLINE']
  ];
  steps.forEach(([pct, msg], idx) => {
    setTimeout(() => {
      progress.style.width = pct + '%';
      status.textContent = msg;
      if (pct === 100) setTimeout(() => screen.classList.add('fade-out'), 300);
    }, (idx + 1) * 220);
  });
}

function showToast(message, level = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  if (level === 'critical') {
    el.style.borderColor = 'var(--red)';
    playTacticalBeep(420, 0.16, 'sawtooth');
  } else if (level === 'success') {
    el.style.borderColor = 'var(--green)';
    playTacticalBeep(880, 0.08, 'sine');
  }
  el.innerHTML = `<span class="font-mono text-cyan">[SOAR-DISPATCH]</span> ${message}`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

/* ---------------- 2. NAVIGATION & CLOCK ---------------- */
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const pages = document.querySelectorAll('.page-view');
  const titleEl = document.getElementById('current-page-title');
  const sidebar = document.getElementById('sidebar');

  const titles = {
    home: 'COMMAND OVERVIEW',
    dashboard: 'OPERATIONS DASHBOARD // SIEM',
    'threat-map': 'GLOBAL CYBER THREAT MAP (LIVE SIM)',
    'threat-intel': 'THREAT INTEL & MITRE ATT&CK',
    'soc-monitor': 'SIEM / EDR TELEMETRY STREAM',
    'incident-response': 'INCIDENT COMMAND & SOAR',
    knowledge: 'CYBERSECURITY DOCTRINE LIBRARY',
    about: 'ARCHITECTURE & CHARTER'
  };

  window.navigateTo = (pageKey) => {
    playTacticalBeep(740, 0.04);
    navItems.forEach((btn) => btn.classList.toggle('active', btn.dataset.page === pageKey));
    pages.forEach((sec) => sec.classList.toggle('active', sec.id === `page-${pageKey}`));
    titleEl.textContent = titles[pageKey] || pageKey.toUpperCase();
    sidebar.classList.remove('open');

    if (pageKey === 'threat-map') {
      setTimeout(() => initRealThreatMap(), 50);
    }
  };

  navItems.forEach((btn) => btn.addEventListener('click', () => navigateTo(btn.dataset.page)));
  document.querySelectorAll('[data-goto]').forEach((btn) =>
    btn.addEventListener('click', () => navigateTo(btn.dataset.goto))
  );

  document.getElementById('sidebar-open').onclick = () => sidebar.classList.add('open');
  document.getElementById('sidebar-close').onclick = () => sidebar.classList.remove('open');

  document.getElementById('theme-toggle').onclick = () => {
    document.body.classList.toggle('high-contrast');
    showToast('Tactical contrast profile updated.');
  };

  document.getElementById('sound-toggle').onclick = (e) => {
    audioEnabled = !audioEnabled;
    e.currentTarget.innerHTML = audioEnabled
      ? '<i data-lucide="volume-2"></i> <span>Audio: ON</span>'
      : '<i data-lucide="volume-x"></i> <span>Audio: OFF</span>';
    lucide.createIcons();
    if (audioEnabled) playTacticalBeep(920, 0.09);
  };
}

function initLiveTelemetryClock() {
  const clockEl = document.getElementById('live-clock');
  const epsEl = document.getElementById('top-eps');
  setInterval(() => {
    clockEl.textContent = new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    if (epsEl) epsEl.textContent = Math.floor(15800 + Math.random() * 1900).toLocaleString('en-US');
  }, 1000);
}

/* ---------------- 3. HERO CANVAS ---------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-network-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, nodes = [];
  const mouse = { x: -999, y: -999 };

  function resize() {
    w = canvas.width = canvas.parentElement.offsetWidth;
    h = canvas.height = canvas.parentElement.offsetHeight;
    nodes = Array.from({ length: 65 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 2 + 1.2
    }));
  }
  resize();
  window.addEventListener('resize', resize);
  canvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  function draw() {
    ctx.clearRect(0, 0, w, h);
    nodes.forEach((n, i) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = '#00F0FF';
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const d = Math.hypot(n.x - m.x, n.y - m.y);
        if (d < 140) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = `rgba(0, 168, 255, ${(1 - d / 140) * 0.7})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
      const md = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (md < 170) {
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(0, 255, 156, ${1 - md / 170})`;
        ctx.stroke();
      }
    });
    requestAnimationFrame(draw);
  }
  draw();
}

function initCounters() {
  document.querySelectorAll('[data-counter]').forEach((el) => {
    const target = parseFloat(el.dataset.counter);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    let cur = 0;
    const step = target / 40;
    const t = setInterval(() => {
      cur += step;
      if (cur >= target) { cur = target; clearInterval(t); }
      el.textContent = decimals > 0 ? cur.toFixed(decimals) + suffix : Math.floor(cur).toLocaleString('en-US') + suffix;
    }, 25);
  });
}

/* ---------------- 4. SECURITY DASHBOARD ---------------- */
let dashTrafficChart;
const liveEvents = [
  { vec: 'ET EXPLOIT CVE-2026-3104 RCE', src: '198.51.100.42', mitre: 'T1190', act: 'DROPPED' },
  { vec: 'SURICATA SSH Brute-Force Surge', src: '192.0.2.88', mitre: 'T1110', act: 'AUTO-BANNED' },
  { vec: 'SIGMA DNS Tunneling Entropy High', src: '203.0.113.19', mitre: 'T1071.004', act: 'SINKHOLED' },
  { vec: 'WAF SQLi Union-Select Payload', src: '198.51.100.210', mitre: 'T1059', act: 'BLOCKED' },
  { vec: 'BGP RPKI Route Leak Anomaly', src: '203.0.113.105', mitre: 'T1584', act: 'MITIGATED' }
];

function initDashboard() {
  dashTrafficChart = new Chart(document.getElementById('dashTrafficChart'), {
    type: 'line',
    data: {
      labels: ['-10s', '-8s', '-6s', '-4s', '-2s', 'LIVE'],
      datasets: [
        { label: 'Legitimate Backbone (Gbps)', data: [44, 46, 45, 49, 47, 50], borderColor: '#00A8FF', backgroundColor: 'rgba(0,168,255,0.12)', fill: true, tension: 0.35 },
        { label: 'Mitigated Attack Traffic (Gbps)', data: [4.2, 6.8, 5.1, 10.4, 7.9, 8.6], borderColor: '#FF304F', backgroundColor: 'rgba(255,48,79,0.14)', fill: true, tension: 0.35 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#7F93B0', font: { family: 'JetBrains Mono', size: 11 } } } },
      scales: {
        x: { ticks: { color: '#7F93B0' }, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { ticks: { color: '#7F93B0' }, grid: { color: 'rgba(255,255,255,0.04)' } }
      }
    }
  });

  new Chart(document.getElementById('dashThreatPieChart'), {
    type: 'doughnut',
    data: {
      labels: ['DDoS Volumetric', 'Credential Stuffing', 'Phishing / C2', 'Web Exploit (CVE)', 'Malware Beacon'],
      datasets: [{ data: [35, 23, 18, 15, 9], backgroundColor: ['#FF304F', '#FF9D00', '#00F0FF', '#00A8FF', '#00FF9C'], borderWidth: 0 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '66%',
      plugins: { legend: { position: 'bottom', labels: { color: '#7F93B0', boxWidth: 11, font: { size: 11 } } } }
    }
  });

  renderDashboardAlerts();
  renderDashboardEvents();

  let blockedTotal = 18492;
  setInterval(() => {
    const clean = +(45 + Math.random() * 9).toFixed(1);
    const anom = +(5 + Math.random() * 8).toFixed(1);
    dashTrafficChart.data.datasets[0].data.shift();
    dashTrafficChart.data.datasets[0].data.push(clean);
    dashTrafficChart.data.datasets[1].data.shift();
    dashTrafficChart.data.datasets[1].data.push(anom);
    dashTrafficChart.update('none');

    blockedTotal += Math.floor(Math.random() * 7 + 2);
    const blockedEl = document.getElementById('dash-blocked');
    if (blockedEl) blockedEl.textContent = blockedTotal.toLocaleString('en-US');
    renderDashboardEvents();
  }, 2500);
}

const activeAlerts = [
  { id: 'ALT-901', title: 'SYN/UDP Amplification Surge on IXP-North-02', sev: 'CRITICAL', src: '198.51.100.42', mitre: 'T1498', acked: false },
  { id: 'ALT-902', title: 'Encoded PowerShell Dropper in Finance Sandbox', sev: 'HIGH', src: '192.0.2.88', mitre: 'T1059.001', acked: false },
  { id: 'ALT-903', title: 'Beaconing to Unverified C2 Domain (RFC-2606)', sev: 'HIGH', src: '203.0.113.19', mitre: 'T1071', acked: false }
];

function renderDashboardAlerts() {
  document.getElementById('dash-alerts-list').innerHTML = activeAlerts.map((a) => `
    <div class="alert-row ${a.sev === 'HIGH' ? 'high' : ''} ${a.acked ? 'acked' : ''}">
      <div>
        <div class="font-mono" style="font-size:10.5px;color:${a.sev === 'CRITICAL' ? 'var(--red)' : 'var(--orange)'}">
          ${a.id} // ${a.sev} // MITRE ${a.mitre}
        </div>
        <strong>${a.title}</strong>
        <div class="text-muted font-mono" style="font-size:11px;">SRC: ${a.src}</div>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-danger btn-sm" onclick="isolateSource('${a.src}')">Block IP</button>
        <button class="btn btn-outline btn-sm" onclick="ackAlert('${a.id}')">${a.acked ? 'Acked' : 'Ack'}</button>
      </div>
    </div>
  `).join('');
}

window.isolateSource = (ip) => showToast(`SOAR Playbook pushed ACL DROP rule for ${ip}`, 'critical');
window.ackAlert = (id) => {
  const item = activeAlerts.find((a) => a.id === id);
  if (item) { item.acked = !item.acked; renderDashboardAlerts(); showToast(`Alert ${id} triaged.`, 'success'); }
};

function renderDashboardEvents() {
  const nowStr = new Date().toISOString().substring(11, 19);
  const rotated = [...liveEvents].sort(() => Math.random() - 0.5);
  document.getElementById('dash-events-tbody').innerHTML = rotated.map((e) => `
    <tr>
      <td class="font-mono text-muted">${nowStr}</td>
      <td>${e.vec}</td>
      <td class="font-mono text-cyan">${e.src}</td>
      <td><span class="badge badge-blue">${e.mitre}</span></td>
      <td class="font-mono text-green">${e.act}</td>
    </tr>
  `).join('');
}

/* ---------------- 5. FUTURISTIC TACTICAL THREAT MAP ENGINE ---------------- */
let threatMapInitialized = false;

function initRealThreatMap() {
  if (threatMapInitialized) return;
  const canvas = document.getElementById('futuristicThreatCanvas');
  if (!canvas) return;

  threatMapInitialized = true;
  const ctx = canvas.getContext('2d');
  let w = 960;
  let h = 580;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let paused = false;
  let radarOn = true;
  let sweepAngle = 0;

  const hubs = [
    { name: 'VN-NCSOC-HQ', x: 0.77, y: 0.45, core: true, danger: 'CRITICAL' },
    { name: 'SG-IXP-01', x: 0.75, y: 0.55, danger: 'HIGH' },
    { name: 'JP-TOKYO-02', x: 0.85, y: 0.37, danger: 'HIGH' },
    { name: 'DE-FRANKFURT', x: 0.51, y: 0.31, danger: 'MEDIUM' },
    { name: 'UK-LONDON', x: 0.47, y: 0.29, danger: 'HIGH' },
    { name: 'US-ASHBURN', x: 0.27, y: 0.36, danger: 'CRITICAL' },
    { name: 'US-SANJOSE', x: 0.16, y: 0.38, danger: 'MEDIUM' },
    { name: 'BR-SAOPAULO', x: 0.34, y: 0.68, danger: 'MEDIUM' },
    { name: 'AU-SYDNEY', x: 0.88, y: 0.74, danger: 'LOW' },
    { name: 'KR-SEOUL', x: 0.82, y: 0.36, danger: 'HIGH' }
  ];

  const continents = [
    [[0.09,0.18],[0.32,0.18],[0.30,0.34],[0.24,0.46],[0.16,0.42]],
    [[0.27,0.51],[0.40,0.55],[0.36,0.84],[0.29,0.78]],
    [[0.45,0.19],[0.59,0.19],[0.57,0.36],[0.45,0.36]],
    [[0.46,0.39],[0.60,0.40],[0.57,0.74],[0.47,0.68]],
    [[0.60,0.19],[0.90,0.22],[0.86,0.56],[0.62,0.52]],
    [[0.80,0.65],[0.94,0.65],[0.93,0.82],[0.80,0.80]]
  ];

  const vectors = [
    { type: 'DDoS', color: '#FF304F', glow: 'rgba(255, 48, 79, 0.55)' },
    { type: 'Exploit', color: '#FF2A85', glow: 'rgba(255, 42, 133, 0.5)' },
    { type: 'Malware', color: '#FF9D00', glow: 'rgba(255, 157, 0, 0.5)' },
    { type: 'C2', color: '#00F0FF', glow: 'rgba(0, 240, 255, 0.5)' }
  ];

  const arcs = [];
  const ripples = [];

  function resize() {
    const parent = canvas.parentElement;
    w = canvas.width = parent.clientWidth || 960;
    h = canvas.height = parent.clientHeight || 580;
  }
  resize();
  window.addEventListener('resize', resize);

  function spawnVector() {
    if (paused) return;
    const filter = document.getElementById('map-filter-type').value;
    const from = hubs[Math.floor(Math.random() * hubs.length)];
    let to = hubs[Math.floor(Math.random() * hubs.length)];
    while (to === from) to = hubs[Math.floor(Math.random() * hubs.length)];

    const vObj = filter === 'ALL'
      ? vectors[Math.floor(Math.random() * vectors.length)]
      : vectors.find((v) => v.type === filter) || vectors[0];

    arcs.push({
      from,
      to,
      progress: 0,
      speed: 0.014 + Math.random() * 0.012,
      archLift: 55 + Math.random() * 65,
      ...vObj
    });
    if (arcs.length > 18) arcs.shift();

    const ppsEl = document.getElementById('map-pps');
    const arcEl = document.getElementById('map-active-arcs');
    if (ppsEl) ppsEl.textContent = Math.floor(740000 + Math.random() * 260000).toLocaleString('en-US') + ' PPS';
    if (arcEl) arcEl.textContent = arcs.length;

    const feed = document.getElementById('map-feed-items');
    if (feed) {
      const entry = document.createElement('div');
      entry.className = 'feed-entry';
      entry.style.borderLeftColor = vObj.color;
      entry.innerHTML = `<span style="color:${vObj.color}">[${vObj.type}]</span> ${from.name} ➔ ${to.name}`;
      feed.prepend(entry);
      if (feed.children.length > 5) feed.lastChild.remove();
    }
  }
  setInterval(spawnVector, 950);

  function drawWorld() {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2 + panX, h / 2 + panY);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    ctx.strokeStyle = 'rgba(0, 240, 255, 0.06)';
    ctx.lineWidth = 1;
    const cols = 16;
    const rows = 8;
    for (let c = 0; c <= cols; c++) {
      const gx = (w / cols) * c;
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let r = 0; r <= rows; r++) {
      const gy = (h / rows) * r;
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    continents.forEach((poly) => {
      ctx.beginPath();
      poly.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px * w, py * h);
        else ctx.lineTo(px * w, py * h);
      });
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(0, 168, 255, 0.14)');
      grad.addColorStop(1, 'rgba(0, 240, 255, 0.04)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.38)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    });

    if (radarOn && !paused) {
      sweepAngle = (sweepAngle + 0.018) % (Math.PI * 2);
      const rx = hubs[0].x * w;
      const ry = hubs[0].y * h;
      const maxR = Math.min(w, h) * 0.42;

      const sweepGrad = ctx.createRadialGradient(rx, ry, 4, rx, ry, maxR);
      sweepGrad.addColorStop(0, 'rgba(0, 255, 156, 0.16)');
      sweepGrad.addColorStop(1, 'rgba(0, 255, 156, 0)');

      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.arc(rx, ry, maxR, sweepAngle - 0.35, sweepAngle);
      ctx.closePath();
      ctx.fillStyle = sweepGrad;
      ctx.fill();
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.radius += 0.9;
      rp.alpha -= 0.025;
      if (rp.alpha <= 0) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    arcs.forEach((a) => {
      if (!paused) a.progress = Math.min(1, a.progress + a.speed);
      const x1 = a.from.x * w;
      const y1 = a.from.y * h;
      const x2 = a.to.x * w;
      const y2 = a.to.y * h;
      const cx = (x1 + x2) / 2;
      const cy = Math.min(y1, y2) - a.archLift;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.strokeStyle = a.color + '44';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const t = a.progress;
      const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;

      ctx.save();
      ctx.shadowBlur = 12;
      ctx.shadowColor = a.color;
      ctx.beginPath();
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = a.color;
      ctx.fill();
      ctx.restore();

      if (t >= 0.99 && !a.impacted) {
        a.impacted = true;
        ripples.push({ x: x2, y: y2, radius: 4, alpha: 0.85, color: a.color });
      }
    });

    hubs.forEach((hub) => {
      const hx = hub.x * w;
      const hy = hub.y * h;

      ctx.beginPath();
      ctx.arc(hx, hy, hub.core ? 9 : 6.5, 0, Math.PI * 2);
      ctx.strokeStyle = hub.core ? 'rgba(0, 255, 156, 0.45)' : 'rgba(0, 240, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(hx, hy, hub.core ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = hub.core ? '#00FF9C' : '#00F0FF';
      ctx.fill();

      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = hub.core ? '#00FF9C' : '#E6F1FF';
      ctx.fillText(hub.name, hx + 10, hy + 4);
    });

    ctx.restore();
    requestAnimationFrame(drawWorld);
  }
  drawWorld();

  document.getElementById('map-zoom-in').onclick = () => { zoom = Math.min(2.6, +(zoom + 0.25).toFixed(2)); };
  document.getElementById('map-zoom-out').onclick = () => { zoom = Math.max(0.75, +(zoom - 0.25).toFixed(2)); };
  document.getElementById('map-reset').onclick = () => { zoom = 1; panX = 0; panY = 0; };
  document.getElementById('map-radar-toggle').onclick = (e) => {
    radarOn = !radarOn;
    e.currentTarget.querySelector('span').textContent = radarOn ? 'Radar: ON' : 'Radar: OFF';
  };
  document.getElementById('map-toggle-pause').onclick = (e) => {
    paused = !paused;
    e.currentTarget.querySelector('span').textContent = paused ? 'Resume' : 'Pause';
  };

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom = Math.max(0.75, Math.min(2.6, +(zoom + (e.deltaY < 0 ? 0.14 : -0.14)).toFixed(2)));
  }, { passive: false });

  canvas.addEventListener('mousedown', (e) => {
    dragging = true;
    dragStartX = e.clientX - panX;
    dragStartY = e.clientY - panY;
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    panX = e.clientX - dragStartX;
    panY = e.clientY - dragStartY;
  });
  window.addEventListener('mouseup', () => { dragging = false; });
}

/* ---------------- 6. THREAT INTELLIGENCE & MITRE ATT&CK ---------------- */
const mitreColumns = [
  { tactic: 'INITIAL ACCESS', techs: [['T1566 Phishing', 'hot'], ['T1190 Exploit Public App', 'hot'], ['T1078 Valid Accounts', 'warm']] },
  { tactic: 'EXECUTION', techs: [['T1059.001 PowerShell', 'hot'], ['T1204 User Execution', 'warm'], ['T1053 Scheduled Task', '']] },
  { tactic: 'PERSISTENCE', techs: [['T1547 Boot Autostart', 'warm'], ['T1136 Create Account', ''], ['T1098 Account Manip', '']] },
  { tactic: 'CREDENTIAL ACCESS', techs: [['T1003 OS Cred Dump', 'hot'], ['T1110 Brute Force', 'hot'], ['T1558 Kerberoasting', 'warm']] },
  { tactic: 'COMMAND & CONTROL', techs: [['T1071 Web Protocols', 'hot'], ['T1572 Protocol Tunnel', 'warm'], ['T1105 Ingress Tool', '']] },
  { tactic: 'IMPACT', techs: [['T1498 Network DoS', 'hot'], ['T1486 Data Encrypted', 'warm'], ['T1490 Inhibit Recovery', '']] }
];

const iocDataset = [
  { val: '198.51.100.42', type: 'IPv4', mitre: 'T1071.001', cls: 'Simulated Botnet C2', conf: '98%', risk: 'CRITICAL', desc: 'Dải IP chuẩn RFC 5737 mô phỏng máy chủ điều khiển mã độc qua HTTPS.' },
  { val: 'auth-portal.sim-ncsoc.example', type: 'Domain', mitre: 'T1566.002', cls: 'Credential Phishing Lure', conf: '94%', risk: 'HIGH', desc: 'Tên miền đào tạo RFC 2606 mô phỏng trang đăng nhập giả mạo.' },
  { val: 'e3b0c44298fc1c149afbf4c8996fb924', type: 'SHA256', mitre: 'T1486', cls: 'Ransomware Lab Sample', conf: '99%', risk: 'CRITICAL', desc: 'Mã băm mẫu huấn luyện nhận diện hành vi mã hóa hàng loạt.' },
  { val: '203.0.113.89', type: 'IPv4', mitre: 'T1046', cls: 'SYN Port Scanner Node', conf: '86%', risk: 'MEDIUM', desc: 'IP tài liệu RFC 5737 mô phỏng rà quét dịch vụ mở.' },
  { val: 'cdn-stage.sim-ncsoc.example', type: 'Domain', mitre: 'T1105', cls: 'Payload Staging Host', conf: '91%', risk: 'HIGH', desc: 'Tên miền mô phỏng tải payload giai đoạn 2.' },
  { val: '192.0.2.199', type: 'IPv4', mitre: 'T1110.004', cls: 'Credential Stuffing Proxy', conf: '89%', risk: 'HIGH', desc: 'Địa chỉ mô phỏng tấn công dò mật khẩu tự động.' }
];
let iocPage = 1;

function initThreatIntelAndMitre() {
  document.getElementById('mitre-matrix').innerHTML = mitreColumns.map((col) => `
    <div class="mitre-col">
      <div class="mitre-tactic">${col.tactic}</div>
      ${col.techs.map(([name, heat]) => `<div class="mitre-tech ${heat}"><span>${name}</span></div>`).join('')}
    </div>
  `).join('');

  new Chart(document.getElementById('intelBarChart'), {
    type: 'bar',
    data: {
      labels: ['Phishing', 'Ransomware', 'DDoS', 'Supply Chain', 'Insider'],
      datasets: [{ label: 'Campaigns (Sim)', data: [68, 42, 55, 21, 18], backgroundColor: ['#00F0FF', '#FF304F', '#FF9D00', '#00A8FF', '#00FF9C'] }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#7F93B0' } }, y: { ticks: { color: '#7F93B0' } } } }
  });

  new Chart(document.getElementById('intelRadarChart'), {
    type: 'radar',
    data: {
      labels: ['Network', 'Endpoint', 'Identity', 'Cloud', 'AppSec', 'Data'],
      datasets: [{ label: 'Exposure Index', data: [72, 65, 84, 58, 76, 61], borderColor: '#00F0FF', backgroundColor: 'rgba(0, 240, 255, 0.16)' }]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { r: { pointLabels: { color: '#7F93B0' }, ticks: { display: false }, grid: { color: 'rgba(255,255,255,0.1)' } } }, plugins: { legend: { labels: { color: '#7F93B0' } } } }
  });

  ['ioc-search', 'ioc-type-filter', 'ioc-risk-filter'].forEach((id) =>
    document.getElementById(id).addEventListener('input', () => { iocPage = 1; renderIocTable(); })
  );
  document.getElementById('ioc-prev').onclick = () => { if (iocPage > 1) { iocPage--; renderIocTable(); } };
  document.getElementById('ioc-next').onclick = () => { iocPage++; renderIocTable(); };
  renderIocTable();
}

function renderIocTable() {
  const q = document.getElementById('ioc-search').value.toLowerCase();
  const type = document.getElementById('ioc-type-filter').value;
  const risk = document.getElementById('ioc-risk-filter').value;

  const filtered = iocDataset.filter((item) =>
    (type === 'ALL' || item.type === type) &&
    (risk === 'ALL' || item.risk === risk) &&
    (item.val.toLowerCase().includes(q) || item.cls.toLowerCase().includes(q) || item.mitre.toLowerCase().includes(q))
  );

  const perPage = 4;
  const maxPage = Math.max(1, Math.ceil(filtered.length / perPage));
  if (iocPage > maxPage) iocPage = maxPage;
  const slice = filtered.slice((iocPage - 1) * perPage, iocPage * perPage);

  document.getElementById('ioc-page-info').textContent = `Page ${iocPage} / ${maxPage} (${filtered.length} indicators)`;
  document.getElementById('ioc-tbody').innerHTML = slice.map((item) => `
    <tr>
      <td class="font-mono text-cyan">${item.val}</td>
      <td>${item.type}</td>
      <td><span class="badge badge-blue">${item.mitre}</span></td>
      <td>${item.cls}</td>
      <td class="font-mono">${item.conf}</td>
      <td><span class="badge ${item.risk === 'CRITICAL' ? 'badge-red' : item.risk === 'HIGH' ? 'badge-orange' : 'badge-cyan'}">${item.risk}</span></td>
      <td>
        <button class="btn btn-outline btn-sm" onclick='inspectIoc(${JSON.stringify(item)})'>Briefing</button>
        <button class="btn btn-danger btn-sm" onclick="isolateSource('${item.val}')">Push Block</button>
      </td>
    </tr>
  `).join('');
}

window.inspectIoc = (item) => {
  openModal(`CTI BRIEFING // ${item.mitre}`, `
    <p class="mb-8"><strong>Indicator:</strong> <span class="font-mono text-cyan">${item.val}</span></p>
    <p class="mb-8"><strong>Classification:</strong> ${item.cls} (${item.risk})</p>
    <p class="mb-8">${item.desc}</p>
    <div class="disclaimer-box"><small>Dữ liệu tuân thủ chuẩn RFC 5737 / RFC 2606 phục vụ đào tạo SOC.</small></div>
  `);
};

/* ---------------- 7. SOC MONITORING ---------------- */
function initSocMonitoring() {
  const servers = [
    { name: 'NGFW-CORE-01', role: 'Perimeter Firewall', status: 'ONLINE', load: '38%' },
    { name: 'SIEM-INGEST-02', role: 'Kafka Event Bus', status: 'ONLINE', load: '61%' },
    { name: 'SOAR-ENGINE-01', role: 'Playbook Runner', status: 'ONLINE', load: '24%' },
    { name: 'IDS-SENSOR-HN', role: 'Suricata DPI Engine', status: 'ELEVATED', load: '79%' },
    { name: 'TI-TAXII-SYNC', role: 'STIX 2.1 Broker', status: 'ONLINE', load: '31%' },
    { name: 'HSM-VAULT-01', role: 'FIPS 140-3 KMS', status: 'ONLINE', load: '15%' }
  ];

  document.getElementById('server-grid').innerHTML = servers.map((s) => `
    <div class="server-node">
      <div>
        <strong class="font-mono">${s.name}</strong>
        <div class="text-muted" style="font-size:11px;">${s.role} • Load ${s.load}</div>
      </div>
      <span class="badge ${s.status === 'ONLINE' ? 'badge-green' : 'badge-orange'}">${s.status}</span>
    </div>
  `).join('');

  const perfChart = new Chart(document.getElementById('socPerfChart'), {
    type: 'line',
    data: {
      labels: ['-12s', '-10s', '-8s', '-6s', '-4s', '-2s', 'NOW'],
      datasets: [{ label: 'SIEM Events / Sec', data: [14800, 15400, 15100, 16600, 16100, 16900, 16550], borderColor: '#00FF9C', backgroundColor: 'rgba(0, 255, 156, 0.1)', fill: true, tension: 0.3 }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#7F93B0' } } }, scales: { x: { ticks: { color: '#7F93B0' } }, y: { ticks: { color: '#7F93B0' } } } }
  });

  const terminal = document.getElementById('live-log-terminal');
  const logSamples = [
    ['INFO', 'CEF:0|NCSOC|NGFW|4.8|100|TLS 1.3 Mutual Auth Verified|3|src=192.0.2.15 spt=51422'],
    ['WARN', 'CEF:0|NCSOC|Suricata|7.0|2027865|DNS Query Entropy Anomaly|6|src=192.0.2.88 qname=x9a8f.sim-ncsoc.example'],
    ['ALERT', 'CEF:0|NCSOC|WAF|4.8|942100|SQL Injection Attack Detected via libinjection|8|src=198.51.100.42 act=blocked'],
    ['CRIT', 'CEF:0|NCSOC|EDR|4.8|T1003|LSASS Memory Access Blocked on SANDBOX-WIN11-04|9|pid=4812 action=quarantined'],
    ['INFO', 'CEF:0|NCSOC|SOAR|4.8|PB-12|Auto-enriched IOC 203.0.113.89 via STIX feed|2|confidence=86']
  ];

  function appendLog() {
    const filter = document.getElementById('log-level-filter').value;
    const kw = document.getElementById('log-keyword').value.toLowerCase();
    const [lvl, msg] = logSamples[Math.floor(Math.random() * logSamples.length)];
    if (filter !== 'ALL' && filter !== lvl) return;
    if (kw && !msg.toLowerCase().includes(kw)) return;
    const color = lvl === 'CRIT' ? 'var(--red)' : lvl === 'ALERT' ? 'var(--orange)' : lvl === 'WARN' ? 'var(--cyan)' : 'var(--green)';
    const line = document.createElement('div');
    line.innerHTML = `<span class="text-muted">${new Date().toISOString()}</span> <span style="color:${color}">[${lvl}]</span> ${msg}`;
    terminal.prepend(line);
    if (terminal.children.length > 45) terminal.lastChild.remove();
  }
  for (let i = 0; i < 7; i++) appendLog();

  document.getElementById('log-clear-btn').onclick = () => { terminal.innerHTML = ''; };

  setInterval(() => {
    const cpu = Math.floor(38 + Math.random() * 22);
    const ram = Math.floor(64 + Math.random() * 10);
    const fw = Math.floor(68 + Math.random() * 18);
    document.getElementById('res-cpu-val').textContent = cpu + '%';
    document.getElementById('res-cpu-bar').style.width = cpu + '%';
    document.getElementById('res-ram-val').textContent = ram + '%';
    document.getElementById('res-ram-bar').style.width = ram + '%';
    document.getElementById('res-fw-val').textContent = fw + '%';
    document.getElementById('res-fw-bar').style.width = fw + '%';

    perfChart.data.datasets[0].data.shift();
    perfChart.data.datasets[0].data.push(Math.floor(14800 + Math.random() * 3200));
    perfChart.update('none');
    appendLog();
  }, 2000);
}

/* ---------------- 8. INCIDENT RESPONSE (LOCALSTORAGE) ---------------- */
const STORAGE_KEY = 'ncsoc_sim_incidents_v2';
const defaultIncidents = [
  { id: 'INC-2026-01', title: 'Volumetric SYN/UDP Surge on IXP-North', category: 'T1498 // Impact', severity: 'CRITICAL', status: 'Investigating', assignee: 'SOC Team Alpha', notes: 'BGP Flowspec scrubbing rule deployed.' },
  { id: 'INC-2026-02', title: 'Spear-Phishing Macro Attachment in Lab', category: 'T1566 // Initial Access', severity: 'HIGH', status: 'Contained', assignee: 'SOC Team Bravo', notes: 'Host isolated via EDR; session tokens revoked.' },
  { id: 'INC-2026-03', title: 'Distributed SSH Brute-Force Probe', category: 'T1110 // Cred Access', severity: 'MEDIUM', status: 'Open', assignee: 'Tier-1 Duty Officer', notes: '192.0.2.88 added to perimeter blocklist.' },
  { id: 'INC-2026-04', title: 'Legacy TLS 1.1 Endpoint Remediation', category: 'Hardening // Compliance', severity: 'LOW', status: 'Resolved', assignee: 'Infra SecOps', notes: 'Enforced TLS 1.3 cipher suite policy.' }
];

let incidents = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || defaultIncidents;
function saveIncidents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(incidents));
  const openCount = incidents.filter((i) => i.status !== 'Resolved').length;
  document.getElementById('nav-inc-badge').textContent = openCount;
  const dashOpen = document.getElementById('dash-open-inc');
  if (dashOpen) dashOpen.textContent = openCount;
}

function initIncidentResponse() {
  saveIncidents();
  renderIncidents();
  document.getElementById('inc-sev-filter').onchange = renderIncidents;
  document.getElementById('inc-status-filter').onchange = renderIncidents;

  document.getElementById('btn-new-incident').onclick = () => {
    openModal('DECLARE SIMULATED INCIDENT', `
      <form id="new-inc-form" style="display:flex;flex-direction:column;gap:11px;">
        <input required name="title" class="cyber-input" placeholder="Incident Title (e.g., Ransomware Canary Triggered)" />
        <select name="category" class="cyber-select">
          <option value="T1486 // Ransomware">T1486 // Ransomware</option>
          <option value="T1498 // DDoS">T1498 // DDoS</option>
          <option value="T1566 // Phishing">T1566 // Phishing</option>
          <option value="T1190 // Exploit">T1190 // Exploit</option>
        </select>
        <select name="severity" class="cyber-select">
          <option value="CRITICAL">CRITICAL</option>
          <option value="HIGH">HIGH</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="LOW">LOW</option>
        </select>
        <input required name="assignee" class="cyber-input" value="SOC Duty Commander" />
        <textarea name="notes" rows="3" class="cyber-input" placeholder="Forensic & triage observations..."></textarea>
        <button type="submit" class="btn btn-primary">Register Case & Dispatch</button>
      </form>
    `);
    document.getElementById('new-inc-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const newCase = {
        id: 'INC-2026-' + String(incidents.length + 1).padStart(2, '0'),
        title: fd.get('title'),
        category: fd.get('category'),
        severity: fd.get('severity'),
        status: 'Open',
        assignee: fd.get('assignee'),
        notes: fd.get('notes') || 'Declared in NCSOC Simulation Console.'
      };
      incidents.unshift(newCase);
      saveIncidents();
      renderIncidents();
      closeModal();
      showToast(`Case ${newCase.id} declared and assigned.`, 'critical');
    };
  };
}

function renderIncidents() {
  const sev = document.getElementById('inc-sev-filter').value;
  const st = document.getElementById('inc-status-filter').value;
  const list = incidents.filter((i) => (sev === 'ALL' || i.severity === sev) && (st === 'ALL' || i.status === st));

  document.getElementById('incident-tbody').innerHTML = list.map((inc) => `
    <tr>
      <td class="font-mono text-cyan">${inc.id}</td>
      <td><strong>${inc.title}</strong></td>
      <td class="font-mono">${inc.category}</td>
      <td><span class="badge ${inc.severity === 'CRITICAL' ? 'badge-red' : inc.severity === 'HIGH' ? 'badge-orange' : inc.severity === 'MEDIUM' ? 'badge-cyan' : 'badge-blue'}">${inc.severity}</span></td>
      <td><span class="badge ${inc.status === 'Resolved' ? 'badge-green' : 'badge-orange'}">${inc.status}</span></td>
      <td>${inc.assignee}</td>
      <td><button class="btn btn-outline btn-sm" onclick="openIncidentDetail('${inc.id}')">Command</button></td>
    </tr>
  `).join('');
}

window.openIncidentDetail = (id) => {
  const inc = incidents.find((i) => i.id === id);
  if (!inc) return;
  openModal(`${inc.id} // CASE COMMAND`, `
    <p class="mb-8"><strong>Title:</strong> ${inc.title}</p>
    <p class="mb-8"><strong>Classification:</strong> ${inc.category} • <strong>Severity:</strong> ${inc.severity}</p>
    <p class="mb-8"><strong>Investigation Log:</strong><br/><span class="text-muted">${inc.notes}</span></p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
      <button class="btn btn-outline btn-sm" onclick="updateIncStatus('${inc.id}','Investigating')">Investigating</button>
      <button class="btn btn-outline btn-sm" onclick="updateIncStatus('${inc.id}','Contained')">EDR Contain</button>
      <button class="btn btn-primary btn-sm" onclick="updateIncStatus('${inc.id}','Resolved')">Resolve & Close</button>
    </div>
  `);
};

window.updateIncStatus = (id, status) => {
  const inc = incidents.find((i) => i.id === id);
  if (inc) { inc.status = status; saveIncidents(); renderIncidents(); closeModal(); showToast(`${id} transitioned to ${status}`, 'success'); }
};

/* ---------------- 9. KNOWLEDGE CENTER ---------------- */
const kbTopics = [
  { title: 'Cybersecurity Fundamentals', icon: 'shield', summary: 'CIA Triad, quản lý rủi ro, kiểm soát truy cập RBAC/ABAC và mô hình phòng thủ nhiều lớp.', detail: 'Nền tảng bảo vệ tính Bí mật, Toàn vẹn và Sẵn sàng của tài sản số thông qua đánh giá rủi ro liên tục.' },
  { title: 'Network Security', icon: 'network', summary: 'Tường lửa NGFW, phân đoạn mạng Micro-segmentation, IPS/IDS và chống DDoS BGP Flowspec.', detail: 'Kiểm soát lưu lượng biên, phân tích gói tin sâu (DPI) và ngăn chặn di chuyển ngang trong hạ tầng.' },
  { title: 'Information Security', icon: 'file-lock-2', summary: 'Phân loại dữ liệu, chống thất thoát dữ liệu (DLP) và khung quản trị ISO/IEC 27001.', detail: 'Bảo vệ vòng đời thông tin nhạy cảm từ khâu tạo lập, truyền tải đến lưu trữ dài hạn.' },
  { title: 'Cryptography', icon: 'key-round', summary: 'Mã hóa đối xứng AES-256-GCM, đường cong Elliptic (ECC), SHA-256 và hạ tầng PKI.', detail: 'Đảm bảo tính xác thực và toàn vẹn dữ liệu qua giao thức TLS 1.3 và quản lý khóa HSM.' },
  { title: 'Digital Forensics', icon: 'search-code', summary: 'Thu thập chứng cứ số, phân tích bộ nhớ RAM (Volatility) và chuỗi hành vi tấn công.', detail: 'Tái dựng dòng thời gian xâm nhập, xác định nguyên nhân gốc rễ và bảo toàn tính pháp lý.' },
  { title: 'Incident Response', icon: 'siren', summary: 'Quy trình 6 bước chuẩn NIST SP 800-61 và tự động hóa kịch bản ứng phó SOAR.', detail: 'Chuẩn hóa quy trình từ phát hiện, cô lập, loại bỏ mã độc tới khôi phục dịch vụ.' },
  { title: 'Security Awareness', icon: 'users', summary: 'Nhận diện Social Engineering, Spear-Phishing và xác thực đa yếu tố chống giả mạo FIDO2.', detail: 'Nâng cao nhận thức con người — tuyến phòng thủ đầu tiên trước các chiến dịch lừa đảo.' },
  { title: 'Zero Trust Architecture', icon: 'lock', summary: 'Nguyên tắc "Never Trust, Always Verify", xác thực liên tục theo ngữ cảnh và thiết bị.', detail: 'Loại bỏ vùng tin cậy mặc định trong mạng nội bộ, kiểm tra quyền truy cập tại mọi điểm cuối.' },
  { title: 'Cloud Security', icon: 'cloud-cog', summary: 'Mô hình trách nhiệm chia sẻ, CSPM, bảo mật Kubernetes và quản lý danh tính IAM.', detail: 'Giám sát cấu hình đám mây, bảo vệ workload container và kiểm soát API.' },
  { title: 'AI in Cybersecurity', icon: 'cpu', summary: 'Phát hiện bất thường hành vi UEBA bằng Machine Learning và bảo vệ mô hình AI.', detail: 'Ứng dụng AI tăng tốc phân tích hàng triệu log mỗi giây và phòng chống tấn công đối kháng.' }
];

function initKnowledgeCenter() {
  const grid = document.getElementById('kb-grid');
  const render = (q = '') => {
    const filtered = kbTopics.filter((t) => t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q));
    grid.innerHTML = filtered.map((t, idx) => `
      <div class="tactical-card kb-card">
        <div>
          <div class="kb-icon-wrap mb-8"><i data-lucide="${t.icon}"></i></div>
          <h3 class="mb-8">${t.title}</h3>
          <p class="text-muted">${t.summary}</p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="openKbModal(${idx})">Inspect Doctrine</button>
      </div>
    `).join('');
    lucide.createIcons();
  };
  render();
  document.getElementById('kb-search').addEventListener('input', (e) => render(e.target.value.toLowerCase()));
}

window.openKbModal = (idx) => {
  const t = kbTopics[idx];
  openModal(t.title, `
    <p class="mb-8"><strong>Overview:</strong> ${t.summary}</p>
    <p class="mb-8">${t.detail}</p>
    <div style="padding:12px;background:rgba(0,240,255,0.06);border:1px solid var(--border-color);">
      <strong class="text-cyan font-mono">SOC OPERATIONAL STANDARD:</strong>
      <p class="text-muted mt-4">Áp dụng giám sát liên tục kết hợp diễn tập Red-Team / Blue-Team định kỳ.</p>
    </div>
  `);
};

/* ---------------- 10. MODAL & RED-TEAM DRILL ---------------- */
function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}
function closeModal() { document.getElementById('modal-backdrop').classList.add('hidden'); }
document.getElementById('modal-close').onclick = closeModal;
document.getElementById('modal-backdrop').onclick = (e) => { if (e.target.id === 'modal-backdrop') closeModal(); };

function initNotificationsAndDrill() {
  const list = document.getElementById('notif-list');
  list.innerHTML = [
    'SOAR Playbook #14 mitigated SYN surge on IXP-North',
    'STIX 2.1 feed imported 14 RFC-5737 training indicators',
    'Tier-2 Analyst escalated INC-2026-01 to Command'
  ].map((m) => `<div class="notif-item">${m}</div>`).join('');

  document.getElementById('notif-btn').onclick = () => document.getElementById('notif-dropdown').classList.toggle('hidden');
  document.getElementById('clear-notifs').onclick = () => {
    list.innerHTML = '<div class="text-muted" style="padding:8px;">Queue cleared.</div>';
    document.getElementById('notif-count').textContent = '0';
  };

  document.getElementById('btn-sim-surge').onclick = () => {
    const defcon = document.getElementById('defcon-value');
    defcon.textContent = 'INFOCON 1 // RED-TEAM SURGE';
    defcon.className = 'defcon-value level-critical';
    document.querySelector('.defcon-bar span').style.width = '96%';
    document.querySelector('.defcon-bar span').style.background = 'var(--red)';

    const scoreEl = document.getElementById('dash-threat-score');
    if (scoreEl) { scoreEl.textContent = '94 / 100'; scoreEl.className = 'kpi-value text-red'; }
    if (dashTrafficChart) { dashTrafficChart.data.datasets[1].data[5] = 36.8; dashTrafficChart.update(); }
    showToast('RED-TEAM DRILL ACTIVE: Autonomous BGP scrubbing & EDR isolation engaged!', 'critical');
  };
}
/* ===========================
   ChurnIQ — App Logic
   app.js — connects to Flask backend via /api/*
   =========================== */

// ─── Sample Data (replace with Flask API calls) ───────────────────────────────
const CUSTOMERS = [
  { name:"NovaTech Solutions",  region:"NA",   tier:"Enterprise",    devices:142, tickets:3,  usage:"94%",  nps:72, expiry:"2025-02-15", score:88 },
  { name:"BluePeak Retail",     region:"EMEA", tier:"Professional",  devices:67,  tickets:7,  usage:"61%",  nps:45, expiry:"2025-01-28", score:52 },
  { name:"SkyNet Logistics",    region:"APAC", tier:"Enterprise",    devices:204, tickets:14, usage:"38%",  nps:22, expiry:"2025-01-10", score:31 },
  { name:"Quantum Dynamics",    region:"NA",   tier:"Starter",       devices:18,  tickets:1,  usage:"87%",  nps:68, expiry:"2025-04-20", score:80 },
  { name:"Apex Manufacturing",  region:"EMEA", tier:"Enterprise",    devices:310, tickets:2,  usage:"96%",  nps:81, expiry:"2025-06-30", score:93 },
  { name:"FinBridge Corp",      region:"NA",   tier:"Professional",  devices:45,  tickets:9,  usage:"44%",  nps:33, expiry:"2025-01-22", score:39 },
  { name:"GreenPath Energy",    region:"APAC", tier:"Professional",  devices:78,  tickets:4,  usage:"72%",  nps:60, expiry:"2025-03-18", score:70 },
  { name:"DataVault Inc",       region:"NA",   tier:"Enterprise",    devices:189, tickets:1,  usage:"99%",  nps:88, expiry:"2025-08-14", score:96 },
  { name:"Orion Pharma",        region:"EMEA", tier:"Professional",  devices:55,  tickets:11, usage:"29%",  nps:18, expiry:"2025-01-08", score:24 },
  { name:"ClearWave Telecom",   region:"NA",   tier:"Starter",       devices:12,  tickets:0,  usage:"91%",  nps:75, expiry:"2025-05-11", score:85 },
  { name:"Titan Insurance",     region:"APAC", tier:"Enterprise",    devices:267, tickets:6,  usage:"55%",  nps:40, expiry:"2025-02-28", score:58 },
  { name:"Nimbus Cloud Co",     region:"NA",   tier:"Professional",  devices:90,  tickets:2,  usage:"83%",  nps:70, expiry:"2025-07-07", score:82 },
  { name:"HarborLight Media",   region:"EMEA", tier:"Starter",       devices:9,   tickets:5,  usage:"41%",  nps:29, expiry:"2025-01-31", score:35 },
  { name:"PrimeCargo Ltd",      region:"APAC", tier:"Enterprise",    devices:155, tickets:8,  usage:"66%",  nps:50, expiry:"2025-03-05", score:61 },
  { name:"StreamBase Analytics",region:"NA",   tier:"Professional",  devices:63,  tickets:0,  usage:"97%",  nps:91, expiry:"2025-09-20", score:94 },
];

// ─── Navigation ───────────────────────────────────────────────────────────────
const PAGE_TITLES = {
  dashboard: "Dashboard",
  customers: "Customers",
  health:    "Health Score",
  churn:     "Churn Prediction",
  ai:        "AI Query Assistant",
  report:    "Weekly Report",
};

function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');

  const navEl = document.querySelector(`[data-page="${page}"]`);
  if (navEl) navEl.classList.add('active');

  document.getElementById('page-title').textContent = PAGE_TITLES[page] || page;

  // Lazy-render pages
  if (page === 'customers')  renderCustomerTable(CUSTOMERS);
  if (page === 'health')     renderHealthPage();
  if (page === 'churn')      renderChurnPage();
  if (page === 'report')     setReportDate();
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ─── Live Date ────────────────────────────────────────────────────────────────
function updateDate() {
  const el = document.getElementById('live-date');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleDateString('en-US', {
    weekday:'short', month:'short', day:'numeric', year:'numeric'
  });
}
updateDate();

// ─── Counter Animations ───────────────────────────────────────────────────────
function animateCounters() {
  document.querySelectorAll('.stat-value[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(ease * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
window.addEventListener('load', () => setTimeout(animateCounters, 100));

// ─── Customer Table ───────────────────────────────────────────────────────────
function renderCustomerTable(data) {
  const tbody = document.getElementById('customers-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  data.forEach(c => {
    const row = document.createElement('tr');
    const tierClass = c.tier === 'Enterprise' ? 'tier-ent' : c.tier === 'Professional' ? 'tier-pro' : 'tier-start';
    const scoreClass = c.score >= 70 ? 'hp-green' : c.score >= 40 ? 'hp-yellow' : 'hp-red';
    row.innerHTML = `
      <td><strong>${c.name}</strong></td>
      <td>${c.region}</td>
      <td><span class="tier-badge ${tierClass}">${c.tier}</span></td>
      <td>${c.devices}</td>
      <td>${c.tickets}</td>
      <td>${c.usage}</td>
      <td>${c.nps}</td>
      <td>${c.expiry}</td>
      <td><span class="health-pill ${scoreClass}">${c.score}</span></td>
    `;
    tbody.appendChild(row);
  });
}

function filterTable(query) {
  const q = query.toLowerCase();
  const filtered = CUSTOMERS.filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.region.toLowerCase().includes(q) ||
    c.tier.toLowerCase().includes(q)
  );
  renderCustomerTable(filtered);
}

function filterByTier(tier) {
  const filtered = tier ? CUSTOMERS.filter(c => c.tier === tier) : CUSTOMERS;
  renderCustomerTable(filtered);
}

// ─── Health Score Page ────────────────────────────────────────────────────────
function renderHealthPage() {
  const healthy  = CUSTOMERS.filter(c => c.score >= 70);
  const warnings = CUSTOMERS.filter(c => c.score >= 40 && c.score < 70);
  const risks    = CUSTOMERS.filter(c => c.score < 40);

  populateHealthRows('healthy-rows',  healthy,  'hp-green');
  populateHealthRows('warning-rows',  warnings, 'hp-yellow');
  populateHealthRows('risk-rows',     risks,    'hp-red');
}

function populateHealthRows(containerId, items, scoreClass) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = '';
  items.forEach(c => {
    const div = document.createElement('div');
    div.className = 'health-row-item';
    div.innerHTML = `<span class="hri-name">${c.name}</span><span class="hri-score health-pill ${scoreClass}">${c.score}</span>`;
    el.appendChild(div);
  });
}

// ─── Churn Prediction Page ────────────────────────────────────────────────────
function renderChurnPage() {
  const low  = CUSTOMERS.filter(c => c.score >= 70);
  const med  = CUSTOMERS.filter(c => c.score >= 40 && c.score < 70);
  const high = CUSTOMERS.filter(c => c.score < 40);

  populateChurnRows('churn-low',  low,  'cri-pct-green');
  populateChurnRows('churn-med',  med,  'cri-pct-yellow');
  populateChurnRows('churn-high', high, 'cri-pct-red');
}

function populateChurnRows(containerId, items, cls) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = '';
  items.slice(0, 5).forEach(c => {
    const churnPct = 100 - c.score;
    const div = document.createElement('div');
    div.className = 'churn-row-item';
    div.innerHTML = `
      <span class="cri-name">${c.name}</span>
      <span class="cri-pct">${churnPct}% churn</span>
    `;
    el.appendChild(div);
  });
}

// ─── Weekly Report Date ───────────────────────────────────────────────────────
function setReportDate() {
  const el = document.getElementById('report-date');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' });
}

// ─── AI Query Assistant ───────────────────────────────────────────────────────
function setQuery(q) {
  const input = document.getElementById('ai-input');
  if (input) {
    input.value = q;
    input.focus();
  }
}

async function handleAIQuery() {
  const input = document.getElementById('ai-input');
  const results = document.getElementById('ai-results');
  const query = input ? input.value.trim() : '';
  if (!query || !results) return;

  // Show thinking state
  results.innerHTML = `
    <div class="ai-thinking">
      <div class="ai-thinking-dot"></div>
      <div class="ai-thinking-dot"></div>
      <div class="ai-thinking-dot"></div>
      <span>Processing query…</span>
    </div>
  `;

  // ─── Flask backend integration ────────────────────────────────────────────
  // Uncomment this block when your Flask backend is ready:
  //
  // try {
  //   const res = await fetch('/api/query', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify({ query })
  //   });
  //   const data = await res.json();
  //   renderAIResults(data.results, query);
  // } catch(e) {
  //   results.innerHTML = `<p style="color:var(--red)">Error connecting to backend: ${e.message}</p>`;
  // }

  // ─── Simulated local query engine (demo) ─────────────────────────────────
  await sleep(700);
  const matches = simulateQuery(query);
  renderAIResults(matches, query);
}

function simulateQuery(query) {
  const q = query.toLowerCase();
  if (q.includes('high risk') || q.includes('risk'))
    return CUSTOMERS.filter(c => c.score < 40);
  if (q.includes('healthy') || q.includes('health'))
    return CUSTOMERS.filter(c => c.score >= 70);
  if (q.includes('warning') || q.includes('warn'))
    return CUSTOMERS.filter(c => c.score >= 40 && c.score < 70);
  if (q.includes('expir') || q.includes('contract'))
    return CUSTOMERS.filter(c => new Date(c.expiry) < new Date('2025-02-01'));
  if (q.includes('nps') && q.includes('below'))
    return CUSTOMERS.filter(c => c.nps < 40);
  if (q.includes('enterprise'))
    return CUSTOMERS.filter(c => c.tier === 'Enterprise');
  if (q.includes('apac'))
    return CUSTOMERS.filter(c => c.region === 'APAC');
  if (q.includes('usage') || q.includes('low usage'))
    return CUSTOMERS.filter(c => parseInt(c.usage) < 50);
  return CUSTOMERS.slice(0, 5);
}

function renderAIResults(data, query) {
  const results = document.getElementById('ai-results');
  if (!results) return;
  if (!data.length) {
    results.innerHTML = `<p style="color:var(--text-muted);font-size:14px">No results found for "<em>${query}</em>".</p>`;
    return;
  }
  results.innerHTML = `
    <div class="ai-result-label">↳ ${data.length} result${data.length !== 1 ? 's' : ''} for "${query}"</div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>
          <th>Company Name</th><th>Region</th><th>Tier</th>
          <th>Usage</th><th>NPS</th><th>Contract Expiry</th><th>Health Score</th>
        </tr></thead>
        <tbody>
          ${data.map(c => {
            const sc = c.score >= 70 ? 'hp-green' : c.score >= 40 ? 'hp-yellow' : 'hp-red';
            const tc = c.tier === 'Enterprise' ? 'tier-ent' : c.tier === 'Professional' ? 'tier-pro' : 'tier-start';
            return `
              <tr>
                <td><strong>${c.name}</strong></td>
                <td>${c.region}</td>
                <td><span class="tier-badge ${tc}">${c.tier}</span></td>
                <td>${c.usage}</td>
                <td>${c.nps}</td>
                <td>${c.expiry}</td>
                <td><span class="health-pill ${sc}">${c.score}</span></td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// Keyboard support for AI input
document.addEventListener('DOMContentLoaded', () => {
  const aiInput = document.getElementById('ai-input');
  if (aiInput) {
    aiInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') handleAIQuery();
    });
  }
});

/* ─── Flask API Reference ─────────────────────────────────────────────────────

  All frontend pages are designed to connect to these Flask endpoints:

  GET  /api/dashboard         → { total, healthy, warning, high_risk, expiring }
  GET  /api/customers         → [ { name, region, tier, devices, tickets, usage, nps, expiry, score }, ... ]
  GET  /api/health            → { healthy: [...], warning: [...], risk: [...] }
  GET  /api/churn             → { low: [...], medium: [...], high: [...] }
  POST /api/query             → body: { query: str } → { results: [...] }
  GET  /api/report/weekly     → { total, healthy, warning, high_risk, low_usage, expiring, notes }

  To switch from demo data to live Flask data:
  1. Replace the CUSTOMERS array with a fetch('/api/customers') call in renderCustomerTable()
  2. Replace the stat-card values with a fetch('/api/dashboard') call
  3. Uncomment the Flask fetch block in handleAIQuery()

─────────────────────────────────────────────────────────────────────────────── */
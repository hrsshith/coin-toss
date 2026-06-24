/* =========================================================
   Aurum — Premium Coin Toss
   By Harshith Raghavendra
   ========================================================= */
(() => {
  'use strict';

  // ---------- Storage ----------
  const KEY = 'aurum.coin.v1';
  const DEFAULTS = {
    flips: [],          // {r:'H'|'T', t: epoch}
    longestH: 0, longestT: 0, longest: 0,
    skin: 'gold',
    customCoin: null,
    settings: {
      theme: 'theme-dark', accent: '#d4af37', bg: 'aurora',
      card: 'glass', font: 'inter',
      sound: true, vibrate: true, fx: true, speed: 1,
    },
    achievements: {},
    daily: { lastClaim: 0, streak: 0 },
    decision: 'off',
    customDecision: { a: '', b: '' },
  };
  let state = load();

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      return deepMerge(structuredClone(DEFAULTS), raw || {});
    } catch { return structuredClone(DEFAULTS); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
  function deepMerge(a, b) {
    for (const k in b) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) a[k] = deepMerge(a[k] || {}, b[k]);
      else a[k] = b[k];
    }
    return a;
  }

  // ---------- DOM ----------
  const $  = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

  // ---------- Intro ----------
  window.addEventListener('load', () => {
    setTimeout(() => { $('#intro').classList.add('hidden'); }, 1700);
  });

  // ---------- Tabs ----------
  $$('.tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
  function switchTab(name) {
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    $$('.panel').forEach(p => p.classList.toggle('active', p.dataset.panel === name));
    if (name === 'stats') renderStats();
    if (name === 'history') renderHistory();
    if (name === 'achievements') renderAchievements();
  }

  // ---------- Theme & settings ----------
  function applySettings() {
    const s = state.settings;
    document.body.classList.remove('theme-light','theme-dark','theme-midnight');
    document.body.classList.add(s.theme);
    document.body.classList.remove('bg-aurora','bg-mesh','bg-noir');
    document.body.classList.add('bg-' + s.bg);
    document.body.classList.remove('card-glass','card-solid','card-outline');
    document.body.classList.add('card-' + s.card);
    document.body.classList.remove('font-inter','font-grotesk','font-serif');
    document.body.classList.add('font-' + s.font);
    document.documentElement.style.setProperty('--accent', s.accent);
    document.documentElement.style.setProperty('--accent-2', lighten(s.accent, 0.5));
    $('#speedRange').value = s.speed;
    $('#speedVal').textContent = (+s.speed).toFixed(2) + '×';
    $('#soundToggle').checked = s.sound;
    $('#vibrateToggle').checked = s.vibrate;
    $('#fxToggle').checked = s.fx;
    $$('.seg-btn[data-theme]').forEach(b => b.classList.toggle('active', b.dataset.theme === s.theme));
    $$('.seg-btn[data-bg]').forEach(b => b.classList.toggle('active', b.dataset.bg === s.bg));
    $$('.seg-btn[data-card]').forEach(b => b.classList.toggle('active', b.dataset.card === s.card));
    $$('.seg-btn[data-font]').forEach(b => b.classList.toggle('active', b.dataset.font === s.font));
    $$('.swatch').forEach(b => b.classList.toggle('active', b.dataset.accent === s.accent));
  }
  function lighten(hex, amt){
    const c = hex.replace('#',''); const n = parseInt(c,16);
    const r = Math.min(255, ((n>>16)&255) + 255*amt|0);
    const g = Math.min(255, ((n>>8)&255) + 255*amt|0);
    const b = Math.min(255, (n&255) + 255*amt|0);
    return '#' + ((r<<16)|(g<<8)|b).toString(16).padStart(6,'0');
  }

  $('#themeToggle').addEventListener('click', () => {
    const order = ['theme-light','theme-dark','theme-midnight'];
    const i = order.indexOf(state.settings.theme);
    state.settings.theme = order[(i+1)%order.length];
    applySettings(); save();
  });

  $$('.seg-btn[data-theme]').forEach(b => b.addEventListener('click', () => { state.settings.theme = b.dataset.theme; applySettings(); save(); }));
  $$('.seg-btn[data-bg]').forEach(b => b.addEventListener('click', () => { state.settings.bg = b.dataset.bg; applySettings(); save(); }));
  $$('.seg-btn[data-card]').forEach(b => b.addEventListener('click', () => { state.settings.card = b.dataset.card; applySettings(); save(); }));
  $$('.seg-btn[data-font]').forEach(b => b.addEventListener('click', () => { state.settings.font = b.dataset.font; applySettings(); save(); }));
  $$('.swatch').forEach(b => b.addEventListener('click', () => { state.settings.accent = b.dataset.accent; applySettings(); save(); }));

  $('#soundToggle').addEventListener('change', e => { state.settings.sound = e.target.checked; save(); });
  $('#vibrateToggle').addEventListener('change', e => { state.settings.vibrate = e.target.checked; save(); });
  $('#fxToggle').addEventListener('change', e => { state.settings.fx = e.target.checked; save(); });
  $('#speedRange').addEventListener('input', e => {
    state.settings.speed = +e.target.value;
    $('#speedVal').textContent = (+e.target.value).toFixed(2) + '×';
    save();
  });

  // ---------- Coin Collection ----------
  const SKINS = [
    { id:'gold',    hi:'#fff7c2', mid:'#d4af37', lo:'#8a6a14' },
    { id:'silver',  hi:'#fff',    mid:'#c8cdd6', lo:'#7d8590' },
    { id:'bronze',  hi:'#ffd9b0', mid:'#c97c3a', lo:'#7a4318' },
    { id:'bitcoin', hi:'#ffe2a8', mid:'#f7931a', lo:'#a65a05' },
    { id:'dollar',  hi:'#d6f5dc', mid:'#3ddc84', lo:'#1c7a45' },
    { id:'euro',    hi:'#cfe3ff', mid:'#3b82f6', lo:'#1e3a8a' },
    { id:'diamond', hi:'#fff',    mid:'#bff2ff', lo:'#6ec4d9' },
    { id:'neon',    hi:'#f6ffb0', mid:'#9dff3f', lo:'#1f9e2c' },
    { id:'galaxy',  hi:'#ffd6ff', mid:'#7c5cff', lo:'#2d1a6b' },
  ];
  function renderCoinGrid() {
    const grid = $('#coinGrid'); grid.innerHTML = '';
    SKINS.forEach(s => {
      const b = document.createElement('button');
      b.className = 'coin-chip' + (state.skin === s.id ? ' active' : '');
      b.style.setProperty('--ci-hi', s.hi);
      b.style.setProperty('--ci-mid', s.mid);
      b.style.setProperty('--ci-lo', s.lo);
      b.title = s.id;
      b.addEventListener('click', () => { setSkin(s.id); });
      grid.appendChild(b);
    });
    if (state.customCoin) {
      const b = document.createElement('button');
      b.className = 'coin-chip' + (state.skin === 'custom' ? ' active' : '');
      b.style.backgroundImage = `url(${state.customCoin})`;
      b.style.backgroundSize = 'cover';
      b.title = 'Custom';
      b.addEventListener('click', () => setSkin('custom'));
      grid.appendChild(b);
    }
  }
  function setSkin(id) {
    state.skin = id;
    $('#coin').dataset.skin = id;
    if (id === 'custom' && state.customCoin) {
      $('#coin').style.setProperty('--custom-img', `url(${state.customCoin})`);
    }
    save(); renderCoinGrid();
  }
  $('#customCoin').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { state.customCoin = r.result; save(); setSkin('custom'); toast('Custom coin saved', 'Your coin is now in the collection.', '🪙'); };
    r.readAsDataURL(f);
  });

  // ---------- Decision mode ----------
  $('#decisionMode').addEventListener('change', e => {
    state.decision = e.target.value;
    const custom = e.target.value === 'custom';
    $('#customA').hidden = !custom; $('#customB').hidden = !custom;
    save();
  });
  $('#customA').addEventListener('input', e => { state.customDecision.a = e.target.value; save(); });
  $('#customB').addEventListener('input', e => { state.customDecision.b = e.target.value; save(); });
  function decisionLabels() {
    const map = {
      off:   ['HEADS','TAILS'],
      yesno: ['YES','NO'],
      gogo:  ['GO',"DON'T GO"],
      ar:    ['ACCEPT','REJECT'],
      tf:    ['TRUE','FALSE'],
      bs:    ['BUY','SKIP'],
      sr:    ['STUDY','RELAX'],
      custom:[state.customDecision.a || 'A', state.customDecision.b || 'B'],
    };
    return map[state.decision] || map.off;
  }

  // ---------- Audio (WebAudio synth) ----------
  let actx;
  function beep(freq=440, dur=0.08, type='triangle', gain=0.05) {
    if (!state.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(); const g = actx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.value = gain;
      o.connect(g).connect(actx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.stop(actx.currentTime + dur);
    } catch {}
  }
  function vibrate(p) { if (state.settings.vibrate && navigator.vibrate) navigator.vibrate(p); }

  // ---------- Flip ----------
  const coin = $('#coin');
  let spinning = false;
  let baseRot = 0;

  async function flip(forced) {
    if (spinning) return;
    spinning = true;
    const labels = decisionLabels();
    const result = forced || (Math.random() < 0.5 ? 'H' : 'T');
    const spins = 6 + Math.floor(Math.random()*4);
    const duration = 1800 / Math.max(0.4, state.settings.speed);

    coin.classList.add('spinning');
    coin.style.transition = `transform ${duration}ms cubic-bezier(.18,.7,.18,1)`;

    const endRot = baseRot + 360 * spins + (result === 'T' ? 180 : 0);
    coin.style.transform = `rotateX(${endRot}deg) rotateY(${Math.floor(Math.random()*180)}deg)`;
    baseRot = endRot - (result === 'T' ? 180 : 0);

    beep(520, 0.08, 'square', 0.03);
    setTimeout(()=>beep(680, 0.05, 'square', 0.025), duration*0.5);
    vibrate([8, 30, 8]);

    await wait(duration + 80);
    coin.classList.remove('spinning');

    // Bounce
    coin.animate(
      [{ transform: coin.style.transform + ' translateY(0)' },
       { transform: coin.style.transform + ' translateY(-14px)' },
       { transform: coin.style.transform + ' translateY(0)' }],
      { duration: 360, easing: 'cubic-bezier(.2,.7,.2,1)' }
    );
    beep(280, 0.12, 'sine', 0.05);
    vibrate(20);

    // Result
    const label = result === 'H' ? labels[0] : labels[1];
    const rv = $('#resultValue');
    rv.textContent = label;
    rv.classList.remove('flash'); void rv.offsetWidth; rv.classList.add('flash');

    record(result);
    if (state.settings.fx) burstParticles(result === 'H' ? '#d4af37' : '#7c5cff');

    spinning = false;
  }
  function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }

  $('#flipBtn').addEventListener('click', () => flip());
  $('#luckyBtn').addEventListener('click', () => {
    // pick a random skin & flip
    const list = SKINS.map(s=>s.id).concat(state.customCoin ? ['custom'] : []);
    setSkin(list[Math.floor(Math.random()*list.length)]);
    flip();
  });
  $('#shareBtn').addEventListener('click', async () => {
    const txt = `I just flipped ${$('#resultValue').textContent} on Aurum 🪙 — by Harshith Raghavendra`;
    try {
      if (navigator.share) await navigator.share({ title: 'Aurum Coin Toss', text: txt });
      else { await navigator.clipboard.writeText(txt); toast('Copied to clipboard', 'Share it anywhere!', '📋'); }
    } catch {}
  });

  // ---------- Records & Stats ----------
  function record(r) {
    const now = Date.now();
    state.flips.push({ r, t: now });
    if (state.flips.length > 100) state.flips = state.flips.slice(-100);
    // streaks
    const last = state.flips[state.flips.length - 2];
    let streak = 1;
    for (let i = state.flips.length - 2; i >= 0; i--) {
      if (state.flips[i].r === r) streak++; else break;
    }
    state.longest = Math.max(state.longest, streak);
    if (r === 'H') state.longestH = Math.max(state.longestH, streak);
    else state.longestT = Math.max(state.longestT, streak);
    save();
    updateMini(r, streak);
    checkAchievements();
    if (modeActive) modeOnFlip(r);
  }

  function computeStats() {
    const f = state.flips;
    const total = f.length;
    const heads = f.filter(x=>x.r==='H').length;
    const tails = total - heads;
    const headsPct = total ? Math.round(heads/total*100) : 0;
    const tailsPct = total ? Math.round(tails/total*100) : 0;
    // current streak
    let streak = 0;
    for (let i = f.length-1; i >= 0; i--) {
      if (i === f.length-1) { streak = 1; continue; }
      if (f[i].r === f[i+1].r) streak++; else break;
    }
    if (!total) streak = 0;
    const now = new Date();
    const startD = new Date(now); startD.setHours(0,0,0,0);
    const startW = new Date(now); startW.setDate(now.getDate()-7);
    const startM = new Date(now); startM.setMonth(now.getMonth()-1);
    const daily = f.filter(x=>x.t >= startD.getTime()).length;
    const weekly = f.filter(x=>x.t >= startW.getTime()).length;
    const monthly = f.filter(x=>x.t >= startM.getTime()).length;
    const days = total ? Math.max(1, Math.ceil((now.getTime() - f[0].t)/86400000)) : 1;
    const avg = Math.round(total/days);
    return { total, heads, tails, headsPct, tailsPct, streak, longest: state.longest, longestH: state.longestH, longestT: state.longestT, daily, weekly, monthly, avg };
  }

  function updateMini(r, streak) {
    const s = computeStats();
    $('#miniStreak').textContent = s.streak;
    $('#miniLongest').textContent = s.longest;
  }

  function animateCounter(el, to) {
    const from = parseInt(el.textContent.replace(/\D/g,'')||'0',10);
    const dur = 600; const start = performance.now();
    function step(t){
      const p = Math.min(1, (t-start)/dur);
      const v = Math.round(from + (to-from)*easeOutCubic(p));
      el.textContent = v;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const easeOutCubic = t => 1 - Math.pow(1-t,3);

  function renderStats() {
    const s = computeStats();
    Object.entries(s).forEach(([k,v]) => {
      const el = document.querySelector(`[data-stat="${k}"]`);
      if (el) animateCounter(el, v);
    });
    $('#ratioH').style.width = (s.headsPct||50) + '%';
    $('#ratioT').style.width = (s.tailsPct||50) + '%';
    drawTrend();
  }

  function drawTrend() {
    const c = $('#trendChart'); if (!c) return;
    const dpr = window.devicePixelRatio||1;
    const w = c.clientWidth, h = c.clientHeight;
    c.width = w*dpr; c.height = h*dpr;
    const ctx = c.getContext('2d'); ctx.scale(dpr,dpr);
    ctx.clearRect(0,0,w,h);
    const f = state.flips;
    if (!f.length) return;
    const N = f.length;
    // Cumulative heads %
    let hCount = 0;
    const pts = f.map((x,i) => { if (x.r==='H') hCount++; return hCount/(i+1); });
    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let i=0;i<=4;i++){ const y = h*i/4; ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
    // Line
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#d4af37';
    const grad = ctx.createLinearGradient(0,0,0,h);
    grad.addColorStop(0, accent + 'cc');
    grad.addColorStop(1, accent + '00');
    ctx.beginPath();
    pts.forEach((p,i) => {
      const x = (i/(N-1||1))*w; const y = h - p*h;
      if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    ctx.beginPath();
    pts.forEach((p,i) => { const x = (i/(N-1||1))*w; const y = h - p*h; if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); });
    ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
    // 50% baseline
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(0,h/2); ctx.lineTo(w,h/2); ctx.stroke(); ctx.setLineDash([]);
  }
  window.addEventListener('resize', () => { if ($('.panel[data-panel="stats"].active')) drawTrend(); });

  // ---------- History ----------
  let histFilter = 'all', histSort = 'new';
  $$('.seg-btn[data-filter]').forEach(b => b.addEventListener('click', () => {
    $$('.seg-btn[data-filter]').forEach(x => x.classList.toggle('active', x === b));
    histFilter = b.dataset.filter; renderHistory();
  }));
  $('#histSort').addEventListener('change', e => { histSort = e.target.value; renderHistory(); });
  $('#histSearch').addEventListener('input', renderHistory);
  $('#clearHist').addEventListener('click', () => {
    if (!confirm('Clear all flip history?')) return;
    state.flips = []; state.longest = state.longestH = state.longestT = 0; save();
    renderHistory(); renderStats(); updateMini();
  });
  $('#exportHist').addEventListener('click', () => {
    const data = state.flips.map(x => ({ result: x.r === 'H' ? 'Heads' : 'Tails', time: new Date(x.t).toISOString() }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'aurum-history.json'; a.click();
  });

  function renderHistory() {
    const list = $('#historyList'); list.innerHTML = '';
    const q = ($('#histSearch').value||'').toLowerCase();
    let items = state.flips.slice();
    if (histSort === 'new') items.reverse();
    items = items.filter(x => {
      if (histFilter === 'heads' && x.r !== 'H') return false;
      if (histFilter === 'tails' && x.r !== 'T') return false;
      if (q) {
        const txt = (x.r === 'H' ? 'heads' : 'tails') + ' ' + new Date(x.t).toLocaleString().toLowerCase();
        if (!txt.includes(q)) return false;
      }
      return true;
    });
    if (!items.length) {
      list.innerHTML = `<div class="card glass" style="text-align:center; color:var(--fg-dim);">No flips yet. Toss a coin to begin.</div>`;
      return;
    }
    items.forEach(x => {
      const el = document.createElement('div'); el.className = 'hist-item';
      el.innerHTML = `<span class="hist-dot ${x.r === 'H' ? 'h' : 't'}"></span>
        <div><div class="hist-text">${x.r === 'H' ? 'Heads' : 'Tails'}</div></div>
        <div class="hist-time">${new Date(x.t).toLocaleString()}</div>`;
      list.appendChild(el);
    });
  }

  // ---------- Achievements ----------
  const ACHIEVEMENTS = [
    { id:'first',   t:'First Flip',      d:'Take the leap.',              ic:'🎯',  test:s=>s.total>=1 },
    { id:'ten',     t:'10 Flips',        d:'Warming up.',                 ic:'🔥',  test:s=>s.total>=10 },
    { id:'fifty',   t:'50 Flips',        d:'Getting serious.',            ic:'⚡',  test:s=>s.total>=50 },
    { id:'hund',    t:'100 Flips',       d:'Centurion.',                  ic:'💯',  test:s=>s.total>=100 },
    { id:'fivec',   t:'500 Flips',       d:'Half-thousand club.',         ic:'🏆',  test:s=>s.total>=500 },
    { id:'thou',    t:'1000 Flips',      d:'Living the flip life.',       ic:'👑',  test:s=>s.total>=1000 },
    { id:'lucky',   t:'Lucky Streak',    d:'Streak of 5 in a row.',       ic:'🍀',  test:s=>s.longest>=5 },
    { id:'hmaster', t:'Heads Master',    d:'10 heads in a row.',          ic:'🪙',  test:s=>s.longestH>=10 },
    { id:'tmaster', t:'Tails Master',    d:'10 tails in a row.',          ic:'🌀',  test:s=>s.longestT>=10 },
    { id:'legend',  t:'Coin Legend',     d:'Streak of 15.',               ic:'🌟',  test:s=>s.longest>=15 },
    { id:'ult',     t:'Ultimate Flipper',d:'Streak of 25.',               ic:'💎',  test:s=>s.longest>=25 },
  ];
  function checkAchievements() {
    const s = computeStats();
    ACHIEVEMENTS.forEach(a => {
      if (!state.achievements[a.id] && a.test(s)) {
        state.achievements[a.id] = Date.now();
        save();
        toast(a.t, a.d, a.ic);
        if (state.settings.fx) burstConfetti();
      }
    });
  }
  function renderAchievements() {
    const grid = $('#achGrid'); grid.innerHTML = '';
    ACHIEVEMENTS.forEach(a => {
      const el = document.createElement('div');
      el.className = 'ach' + (state.achievements[a.id] ? ' unlocked' : '');
      el.innerHTML = `<div class="ach-icon">${a.ic}</div>
        <div><div class="ach-title">${a.t}</div><div class="ach-desc">${a.d}</div></div>`;
      grid.appendChild(el);
    });
  }

  // ---------- Toast ----------
  function toast(title, desc, ic='✨') {
    const wrap = $('#toasts');
    const el = document.createElement('div'); el.className = 'toast';
    el.innerHTML = `<div class="toast-ic">${ic}</div><div><div class="toast-t">${title}</div><div class="toast-d">${desc||''}</div></div>`;
    wrap.appendChild(el);
    setTimeout(()=>el.remove(), 3800);
  }

  // ---------- Confetti & particles ----------
  const conf = $('#confetti'), cctx = conf.getContext('2d');
  function sizeCanvas(c) { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; c.style.width = innerWidth+'px'; c.style.height = innerHeight+'px'; }
  sizeCanvas(conf); window.addEventListener('resize', () => { sizeCanvas(conf); sizeCanvas(particles); });

  let confettiParts = [];
  function burstConfetti() {
    if (!state.settings.fx) return;
    for (let i=0;i<140;i++){
      confettiParts.push({
        x: innerWidth/2*devicePixelRatio, y: innerHeight/3*devicePixelRatio,
        vx: (Math.random()-0.5)*16, vy: -Math.random()*18-6,
        g: 0.5, life: 120, rot: Math.random()*Math.PI, vr:(Math.random()-0.5)*0.3,
        color: ['#d4af37','#7c5cff','#00d4ff','#ff5e87','#3ddc84'][Math.floor(Math.random()*5)],
        size: 6+Math.random()*6,
      });
    }
  }
  function tickConfetti() {
    cctx.clearRect(0,0,conf.width,conf.height);
    confettiParts = confettiParts.filter(p => p.life > 0);
    confettiParts.forEach(p => {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      cctx.save(); cctx.translate(p.x,p.y); cctx.rotate(p.rot);
      cctx.fillStyle = p.color; cctx.globalAlpha = Math.max(0, p.life/120);
      cctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*0.6);
      cctx.restore();
    });
    requestAnimationFrame(tickConfetti);
  }
  tickConfetti();

  // Floating background particles
  const particles = $('#particles'), pctx = particles.getContext('2d');
  sizeCanvas(particles);
  let parts = Array.from({length: 40}, () => ({
    x: Math.random()*innerWidth*devicePixelRatio,
    y: Math.random()*innerHeight*devicePixelRatio,
    r: 1+Math.random()*2.4,
    vx: (Math.random()-0.5)*0.3,
    vy: (Math.random()-0.5)*0.3,
    a: 0.2+Math.random()*0.5,
  }));
  function tickParts() {
    pctx.clearRect(0,0,particles.width,particles.height);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#d4af37';
    parts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > particles.width) p.vx*=-1;
      if (p.y < 0 || p.y > particles.height) p.vy*=-1;
      pctx.beginPath(); pctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      pctx.fillStyle = accent + Math.floor(p.a*255).toString(16).padStart(2,'0');
      pctx.fill();
    });
    requestAnimationFrame(tickParts);
  }
  if (state.settings.fx) tickParts();

  function burstParticles(color) {
    if (!state.settings.fx) return;
    for (let i=0;i<40;i++){
      confettiParts.push({
        x: innerWidth/2*devicePixelRatio, y: innerHeight/2.4*devicePixelRatio,
        vx: (Math.random()-0.5)*12, vy: (Math.random()-0.5)*12,
        g: 0.2, life: 60, rot: 0, vr:0, color, size: 4+Math.random()*4,
      });
    }
  }

  // ---------- Daily reward ----------
  function updateDaily() {
    const d = state.daily;
    const today = new Date(); today.setHours(0,0,0,0);
    const last = new Date(d.lastClaim||0); last.setHours(0,0,0,0);
    const diff = (today - last)/86400000;
    if (diff > 1) d.streak = 0;
    $('#dailyStreak').textContent = d.streak;
    $('#claimBtn').textContent = diff === 0 ? 'Claimed today' : 'Claim today';
    $('#claimBtn').disabled = diff === 0;
  }
  $('#claimBtn').addEventListener('click', () => {
    const today = new Date(); today.setHours(0,0,0,0);
    const last = new Date(state.daily.lastClaim||0); last.setHours(0,0,0,0);
    const diff = (today - last)/86400000;
    if (diff === 0) return;
    state.daily.streak = diff === 1 ? state.daily.streak + 1 : 1;
    state.daily.lastClaim = Date.now();
    save(); updateDaily();
    toast('Daily reward claimed', `Streak: ${state.daily.streak} days`, '🎁');
    burstConfetti();
  });

  // ---------- Modes ----------
  let modeActive = null;
  let modeScore = { H:0, T:0, target:0, name:'', count:0, timeLeft:0, timer:null };
  $$('.mode').forEach(m => m.addEventListener('click', () => startMode(m.dataset.mode)));
  $('#modeExit').addEventListener('click', () => exitMode());
  function startMode(mode) {
    exitMode();
    modeActive = mode;
    const titles = { bo3:'Best of 3', bo5:'Best of 5', bo7:'Best of 7', tournament:'Tournament', speed:'Speed (30s)', infinite:'Infinite', survival:'Survival', mp:'Multiplayer' };
    modeScore = { H:0, T:0, target: ({bo3:2,bo5:3,bo7:4}[mode]||0), name: titles[mode], count:0, timeLeft:30, timer:null, player:1 };
    $('#modeTitle').textContent = titles[mode];
    $('#modePanel').classList.remove('hidden');
    renderModePanel();
    if (mode === 'speed') {
      modeScore.timer = setInterval(() => {
        modeScore.timeLeft--;
        renderModePanel();
        if (modeScore.timeLeft <= 0) { clearInterval(modeScore.timer); toast('Speed mode over', `You flipped ${modeScore.count} times.`, '⏱️'); exitMode(); }
      }, 1000);
    }
    switchTab('flip');
    toast('Mode started', titles[mode], '🎮');
  }
  function exitMode() {
    if (modeScore.timer) clearInterval(modeScore.timer);
    modeActive = null; $('#modePanel').classList.add('hidden');
    switchTab('modes');
  }
  function modeOnFlip(r) {
    modeScore.count++;
    modeScore[r]++;
    if (['bo3','bo5','bo7'].includes(modeActive)) {
      renderModePanel();
      if (modeScore.H >= modeScore.target || modeScore.T >= modeScore.target) {
        const w = modeScore.H >= modeScore.target ? 'Heads' : 'Tails';
        toast(`${modeScore.name} winner`, `${w} wins!`, '🏆'); burstConfetti(); exitMode();
      }
    } else if (modeActive === 'tournament') {
      renderModePanel();
      if (modeScore.count >= 7) { toast('Tournament complete', `${modeScore.H>modeScore.T?'Heads':'Tails'} takes the crown`, '👑'); burstConfetti(); exitMode(); }
    } else if (modeActive === 'survival') {
      if (!modeScore.pick) modeScore.pick = r;
      else if (r !== modeScore.pick) { toast('Survival ended', `You survived ${modeScore.count-1} flips.`, '💀'); exitMode(); return; }
      renderModePanel();
    } else if (modeActive === 'mp') {
      renderModePanel();
      modeScore.player = modeScore.player === 1 ? 2 : 1;
    } else {
      renderModePanel();
    }
  }
  function renderModePanel() {
    const b = $('#modeBody');
    if (!modeActive) return;
    if (['bo3','bo5','bo7','tournament','infinite'].includes(modeActive)) {
      b.innerHTML = `<div>First to ${modeScore.target || '—'}.</div>
        <div class="mode-score">Heads <span>${modeScore.H}</span> · Tails <span>${modeScore.T}</span></div>`;
    } else if (modeActive === 'speed') {
      b.innerHTML = `<div>Time left: <b>${modeScore.timeLeft}s</b></div>
        <div class="mode-score">Flips <span>${modeScore.count}</span></div>`;
    } else if (modeActive === 'survival') {
      b.innerHTML = `<div>Pick: <b>${modeScore.pick || 'first flip locks your side'}</b></div>
        <div class="mode-score">Survived <span>${Math.max(0,modeScore.count-1)}</span></div>`;
    } else if (modeActive === 'mp') {
      b.innerHTML = `<div>Player <b>${modeScore.player}</b>'s turn</div>
        <div class="mode-score">P1 (Heads) <span>${modeScore.H}</span> · P2 (Tails) <span>${modeScore.T}</span></div>`;
    }
  }

  // ---------- Install / PWA ----------
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return toast('Install', 'Use your browser menu to install.', '📲');
    deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null;
  });

  // ---------- Reset ----------
  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('Reset ALL data, settings, and history?')) return;
    localStorage.removeItem(KEY); state = load(); applySettings(); renderCoinGrid(); setSkin(state.skin);
    renderStats(); renderHistory(); renderAchievements(); updateMini(); updateDaily();
    toast('Reset complete', 'Fresh start.', '♻️');
  });

  // ---------- Keyboard ----------
  document.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.code === 'Space') { e.preventDefault(); flip(); }
    else if (e.key.toLowerCase() === 'l') $('#luckyBtn').click();
    else if (e.key.toLowerCase() === 't') $('#themeToggle').click();
    else if (['1','2','3','4','5','6'].includes(e.key)) {
      const tabs = ['flip','stats','history','achievements','modes','settings'];
      switchTab(tabs[+e.key-1]);
    }
  });

  // ---------- Init ----------
  applySettings();
  renderCoinGrid();
  setSkin(state.skin);
  $('#decisionMode').value = state.decision;
  $('#customA').value = state.customDecision.a; $('#customB').value = state.customDecision.b;
  if (state.decision === 'custom') { $('#customA').hidden = false; $('#customB').hidden = false; }
  updateMini();
  updateDaily();
  renderStats();
})();

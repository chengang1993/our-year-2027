/*
 * 一页 · 一年 — 新岁焰火
 * 北京时间最后五秒：全屏粒子倒数。零点到了，同一标签页进入本地化的《鲸过零点》，
 * 那里由 WebGL 2 呈现第 17 秒的名字和片尾的期许。相册的封面继续是《一格格》。
 * 日期只用绝对时间戳；不把整台设备时钟改成“北京时间”，只换算这一刻的绝对时刻。
 */
(function () {
  'use strict';
  if (window.OurYearNewYear) return;
  const STORY = window.OUR_YEAR || {};
  const $ = (id) => document.getElementById(id);
  const phase = $('newYearPhase'), canvas = $('newYearParticles');
  const countLayer = $('newYearCountLayer'), countDigits = $('newYearCount'), ring = $('newYearRing');
  const label = $('newYearLabel'), tip = $('newYearTip'), mode = $('newYearMode'), live = $('newYearCountAria');
  const goBtn = $('newYearGo'), exitBtn = $('newYearExit'), controls = $('newYearControls');
  if (!phase || !canvas || !countLayer || !countDigits || !ring || !label || !tip || !mode || !live || !goBtn || !exitBtn) return;

  const parsedTarget = Date.parse(STORY.targetIso);
  const target = Number.isFinite(parsedTarget) ? parsedTarget : Date.UTC(STORY.nextYear || 2027, 0, 1) - 8 * 3600000;
  const cue = Object.assign({ name: '小刚与小圆', hope: '平安喜乐，年年有你我' }, STORY.newYear || {});
  const COUNTDOWN = 5000, GRACE = 90000;
  const reducedQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const rand = (a, b) => a + Math.random() * (b - a);
  const ctx = canvas.getContext('2d');

  let open = false, kind = 'idle', realRun = false, realDone = false, pendingLaunch = false, gateEntry = false;
  let countStart = 0, countEnd = 0, countShown = -1, raf = 0, lastTs = 0, opener = null;
  let W = 1, H = 1, DPR = 1, stars = [], dust = [], sparks = [], petals = [], sprites = null;
  let currentUrl = '';

  function isBookOpen() { return !!document.documentElement.dataset.ourYearReady || !document.getElementById('inviteGate'); }
  function setStatus(message) { if (tip.textContent !== message) tip.textContent = message; }

  /* ---------- Fullscreen particle canvas (Canvas 2D, entirely local) ---------- */
  function makeSprite(inner, mid, outer) {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'); if (!g) return null;
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(.17, inner); grad.addColorStop(.39, mid); grad.addColorStop(.7, outer); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 32, 32); return c;
  }
  function prepareSprites() {
    if (sprites || !ctx) return;
    sprites = {
      gold: makeSprite('rgba(255,245,218,.99)', 'rgba(255,207,139,.62)', 'rgba(235,144,92,.055)'),
      rose: makeSprite('rgba(255,237,225,.99)', 'rgba(255,170,168,.56)', 'rgba(233,115,143,.045)'),
      moon: makeSprite('rgba(252,243,255,.96)', 'rgba(205,207,255,.52)', 'rgba(160,174,255,.035)')
    };
  }
  function fitCanvas() {
    W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    if (ctx) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = reducedQuery.matches ? 34 : Math.round(clamp(W * H / 11500, 62, 215));
    stars = Array.from({ length: count }, () => ({ x: Math.random() * W, y: Math.random() * H, r: rand(.45, 1.45), a: rand(.23, .84), ph: rand(0, Math.PI * 2), speed: rand(.8, 2.6), kind: Math.random() < .57 ? 'gold' : 'moon' }));
  }
  function seedDust(n) {
    if (reducedQuery.matches) return;
    for (let i = 0; i < n && dust.length < 170; i++) dust.push({ x: rand(0, W), y: rand(0, H), vx: rand(-10, 10), vy: rand(-44, -10), r: rand(2.5, 8.5), a: rand(.25, .76), ph: rand(0, Math.PI * 2), kind: Math.random() < .66 ? 'gold' : 'rose', stretch: rand(.8, 1.7), rot: rand(-.45, .45) });
  }
  function radius() { return Math.min(W, H) * .251; }
  function emitRing(count, strength) {
    if (reducedQuery.matches) return;
    const cx = W / 2, cy = H / 2, r = radius();
    for (let i = 0; i < count; i++) {
      const theta = rand(0, Math.PI * 2), turn = rand(-.2, .2), speed = rand(38, 170) * strength;
      const p = { x: cx + Math.cos(theta) * r, y: cy + Math.sin(theta) * r, vx: Math.cos(theta + turn) * speed + Math.cos(theta) * 35, vy: Math.sin(theta + turn) * speed * .83 + Math.sin(theta) * 30 - rand(4, 31), life: rand(1.1, 2.9), max: 2.9, r: rand(3, 8), rot: rand(0, Math.PI * 2), vr: rand(-6, 6), ph: rand(0, Math.PI * 2), a: rand(.55, 1), kind: Math.random() < .58 ? 'gold' : 'rose' };
      sparks.push(p); if (i % 3 === 0) petals.push(Object.assign({}, p, { r: rand(3.1, 6.5), life: rand(1.7, 3.5), max: 3.5 }));
    }
    while (sparks.length > 850) sparks.shift(); while (petals.length > 200) petals.shift();
  }
  function updateParticles(dt) {
    if (reducedQuery.matches) return;
    const s = Math.min(.05, dt), cx = W / 2, cy = H / 2, r = radius(), t = performance.now();
    for (const p of dust) {
      p.x += (p.vx + Math.sin(p.y * .008 + t * .001) * 8) * s; p.y += p.vy * s;
      if (p.y < -18) { p.y = H + 12; p.x = rand(0, W); }
      if (p.x > W + 20) p.x = -18; else if (p.x < -20) p.x = W + 18;
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]; p.life -= s; if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.x += p.vx * s; p.y += p.vy * s; const damp = Math.exp(-.52 * s); p.vx *= damp; p.vy = p.vy * damp + 34 * s;
    }
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i]; p.life -= s; if (p.life <= 0) { petals.splice(i, 1); continue; }
      p.x += p.vx * s + Math.sin(p.life * 3.3 + p.ph) * 15 * s; p.y += p.vy * s; p.vy += 52 * s; p.vx *= Math.exp(-.16 * s); p.rot += p.vr * s;
    }
    if (Math.random() < .45) {
      const a = rand(0, Math.PI * 2);
      sparks.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, vx: Math.cos(a) * rand(7, 23) + rand(-8, 8), vy: Math.sin(a) * rand(7, 19) - rand(8, 27), life: rand(.9, 2.1), max: 2.1, r: rand(2.5, 6.5), rot: 0, vr: 0, ph: rand(0, Math.PI * 2), a: rand(.45, .9), kind: Math.random() < .7 ? 'gold' : 'rose' });
    }
  }
  function drawParticles(now) {
    if (!ctx || !sprites) return;
    ctx.clearRect(0, 0, W, H); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const s of stars) {
      ctx.globalAlpha = s.a * (.4 + .6 * Math.pow(Math.sin(s.ph + now * .001 * s.speed), 2)); const r = s.r * 4.2;
      if (sprites[s.kind]) ctx.drawImage(sprites[s.kind], s.x - r, s.y - r, r * 2, r * 2);
    }
    for (const p of dust) { ctx.globalAlpha = p.a * (.6 + .4 * Math.sin(p.ph + now * .0012 * p.stretch)); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.drawImage(sprites[p.kind], -p.r * p.stretch, -p.r, p.r * p.stretch * 2, p.r * 2); ctx.restore(); }
    for (const p of sparks) {
      ctx.globalAlpha = clamp(p.a * Math.pow(clamp(p.life / p.max, 0, 1), .63) * (.72 + .28 * Math.sin(p.life * 19 + p.ph)), 0, 1);
      const r = p.r * .98; ctx.drawImage(sprites[p.kind], p.x - r, p.y - r, r * 2, r * 2);
    }
    for (const p of petals) {
      const t = 1 - clamp(p.life / p.max, 0, 1); ctx.globalAlpha = Math.sin(Math.PI * clamp(t * 1.03, 0, 1)) * p.a * .68;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .35 + .55 * Math.abs(Math.sin(t * 8 + p.ph))); ctx.fillStyle = p.kind === 'gold' ? '#ffd59c' : '#ffc0c7'; ctx.beginPath(); ctx.ellipse(0, 0, p.r * .7, p.r * .49, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }

  /* ---------- Overlay and countdown state ---------- */
  function syncRing(now) {
    if (!ring || !countStart) return;
    const total = Math.max(1, countEnd - countStart);
    ring.style.setProperty('--sweep', (clamp(countEnd - now, 0, total) / total * 100).toFixed(2));
  }
  function showNumber(n) {
    if (n === countShown) return;
    countShown = n; countDigits.textContent = String(n);
    live.textContent = '新年倒计时，还剩 ' + n + ' 秒';
    countLayer.classList.remove('is-pop'); if (countLayer.offsetWidth) countLayer.classList.add('is-pop');
    emitRing(74, 1 + (5 - Math.min(5, Math.max(1, n))) * .045); seedDust(9);
    document.documentElement.dataset.newYearCount = String(n);
  }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; lastTs = 0; }
  function resetVisuals() {
    stopLoop(); kind = 'idle'; realRun = false; gateEntry = false; countStart = 0; countEnd = 0; countShown = -1; pendingLaunch = false;
    canvas.hidden = true; dust = []; sparks = []; petals = []; ring.style.setProperty('--sweep', '100');
    phase.dataset.stage = 'idle'; phase.classList.remove('is-leaving'); goBtn.hidden = true;
    delete document.documentElement.dataset.newYearCount; delete document.documentElement.dataset.newYearTarget;
  }
  function showOverlay() {
    if (open) return;
    opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    document.dispatchEvent(new CustomEvent('ouryear:newyear-open'));
    resetVisuals(); phase.hidden = false; phase.removeAttribute('aria-hidden'); phase.classList.add('is-open'); open = true;
    document.documentElement.classList.add('newyear-open');
    [$('book'), $('siteHead'), $('rail'), $('readProgress'), document.querySelector('.skip-link')].forEach((el) => { if (el) el.inert = true; });
    const invite = $('inviteGate');
    if (invite) { invite.inert = true; invite.setAttribute('aria-hidden', 'true'); }
    phase.focus({ preventScroll: true });
  }
  function hideOverlay() {
    if (!open || kind === 'launching') return;
    const beforeMidnight = Date.now() < target;
    resetVisuals(); open = false; phase.classList.remove('is-open'); phase.hidden = true; phase.setAttribute('aria-hidden', 'true');
    if (beforeMidnight) realDone = false;
    document.documentElement.classList.remove('newyear-open');
    [$('book'), $('siteHead'), $('rail'), $('readProgress'), document.querySelector('.skip-link')].forEach((el) => { if (el) el.inert = false; });
    const invite = $('inviteGate');
    if (invite) { invite.inert = false; invite.removeAttribute('aria-hidden'); }
    live.textContent = '';
    const back = opener && opener.isConnected && !opener.closest('[inert]') ? opener : $('previewBtn');
    if (back && typeof back.focus === 'function') back.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('ouryear:newyear-close'));
  }

  /* ---------- At 00:00:00: same-tab hand-off to standalone whale-2027 ---------- */
  function showUrl(real) {
    const url = new URL('assets/whale/whale-2027.html', location.href);
    url.searchParams.set('autoplay', '1');
    if (real) url.searchParams.set('from', 'midnight');
    else url.searchParams.set('from', gateEntry ? 'gate' : 'preview');
    return url.href;
  }
  function leaveForShow(real) {
    const url = showUrl(real); currentUrl = url;
    // Keep the original music/album URL intact; a refresh returns to the gate.
    // Session flag is only a front-end convenience for the return link, never a secret.
    try {
      if (gateEntry) { sessionStorage.removeItem('ourYearReturnFinale'); sessionStorage.setItem('ourYearReturnFromShow', '1'); }
      else sessionStorage.setItem('ourYearReturnFinale', '1');
      if (real) sessionStorage.setItem('ourYearNewYearSeenAt', String(Date.now()));
    } catch (e) {}
    document.documentElement.dataset.newYearTarget = url;
    kind = 'launching'; phase.dataset.stage = 'launching'; mode.textContent = '新岁焰火 · 即将开演';
    label.textContent = '2027，新年快乐。'; setStatus('正在点亮灯城，带你去《鲸过零点》…');
    goBtn.textContent = '点这里去放烟花'; goBtn.hidden = true;
    try { location.assign(url); } catch (e) { showLaunchFallback(); }
  }
  function showLaunchFallback() {
    if (kind !== 'launching') return;
    phase.dataset.stage = 'error'; mode.textContent = '新岁焰火 · 等待出发';
    label.textContent = '新岁焰火，已经准备好了。';
    setStatus('浏览器拦住了自动跳转，点一下“点这里去放烟花”就能看到《鲸过零点》。'); goBtn.hidden = false;
  }
  function launchShow(real) {
    if (kind === 'launching') return;
    if (document.hidden) { pendingLaunch = true; return; }
    document.documentElement.dataset.newYearTarget = showUrl(real);
    leaveForShow(real);
  }
  function beginCountdown(real, fromGate) {
    if (!fromGate && !isBookOpen()) return;
    if (!open) showOverlay();
    stopLoop();
    kind = 'countdown'; realRun = !!real; gateEntry = !!fromGate; realDone = realDone || real; pendingLaunch = false;
    const now = Date.now();
    countStart = now; countEnd = real ? target : now + COUNTDOWN; countShown = -1;
    phase.dataset.stage = 'countdown'; phase.classList.remove('is-leaving'); goBtn.hidden = true;
    goBtn.textContent = '点这里去放烟花';
    mode.textContent = real ? '新岁将至 · 零点倒数' : (gateEntry ? '新岁焰火 · 马上开始' : '新岁焰火 · 预览');
    label.textContent = real ? '一年，就走到这里了。' : (gateEntry ? '小圆，一起看一场新岁焰火。' : '先看一场，属于我们的新岁焰火。');
    setStatus(real ? '最后 5 秒，一起等零点。' : '五秒后，一起看我们的新岁焰火。');
    canvas.hidden = false; prepareSprites(); fitCanvas(); dust = []; sparks = []; petals = []; seedDust(125);
    showNumber(Math.max(1, Math.min(5, Math.ceil((countEnd - now) / 1000)))); syncRing(now); updateParticles(16.67); drawParticles(performance.now());
    lastTs = 0; raf = requestAnimationFrame(countFrame);
  }
  function countFrame(ts) {
    raf = 0;
    if (!open || kind !== 'countdown') return;
    const now = Date.now(), dt = lastTs ? Math.min(80, ts - lastTs) : 16.67; lastTs = ts;
    if (now >= countEnd) { launchShow(realRun); return; }
    showNumber(Math.max(1, Math.min(5, Math.ceil((countEnd - now) / 1000))));
    updateParticles(dt); drawParticles(ts); syncRing(now);
    if (Date.now() >= countEnd) { launchShow(realRun); return; }
    raf = requestAnimationFrame(countFrame);
  }

  function pollMidnight() {
    if (document.hidden || realDone || kind === 'launching') return;
    // Only poll the midnight trigger after the visitor has entered the book.
    if (!isBookOpen() || document.querySelector('#inviteGate')) return;
    const left = target - Date.now();
    if (left > 5000) { if (realDone) realDone = false; return; }
    if (left > 0) { if (!realDone) beginCountdown(true); return; }
    if (left >= -GRACE) { realDone = true; launchShow(true); }
  }
  function preview() {
    if (!isBookOpen() || document.hidden || open || kind === 'launching') return;
    if (document.querySelector('#inviteGate') || document.querySelector('#cinema:not([hidden]), #lightbox:not([hidden])')) return;
    beginCountdown(false);
  }
  // 从暗号卡输入“小圆”后调用：不依赖相册已解锁，直接开始完整五秒粒子倒数，
  // 结束后沿用同一标签页自动进入《鲸过零点》。返回 true 表示倒数确实开始了。
  function startFromGate() {
    if (open || kind === 'launching' || !document.getElementById('inviteGate')) return false;
    beginCountdown(false, true);
    return kind === 'countdown';
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#previewBtn');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); preview();
  }, true);
  document.addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape' && kind !== 'launching') { e.preventDefault(); e.stopImmediatePropagation(); hideOverlay(); }
  }, true);
  exitBtn.addEventListener('click', hideOverlay);
  goBtn.addEventListener('click', () => { if (kind === 'launching') { location.assign(currentUrl || showUrl(realRun)); } });
  // Catch a browser navigation rejection even in browsers without a useful throw.
  window.addEventListener('pageshow', (e) => { if (e.persisted && kind === 'launching') showLaunchFallback(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (kind === 'countdown') { stopLoop(); if (realRun) realDone = false; }
    } else {
      if (open && kind === 'launching') { leaveForShow(realRun); return; }
      if (open && kind === 'countdown') { if (Date.now() >= countEnd) launchShow(realRun); else { lastTs = 0; raf = requestAnimationFrame(countFrame); } }
      pollMidnight();
    }
  });
  window.addEventListener('pagehide', () => { stopLoop(); });
  window.addEventListener('resize', () => { if (open && kind === 'countdown') { fitCanvas(); drawParticles(performance.now()); } });
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    // Back-forward cache restores a countdown that was already over; don't immediately bounce away again.
    if (kind === 'launching') { stopLoop(); kind = 'idle'; phase.dataset.stage = 'idle'; }
  });

  // Back from the fireworks page: put the book at its finale so the return feels connected.
  try {
    if (sessionStorage.getItem('ourYearReturnFinale') === '1') {
      sessionStorage.removeItem('ourYearReturnFinale');
      let attempts = 0;
      const returnTimer = setInterval(() => {
        if (!isBookOpen() || !open) { if (++attempts < 110) return; clearInterval(returnTimer); sessionStorage.setItem('ourYearReturnFinale', '1'); return; }
        const end = $('finale');
        if (end) { try { end.scrollIntoView({ behavior: 'instant', block: 'start' }); } catch (e) { window.scrollTo(0, end.offsetTop); } }
        clearInterval(returnTimer);
      }, 100);
    }
  } catch (e) {}
  label.textContent = cue.name + '的新年焰火';
  setInterval(pollMidnight, 80); pollMidnight();
  function consumeReturnFromShow() {
    try {
      if (sessionStorage.getItem('ourYearReturnFromShow') === '1') { sessionStorage.removeItem('ourYearReturnFromShow'); return true; }
    } catch (e) {}
    return false;
  }
  window.OurYearNewYear = {
    preview,
    startFromGate,
    consumeReturnFromShow,
    replay: () => preview(),
    claimsMidnight: () => true,
    getState: () => ({ open, kind, realRun, realDone, countShown, target, countStart, countEnd, name: cue.name, hope: cue.hope, stage: phase.dataset.stage })
  };
})();

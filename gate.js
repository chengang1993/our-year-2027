/*
 * 一页 · 一年 — 入场暗号（前端体验门槛）
 * ------------------------------------------------------------
 * 答对后才会加载 app.js、渲染纪念册。
 * 注意：这是静态 GitHub Pages 上的“猜暗号”体验，不是加密或真正的访问控制；
 * 页面源码、照片、文字和音频仍在公开仓库中。请勿把它当作隐私保护措施。
 */
(function () {
  'use strict';

  const gate = document.getElementById('inviteGate');
  const form = document.getElementById('gateForm');
  const card = document.getElementById('gateCard');
  const input = document.getElementById('gateAnswer');
  const submit = document.getElementById('gateSubmit');
  const submitText = document.getElementById('gateSubmitText');
  const feedback = document.getElementById('gateFeedback');
  if (!gate || !form || !card || !input || !submit) return;

  // 用户指定：输入“池故”才能进入（页面里其他署名仍用小刚）。
  const PASSPHRASE = '池故';
  let busy = false;
  let appPromise = null;
  let feedbackTimer = 0;

  function normalize(value) {
    return String(value == null ? '' : value).normalize('NFC').trim();
  }

  function setFeedback(message, state) {
    window.clearTimeout(feedbackTimer);
    feedback.textContent = message || '';
    feedback.classList.remove('is-error', 'is-ok');
    if (state === 'error') feedback.classList.add('is-error');
    if (state === 'ok') feedback.classList.add('is-ok');
  }

  function shake() {
    card.classList.remove('is-wrong');
    void card.offsetWidth;
    card.classList.add('is-wrong');
    window.setTimeout(() => card.classList.remove('is-wrong'), 440);
  }

  function startMusic() {
    // Must be called synchronously inside the submit gesture so mobile Safari/Chrome allow playback.
    if (window.OurYearMusic && typeof window.OurYearMusic.start === 'function') {
      try { window.OurYearMusic.start({ restart: true }); } catch (err) { /* The keepsake still opens without audio. */ }
    }
  }

  function loadApp() {
    if (document.documentElement.dataset.ourYearReady === 'true') return Promise.resolve();
    if (appPromise) return appPromise;
    appPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'app.js';
      script.async = true;
      script.onload = () => {
        document.documentElement.dataset.ourYearReady = 'true';
        resolve();
      };
      script.onerror = () => {
        appPromise = null;
        script.remove();
        reject(new Error('Unable to load app.js'));
      };
      document.body.appendChild(script);
    });
    return appPromise;
  }

  async function enter() {
    if (busy) return;
    const answer = normalize(input.value);

    if (!answer) {
      setFeedback('先写下答案，再翻开这一年。', 'error');
      shake();
      input.focus({ preventScroll: true });
      return;
    }

    if (answer !== PASSPHRASE) {
      setFeedback('这个暗号好像不对，再想一想～', 'error');
      shake();
      input.focus({ preventScroll: true });
      input.select();
      return;
    }

    busy = true;
    input.readOnly = true;
    submit.disabled = true;
    gate.setAttribute('aria-busy', 'true');
    setFeedback('答对了，正在为你翻开这一年的故事…', 'ok');
    submitText.textContent = '欢迎宝贝';
    card.classList.remove('is-wrong');

    // Start the supplied song now: this submit is the user gesture browsers require for audio.
    startMusic();

    try {
      await loadApp();
    } catch (err) {
      busy = false;
      input.readOnly = false;
      submit.disabled = false;
      gate.removeAttribute('aria-busy');
      setFeedback('纪念册没能加载出来，请检查网络后再试一次。', 'error');
      submitText.textContent = '再试一次';
      if (window.OurYearMusic && typeof window.OurYearMusic.pause === 'function') {
        try { window.OurYearMusic.pause(); } catch (e) {}
      }
      input.focus({ preventScroll: true });
      return;
    }

    // app.js is initialized and measured while content is still hidden by visibility;
    // now reveal the book underneath the fading invitation.
    document.documentElement.classList.remove('gate-locked');
    if ('scrollRestoration' in history) {
      try { history.scrollRestoration = 'manual'; } catch (e) {}
    }
    window.scrollTo(0, 0);
    gate.classList.add('is-leaving');
    gate.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => { if (gate.parentNode) gate.parentNode.removeChild(gate); }, 850);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    enter();
  });

  input.addEventListener('input', () => {
    if (busy) return;
    if (feedback.classList.contains('is-error')) setFeedback('');
    card.classList.remove('is-wrong');
  });

  // Keep keyboard focus inside the invitation until the answer is right.
  gate.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || busy) return;
    const focusables = [input, submit].filter((el) => !el.disabled && el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === card)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Focus the invitation surface itself so mobile browsers don't immediately show the keyboard.
  requestAnimationFrame(() => {
    if (document.documentElement.classList.contains('gate-locked')) card.focus({ preventScroll: true });
  });
})();

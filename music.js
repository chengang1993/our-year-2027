/*
 * 一页 · 一年 — 背景音乐
 * 使用本机提供的《一格格》录音（assets/music/yigege.m4a），原文件字节不改动。
 * 正确的入场暗号本身是一次用户点击，解锁时尝试自动淡入播放；
 * 若浏览器/系统阻止自动播放，点顶部“音乐”按钮即可继续。
 */
(function () {
  'use strict';

  const btn = document.getElementById('musicBtn');
  const cover = document.getElementById('cover');
  const audio = document.getElementById('bgm');
  if (!btn || !cover || !audio) return;

  const DEFAULT_VOLUME = 0.62;
  let fadeFrame = 0;
  let failing = false;

  audio.loop = true;
  audio.volume = DEFAULT_VOLUME;

  function isPlaying() {
    return !audio.paused && !audio.ended;
  }

  function stopFade() {
    if (fadeFrame) {
      cancelAnimationFrame(fadeFrame);
      fadeFrame = 0;
    }
  }

  function fadeTo(target, duration, onDone) {
    stopFade();
    const from = audio.volume;
    const to = Math.max(0, Math.min(1, target));
    if (duration <= 0) {
      audio.volume = to;
      if (onDone) onDone();
      return;
    }
    const started = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = t * t * (3 - 2 * t);
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));
      if (t < 1) {
        fadeFrame = requestAnimationFrame(step);
      } else {
        fadeFrame = 0;
        if (onDone) onDone();
      }
    };
    fadeFrame = requestAnimationFrame(step);
  }

  function setUi() {
    const on = isPlaying();
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? '暂停背景音乐《一格格》' : '播放背景音乐《一格格》');
    btn.title = failing ? '背景音乐加载失败' : (on ? '《一格格》· 轻触暂停' : '《一格格》· 点击播放');
    btn.disabled = failing;
    const label = btn.querySelector('.pill-btn__text');
    if (label) label.textContent = on ? '暂停' : '音乐';
    cover.classList.toggle('is-playing', on);
  }

  async function start(options) {
    if (failing) return false;
    const restart = !!(options && options.restart);
    try {
      if (restart) {
        try { audio.currentTime = 0; } catch (err) {}
        audio.volume = 0.025;
      }
      if (audio.paused || audio.ended) {
        if (!restart) audio.volume = Math.min(audio.volume > 0.04 ? audio.volume : 0.025, DEFAULT_VOLUME);
        const playback = audio.play();
        if (playback && typeof playback.then === 'function') await playback;
        fadeTo(DEFAULT_VOLUME, restart ? 950 : 280);
      } else {
        fadeTo(DEFAULT_VOLUME, 280);
      }
      setUi();
      return true;
    } catch (err) {
      // Autoplay rejection is non-fatal: the visitor can tap the music button.
      setUi();
      return false;
    }
  }

  function pause() {
    if (audio.paused) return;
    stopFade();
    audio.pause();
    audio.volume = DEFAULT_VOLUME;
    setUi();
  }

  function toggle() {
    if (isPlaying()) pause();
    else start();
  }

  btn.addEventListener('click', toggle);
  audio.addEventListener('play', setUi);
  audio.addEventListener('playing', () => { failing = false; setUi(); });
  audio.addEventListener('pause', setUi);
  audio.addEventListener('ended', setUi);
  audio.addEventListener('error', () => {
    failing = true;
    stopFade();
    setUi();
  });
  // app.js inserts the cover content only after the passphrase is accepted.
  if ('MutationObserver' in window) new MutationObserver(setUi).observe(cover, { childList: true });
  setUi();

  window.OurYearMusic = {
    start,
    pause,
    toggle,
    isPlaying,
    element: audio
  };
})();

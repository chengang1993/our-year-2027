/*
 * 一页 · 一年  /  Our Year in Pages
 * Vanilla JS. No build step, no network requests, no analytics.
 * Content lives in story.js; this file only turns it into a reading experience.
 */
(function () {
  'use strict';

  const STORY = window.OUR_YEAR;
  if (!STORY) return;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const TAU = Math.PI * 2;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const pad2 = (n) => String(n).padStart(2, '0');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDemo = STORY.demo === true;
  const demoEdition = STORY.demoEdition || 'demo';

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function escAttr(value) { return esc(value).replace(/\n/g, ' '); }
  const couple = Object.assign({ to: '宝贝', from: '小刚', name: '小圆', pet: '宝贝' }, STORY.couple || {});
  // `{name}` → 小圆, `{pet}` → 宝贝, `{from}` → 小刚. Only these three authored tokens are interpolated.
  function personalize(value) {
    return String(value == null ? '' : value)
      .replace(/\{name\}/g, couple.name).replace(/\{pet\}/g, couple.pet || '宝').replace(/\{from\}/g, couple.from);
  }
  const text = (value) => highlighted(personalize(value), '', 'x');

  const ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>',
    heartOutline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.2c-5.4-3.3-8.7-6.3-8.7-10.1 0-2.6 2-4.7 4.5-4.7 1.9 0 3.3 1.1 4.2 2.7.9-1.6 2.3-2.7 4.2-2.7 2.5 0 4.5 2.1 4.5 4.7 0 3.8-3.3 6.8-8.7 10.1z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.2c-5.4-3.3-8.7-6.3-8.7-10.1 0-2.6 2-4.7 4.5-4.7 1.9 0 3.3 1.1 4.2 2.7.9-1.6 2.3-2.7 4.2-2.7 2.5 0 4.5 2.1 4.5 4.7 0 3.8-3.3 6.8-8.7 10.1z"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 2.5l2.1 6.8 6.9 2.2-6.9 2.1-2.1 6.9-2.2-6.9L2 11.5l6.8-2.2zM19 15l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 10A7.7 7.7 0 1112 19.8a7.7 7.7 0 01-6.3-3.3M4.5 4.9V10H9.6"/></svg>',
    flower: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.4 7.6L22 13l-7.6 2.4L12 23l-2.4-7.6L2 13l7.6-2.4z"/></svg>'
  };

  const storyEl = $('#story');
  const chapters = (STORY.chapters || []).slice().sort((a, b) => a.month - b.month).map((c, i) => ({
    id: c.id || ('month-' + c.month), month: c.month || i + 1, monthEn: c.monthEn || '', season: c.season || '',
    tone: c.tone || 'honey', layout: c.layout || 'editorial', dateLabel: c.dateLabel || '', dateNote: c.dateNote || '',
    kicker: c.kicker || '', titleLines: c.titleLines || [{ text: c.title || '' }], body: c.body || [], pullquote: c.pullquote || '',
    tint: c.tint || '', visualLayout: c.visualLayout || '',
    detail: c.detail || '', photos: (c.photos || []).map((p) => ({
      src: p.src || '', alt: p.alt || p.caption || '我们的照片', caption: p.caption || '', reelLine: p.reelLine || p.caption || '',
      reelNote: p.reelNote || c.pullquote || '', reelDate: p.reelDate || '', fit: p.fit || 'cover', ratio: Number(p.ratio) > 0 ? Number(p.ratio) : (p.width && p.height ? p.width / p.height : null)
    }))
  }));
  const darkTones = { summer: true, ember: true };

  function highlighted(text, needle, cls) {
    const raw = personalize(text);
    if (!needle) return esc(raw);
    const at = String(raw).indexOf(needle);
    if (at < 0) return esc(text);
    return esc(raw.slice(0, at)) + '<em class="' + cls + '">' + esc(needle) + '</em>' + esc(raw.slice(at + needle.length));
  }

  /* ======================================================================
     RENDER · cover / overture / chapters / word cloud / letter / finale
     ====================================================================== */
  function renderCover() {
    const c = STORY.cover;
    const frames = ['front', 'back', 'small'];
    const photos = (c.photos || []).slice(0, 3);
    const framesHTML = photos.map((p, i) => {
      const kind = photos.length === 1 ? 'front' : frames[i];
      return '<figure class="frame frame--' + kind + '">' +
        '<span class="frame__mat"' + (p.ratio ? ' style="aspect-ratio:' + Number(p.ratio) + '"' : '') + '><img src="' + escAttr(p.src) + '" alt="' + escAttr(p.alt || p.caption || '') + '" decoding="async" draggable="false"></span>' +
        '<figcaption>' + text(p.caption || '') + '</figcaption></figure>';
    }).join('');
    const edition = c.edition || ((STORY.year || '') + ' — ' + (STORY.nextYear || ''));
    const stampText = '一页一年 · 我们的故事 · ' + STORY.year + ' — ' + STORY.nextYear + ' · WITH LOVE · ';
    const coverTitle = (c.titleLines || []).map((line) => '<span class="t-line">' + highlighted(line.text, line.highlight, 't-em') + '</span>').join('');
    $('#coverInner').innerHTML =
      '<div class="cover__ghost" aria-hidden="true">' + esc(STORY.year) + '</div>' +
      '<div class="cover__stars" aria-hidden="true"></div>' +
      '<div class="cover__inner">' +
        '<div class="cover__mast"><span>A YEAR, KEPT IN PAGES</span><span>FOR ' + esc(couple.to) + ' · ' + esc(STORY.year) + '</span></div>' +
        '<div class="cover__layout">' +
          '<div class="cover__copy">' +
            '<p class="cover__edition"><i></i>' + esc(edition) + '</p>' +
            '<h1 class="cover__title" id="coverTitle">' + coverTitle + '</h1>' +
            '<div class="cover__rule" aria-hidden="true">' + ICON.heartOutline + '</div>' +
            '<p class="cover__subtitle">' + text(c.subtitle || '') + '</p>' +
            '<div class="cover__actions">' +
              '<a class="btn-primary" href="#overture"><span>' + esc(c.cta || '翻开这一年') + '</span>' + ICON.arrow + '</a>' +
              '<span class="cover__note"><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' + esc(c.musicNote || '') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="cover__gallery" role="group" aria-label="我们的年度照片">' +
            '<span class="cover__halo" aria-hidden="true"></span><span class="cover__orbit" aria-hidden="true"></span>' +
            framesHTML +
            '<span class="cover__sticker" aria-hidden="true">' + text(c.sticker || '把平凡的日子，过成诗。') + '</span>' +
            '<span class="cover__stamp" aria-hidden="true">' +
              '<svg viewBox="0 0 120 120">' +
                '<defs><path id="stampCircle" d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0"/></defs>' +
                '<g class="stamp__ring"><text><textPath href="#stampCircle" startOffset="0">' + esc(stampText) + '</textPath></text></g>' +
                '<circle cx="60" cy="60" r="24" fill="none" stroke="currentColor" stroke-width=".8" opacity=".5"/>' +
                '<g class="stamp__heart" transform="translate(60 58) scale(1.7)"><path d="M0 6c-6-3.3-8.4-5.9-8.4-8.7 0-1.9 1.4-3.5 3.3-3.5 1.4 0 2.5.7 3.1 1.9l1.7 2.6 1.7-2.6C2.4-5.5 3.5-6.2 4.9-6.2c1.9 0 3.3 1.6 3.3 3.5C8.2 0 6 2.7 0 6z" transform="rotate(0)"/></g>' +
              '</svg>' +
            '</span>' +
            '<span class="cover__scribble" aria-hidden="true"><svg viewBox="0 0 80 68" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 48c13-22 29-29 40-20 9 8-2 18-9 12-12-11 17-34 37-15"/><path d="M64 11l11 13-16 5"/></svg></span>' +
          '</div>' +
        '</div>' +
        '<div class="cover__foot">' +
          '<span>EST. IN OUR LITTLE MOMENTS</span>' +
          '<a class="scroll-cue" href="#overture"><span>' + esc(c.scrollHint || '向下翻开') + '</span><i class="scroll-cue__line"></i></a>' +
          '<span>FOR ' + esc(couple.to) + '</span>' +
        '</div>' +
      '</div>';
  }

  function renderOverture() {
    const o = STORY.overture;
    const lines = (o.lines || []).map((line, i) =>
      '<span class="overture__line" style="--delay:' + (0.13 + i * 0.16).toFixed(2) + 's">' + highlighted(line, o.highlight, 'ink-mark') + '</span>'
    ).join('');
    $('#overture').innerHTML =
      '<div class="overture__inner">' +
        '<div class="overture__mark reveal" aria-hidden="true">' + esc(o.chapterNo || '序') + '</div>' +
        '<p class="overture__overline reveal">' + text(o.overline || '') + '</p>' +
        '<h2 class="sr-only" id="overtureHeading">序 · 写给' + esc(couple.pet) + '的年度情书</h2>' +
        '<p class="overture__lines">' + lines + '</p>' +
        '<div class="overture__ornament reveal" aria-hidden="true"><i></i>' + ICON.heartOutline + '<i></i></div>' +
        '<p class="overture__foot reveal">' + text(o.foot || '') + '</p>' +
        (o.keepsake ? '<div class="overture__keepsake reveal"><div class="keepsake__count"><span class="keepsake__since">SINCE ' + esc(o.keepsake.since) + '</span><span class="keepsake__label">' + text(o.keepsake.label) + '</span><strong class="keepsake__number"><b data-together-days id="togetherDays">' + esc(o.keepsake.days) + '</b><small>天</small></strong></div><div class="keepsake__note"><strong>' + text(o.keepsake.title) + '</strong><span>' + text(o.keepsake.line) + '</span></div></div>' : '') +
      '</div>';
  }

  function galleryMarkup(ch, chIndex) {
    const photos = ch.photos;
    if (!photos.length) {
      return '<div class="gallery gallery--empty"><div class="gallery__ambient" aria-hidden="true"></div>' +
        '<div class="gallery__blank" role="img" aria-label="' + escAttr(ch.month + ' 月的照片位置暂时留白') + '">' +
          '<span class="blank__num" aria-hidden="true">' + pad2(ch.month) + '</span>' +
          '<span class="blank__icon" aria-hidden="true">' + ICON.heartOutline + '</span>' +
          '<span class="blank__zh">' + esc(ch.month) + ' 月，暂时留白</span>' +
          '<span class="blank__en">A PAGE KEPT FOR YOU</span>' +
          '<span class="blank__line" aria-hidden="true"></span>' +
          '<span class="blank__whisper">等你，把这一页的故事讲给我听。</span>' +
        '</div></div>';
    }
    const p0 = photos[0];
    const dots = photos.length > 1
      ? '<div class="gallery__dots" role="tablist" aria-label="这一月的照片">' + photos.map((p, i) =>
          '<button class="gallery__dot" type="button" role="tab" data-gallery-dot="' + chIndex + '" data-photo="' + i + '" aria-selected="' + (i === 0) + '" aria-current="' + (i === 0) + '" aria-label="看第 ' + (i + 1) + ' 张：' + escAttr(p.caption || '') + '"></button>'
        ).join('') + '</div>'
      : '';
    const peek = photos.length > 1
      ? '<button class="gallery__peek" type="button" data-gallery-next="' + chIndex + '" aria-label="翻开下一张照片：' + escAttr(photos[1].caption || '') + '">' +
          '<span class="gallery__peek-mat"><img src="' + escAttr(photos[1].src) + '" alt="" loading="lazy" decoding="async" draggable="false"></span>' +
          '<span class="gallery__peek-tag">' + ICON.heartFill + ' 点我翻开</span>' +
        '</button>'
      : '';
    return '<div class="gallery" data-gallery="' + chIndex + '" data-count="' + photos.length + '" data-active="0">' +
      '<div class="gallery__stage">' +
        '<div class="gallery__ambient" aria-hidden="true"></div>' +
        '<button class="gallery__shot" type="button" data-open-lightbox="' + chIndex + '" data-photo="0" aria-label="放大照片：' + escAttr(p0.caption || p0.alt) + '">' +
          '<span class="gallery__mat"><img src="' + escAttr(p0.src) + '" alt="' + escAttr(p0.alt) + '" loading="lazy" decoding="async" draggable="false"></span>' +
          '<span class="gallery__caption">' + text(p0.caption) + '</span>' +
        '</button>' +
        peek +
      '</div>' +
      dots +
    '</div>';
  }

  function chapterMarkup(ch, i) {
    const lines = ch.titleLines.map((l, k) =>
      '<span class="t-line' + (l.accent ? ' t-accent' : '') + '" style="--line-delay:' + (0.12 + k * 0.15).toFixed(2) + 's">' + text(l.text) + '</span>'
    ).join('');
    const paras = ch.body.map((p) => '<p>' + text(p) + '</p>').join('');
    const surface = darkTones[ch.tone] ? 'dark' : 'light';
    return '<article class="chapter tone-' + esc(ch.tone) + ' layout-' + esc(ch.layout) + (ch.tint ? ' tint-' + esc(ch.tint) : '') + (ch.visualLayout ? ' vlayout-' + esc(ch.visualLayout) : '') + '" id="chapter-' + esc(ch.id) + '" data-surface="' + surface + '" aria-labelledby="title-' + esc(ch.id) + '">' +
      '<span class="chapter__watermark" aria-hidden="true">' + esc(ch.monthEn) + '</span>' +
      '<div class="chapter__inner">' +
        '<header class="chapter__header reveal">' +
          '<div class="chapter__folio"><span class="folio__num">' + pad2(ch.month) + '</span><span class="folio__rule"></span><span class="folio__month"><i>' + esc(ch.season) + '</i>月 · ' + esc(ch.monthEn) + '</span></div>' +
          '<p class="chapter__kicker">' + ICON.sparkle + '<span>' + text(ch.kicker) + '</span></p>' +
          '<h2 class="chapter__title" id="title-' + esc(ch.id) + '">' + lines + '</h2>' +
        '</header>' +
        '<div class="chapter__story">' +
          '<div class="chapter__visual">' + galleryMarkup(ch, i) + '</div>' +
          '<div class="chapter__prose">' +
            '<p class="chapter__date reveal"><span>' + text(ch.dateLabel) + '</span>' + (ch.dateNote ? '<i></i><span>' + text(ch.dateNote) + '</span>' : '') + '</p>' +
            '<div class="chapter__body reveal">' + paras + '</div>' +
            (ch.pullquote ? '<blockquote class="chapter__quote reveal"><span aria-hidden="true">“</span><p>' + text(ch.pullquote) + '</p></blockquote>' : '') +
            '<button class="chapter__enlarge reveal" type="button" data-open-lightbox="' + i + '" data-photo="0">' + text(ch.detail || '放大这张回忆') + ' ' + ICON.arrowUp + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function interludeMarkup() {
    const lt = STORY.littleThings;
    if (!lt) return '';
    const scale = [1.44, 0.95, 1.12, 1.55, 0.88, 1.22, 0.98, 1.34, 1.07, 1.67, 0.92, 1.24, 1.13, 1.47];
    const colors = ['#f8e5cf', '#efba9d', '#f4d6b0', '#e6b6c8', '#f7e0c2', '#dfc1d8', '#f3cba8', '#efc3aa'];
    const styles = ['', 'lt-word--sans', '', '', 'lt-word--bold', 'lt-word--sans', 'lt-word--italic', '', 'lt-word--sans', 'lt-word--bold', '', '', 'lt-word--sans', 'lt-word--italic'];
    const rots = [-4, 0, 2, -1, 0, -2, 0, 3, 0, -3, 0, 1, 0, 2];
    const words = lt.words.map((w, i) => {
      const s = scale[i % scale.length], r = rots[i % rots.length], c = colors[i % colors.length];
      const d = (0.09 + i * 0.072).toFixed(3);
      return '<span class="lt-word ' + styles[i % styles.length] + '" style="--s:' + s + ';--r:' + r + 'deg;--c:' + c + ';--d:' + d + 's">' + text(w) + '</span>';
    }).join('');
    return '<aside class="little-things" id="little-things" data-surface="dark" aria-labelledby="littleThingsTitle">' +
      '<div class="little-things__inner">' +
        '<p class="little-things__overline reveal">' + text(lt.overline) + '</p>' +
        '<h2 class="little-things__title" id="littleThingsTitle">' + (Array.isArray(lt.title) ? lt.title : [lt.title]).map((t, i) => '<span' + ((i === 1 || (!Array.isArray(lt.title) && t === lt.accentTitle)) ? ' class="lt-accent"' : '') + '>' + text(t) + '</span>').join('') + '</h2>' +
        '<p class="little-things__note reveal">' + text(lt.note) + '</p>' +
        '<div class="lt-cloud" role="list" aria-label="这一年的关键词">' + words.replace(/<span class="lt-word/g, '<span role="listitem" class="lt-word') + '</div>' +
        '<div class="little-things__ornament reveal" aria-hidden="true">' + ICON.heartOutline + '</div>' +
      '</div>' +
    '</aside>';
  }

  function renderStory() {
    const after = STORY.littleThings ? Math.max(0, Number(STORY.littleThings.afterChapter) || 0) : -1;
    let html = '';
    chapters.forEach((ch, i) => {
      html += chapterMarkup(ch, i);
      if (i + 1 === after) html += interludeMarkup();
    });
    if (after >= chapters.length) html += interludeMarkup();
    storyEl.innerHTML = html;
  }

  function renderLetter() {
    const l = STORY.letter;
    $('#letter').innerHTML =
      '<div class="letter__paper">' +
        '<div class="letter__inner">' +
          '<header class="letter__head">' +
            '<p class="letter__overline">' + text(l.header) + '</p>' +
            '<h2 class="letter__heading" id="letterTitle">' + text(l.title) + '</h2>' +
            '<div class="letter__flourish" aria-hidden="true"><i></i>' + ICON.heartOutline + '<i></i></div>' +
          '</header>' +
          '<div class="letter__body">' +
            '<p class="letter__salute">' + text(l.salutation) + '</p>' +
            (l.paragraphs || []).map((p) => '<p>' + text(p) + '</p>').join('') +
            (l.ps ? '<p class="letter__ps">' + text(l.ps) + '</p>' : '') +
            '<div class="letter__sign"><strong>' + text(l.signoff) + '</strong><span>' + text(l.dateLine) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="letter__seal" aria-hidden="true"><span>' + ICON.heartFill + '一页一年<small>' + STORY.year + ' → ' + STORY.nextYear + '</small></span></div>' +
      '</div>';
  }

  // A string tag (e.g. 给小圆 · 2026) is shown; true shows the edition; false/absent hides it.
  const tagEl = $('#demoTag');
  if (typeof STORY.demoTag === 'string' && STORY.demoTag.length) tagEl.textContent = STORY.demoTag;
  else if (STORY.demoTag === true) tagEl.hidden = false;
  else if (!isDemo && STORY.demoTag !== true) tagEl.hidden = true;
  else tagEl.textContent = '视觉样片';
  renderCover();
  renderOverture();
  renderStory();
  renderLetter();

  /* ======================================================================
     GALLERY · fit each photo without cropping
     ====================================================================== */
  function activePhoto(ch, idx) {
    const g = $('[data-gallery="' + idx + '"]');
    if (!g) return;
    const photos = ch.photos;
    const a = ((Number(g.dataset.active) || 0) % photos.length + photos.length) % photos.length;
    setGalleryPhoto(ch, idx, a, true);
  }

  function setGalleryPhoto(ch, idx, next, animate) {
    const g = $('[data-gallery="' + idx + '"]');
    if (!g || ch.photos.length < 1) return;
    const photos = ch.photos;
    const a = ((next % photos.length) + photos.length) % photos.length;
    const change = () => {
      g.dataset.active = String(a);
      const mainP = photos[a], peekP = photos[(a + 1) % photos.length];
      const shot = $('.gallery__shot', g);
      const img = $('img', shot);
      img.src = mainP.src; img.alt = mainP.alt || mainP.caption;
      $('.gallery__caption', shot).textContent = personalize(mainP.caption || '');
      shot.setAttribute('aria-label', '放大照片：' + personalize(mainP.caption || mainP.alt));
      shot.dataset.photo = String(a);
      shot.dataset.openLightbox = String(idx);
      const peek = $('.gallery__peek', g);
      if (peek) {
        const pImg = $('img', peek);
        pImg.src = peekP.src;
        peek.setAttribute('aria-label', '翻开下一张照片：' + personalize(peekP.caption || peekP.alt));
      }
      $$('.gallery__dot', g).forEach((d, k) => {
        d.setAttribute('aria-selected', k === a ? 'true' : 'false');
        d.setAttribute('aria-current', k === a ? 'true' : 'false');
      });
      fitGallery(g, ch, a);
      if (animate) {
        g.classList.add('is-swapping');
        setTimeout(() => g.classList.remove('is-swapping'), 120);
      }
    };
    if (animate && !reducedMotion) {
      g.classList.add('is-swapping');
      clearTimeout(g._swapTimer);
      g._swapTimer = setTimeout(() => { change(); g.classList.remove('is-swapping'); }, 115);
    } else {
      change();
    }
  }

  function fitGallery(g, ch, a) {
    const stage = $('.gallery__stage', g);
    const shot = $('.gallery__shot', g);
    if (!stage || !shot) return;
    const p = ch.photos[a];
    if (!p) return;
    const sw = stage.clientWidth, sh = stage.clientHeight;
    if (!sw || !sh) return;
    const ratio = p.ratio || (shot.querySelector('img').naturalWidth / shot.querySelector('img').naturalHeight) || 0.8;
    const cs = window.getComputedStyle(shot);
    const pad = parseFloat(cs.paddingLeft) || 12;
    const capEl = $('.gallery__caption', shot);
    const capH = capEl ? capEl.offsetHeight : 58;
    const reserve = p.fit === 'natural' ? 0.985 : (ch.photos.length > 1 ? (sw < 480 ? 0.68 : 0.75) : 0.94);
    const maxW = sw * reserve;
    const maxH = Math.max(140, sh - capH - pad - 6);
    let matW = maxW, matH = matW / ratio;
    if (matH > maxH) { matH = maxH; matW = matH * ratio; }
    matW = Math.round(matW); matH = Math.round(matH);
    const frameW = Math.round(matW + pad * 2), frameH = Math.round(matH + capH + pad);
    shot.style.width = frameW + 'px';
    shot.style.height = frameH + 'px';
    const mainImg = shot.querySelector('.gallery__mat img');
    mainImg.style.objectFit = p.fit === 'natural' ? 'contain' : 'cover';
    // Lay out the "next photo" peek only after the real frame is measured.
    // Its upper start must stay below the main caption, so it never covers the handwriting.
    const peek = $('.gallery__peek', g);
    if (peek) {
      const reverse = ch.layout === 'reverse';
      const nextP = ch.photos[(a + 1) % ch.photos.length];
      const mobile = window.innerWidth <= 860;
      const peekW = Math.round(Math.min(sw * (mobile ? .375 : .37), 218, frameW * .56));
      peek.style.width = peekW + 'px';
      peek.style.left = '0px';
      peek.style.top = '0px';
      const peekH = peek.offsetHeight;
      const mainLeft = shot.offsetLeft, mainTop = shot.offsetTop;
      const captionTop = mainTop + frameH - capH;
      let px;
      if (reverse) px = Math.max(0, Math.min(sw - peekW, mainLeft - peekW * .57));
      else px = Math.max(0, Math.min(sw - peekW, mainLeft + frameW - peekW * .54));
      // Clear the handwriting strip with room for the little tape and the rotation.
      let py = captionTop - peekH - 15;
      if (py < mainTop + 20) py = mainTop + 20;
      peek.style.left = Math.round(px) + 'px';
      peek.style.right = 'auto';
      peek.style.top = Math.round(py) + 'px';
      peek.style.bottom = 'auto';
      peek.style.setProperty('--tilt-peek', reverse ? '-4.3deg' : '5.2deg');
      peek.dataset.autoPlaced = 'true';
    }
  }

  function fitAllGalleries() {
    chapters.forEach((ch, i) => {
      const g = $('[data-gallery="' + i + '"]');
      if (g) fitGallery(g, ch, Number(g.dataset.active) || 0);
    });
  }
  fitAllGalleries();
  requestAnimationFrame(() => { fitAllGalleries(); });
  window.addEventListener('load', fitAllGalleries);
  $$('.gallery__mat img').forEach((img) => {
    img.addEventListener('load', () => {
      const g = img.closest('[data-gallery]');
      if (!g) return;
      const ch = chapters[Number(g.dataset.gallery)];
      const active = Number(g.dataset.active) || 0;
      if (img.naturalWidth && img.naturalHeight) ch.photos[active].ratio = img.naturalWidth / img.naturalHeight;
      fitGallery(g, ch, active);
    });
  });
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(fitAllGalleries, 120); });

  /* ======================================================================
     NAVIGATION · reveal, rail, header theme, progress
     ====================================================================== */
  const header = $('#siteHead');
  const rail = $('#rail');
  const sections = [{ id: 'cover', label: '封面' }].concat(
    [{ id: 'overture', label: '序' }],
    chapters.map((ch) => ({ id: 'chapter-' + ch.id, label: ch.month + ' 月 · ' + ch.kicker.replace(/[，,].*$/, '') })),
    (STORY.littleThings ? [{ id: 'little-things', label: '细碎的爱' }] : []),
    [{ id: 'letter', label: '写给你的信' }],
    (window.OUR_YEAR_CHAT && Array.isArray(window.OUR_YEAR_CHAT.messages) && window.OUR_YEAR_CHAT.messages.length ? [{ id: 'echoes', label: '聊天回声' }] : []),
    [{ id: 'finale', label: '新岁快乐' }]
  );
  rail.innerHTML = sections.map((s) =>
    '<button class="rail__dot" type="button" data-rail="' + esc(s.id) + '" data-label="' + escAttr(s.label) + '" aria-label="' + escAttr(s.label) + '"></button>'
  ).join('');
  rail.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rail]');
    if (!b) return;
    const el = document.getElementById(b.dataset.rail);
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  });

  const observed = $$('.reveal, .overture, .chapter, .little-things, .letter, .echoes');
  const revealSet = new Set(observed);
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    observed.forEach((el) => revealObs.observe(el));
  } else {
    observed.forEach((el) => el.classList.add('is-visible'));
  }

  const surfaceSections = $$('[data-surface]');
  let ticking = false;
  function updateScrollUI() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docH > 0 ? clamp(y / docH, 0, 1) : 0;
    $('#readProgress').style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    header.classList.toggle('is-scrolled', y > 25);
    const probe = Math.max(44, header.offsetHeight * 0.5);
    let current = surfaceSections[0];
    for (let i = 0; i < surfaceSections.length; i++) {
      if (surfaceSections[i].getBoundingClientRect().top <= probe) current = surfaceSections[i]; else break;
    }
    const surface = current ? current.dataset.surface : 'dark';
    if (document.body.dataset.surface !== surface) document.body.dataset.surface = surface;
    header.dataset.over = surface;
    // Only rail labels and active states are touched here.
    const probeRail = window.innerHeight * 0.36;
    let active = sections[0];
    for (let i = 0; i < sections.length; i++) {
      const el = document.getElementById(sections[i].id);
      if (el && el.getBoundingClientRect().top <= probeRail) active = sections[i];
    }
    $$('.rail__dot', rail).forEach((dot) => {
      if (dot.dataset.rail === active.id) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current');
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(updateScrollUI); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateScrollUI();

  /* ======================================================================
     LIGHTBOX · intact photo, one chapter at a time
     ====================================================================== */
  const lightbox = $('#lightbox'), lbImage = $('#lbImage'), lbContext = $('#lbContext'), lbCaption = $('#lbCaption'), lbCount = $('#lbCount');
  let lb = { chapter: 0, photo: 0, opener: null, open: false };
  function renderLightbox() {
    const ch = chapters[lb.chapter];
    const p = ch.photos[lb.photo];
    if (!p) return;
    lbImage.src = p.src; lbImage.alt = p.alt || p.caption || '';
    lbContext.textContent = pad2(ch.month) + ' 月 · ' + (ch.dateLabel || ch.monthEn) + ' · ' + (p.caption || '我们的照片');
    lbCaption.textContent = p.caption || p.alt || '';
    lbCount.textContent = ch.photos.length > 1 ? ('第 ' + (lb.photo + 1) + ' 张 / 共 ' + ch.photos.length + ' 张') : 'OUR YEAR · ' + STORY.year;
    $('#lbPrev').hidden = ch.photos.length < 2;
    $('#lbNext').hidden = ch.photos.length < 2;
    const fig = $('.lightbox__figure', lightbox);
    fig.style.animation = 'none'; void fig.offsetWidth; fig.style.animation = '';
  }
  function openLightbox(chapterIndex, photoIndex, opener) {
    const ch = chapters[chapterIndex];
    if (!ch || !ch.photos.length) return;
    lb = { chapter: chapterIndex, photo: clamp(photoIndex || 0, 0, ch.photos.length - 1), opener: opener || document.activeElement, open: true };
    lightbox.hidden = false;
    setBackgroundInert(true);
    renderLightbox();
    $('#lbClose').focus({ preventScroll: true });
  }
  function closeLightbox() {
    if (!lb.open) return;
    lb.open = false; lightbox.hidden = true; setBackgroundInert(false);
    lbImage.removeAttribute('src');
    if (lb.opener && document.contains(lb.opener)) lb.opener.focus({ preventScroll: true });
  }
  function stepLightbox(dir) {
    const ch = chapters[lb.chapter];
    if (!lb.open || ch.photos.length < 2) return;
    lb.photo = (lb.photo + dir + ch.photos.length) % ch.photos.length;
    renderLightbox();
  }
  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbPrev').addEventListener('click', () => stepLightbox(-1));
  $('#lbNext').addEventListener('click', () => stepLightbox(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  // Swipe support for lightbox.
  let lbSwipe = null;
  lightbox.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; lbSwipe = { x: e.clientX, y: e.clientY }; });
  lightbox.addEventListener('pointerup', (e) => {
    if (!lbSwipe) return;
    const dx = e.clientX - lbSwipe.x, dy = e.clientY - lbSwipe.y; lbSwipe = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) stepLightbox(dx < 0 ? 1 : -1);
  });

  /* ======================================================================
     CINEMA · hands-free "ours" annual screening
     ====================================================================== */
  const cinema = $('#cinema'), cinemaStage = $('#cinemaStage');
  const SLIDE_MS = 8600;
  const slides = [];
  chapters.forEach((ch) => ch.photos.forEach((p, photoIdx) => {
    slides.push({
      src: p.src, alt: p.alt, caption: p.caption, line: p.reelLine || p.caption || ch.pullquote || '',
      note: p.reelNote || '', month: ch.month, monthEn: ch.monthEn, season: ch.season, dateLabel: p.reelDate || ch.dateLabel,
      chapter: ch.id, index: photoIdx
    });
  }));
  const cinemaState = { open: false, index: 0, playing: true, elapsed: 0, last: 0, raf: 0, opener: null };
  const roMarkup = '<div class="cinema__brand"><span class="cinema__rec" aria-hidden="true"></span><span>OUR YEAR · 年度放映</span></div>';
  function renderSlide(index) {
    const s = slides[index];
    if (!s) {
      cinemaStage.innerHTML = '<p class="cinema__note-error">还没有可放映的照片。在 story.js 里加入照片后，这里会变成你们的年度放映厅。</p>';
      return;
    }
    const reverse = index % 2 === 1;
    // Simple, readable shot pacing: show the month/date, the words, then the visual.
    const seasonLabel = pad2(s.month) + ' 月 · ' + s.season + ' · ' + s.monthEn;
    const isPanorama = s.month === 5;
    cinemaStage.innerHTML =
      '<article class="slide' + (reverse ? ' slide--reverse' : '') + (isPanorama ? ' slide--panorama' : '') + ' is-entering" aria-label="' + escAttr(personalize(s.caption)) + '">' +
        '<figure class="slide__photo">' +
          '<img src="' + escAttr(s.src) + '" alt="' + escAttr(s.alt || s.caption) + '" decoding="async" draggable="false">' +
          '<figcaption class="slide__photo-caption">' + text(s.caption) + '</figcaption>' +
        '</figure>' +
        '<div class="slide__copy">' +
          '<p class="slide__eyebrow">' + esc(seasonLabel) + '</p>' +
          '<p class="slide__line">' + text(s.line) + '</p>' +
          (s.note ? '<p class="slide__note">' + text(s.note) + '</p>' : '') +
          '<div class="slide__foot"><i></i><span>' + text(s.dateLabel || (STORY.year + '.' + pad2(s.month))) + '</span></div>' +
        '</div>' +
      '</article>';
    $('#cinemaCounter').textContent = pad2(index + 1) + ' / ' + pad2(slides.length);
    $('#cinemaProgress').setAttribute('aria-valuenow', '0');
    $('#cinemaProgressFill').style.transform = 'scaleX(0)';
  }
  function syncCinemaUi() {
    cinema.classList.toggle('is-paused', !cinemaState.playing);
    $('#cinemaPlay').setAttribute('aria-label', cinemaState.playing ? '暂停放映' : '继续放映');
    $('#cinemaPlay').setAttribute('title', cinemaState.playing ? '暂停（空格）' : '继续（空格）');
  }
  function goSlide(next, reset = true) {
    if (!slides.length) return;
    cinemaState.index = ((next % slides.length) + slides.length) % slides.length;
    if (reset) cinemaState.elapsed = 0;
    renderSlide(cinemaState.index);
  }
  function cinemaLoop(ts) {
    if (!cinemaState.open) return;
    if (!cinemaState.last) cinemaState.last = ts;
    const dt = Math.min(120, ts - cinemaState.last);
    cinemaState.last = ts;
    if (cinemaState.playing && slides.length) {
      cinemaState.elapsed += dt;
      if (cinemaState.elapsed >= SLIDE_MS) {
        goSlide(cinemaState.index + 1);
      }
      const p = clamp(cinemaState.elapsed / SLIDE_MS, 0, 1);
      $('#cinemaProgressFill').style.transform = 'scaleX(' + p.toFixed(4) + ')';
      $('#cinemaProgress').setAttribute('aria-valuenow', String(Math.round(p * 100)));
    }
    cinemaState.raf = requestAnimationFrame(cinemaLoop);
  }
  function openCinema(opener) {
    cinemaState.open = true; cinemaState.opener = opener || document.activeElement;
    cinemaState.index = 0; cinemaState.elapsed = 0; cinemaState.last = 0;
    cinemaState.playing = !reducedMotion;
    cinema.hidden = false;
    setBackgroundInert(true);
    syncCinemaUi();
    goSlide(0);
    cancelAnimationFrame(cinemaState.raf);
    cinemaState.raf = requestAnimationFrame(cinemaLoop);
    $('#cinemaClose').focus({ preventScroll: true });
  }
  function closeCinema() {
    if (!cinemaState.open) return;
    cinemaState.open = false;
    cancelAnimationFrame(cinemaState.raf);
    cinema.hidden = true;
    setBackgroundInert(false);
    cinemaStage.innerHTML = '';
    if (cinemaState.opener && document.contains(cinemaState.opener)) cinemaState.opener.focus({ preventScroll: true });
  }
  function toggleCinemaPlay() {
    if (!cinemaState.open || !slides.length) return;
    cinemaState.playing = !cinemaState.playing;
    cinemaState.last = 0;
    syncCinemaUi();
  }
  function cinemaStep(dir) {
    if (!cinemaState.open) return;
    goSlide(cinemaState.index + dir);
    if (!cinemaState.playing) syncCinemaUi();
  }
  $('#cinemaBtn').addEventListener('click', (e) => openCinema(e.currentTarget));
  $('#cinemaClose').addEventListener('click', closeCinema);
  $('#cinemaPlay').addEventListener('click', toggleCinemaPlay);
  $('#cinemaPrev').addEventListener('click', () => cinemaStep(-1));
  $('#cinemaNext').addEventListener('click', () => cinemaStep(1));
  let cinemaSwipe = null;
  cinemaStage.addEventListener('pointerdown', (e) => { cinemaSwipe = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  cinemaStage.addEventListener('pointerup', (e) => {
    if (!cinemaSwipe) return;
    const dx = e.clientX - cinemaSwipe.x, dy = e.clientY - cinemaSwipe.y, elapsed = performance.now() - cinemaSwipe.t;
    cinemaSwipe = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) { cinemaStep(dx < 0 ? 1 : -1); return; }
    if (Math.abs(dx) < 12 && Math.abs(dy) < 14 && elapsed < 380) {
      const w = window.innerWidth;
      if (e.clientX < w * 0.34) cinemaStep(-1);
      else if (e.clientX > w * 0.66) cinemaStep(1);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) cinemaState.last = 0;
  });

  function setBackgroundInert(inert) {
    [$('#book'), header, rail].forEach((el) => { if (el) el.inert = inert; });
    document.documentElement.classList.toggle('overlay-open', !!(inert && (lb.open || cinemaState.open)));
    if (echoMotion) echoMotion.setObscured(inert);
  }
  window.addEventListener('keydown', (e) => {
    const overlay = lb.open ? lightbox : (cinemaState.open ? cinema : null);
    if (!overlay) return;
    if (e.key === 'Escape') { e.preventDefault(); if (lb.open) closeLightbox(); else closeCinema(); return; }
    if (e.key === 'Tab') {
      const items = $$('button:not([hidden]), a[href], input, [tabindex]:not([tabindex="-1"])', overlay).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (lb.open) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    } else if (cinemaState.open) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); cinemaStep(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); cinemaStep(1); }
      else if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); toggleCinemaPlay(); }
    }
  });

  // Delegated photo interactions from chapters.
  storyEl.addEventListener('click', (e) => {
    const lightboxBtn = e.target.closest('[data-open-lightbox]');
    if (lightboxBtn) { openLightbox(Number(lightboxBtn.dataset.openLightbox), Number(lightboxBtn.dataset.photo) || 0, lightboxBtn); return; }
    const peekBtn = e.target.closest('[data-gallery-next]');
    if (peekBtn) {
      const i = Number(peekBtn.dataset.galleryNext);
      const g = $('[data-gallery="' + i + '"]');
      setGalleryPhoto(chapters[i], i, (Number(g.dataset.active) || 0) + 1, true);
      return;
    }
    const dot = e.target.closest('[data-gallery-dot]');
    if (dot) {
      const i = Number(dot.dataset.galleryDot);
      setGalleryPhoto(chapters[i], i, Number(dot.dataset.photo) || 0, true);
    }
  });

  /* ======================================================================
     MUSIC · a small original music-box waltz, synthesized locally
     ====================================================================== */
  const music = (function () {
    const btn = $('#musicBtn');
    const cover = $('#cover');
    let ctx = null, master = null, reverb = null, timer = null, nextTime = 0, step = 0, playing = false;
    const EIGHTH = 60 / 68 / 2; // 68 bpm, flowing eighth-note arpeggio
    // D major / B minor colours: warm, gentle, a little nostalgic.
    const bars = [
      { bass: 38, notes: [62, 66, 69, 73, 69, 66, 64, 66] },  // Dmaj7 colour
      { bass: 35, notes: [59, 62, 66, 71, 66, 62, 61, 62] },  // Bm colour
      { bass: 43, notes: [55, 59, 62, 66, 71, 66, 64, 62] },  // Gmaj7 colour
      { bass: 45, notes: [57, 61, 64, 69, 66, 64, 61, 64] }   // A(add9) colour
    ];
    const melody = {
      6: 78, 7: 74, 14: 78, 18: 81, 22: 78, 30: 76, 34: 81, 38: 78, 46: 71, 50: 73
    };
    function midiHz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
    function init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      const limiter = ctx.createDynamicsCompressor ? ctx.createDynamicsCompressor() : null;
      if (limiter) { limiter.threshold.value = -16; limiter.knee.value = 18; limiter.ratio.value = 3; limiter.attack.value = 0.008; limiter.release.value = 0.25; master.connect(limiter); limiter.connect(ctx.destination); }
      else master.connect(ctx.destination);
      reverb = ctx.createConvolver();
      const len = Math.floor(ctx.sampleRate * 2.4);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
      }
      reverb.buffer = ir;
      const wet = ctx.createGain(); wet.gain.value = 0.23;
      reverb.connect(wet); wet.connect(master);
      return true;
    }
    function voice(freq, at, dur, vol, kind, pan) {
      if (!ctx) return;
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.type = kind || 'sine'; osc.frequency.value = freq;
      osc.connect(g);
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); p.connect(master); g.connect(reverb); }
      else { g.connect(master); g.connect(reverb); }
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), at + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      osc.start(at); osc.stop(at + dur + 0.04);
      return { osc, g };
    }
    function note(n, at, vol, dur) {
      const f = midiHz(n);
      voice(f, at, dur || 2.65, vol, 'sine', (Math.random() - 0.5) * 0.38);
      voice(f * 2.002, at, (dur || 2.65) * 0.52, vol * 0.17, 'sine', (Math.random() - 0.5) * 0.42);
      voice(f * 3.01, at, 0.38, vol * 0.026, 'sine', 0);
    }
    function scheduleStep(s, at) {
      const barIndex = Math.floor(s / 8) % bars.length, pos = s % 8;
      const bar = bars[barIndex];
      if (pos === 0) {
        // soft pad for the bar
        [bar.bass + 24, bar.notes[1], bar.notes[2]].forEach((n, k) => {
          const f = midiHz(n);
          const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = (k - 1) * 2.3;
          const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.024, at + 0.55); g.gain.linearRampToValueAtTime(0.016, at + 1.8); g.gain.linearRampToValueAtTime(0.0001, at + EIGHTH * 8 + 0.7);
          const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 760;
          o.connect(lp); lp.connect(g); g.connect(master); g.connect(reverb); o.start(at); o.stop(at + EIGHTH * 8 + 0.8);
        });
        voice(midiHz(bar.bass), at, 4.8, 0.1, 'sine', -0.04);
        voice(midiHz(bar.bass + 12), at, 3.6, 0.036, 'sine', 0.04);
      }
      const arpVol = pos === 0 || pos === 4 ? 0.135 : (pos === 2 || pos === 6 ? 0.085 : 0.068);
      note(bar.notes[pos], at + 0.008, arpVol, 2.35 + (pos === 0 ? 0.4 : 0));
      // a sparse, bell-like top line.
      const loop = Math.floor(s / 32);
      if (melody[s % 32]) note(melody[s % 32], at + 0.022, 0.073, 3.3);
      else if (loop % 2 === 1 && (pos === 2 || pos === 6)) note(bar.notes[(pos + 3) % 8] + 24, at + 0.018, 0.028, 2.8);
    }
    function tick() {
      if (!ctx || !playing) return;
      while (nextTime < ctx.currentTime + 0.35) {
        scheduleStep(step, nextTime);
        nextTime += EIGHTH;
        step = (step + 1) % 64;
      }
    }
    function setUi() {
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('aria-label', playing ? '关闭背景音乐' : '播放背景音乐');
      btn.title = playing ? '暂停音乐' : '播放一段原创作曲的音乐盒';
      cover.classList.toggle('is-playing', playing);
      $('.pill-btn__text', btn).textContent = playing ? '暂停' : '音乐';
    }
    async function play() {
      if (!ctx) { if (!init()) return; }
      try { await ctx.resume(); } catch (err) { return; }
      playing = true; step = 0; nextTime = ctx.currentTime + 0.1;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t);
      master.gain.exponentialRampToValueAtTime(0.48, t + 0.7);
      clearInterval(timer); timer = setInterval(tick, 70); tick();
      setUi();
    }
    function pause() {
      if (!ctx) return;
      playing = false; clearInterval(timer);
      const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + 0.32);
      setUi();
    }
    btn.addEventListener('click', () => { if (playing) pause(); else play(); });
    document.addEventListener('visibilitychange', () => {
      if (!ctx || !playing) return;
      if (document.hidden) { ctx.suspend(); } else { ctx.resume(); ctx.resume().then(() => { nextTime = ctx.currentTime + 0.12; if (ctx.currentTime > nextTime) nextTime = ctx.currentTime + 0.12; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.setTargetAtTime(0.48, t, 0.12); }); }
    });
    setUi();
    return { play, pause, isPlaying: () => playing };
  })();

  /* ======================================================================
     FINALE · real local countdown + additive canvas fireworks
     ====================================================================== */
  const finale = $('#finale'), finaleInner = $('#finaleInner');
  const targetMs = Date.parse(STORY.targetIso);
  const previewQuery = new URLSearchParams(location.search).get('preview');
  const TARGET = Number.isFinite(targetMs) ? targetMs : new Date(STORY.nextYear || 2027, 0, 1, 0, 0, 0).getTime();
  let finaleState = null;
  let autoCelebrated = false;
  let countRefs = {};
  let previewActive = false;

  function padNumber(n, digits) { let s = String(Math.max(0, n)); while (s.length < digits) s = '0' + s; return s; }
  function partsFor(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    return [{ key: 'days', label: '天', en: 'DAYS', value: padNumber(Math.floor(total / 86400), 2) }, { key: 'hours', label: '小时', en: 'HOURS', value: pad2(Math.floor(total % 86400 / 3600)) }, { key: 'minutes', label: '分钟', en: 'MINUTES', value: pad2(Math.floor(total % 3600 / 60)) }, { key: 'seconds', label: '秒', en: 'SECONDS', value: pad2(total % 60) }];
  }
  function renderFinale(state) {
    finaleState = state;
    const f = STORY.finale;
    if (state === 'after') {
      finale.classList.add('finale--after');
      const lines = f.afterTitle.map((l) => '<span class="t-line' + (l.accent ? ' t-accent' : '') + '">' + text(l.text) + '</span>').join('');
      finaleInner.innerHTML =
        '<div class="finale__state' + (reducedMotion ? '' : ' is-entering') + '" data-state="after">' +
          '<p class="finale__eyebrow"><i></i>' + text(f.afterOverline) + '<i></i></p>' +
          '<h2 class="finale__title" id="finaleHeading">' + lines + '</h2>' +
          '<p class="finale__after-copy">' + text(f.afterCopy) + '</p>' +
          '<div class="finale__after-actions"><button class="btn-quiet" id="againBtn" type="button">' + ICON.replay + '<span>' + text(f.againLabel) + '</span></button></div>' +
        '</div>' +
        finaleFooterMarkup();
    } else {
      finale.classList.remove('finale--after');
      const units = partsFor(TARGET - Date.now()).map((u) =>
        '<div class="countdown__unit"><span class="countdown__num" data-unit="' + u.key + '">' + u.value + '</span><small>' + u.label + '<em>' + u.en + '</em></small></div>'
      ).join('');
      finaleInner.innerHTML =
        '<div class="finale__state' + (reducedMotion ? '' : ' is-entering') + '" data-state="before">' +
          '<p class="finale__eyebrow"><i></i>' + text(f.overline) + '<i></i></p>' +
          '<h2 class="finale__lead" id="finaleHeading"><span class="lead-small">' + text(f.beforeLead) + '</span><strong>' + (Array.isArray(f.beforeAccent) ? f.beforeAccent : [f.beforeAccent]).map((line) => '<span class="lead-line">' + text(line) + '</span>').join('') + '</strong></h2>' +
          '<div class="countdown" role="timer" aria-label="' + escAttr(f.countdownLabel + ' ' + STORY.nextYear + ' 年') + '">' +
            '<p class="countdown__label">' + esc(f.countdownLabel) + ' ' + esc(STORY.nextYear) + '</p>' +
            '<div class="countdown__grid">' + units + '</div>' +
            '<p class="countdown__line" id="countdownLine">' + text(previewActive ? '烟花已点亮 · 零点，我们如约相见' : f.countdownLine) + '</p>' +
          '</div>' +
          '<div class="finale__actions">' +
            '<button class="btn-primary btn--small" id="previewBtn" type="button">' + ICON.sparkle + '<span>' + esc(previewActive ? '再点亮一场烟花' : f.previewLabel) + '</span></button>' +
            '<p class="finale__preview-note" id="previewNote">' + text(f.previewNote) + '</p>' +
          '</div>' +
        '</div>' +
        finaleFooterMarkup();
      countRefs = {};
      $$('.countdown__num', finaleInner).forEach((el) => { countRefs[el.dataset.unit] = el; });
      const lineEl = $('#countdownLine');
      if (lineEl) lineEl.classList.toggle('is-preview', previewActive);
      updateClock(Date.now(), true);
    }
  }
  function finaleFooterMarkup() {
    const f = STORY.finale;
    return '<footer class="finale__footer"><span>' + text(f.footerLeft) + '</span><span>' + text(f.footerCenter || (STORY.year + ' → ' + STORY.nextYear)) + '</span><span>' + text(f.footerRight) + '</span></footer>';
  }
  let lastClock = { seconds: '', minutes: '', hours: '', days: '' };
  function updateClock(now, force) {
    const parts = partsFor(TARGET - now);
    parts.forEach((p) => {
      const el = countRefs[p.key];
      if (!el) return;
      if (force || el.textContent !== p.value) {
        el.textContent = p.value;
        if (p.key === 'seconds' && !reducedMotion && !force) {
          el.classList.remove('is-tick'); void el.offsetWidth; el.classList.add('is-tick');
        }
      }
    });
    if (!force) lastClock = parts.reduce((a, p) => { a[p.key] = p.value; return a; }, {});
  }
  function checkClock() {
    const now = Date.now();
    if (now >= TARGET) {
      if (finaleState !== 'after') {
        previewActive = false;
        renderFinale('after');
        updateTogether();
        if (isFinaleVisible()) { autoCelebrate(); }
      }
    } else if (finaleState === 'before') {
      updateClock(now);
    }
  }
  function isFinaleVisible() {
    const r = finale.getBoundingClientRect();
    return r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.2;
  }
  function autoCelebrate() {
    if (autoCelebrated) return;
    autoCelebrated = true;
    if (window.OUR_YEAR_FX) window.OUR_YEAR_FX.celebrateShow();
  }

  // Initial finale state. ?preview=after lets you look at the midnight greeting early.
  const forcedAfter = previewQuery === 'after';
  renderFinale((forcedAfter || Date.now() >= TARGET) ? 'after' : 'before');
  setInterval(checkClock, 300);
  setInterval(updateTogether, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkClock(); });

  // Use an observer to start the auto show when the finale first enters the viewport.
  if ('IntersectionObserver' in window) {
    const finaleObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting && finaleState === 'after' && !autoCelebrated) autoCelebrate(); });
    }, { threshold: 0.22 });
    finaleObs.observe(finale);
  } else if (finaleState === 'after') {
    autoCelebrate();
  }

  finaleInner.addEventListener('click', (e) => {
    const previewBtn = e.target.closest('#previewBtn');
    if (previewBtn) {
      previewActive = true;
      const lineEl = $('#countdownLine');
      if (lineEl && finaleState === 'before') { lineEl.textContent = '烟花已点亮 · 零点，我们如约相见'; lineEl.classList.add('is-preview'); }
      const label = $('span', previewBtn); if (label) label.textContent = '再点亮一场烟花';
      if (window.OUR_YEAR_FX) window.OUR_YEAR_FX.previewShow(function () {
        // restore only if we are still in the countdown state
        if (finaleState === 'before') {
          previewActive = false;
          if (lineEl && document.contains(lineEl)) { lineEl.textContent = personalize(STORY.finale.countdownLine); lineEl.classList.remove('is-preview'); }
          const lb = $('#previewBtn span'); if (lb) lb.textContent = STORY.finale.previewLabel;
        }
      });
      return;
    }
    const again = e.target.closest('#againBtn');
    if (again) { if (window.OUR_YEAR_FX) window.OUR_YEAR_FX.celebrateShow(true); }
  });

  // A verified fact from 小刚's archive: 2022-12-30, the day this story began.
  // Calendar dates are counted in Asia/Shanghai. The starting day itself is day 1.
  function updateTogether() {
    const daysEl = $('#togetherDays'), dayEls = $$('[data-together-days]');
    if (!daysEl || !STORY.togetherSince) return;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(STORY.togetherSince);
    if (!m) return;
    const local = new Date(Date.now() + 8 * 3600000);
    const dayNumber = Math.floor((Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - Date.UTC(+m[1], +m[2] - 1, +m[3])) / 86400000) + 1;
    if (Number(daysEl.dataset.day) !== dayNumber) {
      daysEl.textContent = String(dayNumber); daysEl.dataset.day = String(dayNumber);
      dayEls.forEach((el) => { el.textContent = String(dayNumber); });
    }
  }
  updateTogether();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateTogether(); });

  // Clicking the night sky in the finale sends up a personal firework.
  finale.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .countdown')) return;
    if (!window.OUR_YEAR_FX) return;
    const r = finale.getBoundingClientRect();
    window.OUR_YEAR_FX.launchAt(e.clientX - r.left, e.clientY - r.top);
  });

  /* ======================================================================
     FIREWORKS · physics-inspired fireworks, canvas 2D, keyboard-free
     ====================================================================== */
  const fireworks = (function () {
    const canvas = $('#fireworksCanvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    let W = 0, H = 0, DPR = 1, raf = 0, last = 0, active = false;
    const particles = [], rockets = [], flashes = [], halos = [];
    const timers = [];
    const MAXP = 2800;
    const PALETTES = {
      rose: ['#ff9fae', '#ffbfb0', '#ffd4bf', '#ff7f9d', '#ffe2c4', '#f5b0cb'],
      champagne: ['#ffd79d', '#ffe4b5', '#ffc184', '#ffedc4', '#ffe0b8'],
      gold: ['#ffd08b', '#ffbe6e', '#ffe3a7', '#ffc77e', '#fff0c7'],
      sunset: ['#ffb67e', '#ff8e90', '#ffd79b', '#fbb1c1', '#ffe6c3'],
      lavender: ['#e4bbff', '#cbb9ff', '#ffc0db', '#f4d7ff', '#ffefcb'],
      aurora: ['#a5e2e8', '#b4d7ff', '#d3b9f0', '#ffe1b0', '#e5d6ff'],
      ivory: ['#fff1d4', '#ffe3b9', '#fff4e6', '#fbd0a1']
    };
    const hexCache = new Map();
    function rgb(hex) {
      if (hexCache.has(hex)) return hexCache.get(hex);
      const h = hex.replace('#', '');
      const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
      const out = [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
      hexCache.set(hex, out); return out;
    }
    function resize() {
      const rect = finale.getBoundingClientRect();
      const nw = Math.max(1, Math.round(rect.width)), nh = Math.max(1, Math.round(rect.height));
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = nw; H = nh;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(() => { resize(); }).observe(finale);
    else window.addEventListener('resize', resize);

    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    function rand(a, b) { return a + Math.random() * (b - a); }
    function colorsOf(pal) { return PALETTES[pal] || PALETTES.champagne; }

    // Save pressing the "preview" / auto show. Curated choreography, generous negative space around the words.
    function previewShow(done) {
      launchShow({ after: false, done: done });
    }
    function celebrateShow(replay) {
      launchShow({ after: true, done: null });
    }
    function launchShow(opts) {
      clearTimers();
      if (reducedMotion) {
        drawStillBursts();
        if (opts.done) opts.done();
        return;
      }
      const after = !!opts.after;
      const cues = after ? [
        [0.05, 'peony', 'champagne', 0.24, 0.27, 1.04], [0.42, 'peony', 'rose', 0.77, 0.23, 1.0],
        [0.95, 'ring', 'lavender', 0.43, 0.24, 1.06], [1.36, 'chrysanthemum', 'champagne', 0.66, 0.28, 1.12],
        [1.88, 'heart', 'rose', 0.29, 0.33, 0.94], [2.43, 'peony', 'aurora', 0.86, 0.34, 0.93],
        [2.84, 'peony', 'sunset', 0.14, 0.28, 0.89], [3.23, 'willow', 'gold', 0.52, 0.23, 0.98],
        [3.99, 'chrysanthemum', 'lavender', 0.79, 0.2, 0.97], [4.48, 'heart', 'sunset', 0.68, 0.39, 0.82],
        [4.91, 'ring', 'champagne', 0.15, 0.35, 0.87], [5.33, 'peony', 'ivory', 0.5, 0.21, 1.28],
        [5.89, 'peony', 'rose', 0.34, 0.29, 0.94], [6.12, 'peony', 'champagne', 0.65, 0.25, 0.91],
        [6.65, 'ring', 'aurora', 0.88, 0.27, 0.82], [7.15, 'willow', 'gold', 0.22, 0.26, 0.88],
        [7.92, 'chrysanthemum', 'rose', 0.7, 0.24, 0.98], [8.4, 'peony', 'gold', 0.35, 0.36, 0.95],
        [8.63, 'peony', 'ivory', 0.58, 0.32, 1.03], [9.12, 'heart', 'rose', 0.5, 0.27, 0.83],
        [9.73, 'ring', 'sunset', 0.27, 0.28, 0.88], [10.0, 'ring', 'lavender', 0.75, 0.3, 0.9],
        [10.57, 'peony', 'rose', 0.17, 0.38, 0.94], [10.79, 'peony', 'gold', 0.38, 0.25, 1.01],
        [11.02, 'peony', 'sunset', 0.63, 0.27, 0.99], [11.25, 'peony', 'ivory', 0.83, 0.36, 0.9]
      ] : [
        [0.04, 'peony', 'champagne', 0.25, 0.28, 0.98], [0.35, 'ring', 'lavender', 0.74, 0.27, 0.95],
        [0.82, 'chrysanthemum', 'rose', 0.51, 0.26, 1.03], [1.42, 'heart', 'rose', 0.73, 0.36, 0.77],
        [1.89, 'peony', 'gold', 0.18, 0.37, 0.86], [2.31, 'willow', 'gold', 0.34, 0.27, 0.88],
        [2.85, 'ring', 'aurora', 0.84, 0.32, 0.88], [3.31, 'peony', 'sunset', 0.6, 0.22, 0.95],
        [3.82, 'chrysanthemum', 'ivory', 0.45, 0.31, 0.93], [4.44, 'peony', 'rose', 0.77, 0.25, 0.93],
        [4.9, 'peony', 'gold', 0.22, 0.3, 0.89], [5.3, 'heart', 'sunset', 0.52, 0.38, 0.68]
      ];
      const duration = after ? 17200 : 10500;
      cues.forEach((c) => {
        addTimer(() => {
          launchRocket({ tx: W * c[3], ty: H * c[4], type: c[1], palette: c[2], scale: c[5], big: c[1] === 'chrysanthemum' || c[1] === 'willow' });
        }, c[0] * 1000);
      });
      addTimer(() => { if (opts.done) opts.done(); }, duration);
    }
    function addTimer(fn, ms) { const id = setTimeout(() => { const i = timers.indexOf(id); if (i >= 0) timers.splice(i, 1); fn(); }, ms); timers.push(id); }
    function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

    function launchAt(lx, ly) {
      if (reducedMotion) { drawStillBursts([{ x: lx, y: Math.max(60, ly) }]); return; }
      const x = clamp(lx, W * 0.06, W * 0.94), y = clamp(ly, H * 0.1, H * 0.72);
      const types = ['peony', 'peony', 'ring', 'chrysanthemum', 'heart', 'willow'];
      const pals = ['rose', 'champagne', 'sunset', 'lavender', 'gold', 'ivory'];
      const type = pick(types);
      launchRocket({ tx: x, ty: y, type: type, palette: type === 'willow' ? 'gold' : (type === 'heart' ? 'rose' : pick(pals)), scale: type === 'heart' ? 0.74 : rand(0.66, 0.88) });
    }

    function launchRocket(spec) {
      if (reducedMotion) return;
      resizeIfNeeded();
      const tx = clamp(spec.tx, W * 0.05, W * 0.95), ty = clamp(spec.ty, H * 0.11, H * 0.72);
      const sx = clamp(tx + rand(-0.12, 0.12) * W, W * 0.05, W * 0.95), sy = H + 12;
      const dist = Math.abs(sy - ty);
      const flight = clamp(0.82 + dist / 1800, 0.8, 1.32);
      rockets.push({ sx, sy, tx, ty, px: sx, py: sy, age: 0, flight, trail: 0, sway: rand(-9, 9), wob: rand(0, TAU), spec: Object.assign({}, spec, { palette: colorsOf(spec.palette) }), warm: pick(['#ffe2b0', '#ffd59c', '#ffc68f']) });
      ensureLoop();
    }
    let dimW = 0, dimH = 0;
    function resizeIfNeeded() {
      const r = finale.getBoundingClientRect();
      if (Math.round(r.width) !== dimW || Math.round(r.height) !== dimH) {
        dimW = Math.round(r.width); dimH = Math.round(r.height); resize();
      }
    }

    function spawnSpark(x, y, vx, vy, opts) {
      if (particles.length >= MAXP) return;
      const life = opts.life, pal = opts.palette;
      const color = opts.color || pick(pal);
      const c = rgb(color);
      particles.push({ x, y, px: x, py: y, vx, vy, life, maxLife: life, size: opts.size || 1.25, rgb: c, drag: opts.drag == null ? 1.15 : opts.drag, gravity: opts.gravity == null ? 62 : opts.gravity, glow: opts.glow || 2.6, twinkle: opts.twinkle ? rand(0, TAU) : 0, twSpeed: opts.twinkle ? rand(11, 21) : 0, core: opts.core || 90 });
    }

    function burst(x, y, spec) {
      resizeIfNeeded();
      x = clamp(x, 8, W - 8); y = clamp(y, 8, H - 8);
      const pal = spec.palette || colorsOf('champagne'), type = spec.type || 'peony';
      const sc = spec.scale || 1;
      const mobile = W < 700;
      const q = (mobile ? 0.56 : 1) * (type === 'heart' ? 1 : 1);
      const reach = Math.min(W, H) * (mobile ? 0.34 : 0.3) * sc;
      flashes.push({ x, y, life: 0.36, maxLife: 0.36, radius: reach * (type === 'willow' ? 0.84 : 0.8) + 24, color: pal[0], type });
      halos.push({ x, y, life: 0.56, maxLife: 0.56, radius: reach * 0.62, color: pal[0] });

      if (type === 'peony') {
        const n = Math.round(158 * q + 34 * sc);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + rand(-0.055, 0.055);
          const inner = i % 7 === 0;
          const sp = reach * (inner ? 0.55 : rand(1.43, 2.24));
          spawnSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, { palette: inner ? ['#fff3dc', '#ffe9c3'] : (i % 5 === 0 ? [pal[1], pal[0]] : pal), life: rand(1.15, 1.95) * (inner ? 0.72 : 1), size: rand(0.9, 1.75) * (sc > 1.1 ? 1.06 : 1), drag: 1.86, gravity: 77, glow: 2.7, twinkle: i % 4 === 0, core: 86 });
        }
        for (let i = 0; i < Math.round(18 * q); i++) {
          const a = rand(0, TAU), sp = reach * rand(0.25, 0.92);
          spawnSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, { palette: ['#fff4db', '#ffe5b9', '#ffd497'], life: rand(0.7, 1.2), size: rand(1.0, 1.85), drag: 2.1, gravity: 30, glow: 2.6, twinkle: i % 2 === 0, core: 100 });
        }
      } else if (type === 'ring') {
        const n = Math.round(118 * q + 16);
        const tilt = rand(-0.38, 0.38), flat = rand(0.48, 0.63);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + rand(-0.012, 0.012), sp = reach * rand(1.44, 1.55);
          let vx = Math.cos(a) * sp, vy = Math.sin(a) * sp * flat;
          const rx = vx * Math.cos(tilt) - vy * Math.sin(tilt); vy = vx * Math.sin(tilt) + vy * Math.cos(tilt); vx = rx;
          spawnSpark(x, y, vx, vy, { palette: i % 6 === 0 ? ['#fff2da'] : (i % 3 === 0 ? [pal[(i + 1) % pal.length], pal[0]] : [pal[i % 2], pal[1]]), life: rand(1.45, 2.05), size: rand(0.9, 1.72), drag: 1.68, gravity: 27, glow: 2.8, twinkle: i % 5 === 0, core: 80 });
        }
        for (let i = 0; i < Math.round(22 * q); i++) {
          const a = rand(0, TAU), sp = reach * rand(0.12, 0.52);
          spawnSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, { palette: ['#fff1d1', pal[1], pal[2]], life: rand(0.55, 1.15), size: rand(0.85, 1.55), drag: 2.1, gravity: 34, glow: 2.6, twinkle: true, core: 110 });
        }
      } else if (type === 'chrysanthemum') {
        const n = Math.round(174 * q + 30 * sc);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + rand(-0.08, 0.08);
          const sp = reach * rand(1.62, 2.55);
          spawnSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, { palette: i % 6 === 0 ? ['#fff1da', '#ffe2b8'] : pal, life: rand(1.6, 2.65), size: rand(0.9, 1.67), drag: 1.33, gravity: 113, glow: 2.5, twinkle: i % 3 === 0, core: 82 });
        }
        for (let i = 0; i < Math.round(32 * q); i++) {
          const a = rand(0, TAU), sp = reach * rand(0.5, 1.05);
          spawnSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, { palette: ['#fff4df', '#ffe5ba'], life: rand(0.8, 1.45), size: rand(1.0, 1.75), drag: 1.95, gravity: 40, glow: 2.8, twinkle: true, core: 110 });
        }
      } else if (type === 'willow') {
        const n = Math.round(106 * q + 22);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + rand(-0.1, 0.1), sp = reach * rand(1.72, 2.55);
          spawnSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, { palette: i % 5 === 0 ? ['#fff1c6', '#ffe7a8'] : ['#ffd18a', '#ffc374', '#ffe1a3', '#ffdc97'], life: rand(2.25, 3.5), size: rand(0.95, 1.72), drag: 2.1, gravity: 103, glow: 2.8, twinkle: i % 3 === 0, core: 80 });
        }
        for (let i = 0; i < Math.round(27 * q); i++) {
          const a = rand(0, TAU), sp = reach * rand(0.6, 1.28);
          spawnSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, { palette: ['#fff0c7', '#ffe5a8'], life: rand(1.15, 2.1), size: rand(0.8, 1.35), drag: 2.15, gravity: 72, glow: 2.5, twinkle: true, core: 115 });
        }
      } else if (type === 'heart') {
        const paint = ['#ff9cab', '#ffbac4', '#ffcfd1', '#ff8ca5', '#ffe1c7', '#ffb6a8'];
        const nOuter = Math.round(102 * q + 12), nInner = Math.round(42 * q + 5);
        for (let i = 0; i < nOuter + nInner; i++) {
          const inner = i >= nOuter;
          const idx = inner ? i - nOuter : i, total = inner ? nInner : nOuter;
          const t = (idx / total) * TAU + (inner ? 0.045 : 0);
          const hx = Math.pow(Math.sin(t), 3) * 16;
          const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
          const f = inner ? 0.53 : 1;
          const base = reach * (inner ? 0.060 : 0.105) * rand(0.94, 1.03);
          spawnSpark(x, y, hx * f * base, -hy * f * base, { palette: inner ? ['#fff0e0', '#ffe2cb', '#ffcdbf'] : paint.slice(0, 5), life: inner ? rand(0.95, 1.45) : rand(1.55, 2.05), size: inner ? rand(0.82, 1.32) : rand(1.05, 1.85), drag: 1.47, gravity: 34, glow: 2.9, twinkle: i % 4 === 0, core: 90 });
        }
        for (let i = 0; i < Math.round(18 * q); i++) {
          const a = rand(0, TAU), sp = reach * rand(0.15, 0.5);
          spawnSpark(x, y, Math.cos(a) * sp, Math.sin(a) * sp, { palette: ['#fff1dd', '#ffd7b4', '#ffe6ca'], life: rand(0.55, 1.05), size: rand(0.9, 1.5), drag: 1.9, gravity: 20, glow: 2.6, twinkle: true, core: 110 });
        }
      }
      ensureLoop();
    }

    function drawStillBursts(points) {
      resizeIfNeeded();
      ctx.clearRect(0, 0, W, H);
      const pins = points || [{ x: W * 0.22, y: H * 0.26, c: '#ffc99d', r: 72 }, { x: W * 0.76, y: H * 0.25, c: '#ffa6b8', r: 64 }, { x: W * 0.52, y: H * 0.15, c: '#ffe2b3', r: 62 }, { x: W * 0.84, y: H * 0.42, c: '#d8c1ff', r: 47 }, { x: W * 0.14, y: H * 0.42, c: '#ffd696', r: 42 }];
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      pins.forEach((p) => {
        let g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.2);
        g.addColorStop(0, p.c); g.addColorStop(0.17, 'rgba(255,225,187,.27)'); g.addColorStop(1, 'rgba(255,200,160,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.2, 0, TAU); ctx.fill();
      });
      ctx.restore();
    }

    function ensureLoop() {
      if (active || reducedMotion) return;
      active = true; last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function frame(ts) {
      const dt = Math.min(0.035, Math.max(0.001, (ts - last) / 1000)); last = ts;
      resizeIfNeeded();
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      // Soft halos / flashes behind everything
      for (let i = halos.length - 1; i >= 0; i--) {
        const h = halos[i]; h.life -= dt;
        if (h.life <= 0) { halos.splice(i, 1); continue; }
        const t = h.life / h.maxLife, alpha = t * t * 0.16;
        const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.radius * (1.5 - t * 0.5));
        g.addColorStop(0, 'rgba(255,231,195,' + (alpha * 1.5).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(255,196,152,' + (alpha * 0.48).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(255,180,140,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, h.radius * (1.5 - t * 0.5), 0, TAU); ctx.fill();
      }
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]; f.life -= dt;
        if (f.life <= 0) { flashes.splice(i, 1); continue; }
        const t = 1 - f.life / f.maxLife;
        const rad = f.radius * (0.25 + t * 0.92);
        const alpha = Math.pow(1 - t, 2.3) * 0.92;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
        g.addColorStop(0, 'rgba(255,247,231,' + alpha.toFixed(3) + ')');
        g.addColorStop(0.24, 'rgba(255,216,172,' + (alpha * 0.48).toFixed(3) + ')');
        g.addColorStop(0.64, 'rgba(255,176,132,' + (alpha * 0.11).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(255,176,132,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, rad, 0, TAU); ctx.fill();
      }

      // Rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.age += dt;
        const u = clamp(r.age / r.flight, 0, 1), e = 1 - Math.pow(1 - u, 1.85);
        const x = r.sx + (r.tx - r.sx) * u + Math.sin(u * Math.PI) * Math.sin(r.wob + u * 5.2) * r.sway;
        const y = r.sy + (r.ty - r.sy) * e;
        const [rr, gg, bb] = rgb(r.warm);
        ctx.strokeStyle = 'rgba(' + rr + ',' + gg + ',' + bb + ',.23)'; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(x, y); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,245,222,.98)'; ctx.lineWidth = 1.55;
        ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = 'rgba(255,249,234,.98)'; ctx.beginPath(); ctx.arc(x, y, 1.65, 0, TAU); ctx.fill();
        r.px = x; r.py = y;
        r.trail += dt;
        while (r.trail > 0.012) {
          r.trail -= 0.012;
          if (particles.length < MAXP) {
            const life = rand(0.28, 0.62);
            const c = rgb(Math.random() < 0.53 ? r.warm : '#ffefcb');
            particles.push({ x: x + rand(-1.3, 1.3), y: y + rand(0, 4), px: x, py: y, vx: rand(-15, 15), vy: rand(10, 46), life, maxLife: life, size: rand(0.55, 1.05), rgb: c, drag: 1.7, gravity: 30, glow: 2.2, twinkle: 0, twSpeed: 0, core: 70 });
          }
        }
        if (u >= 1) {
          rockets.splice(i, 1);
          burst(r.tx, r.ty, r.spec);
        }
      }

      // Embers & star trails
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0 || p.y > H + 70) { particles.splice(i, 1); continue; }
        p.px = p.x; p.py = p.y;
        const damp = Math.exp(-p.drag * dt);
        p.vx *= damp; p.vy = p.vy * damp + p.gravity * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const lifeT = clamp(p.life / p.maxLife, 0, 1);
        let alpha = Math.pow(lifeT, 0.72);
        if (p.twinkle) alpha *= 0.63 + 0.37 * Math.sin(p.twinkle + p.life * p.twSpeed);
        if (alpha < 0.012) continue;
        const r = p.rgb[0], g = p.rgb[1], b = p.rgb[2];
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (alpha * 0.19).toFixed(3) + ')';
        ctx.lineWidth = p.size * p.glow;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(' + Math.min(255, r + p.core) + ',' + Math.min(255, g + p.core) + ',' + Math.min(255, b + p.core) + ',' + alpha.toFixed(3) + ')';
        ctx.lineWidth = p.size;
        ctx.stroke();
        // a touch of additive bloom on the brightest early sparks
        if (lifeT > 0.84 && p.size > 1.5) {
          ctx.fillStyle = 'rgba(255,248,232,' + (alpha * 0.58).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.86, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
      if (rockets.length || particles.length || flashes.length || halos.length) {
        raf = requestAnimationFrame(frame);
      } else {
        active = false;
        ctx.clearRect(0, 0, W, H);
      }
    }
    // expose only what the finale needs
    if (reducedMotion && finaleState === 'after') {
      // still life for people who prefer minimal motion
      requestAnimationFrame(() => { if (finaleState === 'after' && isFinaleVisible()) drawStillBursts(); });
    }
    return { launchAt, previewShow, celebrateShow, drawStillBursts };
  })();
  window.OUR_YEAR_FX = fireworks;

  // In reduced-motion mode, also draw the still star bursts when the finale first comes into view.
  if (reducedMotion && 'IntersectionObserver' in window) {
    const stillObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting && finaleState === 'after') { if (fireworks) fireworks.drawStillBursts(); stillObs.disconnect(); } });
    }, { threshold: 0.2 });
    stillObs.observe(finale);
  }

  /* ======================================================================
     CHAT ECHOES · verbatim short phrases from the local chat export
     Optional chat-echo.js; never fetches live chat, never shows full logs.
     ====================================================================== */
  let echoMotion = null;
  (function renderEchoes() {
    const data = window.OUR_YEAR_CHAT;
    const section = $('#echoes');
    if (!data || !Array.isArray(data.messages) || !data.messages.length || !section) return;
    section.hidden = false;
    const nameA = couple.name || '小圆';
    const nameB = couple.from || '小刚';
    const phrases = data.messages.filter((m) => m && typeof m.text === 'string' && m.text.length <= 16);
    if (!phrases.length) { section.hidden = true; return; }
    // Two typing colours: hers (珊瑚), his (暖金). Both are high contrast on the midnight vellum.
    const palette = [{ skin: 'coral', name: nameA, mark: '她' }, { skin: 'gold', name: nameB, mark: '他' }];
    const meta = data.summary && data.summary.textMessages ? data.summary.textMessages : null;
    const range = esc(data.rangeLabel || '近一年');
    const quote = (m) => {
      const person = m.from === nameB ? 1 : 0;
      return { from: m.from, text: m.text, count: Number(m.count) || 0, kind: person };
    };
    const normalized = phrases.map(quote);
    section.innerHTML =
      '<div class="echo__inner">' +
        '<div class="echo__head reveal">' +
          '<p class="echo__overline"><i></i> ECHOES FROM OUR CHATS <i></i></p>' +
          '<span class="echo__kicker">聊天回声 · ' + range + '</span>' +
          '<h2 class="echo__title" id="echoTitle">有些话，<span>说着说着就习惯了。</span></h2>' +
          '<p class="echo__lede">小圆的早安，小刚的到家了，还有两个人的口头禅。<br>这些话，在我们的聊天里出现过很多很多次。</p>' +
        '</div>' +
        '<div class="echo__legend reveal">' +
          palette.map((p) => '<span class="echo__legend-item echo__legend-item--' + p.skin + '"><i></i>' + esc(p.name) + '</span>').join('') +
          '<span class="echo__legend-rule" aria-hidden="true"></span>' +
          '<span class="echo__legend-note">' + (meta ? ('摘录的真实聊天 · ' + range.split('—')[0].trim() + ' 起') : '来自我们的真实聊天') + '</span>' +
        '</div>' +
        '<div class="echo__sky" id="echoSky" role="group" aria-label="来自日常聊天的滚动回声，展示原话与真实次数">' +
          '<div class="echo__orb echo__orb--one" aria-hidden="true"></div>' +
          '<div class="echo__orb echo__orb--two" aria-hidden="true"></div>' +
          '<p class="echo__sweep echo__sweep--a" aria-hidden="true">早啊 · 到家了 · 晚安 · 辛苦了 · 想你 · 爱你</p>' +
          '<p class="echo__sweep echo__sweep--b" aria-hidden="true">宝贝 · 小圆 · 小刚 · 宝 · 抱抱 · 乖乖</p>' +
          '<div class="echo__bubbles" id="echoBubbles"></div>' +
        '</div>' +
        '<div class="echo__foot reveal">' +
          '<p class="echo__stats">' + (meta ? '小圆 <span>' + esc(String(meta[nameA] || 0)) + '</span> 条 &nbsp;·&nbsp; 小刚 <span>' + esc(String(meta[nameB] || 0)) + '</span> 条文本消息' : '每一句，都来自真实的聊天') + '<small>只摘了 <b>' + normalized.length + '</b> 条，次数按整句原话统计</small></p>' +
          '<div class="echo__controls">' +
            '<button type="button" class="echo__pause" id="echoPause" aria-pressed="false" title="暂停或继续飘屏"><svg class="echo__ico-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><svg class="echo__ico-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><span id="echoPauseText">暂停飘屏</span></button>' +
            '<span class="echo__hint">说话的人，都在这句子里</span>' +
          '</div>' +
        '</div>' +
      '</div>';
    const sky = $('#echoSky'), layer = $('#echoBubbles'), btn = $('#echoPause');
    const pauseText = $('#echoPauseText'), foot = $('.echo__foot');
    const items = normalized.map((m, idx) => {
      const p = palette[m.kind];
      const bubble = document.createElement('div');
      bubble.className = 'echo__bubble echo__bubble--' + p.skin;
      bubble.dataset.kind = p.skin;
      bubble.style.setProperty('--i', String(idx));
      bubble.style.setProperty('--count-weight', String(Math.round(9 + Math.log10(Math.max(1, m.count)) * 3)));
      bubble.innerHTML = '<span class="echo__speaker"><i aria-hidden="true"></i>' + esc(m.from) + '</span><span class="echo__sep" aria-hidden="true">：</span><span class="echo__utter">' + esc(m.text) + '</span><span class="echo__times">×' + esc(String(m.count)) + '</span>';
      layer.appendChild(bubble);
      return bubble;
    });
    let running = !reducedMotion, visible = false, obscured = false, raf = 0, lastTs = 0;
    const dirLanes = [[], []];
    normalized.forEach((m, i) => dirLanes[m.kind].push(i));
    // Three lanes for each speaker: even lanes carry her coral bubbles left → right,
    // odd lanes carry his gold bubbles right → left. A lane holds one bubble at a time.
    const laneCount = 6;
    const total = normalized.length;
    // Readable pacing: each bubble crosses in ~10 seconds; the six lanes start one
    // bubble every ~1.9 seconds in turn, so the whole set loops about every minute.
    const travel = 10.4, gap = .95, slotDur = travel + gap, width = () => sky.clientWidth || 1200;
    const nextLane = [0, 0];
    const timing = [];
    let maxPerLane = 1;
    normalized.forEach((m, i) => {
      const kindOrder = nextLane[m.kind]++;
      const lane = m.kind === 0 ? (kindOrder % 3) * 2 : (kindOrder % 3) * 2 + 1;
      const slotIndex = Math.floor(kindOrder / 3);
      maxPerLane = Math.max(maxPerLane, slotIndex + 1);
      timing[i] = { lane, start: slotIndex * slotDur + lane * slotDur / laneCount };
    });
    const loopDur = maxPerLane * slotDur;
    const measure = (bubble) => {
      const w = bubble.offsetWidth || 240, h = bubble.offsetHeight || 56;
      return { w, h };
    };
    const relayout = () => {
      // Lane positions are recalculated on resize; bubbles already flying are adjusted by CSS variable --sky-w.
      const H = sky.clientHeight || 560;
      const pad = 10, top = 13, bottom = 30;
      const usableH = Math.max(160, H - top - bottom - 56);
      // Six gently curved tracks; vertical positions are fitted to the real bubble height.
      items.forEach((bubble, i) => {
        const { w, h } = measure(bubble);
        const laneH = Math.max(30, H - top - bottom - h);
        bubble.style.setProperty('--lane-y', Math.round(top + (timing[i].lane / (laneCount - 1)) * laneH) + 'px');
        bubble.dataset.w = String(w);
      });
    };
    const update = (ts) => {
      raf = 0;
      if (!running || !visible || obscured) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.065, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      elapsed += dt;
      paint();
      if (running && visible && !obscured) raf = requestAnimationFrame(update);
    };
    // Start mid-flight so the first screen already shows an unhurried conversation.
    let elapsed = travel * 1.35;
    const paint = () => {
      const W = width();
      items.forEach((bubble, i) => {
        const b = normalized[i];
        const age = ((elapsed - timing[i].start) % loopDur + loopDur) % loopDur;
        // Each lane has a short breathing gap before its next line, so boxes never collide.
        if (age > travel) {
          bubble.classList.remove('is-live');
          return;
        }
        bubble.classList.add('is-live');
        const px = age / travel;
        const bw = Number(bubble.dataset.w) || 240;
        // Coral lines travel left → right; gold lines return right → left.
        const x = b.kind === 0 ? -bw - 12 + (W + bw + 24) * px : W + 12 - (W + bw + 24) * px;
        const ty = Number(bubble.dataset.ty || (12 + ((i * 37) % 76))) / 100;
        const drift = Math.sin(px * Math.PI * 2 + (i * 1.7)) * 1.7 + Math.sin(px * Math.PI) * (ty - .5) * 2;
        // Fade in quickly, read in the middle, dissolve toward the far side.
        const edgeFade = Math.min(1, px / .095, (1 - px) / .12);
        const alpha = Math.max(0, Math.min(1, edgeFade));
        const grow = 0.94 + 0.06 * Math.min(1, px / .16);
        bubble.style.opacity = alpha.toFixed(3);
        bubble.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + drift.toFixed(1) + 'px,0) scale(' + grow.toFixed(3) + ')';
        bubble.style.zIndex = String(2 + timing[i].lane);
      });
    };
    const wake = () => {
      if (!running || !visible || obscured || raf) return;
      lastTs = 0; raf = requestAnimationFrame(update);
    };
    const setPaused = (paused) => {
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pauseText.textContent = paused ? '继续飘屏' : '暂停飘屏';
      btn.title = paused ? '继续飘屏' : '暂停飘屏（空格键）';
      section.classList.toggle('is-paused', paused);
      running = !paused && !reducedMotion;
      if (!running && raf) { cancelAnimationFrame(raf); raf = 0; }
      else wake();
    };
    relayout();
    // Keep a literal copy of the selected phrases in the DOM for screen readers / find-in-page.
    layer.setAttribute('aria-label', '精选聊天短句：' + normalized.map((m) => m.from + '：' + m.text + '（' + m.count + ' 次）').join('；'));
    layer.setAttribute('role', 'img');
    layer.querySelectorAll('.echo__bubble').forEach((b) => { b.setAttribute('aria-hidden', 'true'); });
    const reveals = $$('.reveal', section);
    if ('IntersectionObserver' in window && !reducedMotion) {
      const echoRevealObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); echoRevealObs.unobserve(entry.target); } });
      }, { threshold: 0.08 });
      reveals.forEach((el) => echoRevealObs.observe(el));
    } else reveals.forEach((el) => el.classList.add('is-visible'));
    // On narrow screens bubble font and padding shrink, so remeasure after fonts load.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { relayout(); if (reducedMotion) paint(); });
    window.addEventListener('resize', () => { relayout(); if (!raf && running) wake(); });
    btn.addEventListener('click', () => setPaused(running));
    if (!reducedMotion) {
      if ('IntersectionObserver' in window) {
        const echoObs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => { visible = entry.isIntersecting; if (visible) wake(); else { if (raf) { cancelAnimationFrame(raf); raf = 0; } } });
        }, { rootMargin: '160px 0px', threshold: 0.01 });
        echoObs.observe(section);
      } else { visible = true; }
      setPaused(false);
      paint();
    } else {
      // Calm mode: show the selected phrases as a readable mosaic of little message chips; no moving marquee.
      section.classList.add('is-still');
      items.forEach((b) => b.classList.add('at-rest'));
      pauseText.textContent = '已降低动效';
      btn.disabled = true; btn.setAttribute('aria-label', '已按系统设置降低动效，无需播放');
      foot.classList.add('is-still');
    }
    echoMotion = {
      setObscured(value) { obscured = value; if (value && raf) { cancelAnimationFrame(raf); raf = 0; } else if (!value) wake(); },
      get running() { return running; }
    };
  })();

  // A saved or renamed copy still keeps the book's own title.
  document.title = '把这一年，说给你听 · ' + couple.name + ' & ' + couple.from;

})();

/* ============================================================
   PAVITRA RAJPAL — portfolio behaviour
   ============================================================ */

/* ------------------------------------------------------------
   >>> EDIT YOUR CONTACT DETAILS HERE — THIS IS THE ONLY PLACE.
   Every page picks these up automatically.
------------------------------------------------------------ */
const CONTACT = {
  email:     'pavitrarajpal@gmail.com',
  instagram: 'https://www.instagram.com/pavitra_rajpal/',
  youtube:   'https://youtube.com/@pavitrarajpal',
  linkedin:  'https://www.linkedin.com/in/pavitra-rajpal-926125325/',
  spotify:   'https://open.spotify.com/user/kit7znlpjijyza0zivyz1aqaz?si=e7b013ccaa2f4a81',
  pinterest: 'https://in.pinterest.com/pavitrapsps/'
};

(function () {
  'use strict';

  /* --------------------------------------------------------
     1. Wire up contact links from CONTACT
  -------------------------------------------------------- */
  function applyContact() {
    document.querySelectorAll('[data-contact]').forEach(function (el) {
      var key = el.dataset.contact;
      var href, text;

      if (key === 'email') {
        href = 'mailto:' + CONTACT.email;
        text = CONTACT.email;
      } else if (CONTACT[key]) {
        href = CONTACT[key];
        text = '@' + CONTACT[key].replace(/\/$/, '').split('/').pop().replace(/^@/, '');
      } else {
        return;
      }

      if (el.tagName === 'A') el.href = href;
      if (el.dataset.contactText === 'value') el.textContent = text;
    });
  }

  /* --------------------------------------------------------
     2. Typewriter for the home tagline
  -------------------------------------------------------- */
  function typewriter() {
    var host = document.querySelector('[data-type]');
    if (!host) return;

    var full = host.dataset.type;

    // she's a morning person — let the greeting know what time it is
    if (host.dataset.greet !== undefined) {
      var h = new Date().getHours();
      var greeting = h < 12 ? 'good morning!'
                   : h < 17 ? 'good afternoon!'
                   : h < 22 ? 'good evening!'
                            : 'up late too?';
      full = greeting + ' ' + full;
    }
    var caret = document.createElement('span');
    caret.className = 'caret';
    caret.textContent = '|';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      host.textContent = full;
      host.appendChild(caret);
      return;
    }

    var out = document.createElement('span');
    host.textContent = '';
    host.append(out, caret);

    var i = 0;
    function step() {
      if (i <= full.length) {
        out.textContent = full.slice(0, i++);
        setTimeout(step, 42);
      }
    }

    // on the home intro, start typing once the objects have landed
    var intro = host.closest('[data-intro]');
    if (intro) {
      intro.addEventListener('intro:landed', step, { once: true });
    } else {
      step();
    }
  }

  /* --------------------------------------------------------
     7. Home intro: objects burst out from behind the name
        The intro section is taller than the screen and its stage
        is sticky, so scrolling through it drives a 0 → 1 progress.
        Each object starts hidden behind the name — small, spun
        round — and travels out to its spot as that progress grows.
        Scrolling back up pulls them in again.
  -------------------------------------------------------- */
  function initIntro() {
    var wrap = document.querySelector('[data-intro]');
    if (!wrap) return;

    var stage = wrap.querySelector('.intro');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var flies = [].map.call(stage.querySelectorAll('.fly'), function (el) {
      return { el: el, dx: 0, dy: 0, spin: 0 };
    });

    var STAGGER = 0.02;   // each object leaves a touch after the one before
    var SPAN = 0.6;       // share of the scroll one object takes to land
    var END = STAGGER * (flies.length - 1) + SPAN;   // everything has landed here

    var landed = false;
    var flight = 0;       // 0 → 1 across the whole burst

    function clamp(n) { return Math.min(1, Math.max(0, n)); }
    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
    function smooth(t) { return t * t * (3 - 2 * t); }

    var CHOC = [72, 40, 28], PEONY = [243, 201, 213];
    function mix(a, b, t) {
      return 'rgb(' + a.map(function (v, k) { return Math.round(v + (b[k] - v) * t); }).join(',') + ')';
    }

    // where every object would sit with no transform, relative to the centre
    function measure() {
      var w = window.innerWidth, h = window.innerHeight;
      var s = w <= 720 ? Math.min(w / 700, h / 1400) : Math.min(w / 1400, h / 860);
      stage.style.setProperty('--s', Math.max(0.42, Math.min(1.25, s)).toFixed(3));

      flies.forEach(function (f) { f.el.style.transform = 'none'; });
      var sr = stage.getBoundingClientRect();
      var cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 2;
      flies.forEach(function (f) {
        var r = f.el.getBoundingClientRect();
        f.dx = cx - (r.left + r.width / 2);
        f.dy = cy - (r.top + r.height / 2);
        // a longer throw spins more, turning the way it travels
        f.spin = Math.max(-260, Math.min(260, -f.dx * 0.5));
      });
    }

    function progress() {
      if (still) return 1;
      var total = wrap.offsetHeight - window.innerHeight;
      return total > 0 ? clamp(-wrap.getBoundingClientRect().top / total) : 1;
    }

    var ticking = false;
    function render() {
      ticking = false;
      var p = progress();
      flight = clamp(p / END);

      flies.forEach(function (f, i) {
        var t = clamp((p - i * STAGGER) / SPAN);
        var e = easeOut(t), q = 1 - e;
        f.el.style.transform =
          'translate(' + (f.dx * q).toFixed(1) + 'px,' + (f.dy * q).toFixed(1) + 'px) ' +
          'rotate(' + (f.spin * q).toFixed(1) + 'deg) scale(' + (0.3 + 0.7 * e).toFixed(3) + ')';
        f.el.style.opacity = Math.min(1, t * 2.2).toFixed(3);
        // clickable as soon as it has settled, not only once every object has
        f.el.classList.toggle('is-set', t >= 0.85);
      });

      var e = easeOut(flight);
      stage.style.setProperty('--name-scale', (1 - 0.12 * e).toFixed(3));
      stage.style.setProperty('--hint-o', (1 - clamp(p * 6)).toFixed(2));

      // brown fades to peony as the objects arrive, and the name swaps
      // from peony to brown so it stays readable; the star turns slowly
      var m = smooth(clamp((flight - 0.1) / 0.75));
      if (m >= 1) {
        // fully peony: from here the opening screen follows the page
        // colour, so it fades along with the section scrolling in
        stage.style.setProperty('--intro-bg', 'var(--page-bg)');
        stage.style.setProperty('--intro-fg', 'var(--page-fg)');
        stage.style.setProperty('--star-o', '0');   // it has melted in; keep it gone
        stage.style.setProperty('--intro-mix', 'var(--peony-mix)');
      } else {
        stage.style.setProperty('--star-o', '1');
        stage.style.setProperty('--intro-bg', mix(CHOC, PEONY, m));
        stage.style.setProperty('--intro-mix', m.toFixed(3));
        // the text flips quickly around the middle of the fade, so it spends
        // as little time as possible the same shade as the background
        stage.style.setProperty('--intro-fg', mix(PEONY, CHOC, smooth(clamp((m - 0.3) / 0.3))));
      }
      stage.style.setProperty('--star-rot', (p * 72).toFixed(2) + 'deg');

      var now = flight >= 0.999;
      if (now !== landed) {
        landed = now;
        stage.classList.toggle('is-landed', landed);
        if (landed) wrap.dispatchEvent(new CustomEvent('intro:landed'));
      }
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(render);
    }

    // tabbing onto a hidden object: skip ahead so the objects are out
    wrap.addEventListener('focusin', function () {
      if (landed) return;
      window.scrollTo(0, wrap.offsetTop + wrap.offsetHeight - window.innerHeight);
    });

    if (still) wrap.classList.add('is-still');
    measure();
    render();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { measure(); render(); });
    // fonts and images can shift the layout once they arrive
    window.addEventListener('load', function () { measure(); render(); });
  }

  /* --------------------------------------------------------
     3. Drag-to-move for .pin and .float elements
        Pointer events, so mouse + touch both work.
        A drag suppresses the click so links don't fire.
  -------------------------------------------------------- */
  function draggable(el) {
    var dx = 0, dy = 0, startX = 0, startY = 0, moved = false, active = false;

    // remember any offset already applied
    var base = { x: 0, y: 0 };

    el.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      active = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener('pointermove', function (e) {
      if (!active) return;
      dx = e.clientX - startX;
      dy = e.clientY - startY;

      if (!moved && Math.hypot(dx, dy) > 4) {
        moved = true;
        el.classList.add('is-dragging');
      }
      if (!moved) return;

      var rot = getComputedStyle(el).getPropertyValue('--rot') || '0deg';
      el.style.transform =
        'translate(' + (base.x + dx) + 'px,' + (base.y + dy) + 'px) rotate(' + rot.trim() + ')';
    });

    function end(e) {
      if (!active) return;
      active = false;
      if (moved) {
        base.x += dx;
        base.y += dy;
        // let the click handler below see that this was a drag
        el.dataset.justDragged = '1';
        setTimeout(function () { delete el.dataset.justDragged; }, 0);
      }
      el.classList.remove('is-dragging');
      if (e && e.pointerId !== undefined && el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
    }

    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);

    el.addEventListener('click', function (e) {
      if (el.dataset.justDragged) {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }

  function initDrag() {
    if (window.matchMedia('(max-width: 720px)').matches) return;  // no drag on small screens
    document.querySelectorAll('.pin, .float').forEach(draggable);
  }

  /* --------------------------------------------------------
     Doodles: the handwritten notes and the ovals around titles
     draw themselves in once they scroll into view
  -------------------------------------------------------- */
  // the closing star turns as the last page scrolls in, like the opening one
  function initEndStar() {
    var sect = document.querySelector('.sect--end');
    var star = sect && sect.querySelector('.end__star');
    if (!star || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ticking = false;
    function update() {
      ticking = false;
      var r = sect.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
      sect.style.setProperty('--end-rot', (-p * 72).toFixed(2) + 'deg');
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // gallery film strip: tap a frame to show its colour print (touch screens have no hover)
  function initFilm() {
    var film = document.querySelector('.filmstrip');
    if (!film) return;
    function closeAll() {
      film.querySelectorAll('.film__frame.is-open').forEach(function (f) { f.classList.remove('is-open'); });
      film.classList.remove('is-holding');
    }
    film.addEventListener('click', function (e) {
      if (!window.matchMedia('(hover: none)').matches) return;
      var frame = e.target.closest('.film__frame');
      if (!frame) return;
      var wasOpen = frame.classList.contains('is-open');
      closeAll();
      if (!wasOpen) { frame.classList.add('is-open'); film.classList.add('is-holding'); }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.filmstrip')) closeAll();
    });
  }

  // heading loops. Each loop is redrawn at its heading's real size (a stretched
  // svg leaves the pen stroke short on wide titles), then it closes while you
  // scroll down towards the end and opens again while you scroll back up.
  function initLoops() {
    var titles = Array.prototype.slice.call(document.querySelectorAll('.sect__title--circled'));
    if (!titles.length) return;
    var loops = titles.map(function (t) {
      var svg = t.querySelector('.oval');
      var path = svg.querySelector('path');
      return { title: t, svg: svg, path: path, tpl: path.getAttribute('d') };
    });
    function fit() {
      loops.forEach(function (l) {
        var r = l.svg.getBoundingClientRect();
        var w = Math.max(1, r.width), h = Math.max(1, r.height);
        var i = 0;
        var d = l.tpl.replace(/-?\d+(\.\d+)?/g, function (n) {
          var v = parseFloat(n) * (i++ % 2 === 0 ? w / 300 : h / 120);
          return v.toFixed(1);
        });
        l.svg.setAttribute('viewBox', '0 0 ' + w.toFixed(1) + ' ' + h.toFixed(1));
        l.path.setAttribute('d', d);
      });
    }
    fit();
    window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var lastY = window.scrollY, down = true, ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY;
      if (y !== lastY) down = y > lastY;
      lastY = y;
      var vh = window.innerHeight;
      loops.forEach(function (l) {
        var r = l.title.getBoundingClientRect();
        var inView = r.bottom > vh * 0.08 && r.top < vh * 0.92;
        // in view: follow the scroll direction. Out of view: closed once passed, open before.
        var closed = reduce ? true : (inView ? down : r.bottom <= vh * 0.08);
        l.title.classList.toggle('is-drawn', closed);
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function initDoodles() {
    var items = document.querySelectorAll('.doodle');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-drawn'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-drawn');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* --------------------------------------------------------
     4. Reveal on scroll
  -------------------------------------------------------- */
  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }

    var fired = false;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, n) {
        if (!entry.isIntersecting) return;
        fired = true;
        var el = entry.target;
        setTimeout(function () { el.classList.add('in'); }, n * 70);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });

    // failsafe: if the observer never reports anything, show everything
    // rather than leaving the page blank
    setTimeout(function () {
      if (fired) return;
      io.disconnect();
      items.forEach(function (el) { el.classList.add('in'); });
    }, 2500);
  }

  /* --------------------------------------------------------
     4c. Music: lite YouTube embeds
         The sleeve is just paper until it is clicked. Only then
         does an iframe get created, so no YouTube script runs and
         no cookies are set for visitors who never press play.
         Uses youtube-nocookie.com even after that.
  -------------------------------------------------------- */
  function initMusic() {
    var sleeves = document.querySelectorAll('.sleeve[data-yt]');
    if (!sleeves.length) return;

    sleeves.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.yt;
        if (!id || btn.classList.contains('is-playing')) return;

        // stop whatever else is playing — one track at a time
        document.querySelectorAll('.sleeve.is-playing').forEach(function (other) {
          if (other !== btn) resetSleeve(other);
        });

        var wrap = document.createElement('span');
        wrap.className = 'sleeve__frame';

        var frame = document.createElement('iframe');
        frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
                    '?autoplay=1&rel=0&modestbranding=1';
        frame.title = btn.getAttribute('aria-label') || 'Cover';
        frame.allow = 'accelerometer; encrypted-media; picture-in-picture';
        frame.setAttribute('allowfullscreen', '');
        frame.referrerPolicy = 'strict-origin-when-cross-origin';

        wrap.appendChild(frame);
        btn.dataset.sleeveHtml = btn.innerHTML;   // keep the paper sleeve to restore
        btn.innerHTML = '';
        btn.appendChild(wrap);
        btn.classList.add('is-playing');
      });
    });

    function resetSleeve(btn) {
      if (!btn.dataset.sleeveHtml) return;
      btn.innerHTML = btn.dataset.sleeveHtml;     // kills the iframe, stops the audio
      btn.classList.remove('is-playing');
    }
  }

  /* --------------------------------------------------------
     5. Missing photos degrade to the paper placeholder
  -------------------------------------------------------- */
  function initImgFallback() {
    // .sleeve__art is a YouTube thumbnail — a mistyped video id would
    // otherwise leave a broken-image icon on the sleeve
    document.querySelectorAll('.slot img, .sleeve__art').forEach(function (img) {
      img.addEventListener('error', function () { img.remove(); });
      if (img.complete && img.naturalWidth === 0) img.remove();
    });
  }

  /* --------------------------------------------------------
     6. Contact form — no backend, so hand off to the mail app
  -------------------------------------------------------- */
  function initForm() {
    var form = document.querySelector('[data-mailto-form]');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.elements.name.value || '').trim();
      var from = (form.elements.email.value || '').trim();
      var msg  = (form.elements.message.value || '').trim();

      var body = msg + '\n\n— ' + name + (from ? ' (' + from + ')' : '');
      window.location.href =
        'mailto:' + CONTACT.email +
        '?subject=' + encodeURIComponent('Hello from your site — ' + name) +
        '&body=' + encodeURIComponent(body);
    });
  }

  /* --------------------------------------------------------
     7b. Section colours
         The page holds a section's colour while you read it, then
         fades background and text into the next section's colours
         as that section rises into view.
  -------------------------------------------------------- */
  function initSectionFade() {
    var sections = document.querySelectorAll('.sect[data-tone]');
    if (!sections.length) return;
    var body = document.body;
    var TONES = {
      choc:  { bg: [72, 40, 28],    fg: [243, 201, 213] },
      peony: { bg: [243, 201, 213], fg: [72, 40, 28] }
    };
    // the page starts peony, where the opening screen leaves off
    var start = TONES.peony;

    function mixRGB(a, b, t) {
      return a.map(function (v, k) { return v + (b[k] - v) * t; });
    }
    function css(c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; }

    var queued = false;
    function paint() {
      queued = false;
      var vh = window.innerHeight;
      var bg = start.bg, fg = start.fg;
      [].forEach.call(sections, function (sec) {
        var tone = TONES[sec.dataset.tone];
        // 0 when the section's top reaches the bottom of the screen,
        // 1 once it's a third of the way up
        var t = (vh - sec.getBoundingClientRect().top) / (vh * 0.67);
        t = Math.min(1, Math.max(0, t));
        t = t * t * (3 - 2 * t);
        bg = mixRGB(bg, tone.bg, t);
        fg = mixRGB(fg, tone.fg, t);
      });
      body.style.setProperty('--page-bg', css(bg));
      body.style.setProperty('--page-fg', css(fg));
      // how far toward peony we are: fades the pink cloth texture over the leather
      body.style.setProperty('--peony-mix', Math.min(1, Math.max(0, (bg[0] - 72) / 171)).toFixed(3));
    }
    function onScroll() {
      if (!queued) { queued = true; requestAnimationFrame(paint); }
    }
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  /* --------------------------------------------------------
     8. The cat, bottom-left on every section
        Her eyes follow the cursor (or a finger), she blinks slowly
        every 3–5 seconds, and clicking her opens the section menu.
  -------------------------------------------------------- */
  function initCat() {
    var cat = document.querySelector('[data-cat]');
    if (!cat) return;
    var menu = document.getElementById(cat.getAttribute('aria-controls'));
    var balls = cat.querySelectorAll('.cat__eye i');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var pointer = null, queued = false;
    function look() {
      queued = false;
      if (!pointer) return;
      [].forEach.call(balls, function (ball) {
        var r = ball.parentNode.getBoundingClientRect();
        var ex = r.left + r.width / 2, ey = r.top + r.height / 2;
        var a = Math.atan2(pointer.y - ey, pointer.x - ex);
        var reach = r.width * 0.13 * Math.min(1, Math.hypot(pointer.x - ex, pointer.y - ey) / 160);
        ball.style.setProperty('--ex', (Math.cos(a) * reach).toFixed(1) + 'px');
        ball.style.setProperty('--ey', (Math.sin(a) * reach).toFixed(1) + 'px');
      });
    }
    window.addEventListener('pointermove', function (e) {
      pointer = { x: e.clientX, y: e.clientY };
      if (!queued) { queued = true; requestAnimationFrame(look); }
    }, { passive: true });

    if (!still) {
      (function blink() {
        setTimeout(function () {
          cat.classList.add('is-blink');
          setTimeout(function () {
            cat.classList.remove('is-blink');
            blink();
          }, 420);
        }, 3000 + Math.random() * 2000);
      })();
    }

    if (!menu) return;
    function setOpen(open) {
      menu.hidden = !open;
      cat.setAttribute('aria-expanded', String(open));
      cat.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) { var first = menu.querySelector('a'); if (first) first.focus(); }
    }
    cat.addEventListener('click', function () { setOpen(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !cat.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); cat.focus(); }
    });
  }

  /* -------------------------------------------------------- */
  function boot() {
    applyContact();
    typewriter();
    initDrag();
    initMusic();
    initReveal();
    initImgFallback();
    initForm();
    initIntro();
    initSectionFade();
    initCat();
    initDoodles();
    initLoops();
    initFilm();
    initEndStar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

(function () {
  'use strict';

  var API = '/api/v1';
  var SLIDE_MS = 9000;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  document.documentElement.classList.add('js');

  function getJson(path) {
    return fetch(API + path).then(function (r) {
      if (!r.ok) throw new Error('Request failed');
      return r.json();
    });
  }

  /* ---------- Smooth scrolling with inertia (mouse wheel only; touch stays native) ---------- */
  var lenis = null;
  if (!reduceMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.075, anchors: { offset: -76 } });
  }

  /* ---------- Header and menu ---------- */
  var header = $('top');
  function onScroll() { header.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menu = $('menu');
  $('menuOpen').addEventListener('click', function () {
    menu.showModal();
    if (lenis) lenis.stop();
    document.body.classList.add('is-locked');
  });
  $('menuClose').addEventListener('click', function () { menu.close(); });
  menu.addEventListener('close', function () {
    document.body.classList.remove('is-locked');
    if (lenis) lenis.start();
  });
  menu.addEventListener('click', function (e) {
    var link = e.target.closest('a');
    if (!link) return;
    document.body.classList.remove('is-locked');
    menu.close();
    var hash = link.getAttribute('href');
    if (lenis && hash.charAt(0) === '#') {
      e.preventDefault();
      lenis.start();
      lenis.scrollTo(hash, { offset: -76 });
    }
  });

  /* ---------- Hero slideshow ---------- */
  var hero = $('hero');
  var slidesBox = $('slides');
  var ticksBox = $('slideTicks');
  var pauseBtn = $('slidePause');
  var slides = [];
  var ticks = [];
  var current = 0;
  var paused = reduceMotion;
  var glide = null;

  hero.style.setProperty('--slide-time', SLIDE_MS + 'ms');

  function showSlide(next) {
    if (next === current) return;
    slidesBox.classList.remove('slides-intro');
    slides[current].classList.remove('is-active');
    slides[next].classList.add('is-active');
    glide = { from: slides[current], to: slides[next], start: performance.now() };
    current = next;
    updateTicks();
  }

  function updateTicks() {
    ticks.forEach(function (t, i) {
      t.classList.toggle('is-done', i < current);
      t.classList.toggle('is-active', i === current);
      if (i === current) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
  }

  function setPaused(value) {
    paused = value;
    hero.classList.toggle('is-paused', paused);
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  }

  function setupSlides() {
    slides = Array.prototype.slice.call(slidesBox.children);
    current = 0;
    glide = null;
    ticksBox.textContent = '';
    ticks = slides.map(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tick';
      b.setAttribute('aria-label', 'Photo ' + (i + 1) + ' of ' + slides.length);
      var bar = document.createElement('i');
      // The progress line is the timer: when it fills up, the next photo opens.
      bar.addEventListener('animationend', function () {
        if (!paused && slides.length > 1) showSlide((current + 1) % slides.length);
      });
      var num = document.createElement('span');
      num.textContent = String(i + 1).padStart(2, '0');
      b.append(num, bar);
      b.addEventListener('click', function () { showSlide(i); });
      ticksBox.appendChild(b);
      return b;
    });
    updateTicks();
    slides.forEach(loadSize);
    placeWords();
  }

  // Letters are a window onto the photo. The photo fills the hero ("cover"), so the same
  // size and position are worked out here and applied behind the letters.
  var view = { w: 0, h: 0, wordTop: 0 };
  var wordShift = { x: 0, y: 0, photoY: 0 };

  function loadSize(slide) {
    var match = /url\((['"]?)(.*?)\1\)/.exec(slide.style.getPropertyValue('--photo'));
    if (!match) return;
    var img = new Image();
    img.onload = function () {
      slide.ratio = img.naturalWidth / img.naturalHeight;
      placeWords();
      slide.lastElementChild.classList.add('is-ready');
    };
    img.src = match[2];
  }

  function placeWords() {
    view.w = hero.offsetWidth;
    view.h = hero.offsetHeight;
    slides.forEach(function (s) {
      if (!s.ratio) return;
      s.photoW = Math.max(view.w, view.h * s.ratio);
      s.photoH = s.photoW / s.ratio;
      s.lastElementChild.style.backgroundSize = 'auto, ' + s.photoW + 'px ' + s.photoH + 'px';
      view.wordTop = view.h - s.lastElementChild.offsetHeight;
      moveWord(s, wordShift.x, wordShift.y, wordShift.photoY);
    });
  }

  function moveWord(slide, x, y, photoY) {
    if (!slide.ratio) return;
    var word = slide.lastElementChild;
    var left = (view.w - slide.photoW) / 2 - x;
    var top = (view.h - slide.photoH) / 2 + photoY - view.wordTop - y;
    word.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
    word.style.backgroundPosition = '0 0, ' + left.toFixed(2) + 'px ' + top.toFixed(2) + 'px';
  }
  window.addEventListener('resize', placeWords);

  function makeSlide(url, active) {
    var slide = document.createElement('div');
    slide.className = 'slide' + (active ? ' is-active' : '');
    slide.style.setProperty('--photo', 'url(' + JSON.stringify(url) + ')');
    var photo = document.createElement('div');
    photo.className = 'slide__photo';
    var word = document.createElement('div');
    word.className = 'slide__word';
    word.textContent = 'WINDOOR';
    slide.append(photo, word);
    return slide;
  }

  pauseBtn.addEventListener('click', function () { setPaused(!paused); });
  setPaused(paused);
  setupSlides();

  // Photos managed in the admin panel replace the built-in ones.
  getJson('/content/hero-slides').then(function (data) {
    var urls = (data.slides || []).map(function (s) { return s.imageUrl; }).filter(Boolean);
    if (!urls.length) return;
    slidesBox.replaceChildren.apply(slidesBox, urls.map(function (u, i) { return makeSlide(u, i === 0); }));
    setupSlides();
  }).catch(function () { /* keep the built-in photos */ });

  /* ---------- Catalogue items from the admin panel ---------- */
  getJson('/products').then(function (data) {
    var products = data.products || [];
    if (!products.length) return;
    products.forEach(function (p) {
      var li = document.createElement('li');
      if (p.imageUrl) {
        var img = document.createElement('img');
        img.src = p.imageUrl;
        img.alt = '';
        img.loading = 'lazy';
        li.appendChild(img);
      }
      var text = document.createElement('div');
      text.textContent = p.title;
      if (p.description) {
        var note = document.createElement('span');
        note.textContent = p.description;
        text.appendChild(note);
      }
      var price = document.createElement('b');
      price.textContent = p.price;
      li.append(text, price);
      $('stockList').appendChild(li);
    });
    $('stock').hidden = false;
  }).catch(function () { /* section stays hidden */ });

  /* ---------- Window section drawing ---------- */
  var partButtons = document.querySelectorAll('[data-for]');
  function showPart(name) {
    partButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.for === name)); });
    document.querySelectorAll('[data-part]').forEach(function (g) { g.classList.toggle('is-on', g.dataset.part === name); });
  }
  partButtons.forEach(function (b) {
    b.addEventListener('click', function () { showPart(b.dataset.for); });
    b.addEventListener('mouseenter', function () { showPart(b.dataset.for); });
  });
  showPart('glass');

  /* ---------- Ideas carousel ---------- */
  var track = $('conceptTrack');
  var prev = $('conceptPrev');
  var next = $('conceptNext');
  function moveTrack(dir) {
    var step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    track.scrollBy({ left: dir * step, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  function updateTrack() {
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
  }
  prev.addEventListener('click', function () { moveTrack(-1); });
  next.addEventListener('click', function () { moveTrack(1); });
  track.addEventListener('scroll', updateTrack, { passive: true });
  window.addEventListener('resize', updateTrack);
  updateTrack();

  /* ---------- Estimate form ---------- */
  var form = $('estimate');
  var steps = Array.prototype.slice.call(form.querySelectorAll('[data-step]'));
  var errorBox = $('formError');
  var nextBtn = $('formNext');
  var nextLabel = $('formNextLabel');
  var backBtn = $('formBack');
  var done = $('formDone');
  var stepIndex = 0;

  function showStep(i, moveFocus) {
    stepIndex = i;
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    $('formProgress').textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
    $('formBar').style.transform = 'scaleX(' + (i + 1) / steps.length + ')';
    backBtn.hidden = i === 0;
    nextLabel.textContent = i === steps.length - 1 ? 'Send request' : 'Next';
    errorBox.textContent = '';
    if (moveFocus) steps[i].querySelector('legend').focus();
  }

  function stepError() {
    var data = new FormData(form);
    if (stepIndex === 0 && !data.get('building')) return { text: 'Choose the type of building to continue.' };
    if (stepIndex === 1 && !data.getAll('need').length) return { text: 'Choose at least one option. "Not sure yet" is fine.' };
    if (stepIndex === 2) {
      if (!data.get('name').trim()) return { text: 'Enter your name.', field: form.elements.name };
      if (!data.get('email').trim() || !form.elements.email.checkValidity()) {
        return { text: 'Enter an email address like name@example.com.', field: form.elements.email };
      }
    }
    return null;
  }

  function buildMessage(data) {
    var lines = [
      'Building: ' + data.get('building'),
      'Needs: ' + data.getAll('need').join(', '),
      'Timing: ' + data.get('timing'),
    ];
    if (data.get('location').trim()) lines.push('Town: ' + data.get('location').trim());
    if (data.get('comment').trim()) lines.push('Comment: ' + data.get('comment').trim());
    return lines.join('\n');
  }

  function send() {
    var data = new FormData(form);
    var email = data.get('email').trim();
    nextBtn.disabled = true;
    nextLabel.textContent = 'Sending';
    fetch(API + '/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: data.get('name').trim(), phone: data.get('phone').trim(), email: email, message: buildMessage(data) }),
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (body) {
        if (!r.ok) throw new Error(r.status === 400 && body.message ? body.message : '');
      });
    }).then(function () {
      $('formDoneEmail').textContent = email;
      form.hidden = true;
      done.hidden = false;
      done.focus();
      form.reset();
    }).catch(function (err) {
      errorBox.textContent = (err instanceof TypeError ? '' : err.message) || 'The request was not sent. Try again, or call us.';
    }).finally(function () {
      nextBtn.disabled = false;
      nextLabel.textContent = 'Send request';
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
    var problem = stepError();
    if (problem) {
      errorBox.textContent = problem.text;
      if (problem.field) {
        problem.field.setAttribute('aria-invalid', 'true');
        problem.field.focus();
      }
      return;
    }
    if (stepIndex < steps.length - 1) showStep(stepIndex + 1, true);
    else send();
  });
  form.addEventListener('input', function (e) {
    e.target.removeAttribute('aria-invalid');
    errorBox.textContent = '';
  });
  backBtn.addEventListener('click', function () { showStep(stepIndex - 1, true); });
  $('formAgain').addEventListener('click', function () {
    done.hidden = true;
    form.hidden = false;
    showStep(0, true);
  });

  /* ---------- Motion loop: layers move at different speeds ---------- */
  function startMotion() {
    var panel = document.querySelector('.hero__text');
    var captions = Array.prototype.slice.call(document.querySelectorAll('.product__name'));
    // speed: vertical shift, slide: horizontal shift, both per pixel of distance from the screen centre
    var layers = [];
    function addLayer(el, box, speed, axis) { layers.push({ el: el, box: box, speed: speed, axis: axis, top: 0, height: 0 }); }
    document.querySelectorAll('[data-speed]').forEach(function (el) { addLayer(el, el, parseFloat(el.dataset.speed), 'y'); });
    document.querySelectorAll('[data-slide]').forEach(function (el) { addLayer(el, el.closest('section'), parseFloat(el.dataset.slide), 'x'); });
    if (window.innerWidth > 760) {
      document.querySelectorAll('.product').forEach(function (el, i) { addLayer(el, el, i % 2 ? 0.1 : 0.03, 'y'); });
      captions.forEach(function (el) {
        addLayer(el, el, 0.17, 'y');
        addLayer(el.nextElementSibling, el, 0.17, 'y');
      });
    }

    // Positions are read once and after layout changes, never inside the loop.
    function measure() {
      layers.forEach(function (l) {
        var top = 0;
        for (var n = l.box; n; n = n.offsetParent) top += n.offsetTop;
        l.top = top;
        l.height = l.box.offsetHeight;
      });
      heroHeight = hero.offsetHeight;
      viewH = window.innerHeight;
    }
    var heroHeight = 0;
    var viewH = 0;
    measure();
    new ResizeObserver(measure).observe(document.body);
    window.addEventListener('resize', measure);

    var mouse = { x: 0, y: 0 };
    var eased = { x: 0, y: 0 };
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (finePointer) {
      window.addEventListener('mousemove', function (e) {
        mouse.x = e.clientX / window.innerWidth - 0.5;
        mouse.y = e.clientY / viewH - 0.5;
      }, { passive: true });
    }

    // Cursor ring: follows with a lag, fills up over links, steps aside for the yellow circles
    var ring = $('cursor');
    var ringNow = { x: 0, y: 0, scale: 0.7 };
    var ringTo = { x: 0, y: 0, scale: 0.7 };
    if (finePointer) {
      window.addEventListener('pointermove', function (e) {
        ringTo.x = e.clientX;
        ringTo.y = e.clientY;
        if (ring.classList.contains('is-on')) return;
        ringNow.x = ringTo.x;
        ringNow.y = ringTo.y;
        ring.classList.add('is-on');
      }, { passive: true });
      document.addEventListener('pointerover', function (e) {
        var over = !!e.target.closest('a, button, label, input, select, textarea');
        var onCircle = !!e.target.closest('.round, .concepts__nav button');
        ringTo.scale = onCircle ? 0 : over ? 1.15 : 0.7;
        ring.classList.toggle('is-link', over && !onCircle);
      });
      document.documentElement.addEventListener('mouseleave', function () { ring.classList.remove('is-on'); });
    }

    function moveRing() {
      ringNow.x += (ringTo.x - ringNow.x) * 0.16;
      ringNow.y += (ringTo.y - ringNow.y) * 0.16;
      ringNow.scale += (ringTo.scale - ringNow.scale) * 0.14;
      var half = ring.offsetWidth / 2;
      ring.style.transform = 'translate3d(' + (ringNow.x - half).toFixed(1) + 'px,' + (ringNow.y - half).toFixed(1) + 'px,0) scale(' + ringNow.scale.toFixed(3) + ')';
    }

    // Round buttons lean towards the pointer and spring back
    if (finePointer && typeof gsap !== 'undefined') {
      document.querySelectorAll('.round').forEach(function (b) {
        b.addEventListener('mousemove', function (e) {
          var r = b.getBoundingClientRect();
          gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.12, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.6, ease: 'power3.out' });
        });
        b.addEventListener('mouseleave', function () {
          gsap.to(b, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.4)' });
        });
      });
    }

    function easeOut(t) { return 1 - Math.pow(1 - t, 4); }

    function frame(now) {
      if (lenis) lenis.raf(now);
      var scroll = window.scrollY;
      eased.x += (mouse.x - eased.x) * 0.05;
      eased.y += (mouse.y - eased.y) * 0.05;

      if (scroll < heroHeight) {
        // Letters never stand still: slow drift, a pull towards the mouse, and a glide on every new photo.
        var x = (Math.sin(now / 2600) * 10 - eased.x * 40) * Math.min(window.innerWidth / 1200, 1.3);
        var y = Math.cos(now / 3400) * 3 - eased.y * 14;
        var photoShift = scroll * 0.32;
        var shift = 0;
        if (glide) {
          var t = Math.min((now - glide.start) / 2000, 1);
          shift = 90 * (1 - easeOut(Math.max(t, 0)));
          moveWord(glide.from, x - 90 + shift, y, photoShift);
          if (t === 1) glide = null;
        }
        if (slides[current]) {
          wordShift = { x: x, y: y, photoY: photoShift };
          moveWord(slides[current], x + shift, y, photoShift);
          var photoY = 'translate3d(0,' + photoShift.toFixed(2) + 'px,0)';
          slides.forEach(function (s) { s.firstElementChild.style.transform = photoY; });
        }
        panel.style.transform = 'translate3d(0,' + (scroll * -0.14).toFixed(2) + 'px,0)';
      }

      layers.forEach(function (l) {
        var fromCentre = l.top + l.height / 2 - scroll - viewH / 2;
        if (Math.abs(fromCentre) > viewH + l.height / 2) return;
        var d = (fromCentre * l.speed).toFixed(2) + 'px';
        l.el.style.translate = l.axis === 'x' ? d + ' 0' : '0 ' + d;
      });

      if (finePointer) moveRing();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (!reduceMotion) startMotion();

  /* ---------- Reveal on scroll ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.head, .product, .cut').forEach(function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  }
})();

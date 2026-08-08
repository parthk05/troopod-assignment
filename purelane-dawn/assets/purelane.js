(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initReveal(root) {
    var revs = (root || document).querySelectorAll('.rv:not(.pl-observed)');
    if (!revs.length) return;
    if ('IntersectionObserver' in window && !reduce) {
      var ro = new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) {
              e.target.classList.add('in');
              ro.unobserve(e.target);
            }
          });
        },
        { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
      );
      revs.forEach(function (el) {
        el.classList.add('pl-observed');
        ro.observe(el);
      });
    } else {
      revs.forEach(function (el) {
        el.classList.add('in', 'pl-observed');
      });
    }
  }

  function initScenes(root) {
    var stage = (root || document).querySelector('[data-pl-scenes]');
    if (!stage) return;
    var scenes = [].slice.call(stage.querySelectorAll('.scene'));
    var zones = [].slice.call(document.querySelectorAll('[data-scene]'));
    var current = 0;

    function setScene(n) {
      if (n === current) return;
      current = n;
      scenes.forEach(function (s, i) {
        s.classList.toggle('on', i + 1 === n);
      });
      stage.setAttribute('data-d', String(n));
    }

    function pickScene() {
      var focus = window.scrollY + window.innerHeight * 0.5;
      var n = 1;
      for (var i = 0; i < zones.length; i++) {
        var z = zones[i];
        var top = 0;
        var el = z;
        while (el) {
          top += el.offsetTop;
          el = el.offsetParent;
        }
        if (top <= focus) n = parseInt(z.getAttribute('data-scene'), 10) || n;
      }
      setScene(n);
    }

    var prod = document.querySelector('[data-pl-hero-prod]');
    var raf = null;
    var mx = 0;
    var my = 0;

    function frame() {
      raf = null;
      var y = window.scrollY || window.pageYOffset;
      if (!reduce) {
        var wl = stage.querySelectorAll('.water .wl');
        for (var i = 0; i < wl.length; i++) {
          var d = [0.05, 0.09, 0.03, 0.02][i] || 0.05;
          wl[i].style.setProperty('--px', (mx * d * 130).toFixed(1) + 'px');
          wl[i].style.setProperty('--py', (-y * d + my * d * 90).toFixed(1) + 'px');
        }
        if (prod) {
          var f = Math.min(y / 700, 1);
          prod.style.transform =
            'translate3d(' +
            (mx * -16).toFixed(2) +
            'px,' +
            (-f * 54 + my * -10).toFixed(2) +
            'px,0) scale(' +
            (1 - f * 0.06).toFixed(3) +
            ')';
          prod.style.opacity = (1 - f * 0.55).toFixed(3);
        }
      }
      pickScene();
    }

    function onScroll() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    if (!reduce && window.matchMedia('(min-width: 1024px)').matches) {
      window.addEventListener(
        'mousemove',
        function (e) {
          mx = (e.clientX / window.innerWidth - 0.5) * 2;
          my = (e.clientY / window.innerHeight - 0.5) * 2;
          onScroll();
        },
        { passive: true }
      );
    }

    if (!reduce && prod && prod.animate) {
      prod.animate(
        [
          { filter: 'drop-shadow(0 34px 54px rgba(2,20,19,.6))' },
          { filter: 'drop-shadow(0 42px 68px rgba(2,20,19,.68))' },
          { filter: 'drop-shadow(0 34px 54px rgba(2,20,19,.6))' },
        ],
        { duration: 7000, iterations: Infinity, easing: 'ease-in-out' }
      );
    }

    frame();
  }

  function initHero(section) {
    var hstage = section.querySelector('[data-pl-hstage]');
    if (!hstage || hstage.dataset.plReady) return;
    hstage.dataset.plReady = '1';

    var hs = [].slice.call(hstage.querySelectorAll('.hslide'));
    var hd = [].slice.call(section.querySelectorAll('[data-pl-hdots] button'));
    if (!hs.length) return;

    var hi = 0;
    var htimer = null;

    function hgo(n) {
      hi = (n + hs.length) % hs.length;
      hs.forEach(function (s, i) {
        s.classList.toggle('on', i === hi);
      });
      hd.forEach(function (d, i) {
        d.classList.toggle('on', i === hi);
        d.setAttribute('aria-pressed', i === hi ? 'true' : 'false');
      });
    }

    function hplay() {
      if (!htimer && !reduce && hs.length > 1) {
        htimer = setInterval(function () {
          hgo(hi + 1);
        }, 3800);
      }
    }

    function hstop() {
      if (htimer) {
        clearInterval(htimer);
        htimer = null;
      }
    }

    hd.forEach(function (d, i) {
      d.addEventListener('click', function () {
        hstop();
        hgo(i);
        hplay();
      });
    });

    hstage.addEventListener('mouseenter', hstop);
    hstage.addEventListener('mouseleave', hplay);
    hstage.addEventListener('focusin', hstop);
    hstage.addEventListener('focusout', function (e) {
      if (!hstage.contains(e.relatedTarget)) hplay();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            e.isIntersecting ? hplay() : hstop();
          });
        },
        { threshold: 0.2 }
      ).observe(hstage);
    } else {
      hplay();
    }

    hgo(0);
  }

  function initSection(section) {
    if (!section) return;
    initReveal(section);
    if (section.querySelector('[data-pl-hstage]')) initHero(section);
    if (section.querySelector('[data-pl-scenes]')) initScenes(section);
  }

  function boot() {
    document.querySelectorAll('.shopify-section').forEach(initSection);
    initReveal(document);
    var atm = document.querySelector('[data-pl-scenes]');
    if (atm) initScenes(atm.closest('.shopify-section') || document);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', function (e) {
    initSection(e.target);
  });

  document.addEventListener('shopify:section:reorder', function () {
    initReveal(document);
  });
})();

/* Under the Tree – preview site behaviour (no dependencies) */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  // Silent looping videos: make sure they start on every browser.
  $$('video[data-loop]').forEach(function (v) {
    v.muted = true; v.setAttribute('muted', '');
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); return; }
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });

  // Links that are not ready yet (social, WhatsApp, galleries) should not jump to the top.
  $$('a[href="#"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });

  var UTT = window.UTT = {};

  /* ---------- Home ---------- */
  UTT.home = function () {
    var dock = document.getElementById('dock');
    function onScroll() { if (dock) dock.classList.toggle('hide', window.scrollY <= 520); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    var cfg = { ideas: { ms: 3400, i: 0 }, quotes: { ms: 8000, i: 0 } };
    var hov = { ideas: false, quotes: false }, tm = {};

    function show(id) {
      var items = $$('[data-item="' + id + '"]'), dashes = $$('[data-dash="' + id + '"]'), n = items.length, i = cfg[id].i;
      items.forEach(function (el, k) {
        var on = k === i;
        el.style.opacity = on ? 1 : 0;
        if (id === 'ideas') el.style.transform = 'translateY(' + (on ? '0' : (k === (i + n - 1) % n ? '-14px' : '14px')) + ')';
        el.setAttribute('aria-hidden', on ? 'false' : 'true');
        var t = el.querySelector('[data-rot]'); if (t) t.style.pointerEvents = on ? 'auto' : 'none';
      });
      dashes.forEach(function (d, k) { d.style.width = k === i ? '28px' : '10px'; d.style.opacity = k === i ? 1 : 0.25; });
    }
    function next(id) { var n = $$('[data-item="' + id + '"]').length; cfg[id].i = (cfg[id].i + 1) % n; show(id); }
    function arm(id) {
      clearTimeout(tm[id]);
      if (reduce) return;
      tm[id] = setTimeout(function () { if (!hov[id]) next(id); arm(id); }, cfg[id].ms);
    }
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest ? e.target.closest('[data-rot]') : null, id = t ? t.getAttribute('data-rot') : null;
      for (var k in hov) { var was = hov[k]; hov[k] = k === id; if (was && !hov[k]) arm(k); }
    });
    document.documentElement.addEventListener('mouseleave', function () { for (var k in hov) if (hov[k]) { hov[k] = false; arm(k); } });
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-rot]') : null; if (!t) return;
      var id = t.getAttribute('data-rot'); next(id); arm(id);
    });
    show('ideas'); show('quotes'); arm('ideas'); arm('quotes');
  };

  /* ---------- Plan with us ---------- */
  UTT.plan = function () {
    var step = 1, sel = {};
    function setIf(name, on) { $$('[data-if="' + name + '"]').forEach(function (el) { el.classList.toggle('hide', !on); }); }
    function render() {
      for (var s = 1; s <= 4; s++) setIf('is' + s, s === step);
      setIf('showBack', step > 1 && step < 4);
      setIf('showNext', step < 4);
      var nb = document.getElementById('nextBtn'); if (nb) nb.textContent = step === 3 ? 'Send my brief' : 'Continue';
      $$('[data-step]').forEach(function (li, k) {
        li.style.opacity = k + 1 === step ? 1 : 0.45;
        li.style.borderTopColor = k + 1 === step ? '#F1CFD6' : 'rgba(255,252,248,.18)';
      });
      $$('button[data-g]').forEach(function (b) {
        var g = b.getAttribute('data-g'), v = b.getAttribute('data-v'), on = (sel[g] || []).indexOf(v) > -1;
        b.style.background = on ? '#561323' : ''; b.style.color = on ? '#FFFCF8' : ''; b.style.borderColor = on ? '#561323' : '';
        b.style.borderStyle = !on && b.getAttribute('data-other') === '1' ? 'dashed' : '';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      ['who', 'occ', 'kind', 'heard'].forEach(function (g) {
        var other = (sel[g] || []).some(function (v) { return /\?$/.test(v); });
        setIf(g + 'Other', other);
      });
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-g], [data-act]') : null; if (!b) return;
      e.preventDefault();
      if (b.hasAttribute('data-g')) {
        var g = b.getAttribute('data-g'), v = b.getAttribute('data-v'), multi = b.getAttribute('data-multi') === '1';
        var cur = sel[g] || [], on = cur.indexOf(v) > -1;
        sel[g] = on ? cur.filter(function (x) { return x !== v; }) : (multi ? cur.concat([v]) : [v]);
      } else {
        // Preview only: "Send my brief" just shows the thank-you screen. Nothing is sent yet.
        step = b.getAttribute('data-act') === 'next' ? Math.min(4, step + 1) : Math.max(1, step - 1);
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }
      render();
    });
    render();
  };
})();

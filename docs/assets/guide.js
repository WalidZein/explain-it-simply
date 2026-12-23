(function () {
  var root = document.documentElement, body = document.body, T = root.dataset;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function all(s, n) { return Array.prototype.slice.call((n || document).querySelectorAll(s)); }

  if (body.dataset.path) {
    put('simply-lang', root.lang === 'ar' ? 'ar' : 'en');

    /* Claude / ChatGPT */
    var setPath = function (p) {
      body.dataset.path = p; put('simply-app', p);
      all('.switch button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.set === p)); });
    };
    var q = new URLSearchParams(location.search).get('app');
    setPath(q === 'chatgpt' || q === 'claude' ? q : get('simply-app') === 'chatgpt' ? 'chatgpt' : 'claude');
    all('.switch button').forEach(function (b) { b.addEventListener('click', function () { setPath(b.dataset.set); }); });

    /* our agreement */
    var sign = document.querySelector('.sign'), yes = sign.textContent;
    var setSign = function (on) { sign.setAttribute('aria-pressed', String(on)); sign.textContent = on ? '✓ ' + sign.dataset.done : yes; };
    setSign(get('simply-agree') === '1');
    sign.addEventListener('click', function () { var on = sign.getAttribute('aria-pressed') !== 'true'; setSign(on); put('simply-agree', on ? '1' : '0'); });

    /* the topic goes straight into every copy of the prompt */
    var input = document.getElementById('topic'), slots = all('.slot');
    slots.forEach(function (s) { s.dataset.empty = s.textContent; });
    var fill = function () { var v = input.value.trim(); slots.forEach(function (s) { s.textContent = v || s.dataset.empty; }); };
    input.addEventListener('input', fill); fill();
    all('.chips button').forEach(function (b) { b.addEventListener('click', function () { input.value = b.textContent; fill(); }); });
  }

  /* copy: only the text for the chosen app */
  function legacyCopy(t) {
    var ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length);
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove(); return ok;
  }
  all('.prompt').forEach(function (card) {
    var btn = card.querySelector('.copy'), timer;
    btn.addEventListener('click', function () {
      var pre = card.querySelector('pre').cloneNode(true);
      all(body.dataset.path === 'claude' ? '.chatgpt' : '.claude', pre).forEach(function (n) { n.remove(); });
      var text = pre.textContent.trim();
      function show(ok) {
        btn.textContent = ok ? T.copied : T.fail; btn.classList.toggle('ok', ok); btn.classList.toggle('fail', !ok);
        clearTimeout(timer); timer = setTimeout(function () { btn.textContent = T.copy; btn.classList.remove('ok', 'fail'); }, ok ? 1600 : 3500);
        if (ok) document.dispatchEvent(new Event('holo:wake'));
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { show(true); }, function () { show(legacyCopy(text)); });
      else show(legacyCopy(text));
    });
  });

  /* holograms: the still pictures stay unless the phone can draw them and motion is welcome */
  var stages = all('.holo'), save = navigator.connection && navigator.connection.saveData;
  if (stages.length && !save && window.DecompressionStream && window.IntersectionObserver && window.WebGL2RenderingContext && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var src = document.currentScript.src.replace(/guide\.js.*$/, 'holo/holo.js');
    var go = function () { (window.requestIdleCallback || setTimeout)(function () { import(src).then(function (m) { m.mount(stages); }).catch(function () {}); }); };
    if (document.readyState === 'complete') go(); else addEventListener('load', go);
  }
})();

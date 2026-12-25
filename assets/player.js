(function () {
  var A = new Audio(), src = '', cur = null, seekTo = null, T = 'Play it all';
  A.preservesPitch = A.webkitPreservesPitch = true;
  function all(q, el) { return [].slice.call((el || document).querySelectorAll(q)); }
  function say(tr, t) { var s = document.querySelector('.st'); if (s.textContent !== t) s.textContent = t; }
  function main(tr, t) { var b = tr.querySelector('.all'); if (b.textContent !== t) { b.textContent = t; b.dataset.i = t === 'Pause' ? 'pause' : 'play'; b.setAttribute('aria-label', t + ': ' + b.dataset.n); } }
  function light(tr, row) { all('.ln.on', tr).forEach(function (r) { if (r !== row) r.classList.remove('on'); }); if (row) row.classList.add('on'); }
  function clear() { if (!cur) return; light(cur.tr); main(cur.tr, T); say(cur.tr, ''); cur.tr.querySelector('.again').hidden = true; cur = null; }
  function fail() { var tr = cur.tr; A.pause(); clear(); src = ''; say(tr, "The audio didn't load. Check your connection, then tap again."); }
  function start() { var me = cur; me.t0 = 0; me.on = false; var p = A.play(); if (p && p.catch) p.catch(function (e) { if (cur === me && e.name !== 'AbortError') fail(); }); }
  function go(tr, from, to, rate, row) {
    clear(); say(tr, ''); cur = { tr: tr, from: from, to: to, row: row };
    light(tr, row); if (!row) main(tr, 'Pause');
    seekTo = from; A.defaultPlaybackRate = rate;
    if (src !== tr.dataset.a || A.error) { src = tr.dataset.a; A.src = src + (from ? '#t=' + from : ''); }
    else if (A.readyState) { A.currentTime = from; seekTo = null; }
    A.playbackRate = rate; start();
  }
  A.addEventListener('loadedmetadata', function () { if (seekTo !== null && Math.abs(A.currentTime - seekTo) > .2) A.currentTime = seekTo; seekTo = null; });
  setInterval(function () {
    if (!cur || cur.held) return;
    var t = A.currentTime, tr = cur.tr;
    if (A.error) return fail();
    if (A.ended || (cur.on && cur.to && t >= cur.to && !A.seeking)) { var whole = !cur.row; A.pause(); clear(); if (whole) say(tr, 'All done! Back to your book.'); return; }
    if (A.paused) return hold();                                       if (A.readyState < 3 || A.seeking || seekTo !== null) {             cur.t0 = cur.t0 || Date.now(); var ms = Date.now() - cur.t0;
      if (ms > 12000) fail(); else if (ms > 400) say(tr, 'Loading\u2026');
      return;
    }
    cur.on = true; cur.t0 = 0; say(tr, '');
    if (!cur.row) { var now = null; all('.ln', tr).forEach(function (r) { if (+r.dataset.s <= t + .05) now = r; }); light(tr, now); }
  }, 25);
  A.addEventListener('play', function () { if (!cur) A.pause(); else if (cur.held) { cur.held = false; main(cur.tr, 'Pause'); say(cur.tr, ''); cur.tr.querySelector('.again').hidden = true; } });
  function hold() { if (cur.row) { A.pause(); clear(); return; } cur.held = true; A.pause(); main(cur.tr, 'Keep going'); say(cur.tr, 'Paused.'); cur.tr.querySelector('.again').hidden = false; }
  function open(id, move) {
    var tr = document.getElementById(id); if (!tr) return;
    var d = tr.querySelector('details'); if (d) d.open = true;
    if (move) { tr.scrollIntoView(); tr.querySelector('.all').focus({ preventScroll: true }); try { history.replaceState(null, '', '#' + id); } catch (e) { } }
  }
  document.addEventListener('click', function (e) {
    var j = e.target.closest('.jump a'); if (j) { e.preventDefault(); open(j.hash.slice(1), true); mark(); return; }
    var b = e.target.closest('.tr button'); if (!b) return; var tr = b.closest('.tr');
    if (b.classList.contains('again')) { tr.querySelector('.all').focus(); return go(tr, 0, 0, 1, null); }
    if (b.classList.contains('all')) {
      if (cur && cur.tr === tr && !cur.row) {
        if (!cur.held) return hold();
        cur.held = false; main(tr, 'Pause'); say(tr, ''); tr.querySelector('.again').hidden = true; A.playbackRate = 1; start(); return;
      }
      return go(tr, 0, 0, 1, null);
    }
    var r = b.closest('.ln'); go(tr, +r.dataset.s, +r.dataset.e, b.classList.contains('p') ? 1 : .7, r);
  });
  function mark() {
    var links = all('.jump a'), y = (document.querySelector('.jump') || { offsetHeight: 0 }).offsetHeight + 60, best = links[0];
    links.forEach(function (a) { var t = document.getElementById(a.hash.slice(1)); if (t && t.getBoundingClientRect().top <= y) best = a; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && scrollY > 0) links.forEach(function (a) {   var top = document.getElementById(a.hash.slice(1)).getBoundingClientRect().top; if (top < innerHeight * .6 || (a.hash === location.hash && top > 0 && top < innerHeight)) best = a; });
    if (best) best.parentNode.style.setProperty('--i', links.indexOf(best));
    links.forEach(function (a) { if (a === best) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', mark, { passive: true }); if (location.hash) open(location.hash.slice(1)); mark();
})();

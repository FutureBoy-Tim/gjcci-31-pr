/* 31기 히스토리 · 수료식 사진 갤러리 */
(function () {
  var P = window.HISTORY_PHOTOS || [];
  var M = window.HISTORY_META || {};
  var grid = document.getElementById('hsGrid');
  if (!grid || !P.length) return;

  var PAGE = 60;
  var shown = 0;
  var moreBtn = document.getElementById('hsMore');
  var allBtn = document.getElementById('hsAll');
  var countEl = document.getElementById('hsCount');

  function fmt(n) { return Number(n).toLocaleString('ko-KR'); }
  function thumbSrc(p) { return 'assets/history/t/' + p.n + '.jpg'; }
  function fullSrc(p) { return 'assets/history/f/' + p.n + '.jpg'; }
  function dlName(p) { return '31기수료식-' + p.n + '.jpg'; }

  function makeItem(p, idx) {
    var fig = document.createElement('figure');
    fig.className = 'hs-item';

    var img = document.createElement('img');
    img.src = thumbSrc(p);
    img.alt = '제31기 광진 CEO 연구과정 수료식 사진 ' + (idx + 1);
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 480;
    img.height = 320;

    var open = document.createElement('button');
    open.type = 'button';
    open.className = 'hs-open';
    open.setAttribute('aria-label', (idx + 1) + '번 사진 크게 보기');
    open.addEventListener('click', function () { openAt(idx); });

    var dl = document.createElement('a');
    dl.className = 'hs-dl';
    dl.href = fullSrc(p);
    dl.setAttribute('download', dlName(p));
    dl.title = '이 사진 내려받기';
    dl.setAttribute('aria-label', (idx + 1) + '번 사진 내려받기');
    dl.textContent = '↓';

    fig.appendChild(img);
    fig.appendChild(open);
    fig.appendChild(dl);
    return fig;
  }

  function render(n) {
    var end = Math.min(P.length, shown + n);
    var frag = document.createDocumentFragment();
    for (var i = shown; i < end; i++) frag.appendChild(makeItem(P[i], i));
    grid.appendChild(frag);
    shown = end;
    if (countEl) countEl.textContent = fmt(shown) + ' / ' + fmt(P.length) + '장';
    if (shown >= P.length) {
      if (moreBtn) moreBtn.style.display = 'none';
      if (allBtn) allBtn.style.display = 'none';
    }
  }

  if (moreBtn) moreBtn.addEventListener('click', function () { render(PAGE); });
  if (allBtn) allBtn.addEventListener('click', function () { render(P.length); });

  if (countEl) countEl.textContent = '0 / ' + fmt(P.length) + '장';
  render(PAGE);

  /* ── 라이트박스 ─────────────────────────── */
  var lb = document.getElementById('hsLb');
  if (!lb) return;
  var lbImg = document.getElementById('lbImg');
  var lbIdx = document.getElementById('lbIdx');
  var lbDl = document.getElementById('lbDl');
  var cur = 0;
  var loaded = {};

  function preload(i) {
    if (i < 0 || i >= P.length || loaded[i]) return;
    loaded[i] = true;
    var im = new Image();
    im.src = fullSrc(P[i]);
  }

  function paint() {
    var p = P[cur];
    lbImg.src = fullSrc(p);
    lbImg.alt = '제31기 광진 CEO 연구과정 수료식 사진 ' + (cur + 1);
    lbIdx.textContent = fmt(cur + 1) + ' / ' + fmt(P.length);
    lbDl.href = fullSrc(p);
    lbDl.setAttribute('download', dlName(p));
    preload(cur + 1);
    preload(cur - 1);
    if (cur > 2 && !loaded[cur - 2]) preload(cur - 2);
    if (cur + 2 < P.length && !loaded[cur + 2]) preload(cur + 2);
  }

  function openAt(i) {
    cur = i;
    paint();
    lb.classList.add('on');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lb.classList.remove('on');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lbImg.removeAttribute('src');
  }

  function step(d) {
    var n = cur + d;
    if (n < 0) n = P.length - 1;
    if (n >= P.length) n = 0;
    if (n >= shown) render(Math.min(P.length, n + 1 - shown));
    cur = n;
    paint();
  }

  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb-stage')) close();
  });
  document.getElementById('lbClose').addEventListener('click', close);
  document.getElementById('lbPrev').addEventListener('click', function () { step(-1); });
  document.getElementById('lbNext').addEventListener('click', function () { step(1); });

  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });

  /* 모바일 좌우 스와이프 */
  var x0 = null, y0 = null;
  lb.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1);
    x0 = null; y0 = null;
  }, { passive: true });
})();

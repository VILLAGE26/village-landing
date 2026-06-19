/* ============================================================
   VILLAGE — Le Sentier du Village (interactions)
   - construit un sentier lissé qui passe par chaque "trail-node"
   - le trace au fil du scroll + déplace un marqueur lumineux
   - révèle les blocs à l'entrée dans le viewport
   ============================================================ */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveals ---------- */
  var revObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); });
  }, { threshold: 0.25 });
  document.querySelectorAll('.reveal, .neighbors-row').forEach(function (el) { revObs.observe(el); });

  /* ---------- Sentier ---------- */
  var journey = document.querySelector('.journey');
  var svg = document.querySelector('.trail-svg');
  var pBase = document.querySelector('.trail-base');
  var pFill = document.querySelector('.trail-fill');
  var pDash = document.querySelector('.trail-dash');
  var marker = document.querySelector('.trail-marker');
  if (!journey || !svg || !pFill) return;

  var pathLen = 0, fillLen = 0;

  // Catmull-Rom -> chemin bézier lissé
  function buildPath(pts) {
    if (pts.length < 2) return '';
    var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2] || p2;
      var c1x = p1.x + (p2.x - p0.x) / 6;
      var c1y = p1.y + (p2.y - p0.y) / 6;
      var c2x = p2.x - (p3.x - p1.x) / 6;
      var c2y = p2.y - (p3.y - p1.y) / 6;
      d += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' +
                   c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' +
                   p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
    }
    return d;
  }

  function layout() {
    var jr = journey.getBoundingClientRect();
    var W = journey.offsetWidth;
    var H = journey.offsetHeight;
    var top = jr.top + window.scrollY;

    var nodes = Array.prototype.slice.call(journey.querySelectorAll('.trail-node'));
    var pts = nodes.map(function (n) {
      var r = n.getBoundingClientRect();
      var y = r.top + window.scrollY - top + r.height / 2;
      var fxAttr = n.getAttribute('data-x');
      var x;
      if (fxAttr === null) {
        // pas de data-x : le sentier suit la position réelle de la famille
        x = (r.left - jr.left) + r.width / 2;
      } else {
        x = parseFloat(fxAttr) * W;
        if (isNaN(x)) x = 0.5 * W;
      }
      return { x: x, y: y };
    }).sort(function (a, b) { return a.y - b.y; });

    if (pts.length < 2) return;
    var d = buildPath(pts);

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    [pBase, pFill, pDash].forEach(function (p) { if (p) p.setAttribute('d', d); });

    pathLen = pFill.getTotalLength();
    fillLen = pathLen;
    pFill.style.strokeDasharray = pathLen;
    pDash.style.strokeDasharray = '2 22';
    update();
  }

  function update() {
    if (!pathLen) return;
    var jr = journey.getBoundingClientRect();
    var jTop = jr.top + window.scrollY;
    var jH = journey.offsetHeight;
    var vh = window.innerHeight;
    // progression : du moment où le sentier entre (haut atteint mi-écran) jusqu'à sa fin
    var start = jTop - vh * 0.55;
    var end = jTop + jH - vh * 0.5;
    var prog = (window.scrollY - start) / Math.max(1, (end - start));
    prog = Math.max(0, Math.min(1, prog));

    pFill.style.strokeDashoffset = (fillLen * (1 - prog)).toFixed(1);

    if (marker) {
      if (prog > 0.001 && prog < 0.999) {
        var pt = pFill.getPointAtLength(fillLen * prog);
        marker.style.display = 'block';
        marker.style.left = pt.x + 'px';
        marker.style.top = pt.y + 'px';
      } else {
        marker.style.display = 'none';
      }
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { clearTimeout(window.__vlz); window.__vlz = setTimeout(layout, 150); });
  window.addEventListener('load', function () { setTimeout(layout, 60); });
  // relayout quand les images/iframes changent la hauteur
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(layout, 80); });
  document.querySelectorAll('.journey img').forEach(function (img) {
    if (!img.complete) img.addEventListener('load', function () { clearTimeout(window.__vlz2); window.__vlz2 = setTimeout(layout, 100); });
  });

  layout();
})();

/* ============================================================
   Famille voyageuse : glisse du hero vers la fresque,
   en restant constamment dans la fenêtre de scroll.
   ============================================================ */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fam = document.querySelector('.hero-family');
  var dock = document.querySelector('.family-dock');
  var hero = document.querySelector('.hero');
  if (!fam || !dock || !hero || reduce) return;

  fam.classList.add('travelling');

  function easeIO(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function frame() {
    var fw = fam.offsetWidth || 1;
    var fh = fam.offsetHeight || 1;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var heroBottom = hero.getBoundingClientRect().bottom;
    var naturalTop = heroBottom - 28 - fh;            // au repos, posée en bas du hero
    var lowTop = vh - 18 - fh;                         // ancrage bas : reste dans la fenêtre
    var dr = dock.getBoundingClientRect();
    var D = dr.top + dr.height / 2;                    // centre vertical du point d'accueil
    var dockTop = D + 30 - fh;                         // arrêt 30px plus bas que le repère
    var top = Math.min(Math.max(naturalTop, lowTop), dockTop);
    fam.style.top = top.toFixed(1) + 'px';

    // Horizontal : à gauche dans le hero, glisse vers le centre de la fresque
    var restX = Math.max(fw / 2 + 16, vw * 0.20);     // ancrage gauche
    var dockX = dr.left + dr.width / 2;                // centre de la fresque
    var contactD = vh - 48;                            // moment du contact (début de descente)
    var startD = contactD + 280;                       // début du glissement latéral
    var q = Math.max(0, Math.min(1, (startD - D) / (startD - contactD)));
    var x = restX + (dockX - restX) * easeIO(q);
    fam.style.left = x.toFixed(1) + 'px';
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { frame(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onScroll);
  frame();
})();

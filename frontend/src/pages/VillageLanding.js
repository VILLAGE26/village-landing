import { useEffect } from "react";
import Lenis from "lenis";
import "@/styles/village-landing.css";

const HouseLogo = () => (
  <svg
    viewBox="-5 -5 110 110"
    fill="none"
    stroke="currentColor"
    strokeWidth="7"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M14 90 L43 90 L43 66 L57 66 L57 90 L86 90 C86 48, 72 14, 50 10 C28 14, 14 48, 14 90 Z" />
  </svg>
);

const AGENTS = [
  {
    id: "alfred",
    accent: "#5b86c4",
    eyebrow: { background: "#e6eefa", color: "#3a63a0" },
    name: "Alfred · le majordome",
    title: "Le quotidien s'organise tout seul",
    role: "Qui pense à quoi, qui fait quoi, qui s'en occupe.",
    bullets: [
      "Une vision claire de ce que chacun porte dans le foyer",
      "Les tâches du quotidien réparties sans y penser",
      "Plus de « c'est toujours moi qui y pense »",
    ],
    screen: "/village/Alfred.html",
  },
  {
    id: "remi",
    accent: "#c98a4b",
    eyebrow: { background: "#f6ecdd", color: "#a76e34" },
    name: "Rémi · le chef",
    title: "Manger bien, sans y penser.",
    role: "Du menu du mardi soir à la liste de courses du samedi.",
    bullets: [
      "Des menus pensés pour les goûts et le rythme du foyer",
      "La liste de courses prête, mise à jour à chaque repas",
      "Des recettes adaptées aux allergies et aux envies de chacun",
    ],
    screen: "/village/Remi.html",
  },
  {
    id: "aristote",
    accent: "#9b7ec9",
    eyebrow: { background: "#efe9f7", color: "#7a5fa8" },
    name: "Aristote · le précepteur",
    title: "L'école, en confiance.",
    role: "Devoirs, contrôles, progrès : tout est suivi.",
    bullets: [
      "Le suivi des matières et des progrès de chaque enfant",
      "Des révisions prêtes pour les prochains contrôles",
      "Des activités ludiques pour apprendre autrement",
    ],
    screen: "/village/Aristote.html",
  },
  {
    id: "fran",
    accent: "#d98ab0",
    eyebrow: { background: "#f9e9f1", color: "#bf6593" },
    name: "Fran · la nounou",
    title: "Toute la logistique enfants, anticipée.",
    role: "Du planning de garde aux activités du mercredi.",
    bullets: [
      "Le planning de garde organisé, enfant par enfant",
      "Vos baby-sitters de confiance à portée de main",
      "Les activités du mercredi et des vacances anticipées",
    ],
    screen: "/village/Fran.html",
  },
  {
    id: "meredith",
    accent: "#df6f4c",
    eyebrow: { background: "#fbe7df", color: "#c75c39" },
    name: "Meredith · la référente santé",
    title: "La santé de tous, en un seul lieu.",
    role: "Carnets, rendez-vous, rappels : rien ne s'oublie.",
    bullets: [
      "Les prochains rendez-vous et les numéros clés jamais oubliés",
      "Le carnet de santé de chaque membre, à jour",
      "Les rappels de vaccins et de renouvellements",
    ],
    screen: "/village/Meredith.html",
  },
];

const FamilyFigure = ({ extraClass = "" }) => (
  <figure className={`family-figure ${extraClass}`}>
    <span className="trail-node" />
    <img src="/village/assets/hero-family.png" alt="" />
  </figure>
);

export default function VillageLanding() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups = [];

    /* ---------- Lenis smooth scroll (fluidité façon Solance) ---------- */
    let lenis = null;
    let rafId = 0;
    if (!reduce) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.6,
      });
      const raf = (time) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
      cleanups.push(() => {
        cancelAnimationFrame(rafId);
        lenis.destroy();
      });
    }

    /* ---------- Reveals ---------- */
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("in");
        });
      },
      { threshold: 0.25 }
    );
    document
      .querySelectorAll(".reveal, .neighbors-row")
      .forEach((el) => revObs.observe(el));
    cleanups.push(() => revObs.disconnect());

    /* ---------- Sentier ---------- */
    const journey = document.querySelector(".journey");
    const svg = document.querySelector(".trail-svg");
    const pBase = document.querySelector(".trail-base");
    const pFill = document.querySelector(".trail-fill");
    const pDash = document.querySelector(".trail-dash");
    const marker = document.querySelector(".trail-marker");

    let pathLen = 0;
    let fillLen = 0;

    const buildPath = (pts) => {
      if (pts.length < 2) return "";
      let d = "M " + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2] || p2;
        const c1x = p1.x + (p2.x - p0.x) / 6;
        const c1y = p1.y + (p2.y - p0.y) / 6;
        const c2x = p2.x - (p3.x - p1.x) / 6;
        const c2y = p2.y - (p3.y - p1.y) / 6;
        d +=
          " C " +
          c1x.toFixed(1) + " " + c1y.toFixed(1) + ", " +
          c2x.toFixed(1) + " " + c2y.toFixed(1) + ", " +
          p2.x.toFixed(1) + " " + p2.y.toFixed(1);
      }
      return d;
    };

    const update = () => {
      if (!pathLen || !journey || !pFill) return;
      const jr = journey.getBoundingClientRect();
      const jTop = jr.top + window.scrollY;
      const jH = journey.offsetHeight;
      const vh = window.innerHeight;
      const start = jTop - vh * 0.55;
      const end = jTop + jH - vh * 0.5;
      let prog = (window.scrollY - start) / Math.max(1, end - start);
      prog = Math.max(0, Math.min(1, prog));
      pFill.style.strokeDashoffset = (fillLen * (1 - prog)).toFixed(1);
      if (marker) {
        if (prog > 0.001 && prog < 0.999) {
          const pt = pFill.getPointAtLength(fillLen * prog);
          marker.style.display = "block";
          marker.style.left = pt.x + "px";
          marker.style.top = pt.y + "px";
        } else {
          marker.style.display = "none";
        }
      }
    };

    const layout = () => {
      if (!journey || !svg || !pFill) return;
      const jr = journey.getBoundingClientRect();
      const W = journey.offsetWidth;
      const H = journey.offsetHeight;
      const top = jr.top + window.scrollY;
      const nodes = Array.prototype.slice.call(
        journey.querySelectorAll(".trail-node")
      );
      const pts = nodes
        .map((n) => {
          const r = n.getBoundingClientRect();
          const y = r.top + window.scrollY - top + r.height / 2;
          const fxAttr = n.getAttribute("data-x");
          let x;
          if (fxAttr === null) {
            x = r.left - jr.left + r.width / 2;
          } else {
            x = parseFloat(fxAttr) * W;
            if (isNaN(x)) x = 0.5 * W;
          }
          return { x, y };
        })
        .sort((a, b) => a.y - b.y);
      if (pts.length < 2) return;
      const d = buildPath(pts);
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.setAttribute("width", W);
      svg.setAttribute("height", H);
      [pBase, pFill, pDash].forEach((p) => p && p.setAttribute("d", d));
      pathLen = pFill.getTotalLength();
      fillLen = pathLen;
      pFill.style.strokeDasharray = pathLen;
      pDash.style.strokeDasharray = "2 22";
      update();
    };

    /* ---------- Famille voyageuse ---------- */
    const fam = document.querySelector(".hero-family");
    const dock = document.querySelector(".family-dock");
    const hero = document.querySelector(".hero");
    const familyActive = fam && dock && hero && !reduce;
    if (familyActive) fam.classList.add("travelling");

    const easeIO = (t) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const frame = () => {
      if (!familyActive) return;
      const fw = fam.offsetWidth || 1;
      const fh = fam.offsetHeight || 1;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const heroBottom = hero.getBoundingClientRect().bottom;
      const naturalTop = heroBottom - 28 - fh;
      const lowTop = vh - 18 - fh;
      const dr = dock.getBoundingClientRect();
      const D = dr.top + dr.height / 2;
      const dockTop = D + 30 - fh;
      const top = Math.min(Math.max(naturalTop, lowTop), dockTop);
      fam.style.top = top.toFixed(1) + "px";
      const restX = Math.max(fw / 2 + 16, vw * 0.2);
      const dockX = dr.left + dr.width / 2;
      const contactD = vh - 48;
      const startD = contactD + 280;
      const q = Math.max(0, Math.min(1, (startD - D) / (startD - contactD)));
      const x = restX + (dockX - restX) * easeIO(q);
      fam.style.left = x.toFixed(1) + "px";
    };

    /* ---------- Scroll dispatch ---------- */
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        update();
        frame();
        ticking = false;
      });
    };

    const onResize = () => {
      clearTimeout(window.__vlz);
      window.__vlz = setTimeout(() => {
        layout();
        frame();
      }, 150);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    if (lenis) lenis.on("scroll", onScroll);
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (familyActive) fam.classList.remove("travelling");
    });

    /* relayout when images/fonts load */
    const imgs = journey ? journey.querySelectorAll("img") : [];
    imgs.forEach((img) => {
      if (!img.complete)
        img.addEventListener("load", () => {
          clearTimeout(window.__vlz2);
          window.__vlz2 = setTimeout(layout, 100);
        });
    });
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(() => setTimeout(layout, 80));

    const t1 = setTimeout(() => {
      layout();
      frame();
    }, 80);
    cleanups.push(() => clearTimeout(t1));

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <>
      {/* ───────── HEADER ───────── */}
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Village — accueil" data-testid="nav-logo">
          <HouseLogo />
          <span className="brand-word">Village</span>
        </a>
        <a className="header-cta" href="#creer" data-testid="header-cta-create">
          Créer mon Village
        </a>
      </header>

      {/* ───────── HERO ───────── */}
      <section className="hero" id="top">
        <div className="sun" aria-hidden="true" />
        <h1 className="reveal in">Il n'y a rien de plus précieux que son foyer.</h1>
        <p className="hero-sub reveal in d1">
          Village rassemble cinq compagnons qui s'occupent du quotidien avec vous.
          Pour que votre foyer reste un lieu où l'on respire.
        </p>
        <div className="hero-actions reveal in d2">
          <a className="btn-primary" href="#creer" data-testid="hero-cta-create">
            Créer mon Village
          </a>
          <a className="btn-ghost" href="#sentier" data-testid="hero-cta-discover">
            Découvrir comment ↓
          </a>
        </div>
        <img
          className="hero-family"
          src="/village/assets/hero-family.png"
          alt="Une famille — deux parents, un enfant et un bébé"
        />
        <div className="scroll-cue" aria-hidden="true">
          <span>le sentier</span>
          <span className="chev" />
        </div>
      </section>

      {/* ───────── LE SENTIER ───────── */}
      <div className="journey" id="sentier">
        <svg className="trail-svg" aria-hidden="true" preserveAspectRatio="none">
          <path className="trail-base" />
          <path className="trail-fill" />
          <path className="trail-dash" />
        </svg>
        <div className="trail-marker" aria-hidden="true" />

        {/* La famille au cœur du village */}
        <section className="beat village" style={{ position: "relative" }} aria-label="Un village pour grandir">
          <h2 className="phrase reveal">Ni de plus beau qu'un village pour le faire grandir.</h2>
          <div className="village-fresque reveal d1">
            <img className="fresque-bg" src="/village/assets/village-fresque.png" alt="Un village vivant : voisins, maisons et collines" />
            <span className="family-dock trail-node" aria-hidden="true" />
          </div>
          <p className="village-sub reveal d2">Autour d'un foyer, il y a tout un monde qui veille.</p>
        </section>

        {/* Intro fonctionnalités */}
        <section className="features-intro" style={{ position: "relative" }} aria-label="Les cinq compagnons">
          <span className="trail-node" data-x="0.5" />
          <p className="eyebrow reveal">Cinq compagnons pour votre foyer</p>
          <h2 className="reveal d1">Chacun veille sur une part de votre quotidien.</h2>
          <p className="reveal d2">
            Vous activez ceux dont vous avez besoin, quand vous en avez besoin. Ils
            s'occupent du reste, ensemble, au même endroit.
          </p>
        </section>

        {/* Les 5 compagnons */}
        <div className="stops">
          {AGENTS.map((a) => (
            <article
              className="stop"
              style={{ "--accent": a.accent }}
              aria-label={a.name}
              key={a.id}
              data-testid={`agent-${a.id}`}
            >
              <div className="stop-text reveal">
                <span className="agent-eyebrow" style={a.eyebrow}>
                  <span className="dot" />
                  {a.name}
                </span>
                <h3>{a.title}</h3>
                <p className="role">{a.role}</p>
                <ul>
                  {a.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
              <div className="stop-scene reveal d1">
                <FamilyFigure />
                <div className="phone">
                  <div className="phone-screen">
                    <iframe
                      src={a.screen}
                      title={`Écran ${a.name}`}
                      loading="lazy"
                      scrolling="no"
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Comment ça marche */}
        <section className="how" style={{ position: "relative" }} id="comment" aria-label="Comment ça marche">
          <FamilyFigure extraClass="family-how" />
          <div className="how-head reveal">
            <h2>Votre village, en trois temps.</h2>
          </div>
          <div className="how-grid">
            <div className="how-card reveal">
              <div className="how-num">1</div>
              <h3>Créez votre foyer</h3>
              <p>Invitez votre co-parent, ajoutez vos enfants. En quelques minutes, votre village existe.</p>
            </div>
            <div className="how-card reveal d1">
              <div className="how-num">2</div>
              <h3>Choisissez vos compagnons</h3>
              <p>Activez les agents qui vous parlent. Vous pourrez en ajouter ou en retirer quand vous voulez.</p>
            </div>
            <div className="how-card reveal d2">
              <div className="how-num">3</div>
              <h3>Laissez-vous porter</h3>
              <p>Village s'occupe du reste. Vous gardez votre énergie pour ce qui compte vraiment.</p>
            </div>
          </div>
        </section>
      </div>

      {/* ───────── CTA FINAL ───────── */}
      <section className="final-cta" id="creer" aria-label="Créer mon Village">
        <h2 className="reveal">Village, l'application qui pense à tout pour vous.</h2>
        <p className="reveal d1">Tout votre foyer, orchestré au même endroit.</p>
        <a className="btn-primary reveal d2" href="#top" data-testid="final-cta-create">
          Créer mon Village
        </a>
        <p className="final-foot reveal d2">Bêta gratuite pour commencer · bientôt sur iOS &amp; Android</p>
      </section>

      <footer className="site-footer">
        <a className="brand" href="#top" aria-label="Village" data-testid="footer-logo">
          <HouseLogo />
          <span className="brand-word">Village</span>
        </a>
        <small>Un foyer plus léger, ensemble. · © 2026 Village</small>
      </footer>
    </>
  );
}

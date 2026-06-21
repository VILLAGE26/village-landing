import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import Lenis from "lenis";
import { ArrowRight, ArrowDown, Sparkles, Play } from "lucide-react";
import "@/styles/v2.css";

const LOGO_PATH =
  "M14 90 L43 90 L43 66 L57 66 L57 90 L86 90 C86 48, 72 14, 50 10 C28 14, 14 48, 14 90 Z";

const Hut = ({ className, strokeWidth = 6 }) => (
  <svg
    viewBox="-5 -5 110 110"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinejoin="round"
    strokeLinecap="round"
    className={className}
    aria-hidden="true"
  >
    <path d={LOGO_PATH} />
  </svg>
);

const SAGE = "oklch(40% 0.09 150)";
const SAGE_BG = "oklch(94% 0.05 150)";

const AGENTS = [
  {
    id: "alfred",
    emoji: "🛠️",
    name: "Alfred",
    sub: "Majordome anti-charge mentale",
    metaphore: "Tableau de bord charge mentale",
    tagline: "Le quotidien s'organise tout seul.",
    tint: "oklch(60% 0.09 240)",
    tintDeep: "oklch(38% 0.10 240)",
    tintBg: "oklch(94% 0.04 240)",
    benefits: [
      "La charge mentale rendue visible, semaine après semaine",
      "Qui porte quoi — et ce qu'il reste à assigner",
      "Des suggestions pour rééquilibrer entre vous",
    ],
    src: "/village/Alfred.html",
  },
  {
    id: "remi",
    emoji: "🍽️",
    name: "Rémi",
    sub: "Repas & courses",
    metaphore: "La cuisine du foyer",
    tagline: "Manger bien, sans y penser.",
    tint: "oklch(65% 0.10 70)",
    tintDeep: "oklch(40% 0.10 65)",
    tintBg: "oklch(94% 0.05 70)",
    benefits: [
      "Le menu de la semaine, pensé pour vos goûts",
      "Le panier de courses prêt, trié par rayon",
      "Vos recettes favorites à portée de main",
    ],
    src: "/village/Remi.html",
  },
  {
    id: "aristote",
    emoji: "📚",
    name: "Aristote",
    sub: "Précepteur des enfants",
    metaphore: "La salle de classe",
    tagline: "L'école, en confiance.",
    tint: "oklch(60% 0.09 290)",
    tintDeep: "oklch(38% 0.10 290)",
    tintBg: "oklch(94% 0.04 290)",
    benefits: [
      "Les matières suivies et le niveau de maîtrise",
      "Les contrôles révisés en flashcards",
      "Des activités ludiques chaque semaine",
    ],
    src: "/village/Aristote.html",
  },
  {
    id: "fran",
    emoji: "🧸",
    name: "Fran",
    sub: "Garde & activités",
    metaphore: "Le planning de garde",
    tagline: "La logistique enfants, anticipée.",
    tint: "oklch(62% 0.13 345)",
    tintDeep: "oklch(40% 0.13 345)",
    tintBg: "oklch(94% 0.06 345)",
    benefits: [
      "La semaine de chaque enfant, d'un coup d'œil",
      "Le planning de garde, jour par jour",
      "Vos baby-sitters de confiance, en fiche",
    ],
    src: "/village/Fran.html",
  },
  {
    id: "meredith",
    emoji: "🩺",
    name: "Meredith",
    sub: "Santé de la famille",
    metaphore: "Le cabinet médical",
    tagline: "La santé de tous, au même endroit.",
    tint: "oklch(58% 0.11 25)",
    tintDeep: "oklch(40% 0.13 25)",
    tintBg: "oklch(94% 0.05 25)",
    benefits: [
      "Le prochain rendez-vous, toujours en vue",
      "Le carnet de santé de chaque membre",
      "Rappels de vaccins et trousse de secours",
    ],
    src: "/village/Meredith.html",
  },
];

const SYSTEM_SCREENS = [
  { id: "calendrier", label: "Calendrier", desc: "La semaine du foyer, partagée.", src: "/village/calendrier.html" },
  { id: "taches", label: "Tâches", desc: "Réparties, jamais oubliées.", src: "/village/taches.html" },
  { id: "activite", label: "Activité", desc: "Ce qui bouge, en un fil.", src: "/village/activite.html" },
];

/* ── Reusable scroll reveal ── */
const Reveal = ({ children, delay = 0, y = 36, className = "" }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-90px" }}
    transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

/* ── App phone (the screen already renders its own iPhone bezel) ── */
const AppPhone = ({ src, accent, title, className = "" }) => (
  <div className={`relative ${className}`}>
    <div
      aria-hidden
      className="absolute -inset-8 rounded-[60px] blur-3xl opacity-50"
      style={{ background: `radial-gradient(circle at 50% 38%, ${accent}, transparent 70%)` }}
    />
    <div className="v2-phone-frame relative">
      <iframe src={`${src}${src.includes("?") ? "&" : "?"}v=4`} title={title} loading="lazy" scrolling="no" />
    </div>
  </div>
);

const CTAButton = ({ children, onClick, primary = true, testid }) => (
  <motion.button
    data-testid={testid}
    onClick={onClick}
    whileHover={{ y: -3 }}
    whileTap={{ scale: 0.96 }}
    transition={{ type: "spring", stiffness: 400, damping: 22 }}
    className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold"
    style={
      primary
        ? {
            color: "white",
            background: `linear-gradient(180deg, oklch(56% 0.10 150), ${SAGE})`,
            boxShadow: "0 14px 30px -12px oklch(45% 0.10 150 / 0.7), inset 0 1px 0 rgba(255,255,255,0.35)",
          }
        : { color: SAGE, background: "rgba(255,255,255,0.6)", border: "1.5px solid rgba(255,255,255,0.8)" }
    }
  >
    {children}
  </motion.button>
);

/* ── Shared agent text block (identity + tagline + benefits) ── */
const AgentInfo = ({ a, center = false }) => (
  <div className={center ? "flex flex-col items-center text-center" : ""}>
    <div className={`flex items-center gap-3 mb-5 ${center ? "justify-center" : ""}`}>
      <span className="grid place-items-center w-12 h-12 rounded-2xl text-2xl" style={{ background: a.tintBg, border: "1px solid rgba(255,255,255,0.7)" }} aria-hidden>{a.emoji}</span>
      <div className="text-left">
        <div className="v2-serif-i text-3xl leading-none" style={{ color: a.tintDeep }}>{a.name}</div>
        <div className="text-[11px] uppercase tracking-[0.16em] mt-1" style={{ color: "oklch(55% 0.02 320)" }}>{a.sub}</div>
      </div>
    </div>
    <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-[0.08em]" style={{ background: a.tintBg, color: a.tintDeep, border: "1px solid rgba(255,255,255,0.7)" }}>
      <span className="h-2 w-2 rounded-full" style={{ background: a.tintDeep }} />
      {a.metaphore}
    </span>
    <h3 className="v2-serif mt-4 text-3xl sm:text-4xl lg:text-5xl leading-[1.08]" style={{ color: "oklch(28% 0.025 320)" }}>
      {a.tagline}
    </h3>
    <ul className={`mt-6 space-y-3.5 ${center ? "text-left" : ""}`}>
      {a.benefits.map((b, i) => (
        <li key={i} className="flex items-start gap-3 text-[15px]" style={{ color: "oklch(40% 0.022 320)" }}>
          <span className="mt-2 h-2 w-2 rounded-full flex-shrink-0" style={{ background: a.tint }} />
          {b}
        </li>
      ))}
    </ul>
  </div>
);

/* ── Vertical stack of agents (mobile / narrow preview) ── */
const AgentsStack = () => (
  <section id="compagnons" className="relative z-10 py-14 px-5 space-y-14">
    {AGENTS.map((a) => (
      <Reveal key={a.id}>
        <div className="mx-auto max-w-sm rounded-[32px] p-6 v2-glass" style={{ background: a.tintBg }}>
          <div className="flex justify-center mb-7">
            <div className="v2-float"><AppPhone src={a.src} accent={a.tint} title={`Écran ${a.name}`} /></div>
          </div>
          <AgentInfo a={a} center />
        </div>
      </Reveal>
    ))}
  </section>
);

/* ── Pinned horizontal showcase of the 5 agents (desktop ≥1024px) ── */
const AgentsRail = () => {
  const railRef = useRef(null);
  const [active, setActive] = useState(0);
  const [isDesktop, setIsDesktop] = useState(true);
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", `-${(AGENTS.length - 1) * 100}%`]);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(AGENTS.length - 1, Math.max(0, Math.round(v * (AGENTS.length - 1))));
    if (i !== active) setActive(i);
  });
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const current = AGENTS[active];

  if (!isDesktop) return <AgentsStack />;

  return (
    <section id="compagnons" ref={railRef} style={{ height: `${AGENTS.length * 100}vh` }} className="relative">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* accent wash that follows the active agent */}
        <div
          className="absolute inset-0 transition-colors duration-700"
          style={{ background: current.tintBg, opacity: 0.5 }}
        />
        <motion.div className="vs-blob v2-blob" style={{ width: 420, height: 420, top: "8%", left: "-6%", background: current.tint, opacity: 0.25, transition: "background 700ms ease" }} />

        {/* horizontal track */}
        <motion.div style={{ x }} className="flex h-full">
          {AGENTS.map((a) => (
            <div key={a.id} className="w-screen h-full flex-shrink-0 flex items-center">
              <div className="w-full max-w-5xl mx-auto px-6 md:px-12 grid grid-cols-2 gap-12 items-center">
                <div className="order-1"><AgentInfo a={a} /></div>
                <div className="order-2 flex justify-center">
                  <div className="v2-float">
                    <AppPhone src={a.src} accent={a.tint} title={`Écran ${a.name}`} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* progress dots + scroll hint */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            {AGENTS.map((a, i) => (
              <span
                key={a.id}
                className="h-2 rounded-full transition-all duration-500"
                style={{ width: i === active ? 26 : 8, background: i === active ? a.tintDeep : "rgba(80,50,90,0.18)" }}
              />
            ))}
          </div>
          <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em]" style={{ color: "oklch(55% 0.02 320)" }}>
            continuez de défiler <ArrowDown size={13} className="v2-chevron" />
          </span>
        </div>
      </div>
    </section>
  );
};

const STEPS = [
  { n: "1", t: "Créez votre foyer", d: "Invitez votre co-parent, ajoutez vos enfants et vos proches. En quelques minutes, votre village existe.", tint: "oklch(60% 0.09 240)", tintDeep: "oklch(38% 0.10 240)", bg: "oklch(94% 0.04 240)" },
  { n: "2", t: "Choisissez vos compagnons", d: "Activez les agents qui vous parlent. Vous pourrez en ajouter ou en retirer quand vous voulez.", tint: "oklch(62% 0.13 345)", tintDeep: "oklch(40% 0.13 345)", bg: "oklch(94% 0.06 345)" },
  { n: "3", t: "Laissez-vous porter", d: "Village s'occupe du reste. Vous gardez votre énergie pour ce qui compte vraiment.", tint: "oklch(56% 0.10 150)", tintDeep: "oklch(40% 0.09 150)", bg: "oklch(94% 0.05 150)" },
];

/* ── Pinned, scroll-driven "trois temps" (steps light up 1→2→3) ── */
const TroisTemps = () => {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const lineFill = useTransform(scrollYProgress, [0.06, 0.9], ["0%", "100%"]);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(2, Math.max(0, Math.floor(v * 3 + 0.18)));
    if (i !== active) setActive(i);
  });
  const cur = STEPS[active];
  return (
    <section ref={ref} style={{ height: "300vh" }} className="relative z-10" data-testid="v2-trois-temps">
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 transition-colors duration-[800ms]" style={{ background: cur.bg, opacity: 0.45 }} />
        <div className="relative w-full mx-auto max-w-5xl px-6 md:px-12">
          <h2 className="v2-serif text-center text-4xl sm:text-5xl mb-16" style={{ color: "oklch(28% 0.03 320)" }}>
            Votre village, en trois temps.
          </h2>
          <div className="relative grid md:grid-cols-3 gap-12 md:gap-8">
            <div className="hidden md:block absolute top-9 left-[16%] right-[16%] h-[3px] rounded-full overflow-hidden" style={{ background: "rgba(80,50,90,0.12)" }}>
              <motion.div className="h-full rounded-full" style={{ width: lineFill, background: cur.tint, transition: "background 700ms ease" }} />
            </div>
            {STEPS.map((s, i) => {
              const isActive = i === active;
              const on = i <= active;
              return (
                <motion.div
                  key={s.n}
                  className="relative text-center"
                  data-testid={`v2-step-${s.n}`}
                  animate={{ scale: isActive ? 1 : 0.97 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div
                    className="relative z-10 mx-auto w-[72px] h-[72px] rounded-full grid place-items-center v2-serif text-3xl transition-all duration-500"
                    style={{
                      background: on ? s.tint : "#ffffff",
                      color: on ? "white" : s.tintDeep,
                      border: "1px solid rgba(255,255,255,0.9)",
                      boxShadow: isActive ? `0 18px 36px -12px ${s.tint}` : "0 6px 18px -10px rgba(80,50,90,0.22)",
                    }}
                  >
                    {s.n}
                  </div>
                  <motion.h3 className="v2-serif mt-6 text-2xl" animate={{ opacity: isActive ? 1 : 0.5 }} style={{ color: "oklch(30% 0.025 320)" }}>{s.t}</motion.h3>
                  <motion.p className="mt-2 mx-auto max-w-xs text-[15px] leading-relaxed" animate={{ opacity: isActive ? 1 : 0.5 }} style={{ color: "oklch(45% 0.02 320)" }}>{s.d}</motion.p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default function VillageV2() {
  const lenisRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    // V1's global CSS sets body { overflow-x: hidden } which breaks position:sticky.
    const prev = document.body.style.overflowX;
    document.body.style.overflowX = "clip";
    return () => {
      document.body.style.overflowX = prev;
    };
  }, []);

  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    let id = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      id = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduce]);

  const scrollTo = (sel) => {
    if (lenisRef.current) lenisRef.current.scrollTo(sel, { offset: -10 });
    else document.querySelector(sel)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="v2-root">
      {/* ambient blobs */}
      <div className="v2-blob" style={{ width: 480, height: 480, top: "-6%", left: "-8%", background: "oklch(83% 0.10 280)", opacity: 0.5 }} />
      <div className="v2-blob" style={{ width: 520, height: 520, top: "20%", right: "-12%", background: "oklch(82% 0.13 350)", opacity: 0.4, animationDelay: "-9s" }} />
      <div className="v2-blob" style={{ width: 420, height: 420, top: "60%", left: "-6%", background: "oklch(91% 0.055 65)", opacity: 0.5, animationDelay: "-5s" }} />

      {/* ───────── HEADER ───────── */}
      <header className="fixed top-0 inset-x-0 z-50">
        <div className="v2-glass-quiet mx-auto mt-3 max-w-6xl rounded-full px-4 sm:px-5 py-2.5 flex items-center justify-between" style={{ width: "calc(100% - 24px)" }}>
          <button onClick={() => scrollTo("#top")} className="flex items-center gap-2.5" style={{ color: SAGE }} data-testid="v2-nav-logo" aria-label="Village">
            <Hut className="w-6 h-6" />
            <span className="v2-serif-i text-2xl leading-none" style={{ color: "oklch(30% 0.08 150)" }}>Village</span>
          </button>
          <nav className="hidden md:flex items-center gap-7 text-[14px] font-medium" style={{ color: "oklch(42% 0.02 320)" }}>
            <button onClick={() => scrollTo("#charge")} className="hover:opacity-70 transition-opacity">La charge mentale</button>
            <button onClick={() => scrollTo("#compagnons")} className="hover:opacity-70 transition-opacity">Les compagnons</button>
            <button onClick={() => scrollTo("#ecosysteme")} className="hover:opacity-70 transition-opacity">L'app</button>
          </nav>
          <CTAButton onClick={() => scrollTo("#creer")} testid="v2-header-cta">Créer mon Village</CTAButton>
        </div>
      </header>

      {/* ───────── HERO ───────── */}
      <section id="top" className="relative z-10 min-h-screen flex items-center pt-28 pb-16 px-6 md:px-12">
        <div className="mx-auto max-w-6xl w-full grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold" style={{ background: SAGE_BG, color: SAGE, border: "1px solid rgba(255,255,255,0.7)" }}>
                <Sparkles size={14} /> Le quotidien d'un foyer, enfin partagé
              </span>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="v2-serif mt-6 text-5xl sm:text-6xl lg:text-7xl leading-[1.02]" style={{ color: "oklch(28% 0.03 320)" }}>
                Il n'y a rien de plus précieux que son <em className="v2-serif-i" style={{ color: SAGE }}>foyer</em>.
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-6 text-lg max-w-xl" style={{ color: "oklch(42% 0.022 320)" }}>
                Village réunit cinq compagnons qui portent le quotidien avec vous — les repas, l'école, la garde, la santé, l'organisation. Pour que votre maison reste un lieu où l'on respire.
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <CTAButton onClick={() => scrollTo("#creer")} testid="v2-hero-cta-create">
                  Créer mon Village <ArrowRight size={17} />
                </CTAButton>
                <CTAButton primary={false} onClick={() => scrollTo("#compagnons")} testid="v2-hero-cta-discover">
                  Voir les compagnons
                </CTAButton>
              </div>
            </Reveal>
            <Reveal delay={0.3}>
              <p className="mt-6 text-[13px]" style={{ color: "oklch(58% 0.018 320)" }}>
                Bêta gratuite · iPhone first · bientôt sur iOS &amp; Android
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.2} className="flex justify-center">
            <div className="relative v2-float">
              <AppPhone src="/village/menu.html" accent="oklch(72% 0.10 320)" title="Village — l'app" />
              <img
                src="/village/assets/hero-family.png"
                alt="Une famille — deux parents, un enfant et un bébé"
                className="absolute bottom-0 -right-16 sm:-right-24 z-20 w-[170px] sm:w-[220px] pointer-events-none"
                style={{ filter: "drop-shadow(-6px 18px 18px rgba(60,40,70,0.22))" }}
              />
            </div>
          </Reveal>
        </div>
        <button onClick={() => scrollTo("#charge")} className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[11px] uppercase tracking-[0.2em]" style={{ color: SAGE }} aria-label="Défiler">
          le foyer <ArrowDown size={14} className="v2-chevron" />
        </button>
      </section>

      {/* ───────── NARRATIF (arc émotionnel) ───────── */}
      <section className="relative z-10 py-24 md:py-32 px-6 md:px-12">
        <Reveal className="mx-auto max-w-3xl">
          <div className="v2-glass relative overflow-hidden rounded-[40px] px-8 py-16 md:px-16 md:py-20 text-center">
            <div aria-hidden className="absolute -top-10 -right-8 w-44 h-44 rounded-full" style={{ background: "radial-gradient(circle, oklch(90% 0.07 25), transparent 70%)", opacity: 0.7 }} />
            <div aria-hidden className="absolute -bottom-12 -left-10 w-52 h-52 rounded-full" style={{ background: "radial-gradient(circle, oklch(90% 0.06 150), transparent 70%)", opacity: 0.6 }} />
            <div className="relative flex justify-center mb-7" style={{ color: SAGE }}>
              <Hut className="w-10 h-10" />
            </div>
            <p className="relative v2-serif text-3xl sm:text-4xl leading-snug" style={{ color: "oklch(30% 0.05 150)" }}>
              Il n'y a rien de plus précieux que son foyer.
            </p>
            <p className="relative v2-serif text-3xl sm:text-4xl leading-snug mt-1.5" style={{ color: "oklch(30% 0.05 150)" }}>
              Ni de plus beau qu'un village pour le faire grandir.
            </p>
            <p className="relative v2-serif-i text-3xl sm:text-4xl leading-snug mt-4" style={{ color: "oklch(48% 0.10 25)" }}>
              Mais nous n'avons pas toujours ce soutien.
            </p>
          </div>
        </Reveal>
      </section>

      {/* ───────── CHARGE MENTALE ───────── */}
      <section id="charge" className="relative z-10 py-28 md:py-36 px-6 md:px-12">
        <div className="mx-auto max-w-5xl text-center">
          <Reveal>
            <span className="v2-serif-i text-xl" style={{ color: SAGE }}>La charge mentale</span>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="v2-serif mt-3 text-4xl sm:text-5xl leading-tight" style={{ color: "oklch(28% 0.03 320)" }}>
              Le poids invisible d'un foyer qui tourne.
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="mt-5 mx-auto max-w-2xl text-lg" style={{ color: "oklch(42% 0.022 320)" }}>
              Penser à tout, tout le temps. Les repas, les rendez-vous, les devoirs, qui fait quoi. Village rend ce poids visible — puis le partage entre tous ceux qui veillent sur votre foyer.
            </p>
          </Reveal>
          <div className="mt-14 grid sm:grid-cols-3 gap-5">
            {[
              { t: "Tout au même endroit", d: "Un seul foyer, un seul fil. Fini les listes éparpillées entre dix applis.", e: "🏡" },
              { t: "Réparti équitablement", d: "Chacun voit ce qu'il porte. Personne ne porte seul.", e: "🤝" },
              { t: "Anticipé pour vous", d: "Les compagnons préparent la semaine avant que vous y pensiez.", e: "✨" },
            ].map((c, i) => (
              <Reveal key={c.t} delay={0.1 + i * 0.08}>
                <div className="v2-glass rounded-[28px] p-7 h-full text-left">
                  <div className="text-3xl" aria-hidden>{c.e}</div>
                  <h3 className="v2-serif mt-4 text-2xl" style={{ color: "oklch(30% 0.025 320)" }}>{c.t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed" style={{ color: "oklch(45% 0.02 320)" }}>{c.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── INTRO COMPAGNONS ───────── */}
      <section className="relative z-10 pt-10 pb-2 px-6 md:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <span className="v2-serif-i text-xl" style={{ color: SAGE }}>Cinq compagnons</span>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="v2-serif mt-3 text-4xl sm:text-5xl leading-tight" style={{ color: "oklch(28% 0.03 320)" }}>
              Chacun veille sur une part de votre quotidien.
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="mt-5 mx-auto max-w-2xl text-lg" style={{ color: "oklch(42% 0.022 320)" }}>
              Activez ceux dont vous avez besoin, quand vous en avez besoin. Ils s'occupent du reste — ensemble, dans une seule application.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────── RAIL AGENTS (pinned) ───────── */}
      <AgentsRail />

      {/* ───────── ÉCOSYSTÈME ───────── */}
      <section id="ecosysteme" className="relative z-10 py-28 md:py-36 px-6 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <Reveal><span className="v2-serif-i text-xl" style={{ color: SAGE }}>Une seule maison</span></Reveal>
            <Reveal delay={0.08}>
              <h2 className="v2-serif mt-3 text-4xl sm:text-5xl leading-tight" style={{ color: "oklch(28% 0.03 320)" }}>
                Tout votre foyer, orchestré au même endroit.
              </h2>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mt-5 mx-auto max-w-2xl text-lg" style={{ color: "oklch(42% 0.022 320)" }}>
                Calendrier partagé, tâches réparties, fil d'activité du foyer. Les compagnons écrivent, vous gardez la vue d'ensemble.
              </p>
            </Reveal>
          </div>
          <div className="grid md:grid-cols-3 gap-10 md:gap-6 justify-items-center">
            {SYSTEM_SCREENS.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.1} className="flex flex-col items-center text-center">
                <div className="v2-float" style={{ animationDelay: `${i * 0.6}s` }}>
                  <AppPhone src={s.src} accent="oklch(72% 0.09 320)" title={`Village — ${s.label}`} />
                </div>
                <h3 className="v2-serif mt-7 text-2xl" style={{ color: "oklch(30% 0.025 320)" }}>{s.label}</h3>
                <p className="mt-1 text-[15px]" style={{ color: "oklch(48% 0.02 320)" }}>{s.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── VIDÉO (placeholder) ───────── */}
      <section id="video" className="relative z-10 py-20 md:py-28 px-6 md:px-12">
        <div className="mx-auto max-w-5xl text-center">
          <Reveal><span className="v2-serif-i text-xl" style={{ color: SAGE }}>En mouvement</span></Reveal>
          <Reveal delay={0.08}>
            <h2 className="v2-serif mt-3 text-4xl sm:text-5xl" style={{ color: "oklch(28% 0.03 320)" }}>
              Village, en mouvement.
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <div className="mt-10 relative rounded-[32px] overflow-hidden aspect-video v2-glass grid place-items-center" data-testid="v2-video-placeholder">
              <div className="absolute inset-0" style={{ background: "radial-gradient(60% 80% at 50% 28%, oklch(90% 0.06 290), transparent), linear-gradient(160deg, oklch(94% 0.045 340), oklch(94% 0.05 70))" }} />
              <motion.button
                aria-label="Lire la vidéo"
                data-testid="v2-video-play"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                className="relative w-20 h-20 rounded-full grid place-items-center"
                style={{ background: SAGE, color: "white", boxShadow: "0 16px 32px -10px oklch(40% 0.10 150 / 0.6)" }}
              >
                <Play size={28} fill="white" />
              </motion.button>
              <span className="absolute bottom-4 right-5 text-[12px] font-medium" style={{ color: "oklch(52% 0.02 320)" }}>Vidéo à venir</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── TROIS TEMPS (animé au scroll) ───────── */}
      <TroisTemps />

      {/* ───────── ESPRIT VILLAGE ───────── */}
      <section id="foyer" className="relative z-10 py-28 md:py-36 px-6 md:px-12">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <Hut className="w-12 h-12 mx-auto" strokeWidth={6} />
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="v2-serif-i mt-8 text-4xl sm:text-5xl leading-snug" style={{ color: "oklch(30% 0.06 150)" }}>
              « Il faut tout un village pour élever un enfant. »
            </h2>
          </Reveal>
          <Reveal delay={0.18}>
            <p className="mt-7 text-lg" style={{ color: "oklch(42% 0.022 320)" }}>
              Village remet de l'entraide là où il n'y avait que de la charge. Co-parent, enfants, proches : chacun voit, chacun porte, personne ne porte seul. Un foyer plus léger, ensemble.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────── CTA FINAL ───────── */}
      <section id="creer" className="relative z-10 px-6 md:px-12 pb-24">
        <Reveal>
          <div
            className="mx-auto max-w-5xl rounded-[40px] px-8 py-16 md:py-24 text-center relative overflow-hidden"
            style={{ background: "linear-gradient(160deg, oklch(56% 0.10 150) 0%, oklch(40% 0.09 150) 100%)", boxShadow: "0 40px 80px -30px oklch(40% 0.10 150 / 0.6)" }}
          >
            <div className="v2-blob" style={{ width: 300, height: 300, top: "-20%", right: "-6%", background: "oklch(82% 0.13 350)", opacity: 0.3 }} />
            <h2 className="v2-serif relative text-4xl sm:text-6xl leading-tight text-white">
              Votre foyer, plus léger. Dès aujourd'hui.
            </h2>
            <p className="relative mt-5 mx-auto max-w-xl text-lg" style={{ color: "oklch(94% 0.04 150)" }}>
              Tout votre quotidien, orchestré au même endroit. Commencez gratuitement la bêta.
            </p>
            <div className="relative mt-9 flex justify-center">
              <motion.button
                data-testid="v2-final-cta-create"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => scrollTo("#top")}
                className="inline-flex items-center gap-2 rounded-full bg-white px-9 py-4 text-[16px] font-bold"
                style={{ color: SAGE, boxShadow: "0 16px 30px -12px rgba(0,0,0,0.3)" }}
              >
                Créer mon Village <ArrowRight size={18} />
              </motion.button>
            </div>
            <p className="relative mt-5 text-[13px]" style={{ color: "oklch(90% 0.03 150)" }}>
              Bêta gratuite pour commencer · bientôt sur iOS &amp; Android
            </p>
          </div>
        </Reveal>
      </section>

      {/* ───────── FOOTER ───────── */}
      <footer className="relative z-10 px-6 md:px-12 py-12" style={{ borderTop: "1px solid rgba(80,50,90,0.08)" }}>
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5" style={{ color: SAGE }}>
            <Hut className="w-6 h-6" />
            <span className="v2-serif-i text-2xl leading-none" style={{ color: "oklch(30% 0.08 150)" }}>Village</span>
          </div>
          <p className="text-[13px]" style={{ color: "oklch(55% 0.018 320)" }}>
            Un foyer plus léger, ensemble. · © 2026 Village
          </p>
        </div>
      </footer>
    </div>
  );
}

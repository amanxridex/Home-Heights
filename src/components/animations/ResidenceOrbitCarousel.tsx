import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { PropertyListing } from "../../types";
import { formatCurrency } from "../../lib/format";
import styles from "./ResidenceOrbitCarousel.module.css";

interface Props {
  listings: PropertyListing[];
}

function arcPath(a0: number, a1: number, cx: number, cy: number, r: number, w: number, steps = 42): string {
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const h = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.45);
    const c = Math.cos(a);
    const s = Math.sin(a);
    outer.push(`${(cx + c * (r + h)).toFixed(1)} ${(cy + s * (r + h)).toFixed(1)}`);
    inner.push(`${(cx + c * (r - h)).toFixed(1)} ${(cy + s * (r - h)).toFixed(1)}`);
  }
  return `M${outer.join("L")}L${inner.reverse().join("L")}Z`;
}

const ARC_STATES = [
  [25, 118],
  [35, 134],
  [18, 108],
  [42, 144],
  [28, 122],
];

const HIDE_1 = "inset(0% 0% 0% 100%)";
const HIDE_2 = "inset(0% 100% 0% 0%)";
const SHOW = "inset(0% 0% 0% 0%)";

/**
 * Adapted from amanxridex/features-ui DishOrbitCarousel:
 * - Curved SVG gradient arc sweeps and morphs smoothly with GSAP on slide change
 * - Architectural photo frame swings along an upper orbital arc
 * - Two-weight uppercase title wipes from opposite directions via clip-path
 * - Overview / Highlights tabbed detail card with staggered reveal
 * Strictly adapted to Home Heights: sky-blue gradient shades, zero pills, zero glows.
 */
export function ResidenceOrbitCarousel({ listings }: Props) {
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<"overview" | "highlights">("overview");
  const slidesRef = useRef<(HTMLDivElement | null)[]>([]);
  const t1Ref = useRef<HTMLSpanElement>(null);
  const t2Ref = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const arcState = useRef({ a0: 25, a1: 118 });
  const prevIdx = useRef(-1);
  const dirRef = useRef<1 | -1>(1);
  const n = listings.length;
  const active = listings[index];

  useLayoutEffect(() => {
    const draw = () => {
      arcRef.current?.setAttribute(
        "d",
        arcPath(arcState.current.a0, arcState.current.a1, 360, 120, 420, 120)
      );
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = prevIdx.current;
    const to = index;
    const targetArc = ARC_STATES[to % ARC_STATES.length];

    if (from === -1 || from === to || reduced) {
      slidesRef.current.forEach((el, i) => {
        if (!el) return;
        gsap.set(el, { autoAlpha: i === to ? 1 : 0, rotation: 0, scale: 1 });
      });
      arcState.current = { a0: targetArc[0], a1: targetArc[1] };
      draw();
      prevIdx.current = to;
      return;
    }

    const outgoing = slidesRef.current[from];
    const incoming = slidesRef.current[to];
    const d = dirRef.current;

    const tl = gsap.timeline();

    if (outgoing) {
      tl.to(outgoing, { rotation: 22 * d, scale: 0.94, autoAlpha: 0, duration: 0.62, ease: "power2.inOut" }, 0);
    }
    if (incoming) {
      tl.fromTo(
        incoming,
        { rotation: -22 * d, scale: 0.94, autoAlpha: 0 },
        { rotation: 0, scale: 1, autoAlpha: 1, duration: 0.85, ease: "expo.out" },
        0.12
      );
    }

    if (t1Ref.current) {
      tl.fromTo(t1Ref.current, { clipPath: HIDE_1 }, { clipPath: SHOW, duration: 0.65, ease: "expo.out" }, 0.14);
    }
    if (t2Ref.current) {
      tl.fromTo(t2Ref.current, { clipPath: HIDE_2 }, { clipPath: SHOW, duration: 0.7, ease: "expo.out" }, 0.2);
    }
    if (bodyRef.current) {
      tl.fromTo(
        bodyRef.current,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" },
        0.22
      );
    }

    tl.to(
      arcState.current,
      { a0: 12, a1: 158, duration: 0.45, ease: "power2.inOut", onUpdate: draw },
      0
    ).to(
      arcState.current,
      { a0: targetArc[0], a1: targetArc[1], duration: 0.75, ease: "expo.out", onUpdate: draw },
      0.32
    );

    prevIdx.current = to;
    return () => {
      tl.kill();
    };
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (document.activeElement?.closest("[data-orbit-showcase]")) {
        if (e.key === "ArrowRight") goTo((index + 1) % n, 1);
        if (e.key === "ArrowLeft") goTo((index - 1 + n) % n, -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!active) return null;

  const goTo = (next: number, dir: 1 | -1) => {
    if (next === index) return;
    dirRef.current = dir;
    setIndex(next);
  };

  const words = active.title.split(" ");
  const lineOne = words.slice(0, Math.max(1, words.length - 1)).join(" ");
  const lineTwo = words.slice(-1)[0];

  return (
    <section
      data-orbit-showcase
      className={styles.wrap}
      aria-roledescription="carousel"
      aria-label="Signature residence spotlight"
    >
      <svg className={styles.arcSvg} viewBox="0 0 920 620" aria-hidden="true">
        <defs>
          <linearGradient id="hhOrbitArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path ref={arcRef} fill="url(#hhOrbitArcGrad)" />
      </svg>

      <div className={`hh-container ${styles.inner}`}>
        <div className={styles.headerRow}>
          <div className={styles.titleGroup}>
            <span className="hh-eyebrow">Signature Spotlight</span>
            <h2 className={styles.sectionHeading}>Orbital Residence Showcase</h2>
          </div>

          <div className={styles.controlsTop}>
            <span className="hh-tag hh-tag-outline" aria-live="polite">
              {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <button
              type="button"
              className={styles.pagerBtn}
              aria-label="Previous spotlight residence"
              onClick={() => goTo((index - 1 + n) % n, -1)}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.pagerBtn}
              aria-label="Next spotlight residence"
              onClick={() => goTo((index + 1) % n, 1)}
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={styles.stage}>
          <div className={styles.orbitStage}>
            {listings.map((item, i) => (
              <div
                key={item.id}
                ref={(el) => {
                  slidesRef.current[i] = el;
                }}
                className={styles.orbitSlide}
                aria-hidden={i !== index}
              >
                <img
                  src={item.photos[0].src}
                  alt={item.photos[0].alt}
                  className={styles.orbitImg}
                />
                <span className={styles.orbitIndexBar}>
                  {String(i + 1).padStart(2, "0")} · {item.propertyType}
                </span>
              </div>
            ))}
          </div>

          <div className={styles.detailCard}>
            <div className={styles.tabs} role="tablist" aria-label="Spotlight details">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "overview"}
                className={styles.tabBtn}
                onClick={() => setTab("overview")}
              >
                Overview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "highlights"}
                className={styles.tabBtn}
                onClick={() => setTab("highlights")}
              >
                Highlights
              </button>
            </div>

            <div className={styles.headMask}>
              <p className={styles.eye}>
                {active.location} · {active.neighborhood}
              </p>
              <h3>
                <span ref={t1Ref} className={styles.t1}>
                  {lineOne}
                </span>
                <span ref={t2Ref} className={styles.t2}>
                  {lineTwo}
                </span>
              </h3>
            </div>

            <div ref={bodyRef} className={styles.bodyArea}>
              {tab === "overview" ? (
                <p className={styles.desc}>{active.description}</p>
              ) : (
                <ul className={styles.highlightsList}>
                  {active.highlights.slice(0, 4).map((hl) => (
                    <li key={hl} className={styles.highlightItem}>
                      {hl}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className={styles.priceRow}>
              <span className={styles.price}>{formatCurrency(active.price)}</span>
              <span className={styles.specs}>
                {active.beds} bd · {active.baths} ba · {active.sqft.toLocaleString()} sq ft
              </span>
            </div>

            <div className={styles.actions}>
              <Link to={`/listings/${active.slug}`} className="hh-btn hh-btn-primary">
                Explore & Book Tour
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <Link to={`/listings?location=${active.location}`} className="hh-btn hh-btn-secondary">
                More in {active.location}
              </Link>
            </div>
          </div>
        </div>

        <div className={styles.thumbStrip} role="tablist" aria-label="Select spotlight residence">
          {listings.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-current={i === index ? "true" : undefined}
              className={styles.thumbBtn}
              onClick={() => goTo(i, i > index ? 1 : -1)}
            >
              <img src={item.photos[0].src} alt="" className={styles.thumbImg} />
              <span className={styles.thumbText}>
                <span className={styles.thumbNum}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.thumbTitle}>{item.location}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

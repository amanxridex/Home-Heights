import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import styles from "./SkyColourWash.module.css";

export interface WashSlide {
  id: string;
  src: string;
  alt: string;
  word: string;
  kicker: string;
  title: string;
  caption: string;
  meta: string;
  priceLabel: string;
  locationLabel: string;
  gradient: string;
  ink: string;
  href: string;
  isDarkBg: boolean;
}

interface Props {
  slides: WashSlide[];
  interval?: number;
  duration?: number;
}

const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

/**
 * Adapted from amanxridex/features-ui ColourWash:
 * - Elliptical clip-path gradient wash across the full hero band
 * - Giant masked kinetic word behind the photo rolling letter by letter
 * - Architectural photo frame swinging in/out with 3D pointer-tilt lean
 * - Crisp hairline progress countdown & keyboard/swipe navigation
 * Strictly adapted to Home Heights: sky-blue gradient shades, zero pills, zero glows.
 */
export function SkyColourWash({ slides, interval = 6.5, duration = 0.9 }: Props) {
  const host = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<{ index: number; dir: number } | null>(null);
  const state = useRef({
    index: 0,
    busy: false,
    paused: false,
    timer: null as Animation | null,
  });
  const goRef = useRef<(to: number) => void>(() => {});
  const n = slides.length;

  useEffect(() => {
    slides.forEach((sl) => {
      const img = new Image();
      img.src = sl.src;
    });
  }, [slides]);

  const countdown = useCallback(() => {
    const s = state.current;
    const el = line.current;
    s.timer?.cancel();
    s.timer = null;
    if (!el || !interval || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anim = el.animate(
      { transform: ["scaleX(0)", "scaleX(1)"], transformOrigin: ["left", "left"] },
      { duration: interval * 1000, easing: "linear", fill: "forwards" }
    );
    if (s.paused) anim.pause();
    anim.onfinish = () => goRef.current(s.index + 1);
    s.timer = anim;
  }, [interval, n]);

  const go = useCallback(
    (to: number) => {
      const s = state.current;
      if (n < 2) return;
      const next = ((to % n) + n) % n;
      if (s.busy || next === s.index) return;
      const dir = to > s.index ? 1 : -1;
      s.busy = true;
      s.timer?.cancel();
      s.timer = null;

      setPrev({ index: s.index, dir });
      s.index = next;
      setIndex(next);

      window.setTimeout(() => {
        s.busy = false;
        countdown();
      }, duration * 1000 + 60);
    },
    [n, duration, countdown]
  );

  useEffect(() => {
    goRef.current = go;
  }, [go]);

  useEffect(() => {
    countdown();
    const el = host.current;
    if (!el) return;
    const s = state.current;
    const io = new IntersectionObserver(([entry]) => {
      s.paused = !entry.isIntersecting;
      if (entry.isIntersecting) s.timer?.play();
      else s.timer?.pause();
    });
    io.observe(el);
    return () => {
      io.disconnect();
      s.timer?.cancel();
    };
  }, [countdown]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const aim = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    let raf = 0;
    let running = false;
    let then = performance.now();

    const tick = () => {
      const now = performance.now();
      const k = 1 - Math.pow(0.92, Math.min(0.1, (now - then) / 1000) * 60);
      then = now;
      if (!card.current) {
        running = false;
        return;
      }
      lean.x += (aim.x - lean.x) * k;
      lean.y += (aim.y - lean.y) * k;
      if (Math.abs(aim.x - lean.x) + Math.abs(aim.y - lean.y) < 0.002) {
        lean.x = aim.x;
        lean.y = aim.y;
        running = false;
      } else {
        raf = requestAnimationFrame(tick);
      }
      card.current.style.transform = `rotateX(${(-lean.y * 6).toFixed(3)}deg) rotateY(${(
        lean.x * 8
      ).toFixed(3)}deg)`;
    };

    const wake = () => {
      if (running || reduced) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      aim.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      aim.y = ((e.clientY - b.top) / b.height) * 2 - 1;
      wake();
    };

    const onLeave = () => {
      aim.x = 0;
      aim.y = 0;
      wake();
    };

    let start: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest("button,a")) return;
      start = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
        go(state.current.index + (dx < 0 ? 1 : -1));
      }
      start = null;
    };

    const onKey = (e: KeyboardEvent) => {
      if (!el.contains(document.activeElement)) return;
      if (e.key === "ArrowRight") go(state.current.index + 1);
      if (e.key === "ArrowLeft") go(state.current.index - 1);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("keydown", onKey);
    };
  }, [go]);

  const slide = slides[index];
  const dir = prev?.dir ?? 1;
  const ms = duration * 1000;
  const moving = (name: string, delay = 0) =>
    prev ? `${name} ${ms}ms ${EASE} ${delay}ms both` : undefined;

  const renderWord = (i: number, leaving: boolean) => {
    const chars = [...slides[i].word];
    return (
      <div
        key={leaving ? `w-out-${i}-${index}` : `w-in-${i}`}
        aria-hidden="true"
        className={`${styles.giantWordLine} ${leaving ? "hh-wash-leave" : ""}`}
        style={{ color: slides[i].ink }}
      >
        {chars.map((ch, k) => (
          <span
            key={k}
            className={`hh-wash-move ${styles.giantChar}`}
            style={{
              ["--dir" as string]: dir,
              animation: moving(leaving ? "hh-wash-down" : "hh-wash-up", k * 34 + (leaving ? 0 : 90)),
            }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </div>
    );
  };

  const renderPhoto = (i: number, leaving: boolean) => {
    const s = slides[i];
    return (
      <div
        key={leaving ? `p-out-${i}-${index}` : `p-in-${i}`}
        className={`hh-wash-move ${styles.photoCard} ${leaving ? "hh-wash-leave" : ""}`}
        style={{
          ["--dir" as string]: dir,
          animation: moving(leaving ? "hh-wash-card-out" : "hh-wash-card-in", leaving ? 0 : 60),
        }}
      >
        <img src={s.src} alt={leaving ? "" : s.alt} draggable={false} className={styles.photoImg} />
        <div className={styles.photoFooter}>
          <span>{s.locationLabel}</span>
          <strong>{s.priceLabel}</strong>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={host}
      tabIndex={-1}
      aria-roledescription="carousel"
      aria-label="Featured Home Heights residences"
      className={styles.host}
      style={{ color: slide.ink }}
    >
      {/* Underlying gradient from previous slide */}
      <div
        aria-hidden="true"
        className={styles.fillLayer}
        style={{ background: slides[prev ? prev.index : index].gradient }}
      />
      {/* Incoming elliptical gradient wash */}
      <div
        key={`wash-${index}`}
        aria-hidden="true"
        className={`hh-wash-move ${styles.fillLayer}`}
        style={{
          background: slide.gradient,
          animation: moving(dir > 0 ? "hh-wash-from-right" : "hh-wash-from-left"),
        }}
      />
      <div aria-hidden="true" className={styles.gridLines} />

      {/* Giant kinetic masked word */}
      <div className={styles.giantWordWrap}>
        {prev && prev.index !== index && renderWord(prev.index, true)}
        {renderWord(index, false)}
      </div>

      {/* Main split hero content */}
      <div className={styles.innerGrid}>
        <div className={styles.copyCol}>
          <span className={styles.kicker}>{slide.kicker}</span>
          <SwapText index={index} prev={prev}>
            {(i) => <h1 className={styles.headline}>{slides[i].title}</h1>}
          </SwapText>
          <SwapText index={index} prev={prev} delay={70}>
            {(i) => <p className={styles.caption}>{slides[i].caption}</p>}
          </SwapText>
          <div className={styles.metaRow}>
            <span>{slide.meta}</span>
            <span className={styles.metaDivider} aria-hidden="true" />
            <span>{slide.priceLabel}</span>
          </div>
          <div className={styles.ctaRow}>
            <Link
              to={slide.href}
              className={slide.isDarkBg ? "hh-btn hh-btn-light" : "hh-btn hh-btn-primary"}
            >
              View Residence
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/listings"
              className={slide.isDarkBg ? "hh-btn hh-btn-outline-light" : "hh-btn hh-btn-secondary"}
            >
              Browse All Listings
            </Link>
          </div>
        </div>

        <div className={styles.cardSlot}>
          <div ref={card} className={styles.cardInner}>
            {prev && prev.index !== index && renderPhoto(prev.index, true)}
            {renderPhoto(index, false)}
          </div>
        </div>
      </div>

      {/* Bottom hairline progress bar & square controls */}
      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          <div className={styles.progressRow}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div aria-hidden="true" className={styles.progressTrack}>
              <div
                ref={line}
                className={styles.progressFill}
                style={{ transform: `scaleX(${(index + 1) / n})` }}
              />
            </div>
            <span>{String(n).padStart(2, "0")}</span>
          </div>

          <div className={styles.slideTabs} role="group" aria-label="Choose featured slide">
            {slides.map((sl, i) => (
              <button
                key={sl.id}
                type="button"
                className={styles.slideTabBtn}
                aria-label={`Show slide ${i + 1}: ${sl.title}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>

          <div className={styles.controls}>
            <button
              type="button"
              className={styles.arrowBtn}
              onClick={() => go(index - 1)}
              aria-label="Previous featured residence"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.arrowBtn}
              onClick={() => go(index + 1)}
              aria-label="Next featured residence"
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <p className={styles.srOnly} aria-live="polite">
        Slide {index + 1} of {n}: {slide.title} in {slide.locationLabel}
      </p>

      <style>{`
        @keyframes hh-wash-from-right {
          from { clip-path: ellipse(0% 80% at 100% 50%); }
          to { clip-path: ellipse(155% 155% at 100% 50%); }
        }
        @keyframes hh-wash-from-left {
          from { clip-path: ellipse(0% 80% at 0% 50%); }
          to { clip-path: ellipse(155% 155% at 0% 50%); }
        }
        @keyframes hh-wash-up {
          from { transform: translateY(calc(var(--dir) * 145%)); }
          to { transform: none; }
        }
        @keyframes hh-wash-down {
          from { transform: none; }
          to { transform: translateY(calc(var(--dir) * -145%)); }
        }
        @keyframes hh-wash-card-in {
          from { transform: translate3d(calc(var(--dir) * 42vw), 5vh, 0) rotate(calc(var(--dir) * 8deg)); opacity: 0.4; }
          to { transform: none; opacity: 1; }
        }
        @keyframes hh-wash-card-out {
          from { transform: none; opacity: 1; }
          to { transform: translate3d(calc(var(--dir) * -42vw), 5vh, 0) rotate(calc(var(--dir) * -8deg)); opacity: 0.15; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hh-wash-move { animation: none !important; }
          .hh-wash-leave { display: none; }
        }
      `}</style>
    </section>
  );
}

function SwapText({
  index,
  prev,
  delay = 0,
  children,
}: {
  index: number;
  prev: { index: number; dir: number } | null;
  delay?: number;
  children: (i: number) => ReactNode;
}) {
  const dir = prev?.dir ?? 1;
  const part = (i: number, leaving: boolean) => (
    <span className={styles.swapClip}>
      <span
        className={`hh-wash-move ${styles.swapInner}`}
        style={{
          ["--dir" as string]: dir,
          animation: prev
            ? `${leaving ? "hh-wash-down" : "hh-wash-up"} 0.78s ${EASE} ${delay + (leaving ? 0 : 90)}ms both`
            : undefined,
        }}
      >
        {children(i)}
      </span>
    </span>
  );

  return (
    <div className={styles.swapGrid}>
      {prev && prev.index !== index && (
        <div key={`st-out-${prev.index}-${index}`} aria-hidden="true" className={`hh-wash-leave ${styles.swapCell}`}>
          {part(prev.index, true)}
        </div>
      )}
      <div key={`st-in-${index}`} className={styles.swapCell}>
        {part(index, false)}
      </div>
    </div>
  );
}

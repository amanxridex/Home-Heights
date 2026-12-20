import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, ArrowUpRight } from "lucide-react";
import type { NeighborhoodShowcaseItem } from "../../types";
import styles from "./NeighborhoodWordDrum.module.css";

interface Props {
  items: NeighborhoodShowcaseItem[];
}

function mod(v: number, m: number): number {
  return ((v % m) + m) % m;
}

/**
 * Adapted from amanxridex/features-ui WordDrum:
 * - 3D cylindrical word drum rotating on its horizontal axis between hairlines
 * - Active neighborhood is crisp & bright; adjacent titles tilt away and dim
 * - Background architectural photo shrinks/scales cleanly to unveil the active city
 * Strictly adapted to Home Heights: sky-blue gradient scrims, zero pills, zero glows.
 */
export function NeighborhoodWordDrum({ items }: Props) {
  const [active, setActive] = useState(0);
  const [dragStartY, setDragStartY] = useState<number | null>(null);
  const n = items.length;
  const current = items[active];
  const stepDeg = 24;
  const radius = 148;

  const step = (delta: number) => {
    setActive((prev) => mod(prev + delta, n));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if ((e.target as Element).closest("button,a")) return;
    setDragStartY(e.clientY);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (dragStartY === null) return;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dy) > 36) step(dy < 0 ? 1 : -1);
    setDragStartY(null);
  };

  if (!current) return null;

  return (
    <section
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      aria-roledescription="carousel"
      aria-label="Neighborhood cylinder showcase. Use arrow keys to rotate."
      className={styles.section}
    >
      <div className={styles.layers} aria-hidden="true">
        {items.map((item, i) => {
          const isActive = i === active;
          return (
            <img
              key={item.id}
              src={item.image}
              alt=""
              className={styles.layerImg}
              style={{
                opacity: isActive ? 1 : 0,
                transform: isActive ? "scale(1)" : "scale(1.08)",
                zIndex: isActive ? 1 : 0,
              }}
            />
          );
        })}
      </div>

      <div className={styles.scrim} aria-hidden="true" />

      <div className={`hh-container ${styles.inner}`}>
        <div className={styles.drumArea}>
          <div className={styles.hairlines} aria-hidden="true" />
          <div className={styles.drum}>
            {items.map((item, i) => {
              let offset = mod(i - active, n);
              if (offset > n / 2) offset -= n;
              const angle = offset * stepDeg;
              const abs = Math.abs(offset);
              const opacity = abs === 0 ? 1 : abs === 1 ? 0.45 : 0.16;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(i)}
                  className={styles.drumItem}
                  aria-current={i === active ? "true" : undefined}
                  style={{
                    transform: `translateY(-50%) translateZ(${-radius}px) rotateX(${-angle}deg) translateZ(${radius}px)`,
                    opacity,
                    filter: abs === 0 ? "none" : `blur(${Math.min(3, abs * 1.1)}px)`,
                  }}
                >
                  {item.title}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.metaPanel} aria-live="polite">
          <span className={styles.topLabel}>
            Explore Markets · {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <p className={styles.caption}>{current.caption}</p>
          <div className={styles.avgRow}>
            <span>Demo listing range</span>
            <strong>{current.avgPriceLabel}</strong>
          </div>
          <Link to={`/listings?location=${current.city}`} className="hh-btn hh-btn-light" style={{ width: "100%" }}>
            Browse {current.city} Homes
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <div className={styles.controlsRow}>
            <span style={{ fontSize: "0.78rem", color: "#bae6fd" }}>Drag, click title, or arrows</span>
            <div className={styles.arrows}>
              <button
                type="button"
                className={styles.arrowBtn}
                onClick={() => step(-1)}
                aria-label="Previous neighborhood"
              >
                <ArrowUp size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.arrowBtn}
                onClick={() => step(1)}
                aria-label="Next neighborhood"
              >
                <ArrowDown size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

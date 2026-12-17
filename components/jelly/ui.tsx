"use client";
import {
  motion,
  AnimatePresence,
  useSpring,
  useReducedMotion,
  MotionConfig,
} from "motion/react";
import { useState, useEffect, useRef, ReactNode } from "react";
import { Download, Menu, X, Plus, ArrowUp } from "lucide-react";
import { spring, useJellyPhysics } from "../../hooks/motion";
import { cv } from "../../data/portfolio";
type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  kind?: string;
  label?: string;
  active?: boolean;
  expanded?: boolean;
  submit?: boolean;
  disabled?: boolean;
  selected?: boolean;
};
export function JellyButton({
  children,
  href,
  onClick,
  kind = "",
  label,
  active,
  expanded,
  submit,
  disabled,
  selected,
}: Props) {
  const physics = useJellyPhysics(),
    [tap, set] = useState(0);
  const props = {
    ...physics,
    onClick,
    className: "btn " + kind,
    "aria-label": label,
    "aria-expanded": expanded,
    "aria-pressed": selected,
    onPointerDown: () => set((t) => t + 1),
    whileHover: "hover",
    whileTap: "press",
    initial: "rest",
    animate: "rest",
    transition: spring,
  };
  const content = (
    <>
      <motion.span
        className="skin"
        variants={{
          rest: { scaleX: 1, scaleY: 1 },
          hover: { scaleX: 1.075, scaleY: 0.94 },
          press: { scaleX: 1.025, scaleY: 0.8 },
        }}
        transition={{ ...spring, stiffness: 390, damping: 14 }}
      >
        {tap > 0 && <i key={tap} />}
      </motion.span>
      {active && (
        <motion.span
          layoutId="current"
          className="active"
          transition={spring}
        />
      )}
      <span className="label">{children}</span>
    </>
  );
  return href ? (
    <motion.a
      {...props}
      href={href}
      download={href === cv || undefined}
      aria-current={active ? "location" : undefined}
    >
      {content}
    </motion.a>
  ) : (
    <motion.button
      {...props}
      disabled={disabled}
      type={submit ? "submit" : "button"}
    >
      {content}
    </motion.button>
  );
}
export function DownloadCV({ short = false }: { short?: boolean }) {
  if (!cv)
    return short ? (
      <JellyButton kind="gold" href="#experience">
        Experience
      </JellyButton>
    ) : null;
  return (
    <JellyButton href={cv} kind={short ? "gold" : ""}>
      <Download />
      {short ? "Download CV" : "Download Resume"}
    </JellyButton>
  );
}
export function JellyCard({
  children,
  kind = "",
}: {
  children: ReactNode;
  kind?: string;
}) {
  const props = useJellyPhysics(true);
  return (
    <motion.div
      {...props}
      className={"glass " + kind}
      initial={{ y: 18 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      whileHover={{ scaleX: 1.026, scaleY: 0.993 }}
      whileTap={{ scaleX: 0.99, scaleY: 0.974 }}
      transition={spring}
    >
      {children}
    </motion.div>
  );
}
export function JellyAccordion({
  title,
  children,
  open = false,
}: {
  title: ReactNode;
  children: ReactNode;
  open?: boolean;
}) {
  const [show, set] = useState(open);
  return (
    <>
      <JellyButton kind="flat full" expanded={show} onClick={() => set(!show)}>
        {title}
        <Plus className={show ? "turn" : ""} />
      </JellyButton>
      <AnimatePresence initial={false}>
        {show && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.36 }}
            style={{ overflow: "hidden" }}
          >
            <div className="detail">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
const sections = [
  "Home",
  "About",
  "Experience",
  "Expertise",
  "Education",
  "Certifications",
  "Contact",
];
function JellyNavbar() {
  const [active, set] = useState("Home"),
    [open, toggle] = useState(false),
    [small, shrink] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Measure only after layout changes, never in the scroll hot path.
    const nodes = sections.map((s) =>
      document.getElementById(s.toLowerCase())!,
    );
    const native = CSS.supports("animation-timeline: scroll()");
    let offsets: number[] = [],
      max = 0,
      frame = 0,
      last = "",
      compact = false;
    function update() {
      const y = Math.max(0, window.scrollY);
      const next =
        y >= max - 3
          ? "Contact"
          : sections[
              offsets.reduce((index, offset, i) => (y >= offset ? i : index), 0)
            ];
      if (next !== last) {
        last = next;
        set(next);
      }
      if (compact !== y > 65) {
        compact = y > 65;
        shrink(compact);
      }
      if (!native && progress.current)
        progress.current.style.transform =
          "scaleX(" + Math.min(1, y / Math.max(1, max)) + ")";
    }
    function measure() {
      offsets = nodes.map(
        (node) =>
          node.getBoundingClientRect().top +
          window.scrollY -
          window.innerHeight * 0.36,
      );
      max = document.documentElement.scrollHeight - window.innerHeight;
      update();
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    const observer = new ResizeObserver(schedule);
    nodes.forEach((n) => observer.observe(n));
    window.addEventListener("resize", schedule);
    measure();
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <>
      <div className="progress" ref={progress} />
      <header className={small ? "small" : ""}>
        <JellyButton
          href="#home"
          kind="logo flat"
          label="Shailesh Gupta home"
          onClick={() => toggle(false)}
        >
          SG<span>.</span>
        </JellyButton>
        <nav className={open ? "open" : ""}>
          {sections.map((s) => (
            <JellyButton
              key={s}
              active={active === s}
              href={"#" + s.toLowerCase()}
              kind="flat"
              onClick={() => toggle(false)}
            >
              {s}
            </JellyButton>
          ))}
        </nav>
        <DownloadCV short />
        <JellyButton
          kind="menu flat"
          label="Toggle navigation"
          expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </JellyButton>
      </header>
      {small && (
        <div className="top">
          <JellyButton kind="gold" href="#home" label="Back to top">
            <ArrowUp />
          </JellyButton>
        </div>
      )}
    </>
  );
}
function JellyCursor() {
  const x = useSpring(-60, { stiffness: 650, damping: 36, mass: 0.55 }),
    y = useSpring(-60, { stiffness: 650, damping: 36, mass: 0.55 }),
    ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      !matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)")
        .matches
    )
      return;
    function move(e: PointerEvent) {
      x.set(e.clientX);
      y.set(e.clientY);
      ref.current?.classList.toggle(
        "ring",
        !!(e.target as Element).closest("button,a,.glass"),
      );
    }
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);
  return <motion.div className="cursor" ref={ref} style={{ x, y }} />;
}
function JellyLoader() {
  const [show, set] = useState(false),
    off = useReducedMotion();
  useEffect(() => {
    if (
      off ||
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      location.hash
    )
      return;
    try {
      if (sessionStorage.honey) return;
    } catch {}
    const start = setTimeout(() => set(true), 0),
      end = setTimeout(() => {
        set(false);
        try {
          sessionStorage.honey = "1";
        } catch {}
      }, 1450);
    return () => {
      clearTimeout(start);
      clearTimeout(end);
    };
  }, [off]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="loader" exit={{ opacity: 0, scale: 1.4 }}>
          <div>
            {[-1, 0, 1].map((i) => (
              <motion.i
                key={i}
                initial={{ x: i * 110, scale: 0.23 }}
                animate={{
                  x: 0,
                  scale: [0.23, 1, 0.93, 1, 16],
                  opacity: [1, 1, 1, 1, 0],
                }}
                transition={{
                  duration: 1.5,
                  x: { duration: 0.58 },
                  times: [0, 0.39, 0.54, 0.8, 1],
                }}
              />
            ))}
            <motion.b
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.54 }}
            >
              SG
            </motion.b>
          </div>
          <JellyButton
            kind="flat"
            onClick={() => {
              set(false);
              try {
                sessionStorage.honey = "1";
              } catch {}
            }}
          >
            Skip intro
          </JellyButton>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <JellyLoader />
      <JellyCursor />
      <JellyNavbar />
      {children}
    </MotionConfig>
  );
}

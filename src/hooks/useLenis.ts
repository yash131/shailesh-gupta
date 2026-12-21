import { attachMagnet, scrambleKicker } from "../components/Shared";
import { useLayoutEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
export const motion = {
  stage: 0,
  x: 0,
  y: 0,
  hx: 0,
  hy: 0,
  age: 10,
  velocity: 0,
  job: -1,
  loading: 1,
  force: 0,
  diagram: 0,
  nativeWheel: false,
};
export function useLenis(quiet: boolean) {
  useLayoutEffect(() => {
    const m = motion,
      $ = (s: string) => document.querySelector<HTMLElement>(s)!,
      all = (s: string) =>
        Array.from(document.querySelectorAll<HTMLElement>(s));
    const pages = all("section"),
      links = all("nav a"),
      bar = $("#progress"),
      top = $("#top"),
      header = $("header"),
      counter = $("#counter span");
    const events = new AbortController(),
      opt = { signal: events.signal };
    const lenis = quiet
      ? null
      : new Lenis({ lerp: 0.135, anchors: { offset: -26 }, smoothWheel: true });
    lenis?.on("scroll", ScrollTrigger.update);
    let x = 0,
      y = 0,
      last = scrollY,
      speed = 0,
      direction = 1,
      active = -1,
      forceVelocity = 0,
      goal = 0;
    let marks: number[] = [];
    let letterCenters: { x: number; y: number }[] = [];
    let pointerMoved = false,
      dirty = false;
    let lastStep = performance.now();
    let pin: ScrollTrigger | undefined;
    function measure() {
      letterCenters = [];
      const diagram = $(".diagram");
      if (!diagram) return;
      m.diagram = diagram.offsetTop + diagram.offsetHeight / 2;
      marks = pages.map((p, i) => (i ? p.offsetTop : 0));
      marks.splice(1, 0, Math.max(1, marks[1] - innerHeight * 0.84));
      marks.push(
        Math.max(
          marks[6] + 1,
          document.documentElement.scrollHeight - innerHeight,
        ),
      );
    }
    measure();
    ScrollTrigger.addEventListener("refresh", measure);
    const observer = new ResizeObserver(measure);
    observer.observe($("main"));
    let flip: Animation | undefined;
    function selectSection(index: number) {
      if (active === index) return;
      flip?.cancel();
      counter.textContent = String(index + 1).padStart(2, "0");
      if (!quiet && active !== -1)
        flip = counter.animate(
          [
            { transform: "translateY(60%) rotateX(-80deg)", opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 360, easing: "cubic-bezier(.2,.75,.25,1)" },
        );
      active = index;
      links.forEach((link, i) => {
        link.classList.toggle("active", i === index);
        if (i === index) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    function scroll() {
      let pos = scrollY;
      if (Math.abs(pos - last) > 0.1) {
        direction = pos > last ? 1 : -1;
        const now = performance.now();
        const elapsed = gsap.utils.clamp(8, 50, now - lastStep);
        speed = gsap.utils.clamp(-22, 22, ((pos - last) * 8.67) / elapsed);
        lastStep = now;
        if (pos < innerHeight * 1.3) {
          letterCenters = [];
          dirty = pointerMoved;
        }
        header.classList.toggle("hide", !quiet && direction > 0 && pos > 110);
      }
      last = pos;
      const ratio = pos / marks[7];
      bar.style.transform = "scaleX(" + ratio + ")";
      top.style.setProperty("--left", String(1 - ratio));
      top.classList.toggle("show", pos > 420);
      header.classList.toggle("scrolled", pos > 24);
      if (quiet || active === -1)
        selectSection(
          pages.filter((_, i) => !i || pos + innerHeight * 0.45 >= marks[i + 1])
            .length - 1,
        );
    }
    addEventListener("scroll", scroll, opt);
    scroll();
    if (quiet)
      return () => {
        observer.disconnect();
        ScrollTrigger.removeEventListener("refresh", measure);
        events.abort();
      };
    const dots = all(".cursor i"),
      ring = $(".cursor span"),
      cursor = $(".cursor"),
      marquees = all(".band div"),
      heads = all("h2"),
      letters = all("h1 .letter");
    const coords = dots.map(() => ({ x: 0, y: 0 }));
    let cx = 0,
      cy = 0,
      offset = 0;
    const visible = new Set<Element>();
    const viewObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else {
            visible.delete(entry.target);
            if (entry.target instanceof HTMLElement)
              entry.target.style.removeProperty("--skew");
          }
        }
      },
      { rootMargin: "100px 0px" },
    );
    for (const node of [...heads, ...marquees]) viewObserver.observe(node);
    let previousSkew = NaN;
    const fine = matchMedia("(min-width:769px) and (pointer:fine)");
    addEventListener(
      "pointermove",
      (e) => {
        x = e.clientX;
        y = e.clientY;
        dirty = pointerMoved = true;
        goal = 1;
        if (!fine.matches || document.body.classList.contains("graphics-lite"))
          return;
        cursor.style.opacity = "1";
        const target = (e.target as Element).closest("a,button");
        const label = target
          ? target.hasAttribute("data-scroll")
            ? "SCROLL"
            : "VIEW"
          : "";
        if (ring.textContent !== label) ring.textContent = label;
      },
      opt,
    );
    document.documentElement.addEventListener(
      "pointerleave",
      () => {
        dirty = pointerMoved = false;
        goal = 0;
        cursor.style.opacity = "0";
        letters.forEach((el) => el.classList.remove("near"));
      },
      opt,
    );
    addEventListener(
      "pointerdown",
      (e) => {
        m.hx = e.clientX / innerWidth - 0.5;
        m.hy = 0.5 - e.clientY / innerHeight;
        m.age = 0;
      },
      opt,
    );
    function tick(time: number, ms: number) {
      // Keep wheel input responsive if the GPU cannot keep up with the page.
      // Lenis still coordinates anchor navigation and ScrollTrigger.
      if (!lenis!.isScrolling) lenis!.options.smoothWheel = !m.nativeWheel;
      lenis!.raf(time * 1000);
      if (document.hidden) return;
      const dt = Math.min(ms / 1000, 0.04),
        f = 1 - Math.exp(-dt * 10);
      let i = 0;
      while (i < 6 && scrollY > marks[i + 1]) i++;
      const end = marks[i + 1],
        start =
          i >= 2 && i < 6
            ? Math.max(marks[i], end - innerHeight * 0.94)
            : marks[i];
      // The desktop pin spans the sphere, SG and wave. Later stages
      // hold until the next section enters the viewport.
      m.stage =
        pin && scrollY <= pin.end
          ? pin.progress
          : pin && i < 2
            ? 1
            : i -
              (pin ? 1 : 0) +
              gsap.utils.clamp(
                0,
                1,
                (scrollY - start) / Math.max(1, end - start),
              );
      const sectionStage = pin ? m.stage : Math.max(0, m.stage - 1);
      selectSection(
        Math.min(
          5,
          pin && scrollY < marks[2] - innerHeight * 0.45
            ? 0
            : Math.round(sectionStage),
        ),
      );
      m.age += dt;
      m.velocity += (speed - m.velocity) * f;
      speed *= Math.exp(-12 * dt);
      m.x += ((x / innerWidth - 0.5) * goal - m.x) * f;
      m.y += ((0.5 - y / innerHeight) * goal - m.y) * f;
      forceVelocity += ((goal - m.force) * 160 - 14 * forceVelocity) * dt;
      m.force += forceVelocity * dt;
      goal *= Math.exp(-2 * dt);
      offset =
        (offset + dt * direction * (3 + Math.abs(m.velocity) * 1.2) + 25) % 25;
      for (const band of marquees)
        if (visible.has(band))
          band.style.transform =
            "translate3d(" +
            (-12.5 + (offset - 12.5) * Number(band.dataset.speed)) +
            "%,0,0)";
      const skew = Math.round(m.velocity * 16) / 100;
      if (previousSkew !== skew) {
        for (const h of heads)
          if (visible.has(h)) h.style.setProperty("--skew", skew + "deg");
        previousSkew = skew;
      }
      if (!fine.matches) return;
      if (dirty && scrollY < innerHeight * 1.25 && Math.abs(m.velocity) < 0.2) {
        dirty = false;
        if (!letterCenters.length)
          letterCenters = letters.map((letter) => {
            const r = letter.getBoundingClientRect();
            return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
          });
        letters.forEach((letter, i) => {
          const center = letterCenters[i];
          letter.classList.toggle(
            "near",
            (center.x - x) ** 2 + (center.y - y) ** 2 < 95 ** 2,
          );
        });
      }
      if (
        cursor.style.opacity !== "1" ||
        document.body.classList.contains("graphics-lite")
      )
        return;
      if (
        Math.abs(coords[coords.length - 1].x - x) +
          Math.abs(coords[coords.length - 1].y - y) +
          Math.abs(cx - x) +
          Math.abs(cy - y) <
        0.1
      )
        return;
      cx += (x - cx) * f * 1.48;
      cy += (y - cy) * f * 1.48;
      ring.style.transform =
        "translate3d(" + cx + "px," + cy + "px,0) translate(-50%,-50%)";
      dots.forEach((el, i) => {
        let c = coords[i],
          prev = coords[i - 1];
        c.x += ((prev?.x ?? x) - c.x) * (i ? 0.56 : 1);
        c.y += ((prev?.y ?? y) - c.y) * (i ? 0.56 : 1);
        el.style.transform = "translate3d(" + c.x + "px," + c.y + "px,0)";
      });
    }
    gsap.ticker.add(tick);
    const originals = all(".label").map((el) => el.textContent);
    const context = gsap.context(() => {
      m.loading = 1;
      const count = { v: 0 };
      const loaderCount = $(".loader small");
      const loader = $(".loader");
      gsap
        .timeline()
        .to(count, {
          v: 100,
          duration: 0.88,
          onUpdate: () => {
            loaderCount.textContent = Math.round(count.v) + "%";
          },
        })
        .to(m, { loading: 0, duration: 0.85, ease: "power3.inOut" })
        .to(
          loader,
          { yPercent: -101, duration: 0.6, ease: "power3.inOut" },
          "<",
        )
        .set(loader, { visibility: "hidden" })
        .from(
          "h1 .letter",
          {
            opacity: 0,
            yPercent: 108,
            rotate: 14,
            filter: "blur(4px)",
            stagger: 0.032,
            duration: 0.78,
            ease: "power3.out",
          },
          ">",
        );
      all("[data-value]").forEach((el) => {
        const o = { v: 0 };
        gsap.to(o, {
          delay: 1.2,
          v: Number(el.dataset.value),
          duration: 1.25,
          onUpdate: () => {
            el.textContent = String(Math.round(o.v));
          },
        });
      });
      const roles = all(".role strong");
      roles.forEach((el, i) => {
        const tl = gsap.timeline({
          repeat: -1,
          repeatDelay: 7.02,
          delay: i * 2.5 + 1.35,
        });
        tl.fromTo(
          el,
          { rotationX: -90, yPercent: 55, opacity: 0 },
          { rotationX: 0, yPercent: 0, opacity: 1, duration: 0.48 },
        ).to(
          el,
          { rotationX: 90, yPercent: -55, opacity: 0, duration: 0.48 },
          2.5,
        );
      });
      const media = gsap.matchMedia();
      media.add("(min-width: 769px)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none", duration: 1 },
          scrollTrigger: {
            trigger: "#Home",
            pin: true,
            anticipatePin: 1,
            start: "top top",
            end: "+=120%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        pin = tl.scrollTrigger;
        tl.to(
          "h1 > span",
          {
            yPercent: (i: number) => (i ? 65 : -65),
            scale: 0.82,
            transformOrigin: "left center",
          },
          0,
        ).to(
          ".intro > :not(h1),.stats,.diagram",
          { opacity: 0, y: -18, duration: 0.55 },
          0,
        );
        return () => {
          pin = undefined;
        };
      });
      pages.slice(1).forEach((page, index) => {
        const heading = page.querySelector("h2")!;
        gsap.fromTo(
          heading,
          { y: 42, clipPath: "inset(100% -10% -12% -10%)" },
          {
            y: -14,
            clipPath: "inset(-12% -10% -12% -10%)",
            ease: "power2.out",
            scrollTrigger: {
              trigger: page,
              start: "top 86%",
              end: "top 14%",
              scrub: true,
            },
          },
        );
        scrambleKicker(page.querySelector<HTMLElement>(".label")!);
        const colors = ["#FFF3C4", "#FFFDF4", "#FFF3C4", "#FFFDF4", "#FFD60A"];
        gsap.fromTo(
          document.body,
          { "--scene-bg": index ? colors[index - 1] : "#fffdf4" },
          {
            "--scene-bg": colors[index],
            immediateRender: false,
            scrollTrigger: {
              trigger: page,
              start: "top 90%",
              end: "top 30%",
              scrub: true,
            },
          },
        );
      });
      gsap.from("#About h3 span", {
        color: "#ffd60a",
        stagger: 0.1,
        scrollTrigger: {
          trigger: "#About",
          start: "top 73%",
          end: "top 8%",
          scrub: true,
        },
      });
      all(".timeline article").forEach((el) => {
        const scrollTrigger = { trigger: el, start: "top 94%" };
        gsap.from(el, {
          rotationX: 35,
          y: 58,
          opacity: 0,

          duration: 0.8,
          scrollTrigger,
        });
        gsap.from(el.querySelector("small"), {
          scale: 0.3,
          duration: 0.75,
          ease: "back.out(1.8)",
          scrollTrigger,
        });
      });
      const timeline = {
        trigger: ".timeline",
        start: "top 70%",
        end: "bottom 62%",
        scrub: true,
      };
      gsap.to(".timeline i", {
        scaleY: 1,
        ease: "none",
        scrollTrigger: timeline,
      });
      gsap.to(".timeline b", {
        y: () => $(".timeline").offsetHeight,
        ease: "none",
        scrollTrigger: { ...timeline, invalidateOnRefresh: true },
      });
      gsap.from(".qual article", {
        opacity: 0,
        y: 55,
        stagger: 0.1,
        scrollTrigger: { trigger: ".qual", start: "top 92%" },
      });
      gsap.from("footer div", {
        xPercent: -12,
        scrollTrigger: {
          trigger: "footer",
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
        },
      });
      media.add("(min-width: 769px) and (pointer: fine)", () => {
        const controls = new AbortController();
        const signal = controls.signal;
        all(".pill,.copy").forEach((el) => attachMagnet(el, signal));
        all(".grid article").forEach((el) => {
          const rx = gsap.quickTo(el, "rotationX", { duration: 0.34 });
          const ry = gsap.quickTo(el, "rotationY", { duration: 0.34 });
          el.addEventListener(
            "pointermove",
            (e) => {
              const box = el.getBoundingClientRect();
              const mx = gsap.utils.clamp(
                0,
                1,
                (e.clientX - box.left) / box.width,
              );
              const my = gsap.utils.clamp(
                0,
                1,
                (e.clientY - box.top) / box.height,
              );
              rx((0.5 - my) * 12);
              ry((mx - 0.5) * 12);
              el.style.setProperty("--mx", mx * 100 + "%");
              el.style.setProperty("--my", my * 100 + "%");
            },
            { signal },
          );
          el.addEventListener(
            "pointerleave",
            () => {
              rx(0);
              ry(0);
            },
            { signal },
          );
        });
        return () => controls.abort();
      });
    });
    return () => {
      flip?.cancel();
      viewObserver.disconnect();
      heads.forEach((h) => h.style.removeProperty("--skew"));
      letters.forEach((el) => el.classList.remove("near"));
      events.abort();
      observer.disconnect();
      ScrollTrigger.removeEventListener("refresh", measure);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      context.revert();
      all("[data-value]").forEach((el) => {
        el.textContent = el.dataset.value ?? "";
      });
      all(".label").forEach((el, i) => (el.textContent = originals[i]));
      header.classList.remove("hide");
      document.body.style.removeProperty("--scene-bg");
    };
  }, [quiet]);
}

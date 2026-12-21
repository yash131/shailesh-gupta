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
      counter = $("#counter");
    const events = new AbortController(),
      opt = { signal: events.signal };
    const lenis = quiet
      ? null
      : new Lenis({ lerp: 0.105, anchors: { offset: -26 }, smoothWheel: true });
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
    function measure() {
      const diagram = $(".diagram");
      m.diagram = diagram.offsetTop + diagram.offsetHeight / 2;
      marks = pages.map((p) => p.offsetTop);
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
    function scroll() {
      let pos = scrollY;
      if (Math.abs(pos - last) > 0.1) {
        direction = pos > last ? 1 : -1;
        speed = gsap.utils.clamp(-22, 22, (pos - last) * 0.52);
        header.classList.toggle("hide", !quiet && direction > 0 && pos > 110);
      }
      last = pos;
      const ratio = pos / marks[7];
      bar.style.transform = "scaleX(" + ratio + ")";
      top.style.setProperty("--left", String(1 - ratio));
      top.classList.toggle("show", pos > 420);
      let a =
        pages.filter((_, i) => !i || pos + innerHeight * 0.45 >= marks[i + 1])
          .length - 1;
      if (active !== a) {
        active = a;
        counter.textContent = "0" + (a + 1) + " / 06";
        links.forEach((l, i) => l.classList.toggle("active", i === a - 1));
      }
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
      letters = all("h1 b");
    const coords = dots.map(() => ({ x: 0, y: 0 }));
    let cx = 0,
      cy = 0,
      offset = 0,
      dirty = false;
    const fine = matchMedia("(min-width:768px) and (pointer:fine)");
    addEventListener(
      "pointermove",
      (e) => {
        x = e.clientX;
        y = e.clientY;
        dirty = true;
        goal = 1;
        if (!fine.matches) return;
        cursor.style.opacity = "1";
        const target = (e.target as Element).closest("a,button");
        ring.textContent = target
          ? target.hasAttribute("data-scroll")
            ? "SCROLL"
            : "VIEW"
          : "";
      },
      opt,
    );
    document.documentElement.addEventListener(
      "pointerleave",
      () => {
        goal = 0;
        cursor.style.opacity = "0";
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
      m.stage =
        i +
        gsap.utils.clamp(0, 1, (scrollY - start) / Math.max(1, end - start));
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
        band.style.transform =
          "translate3d(" +
          (-12.5 + (offset - 12.5) * Number(band.dataset.speed)) +
          "%,0,0)";
      for (const h of heads)
        h.style.setProperty("--skew", m.velocity * 0.16 + "deg");
      if (!fine.matches || !cursor.style.opacity) return;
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
      if (dirty && scrollY < innerHeight) {
        dirty = false;
        const distances = letters.map((b) => {
          let r = b.getBoundingClientRect();
          return Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y);
        });
        letters.forEach((b, i) =>
          b.classList.toggle("near", distances[i] < 95),
        );
      }
    }
    gsap.ticker.add(tick);
    const originals = all(".label").map((el) => el.textContent);
    const context = gsap.context(() => {
      m.loading = 1;
      const count = { v: 0 };
      gsap
        .timeline()
        .to(count, {
          v: 100,
          duration: 1.15,
          onUpdate: () => {
            $(".loader small").textContent = Math.round(count.v) + "%";
          },
        })
        .to(m, { loading: 0, duration: 0.85, ease: "power3.inOut" })
        .to(
          ".loader",
          { yPercent: -101, duration: 0.72, ease: "power3.inOut" },
          "<",
        )
        .from(
          "h1 b",
          {
            yPercent: 108,
            rotate: 14,
            filter: "blur(9px)",
            stagger: 0.042,
            duration: 0.78,
            ease: "power3.out",
          },
          "-=.37",
        );
      all("[data-value]").forEach((el) => {
        const o = { v: 0 };
        gsap.to(o, {
          delay: 1.48,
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
      media.add("(min-width: 768px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: "#Home",
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
        tl.to("h1 span", {
          xPercent: (i) => (i ? 14 : -20),
          scale: 0.72,
          opacity: 0,
          ease: "power2.in",
        }).to(".intro > :not(h1),.stats,.diagram", { opacity: 0, y: -26 }, 0);
      });
      pages.slice(1).forEach((page, index) => {
        const trigger = { trigger: page, start: "top 83%" };
        gsap.from(page.querySelector("h2"), {
          y: 65,
          clipPath: "inset(100% 0 0 0)",
          duration: 0.94,
          ease: "power3.out",
          scrollTrigger: trigger,
        });
        gsap.fromTo(
          page,
          { "--wipe": "-102%" },
          {
            "--wipe": "102%",
            duration: 0.86,
            ease: "power3.inOut",
            scrollTrigger: trigger,
          },
        );
        const label = page.querySelector("small")!,
          original = label.textContent!;
        const o = { n: 0 };
        gsap.to(o, {
          n: original.length,
          duration: 0.85,
          scrollTrigger: trigger,
          onUpdate: () => {
            label.textContent = [...original]
              .map((c, i) =>
                i < o.n ? c : "SG0123456789"[Math.floor(Math.random() * 12)],
              )
              .join("");
          },
        });
        const colors = ["#fff3c4", "#ffd60a", "#fffdf4", "#fff3c4", "#fffdf4"];
        gsap.fromTo(
          document.body,
          { backgroundColor: index ? colors[index - 1] : "#fffdf4" },
          {
            backgroundColor: colors[index],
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
          filter: "blur(7px)",
          duration: 0.8,
          scrollTrigger,
        });
        gsap.from(el.querySelector("small"), {
          scale: 0.3,
          duration: 1.2,
          ease: "elastic.out(1,.45)",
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
      all(".pill,.grid article").forEach((el) => {
        const card = el.matches("article");
        const tx = gsap.quickTo(el, card ? "rotationY" : "x", {
            duration: 0.42,
          }),
          ty = gsap.quickTo(el, card ? "rotationX" : "y", { duration: 0.42 });
        el.addEventListener(
          "pointermove",
          (e) => {
            if (!fine.matches) return;
            const r = el.getBoundingClientRect(),
              dx = (e.clientX - r.x) / r.width,
              dy = (e.clientY - r.y) / r.height;
            tx((dx - 0.5) * 19);
            ty((dy - 0.5) * (card ? -16 : 14));
            el.style.setProperty("--x", 100 * dx + "%");
            el.style.setProperty("--y", 100 * dy + "%");
          },
          opt,
        );
        el.addEventListener(
          "pointerleave",
          () => {
            tx(0);
            ty(0);
          },
          opt,
        );
      });
    });
    return () => {
      context.revert();
      all(".label").forEach((el, i) => (el.textContent = originals[i]));
      letters.forEach((el) => el.classList.remove("near"));
      events.abort();
      observer.disconnect();
      ScrollTrigger.removeEventListener("refresh", measure);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      header.classList.remove("hide");
      document.body.style.backgroundColor = "";
    };
  }, [quiet]);
}

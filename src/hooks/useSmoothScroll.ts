import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
let controller: Lenis | null = null;

export function scrollToTarget(target: string | number, immediate = false) {
  const element = typeof target === "string" ? document.getElementById(target) : target;
  if (element === null) return;
  if (controller) {
    controller.scrollTo(element, { offset: typeof element === "number" ? 0 : -24, duration: 0.8, immediate });
  } else {
    const top = typeof element === "number" ? element : element.getBoundingClientRect().top + window.scrollY - 24;
    window.scrollTo({ top, behavior: "instant" });
  }
}

export function useSmoothScroll(reducedMotion: boolean) {
  useEffect(() => {
    const lenis = reducedMotion ? null : new Lenis({
      duration: 0.8,
      smoothWheel: true,
      wheelMultiplier: 1.1,
      syncTouch: false,
      autoRaf: false,
    });
    controller = lenis;
    const raf = (time: number) => lenis?.raf(time * 1000);
    if (lenis) {
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      lenis.on("scroll", ScrollTrigger.update);
    }
    const clickHandler = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-scroll-target]") : null;
      const id = anchor?.dataset.scrollTarget;
      if (!id || !document.getElementById(id)) return;
      event.preventDefault();
      scrollToTarget(id);
    };
    document.addEventListener("click", clickHandler);
    ScrollTrigger.refresh();
    return () => {
      document.removeEventListener("click", clickHandler);
      gsap.ticker.remove(raf);
      lenis?.off("scroll", ScrollTrigger.update);
      lenis?.destroy();
      if (controller === lenis) controller = null;
    };
  }, [reducedMotion]);
}

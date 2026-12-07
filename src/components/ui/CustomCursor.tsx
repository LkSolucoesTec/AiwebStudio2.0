import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(pointer:fine) and (prefers-reduced-motion: no-preference)");
    const update = () => setEnabled(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const node = cursor.current;
    if (!enabled || !node) return;
    let label = "";
    let x = 0, y = 0, frame = 0;
    const handleMove = (event: MouseEvent) => {
      x = event.clientX; y = event.clientY;
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "" : "";
      if (next !== label) {
        label = next;
        node.classList.toggle("is-active", Boolean(label));
        if (node.firstElementChild) node.firstElementChild.textContent = label || "•";
      }
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        node.style.visibility = "visible";
      });
    };
    const hide = () => { cancelAnimationFrame(frame); frame = 0; node.style.visibility = "hidden"; };
    window.addEventListener("mousemove", handleMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", hide);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.documentElement.removeEventListener("mouseleave", hide);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);
  return enabled ? <div ref={cursor} className="custom-cursor" style={{ visibility: "hidden" }} aria-hidden="true"><span>•</span></div> : null;
}

import { useEffect, useRef, useState } from "react";

type ParticleMatterProps = {
  active: boolean;
  language: "pt" | "en";
};

type Particle = { x: number; y: number; vx: number; vy: number; size: number };

export default function ParticleMatter({ active, language }: ParticleMatterProps) {
  const [mode, setMode] = useState("repel");
  const [seed, setSeed] = useState(0);
  const modeRef = useRef(mode);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let raf = 0;
    const pointer = { x: 0, y: 0, active: false };
    const particles: Particle[] = [];

    let gradient: CanvasGradient | null = null;
    const setSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
      canvas.width = parent.clientWidth * ratio;
      canvas.height = parent.clientHeight * ratio;
      canvas.style.width = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      gradient = context.createRadialGradient(
        canvas.clientWidth * 0.65,
        canvas.clientHeight * 0.3,
        20,
        canvas.clientWidth * 0.5,
        canvas.clientHeight * 0.5,
        canvas.clientWidth * 0.8
      );
      gradient.addColorStop(0, "rgba(168,61,224,0.12)");
      gradient.addColorStop(1, "rgba(3,3,5,0)");

    };

    const createParticles = () => {
      particles.length = 0;
      const count = Math.min(150, Math.max(80, Math.floor((canvas.clientWidth * canvas.clientHeight) / 3500)));
      for (let index = 0; index < count; index += 1) {
        particles.push({
          x: Math.random() * canvas.clientWidth,
          y: Math.random() * canvas.clientHeight,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          size: Math.random() * 1.8 + 0.6,
        });
      }
    };

    const draw = () => {
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      context.fillStyle = gradient ?? "transparent";
      context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > canvas.clientWidth) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.clientHeight) particle.vy *= -1;

        if (pointer.active) {
          const dx = pointer.x - particle.x;
          const dy = pointer.y - particle.y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          if (distance < 120) {
            const force = (1 - distance / 120) * 0.6;
            const sign = modeRef.current === "repel" ? -1 : 1;
            particle.vx += (dx / distance) * force * sign;
            particle.vy += (dy / distance) * force * sign;
            if (modeRef.current === "wave") particle.vy += Math.sin(distance * .15) * force;
          }
        }

        particle.vx *= 0.995;
        particle.vy *= 0.995;

        context.beginPath();
        context.fillStyle = index % 6 === 0 ? "rgba(217,0,236,0.85)" : "rgba(244,243,240,0.82)";
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      });

      for (let index = 0; index < particles.length; index += 1) {
        for (let link = index + 1; link < particles.length; link += 1) {
          const a = particles[index];
          const b = particles[link];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 90) {
            context.beginPath();
            context.strokeStyle = `rgba(167, 115, 255, ${0.12 - distance / 900})`;
            context.lineWidth = 0.5;
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
      }

      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) raf = window.requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => (pointer.active = false);

    const onResize = () => {
      setSize();
      createParticles();
    };

    setSize();
    createParticles();
    draw();

    window.addEventListener("resize", onResize);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      window.cancelAnimationFrame(raf);
    };
  }, [active, seed]);

  return <div><div className="lab-experiment-stage"><canvas ref={canvasRef} className="lab-canvas" aria-label="Interactive particles" /></div><div className="lab-controls">{["repel", "attract", "wave"].map(m => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{language === "pt" ? ({repel:"Repelir",attract:"Atrair",wave:"Ondas"} as Record<string,string>)[m] : m}</button>)}<button type="button" onClick={() => {setMode("repel");setSeed(v=>v+1);}}>{language === "pt" ? "Reiniciar" : "Reset"}</button></div></div>;
}

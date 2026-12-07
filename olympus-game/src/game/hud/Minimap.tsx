import { useEffect, useRef } from 'react';
import { useGame } from '../store';
import { car } from '../carSim';
import { getWorld } from '../world';
import { terrainHeight } from '../terrain';
import { ISLAND_RADIUS, GPS_RANGE } from '../layout';
import type { GameContent } from '../content';

const SIZE = 150;
const RANGE = ISLAND_RADIUS * 2;

export function Minimap({ content }: { content: GameContent }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visited = useGame((s) => s.visited);
  const visitedRef = useRef(visited);
  visitedRef.current = visited;

  useEffect(() => {
    const world = getWorld();
    const base = document.createElement('canvas');
    base.width = SIZE;
    base.height = SIZE;
    const bctx = base.getContext('2d')!;
    const img = bctx.createImageData(SIZE, SIZE);
    for (let py = 0; py < SIZE; py++) {
      for (let px = 0; px < SIZE; px++) {
        const wx = (px / SIZE - 0.5) * RANGE;
        const wz = (py / SIZE - 0.5) * RANGE;
        const h = terrainHeight(wx, wz);
        let r: number;
        let g: number;
        let b: number;
        if (h < -1.5) [r, g, b] = [43, 34, 80];
        else if (h < 0.2) [r, g, b] = [77, 74, 142];
        else if (h < 1.8) [r, g, b] = [217, 199, 156];
        else {
          const t = Math.min(1, (h - 2) / 12);
          r = 95 + 62 * t;
          g = 140 + 22 * t;
          b = 88 + 18 * t;
        }
        const i = (py * SIZE + px) * 4;
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = 255;
      }
    }
    bctx.putImageData(img, 0, 0);
    const toPx = (x: number, z: number): [number, number] => [(x / RANGE + 0.5) * SIZE, (z / RANGE + 0.5) * SIZE];
    bctx.strokeStyle = 'rgba(107,95,138,0.95)';
    bctx.lineWidth = 2.2;
    bctx.lineJoin = 'round';
    bctx.lineCap = 'round';
    for (const poly of world.roadPolylines) {
      bctx.beginPath();
      poly.forEach(([x, z], i) => {
        const [px, py] = toPx(x, z);
        if (i) bctx.lineTo(px, py);
        else bctx.moveTo(px, py);
      });
      bctx.stroke();
    }
    const [tx, ty] = toPx(0, 0);
    bctx.fillStyle = '#F3EFF9';
    bctx.beginPath();
    bctx.arc(tx, ty, 4, 0, Math.PI * 2);
    bctx.fill();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let last = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 50) return;
      last = t;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(base, 0, 0);
      const vis = visitedRef.current;
      const target = content.stations.filter((s) => !vis.includes(s.id) && Math.hypot(s.position[0] - car.x, s.position[1] - car.z) < GPS_RANGE).sort((a,b) => Math.hypot(a.position[0]-car.x,a.position[1]-car.z)-Math.hypot(b.position[0]-car.x,b.position[1]-car.z))[0];
      for (const st of content.stations) {
        const [px, py] = toPx(st.position[0], st.position[1]);
        const isVisited = vis.includes(st.id);
        const isTarget = target?.id === st.id;
        if (isTarget) {
          const pulse = 0.5 + 0.5 * Math.sin(t / 260);
          ctx.beginPath();
          ctx.arc(px, py, 6 + pulse * 5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(139,92,246,${0.5 - pulse * 0.35})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(px, py, isTarget ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isVisited ? '#7cdb9d' : isTarget ? '#B79BFF' : '#9b65ee';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(26,18,51,0.85)';
        ctx.stroke();
      }
      const [cx, cy] = toPx(car.x, car.z);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI - car.yaw);
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 5);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = '#8B5CF6';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [content]);

  return (
    <div className="map-frame">
      <canvas ref={canvasRef} width={SIZE} height={SIZE} className="map-canvas" />
      <div className="map-compass">N</div>
    </div>
  );
}

import { useRef, useState, useEffect, useCallback } from "react";

// Freehand pattern canvas. User draws a price shape; we sample it into
// 40 normalized points (0..1, 1 = top of chart) and hand them to onChange.
export default function DrawCanvas({ series, onChange, height = 220 }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [size, setSize] = useState({ w: 560, h: height });
  const pointsRef = useRef([]); // raw points in canvas coords

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);

  const drawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size.w, size.h);

    // grid
    ctx.strokeStyle = "#e8eaf2";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const y = (size.h / 4) * i;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size.w, y); ctx.stroke();
    }
    for (let i = 1; i < 8; i++) {
      const x = (size.w / 8) * i;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size.h); ctx.stroke();
    }

    // series line (preset or drawn)
    if (series && series.length > 1) {
      ctx.strokeStyle = "#6c5ce7";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      series.forEach((v, i) => {
        const x = (i / (series.length - 1)) * (size.w - 8) + 4;
        const y = v * (size.h - 12) + 6;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // raw drawn stroke (while drawing)
    const pts = pointsRef.current;
    if (pts.length > 1) {
      ctx.strokeStyle = "#00b894";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
    }
  }, [series, size]);

  useEffect(() => { drawAll(); }, [drawAll]);

  const posOf = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const commitStroke = () => {
    const pts = pointsRef.current;
    if (pts.length < 3) { pointsRef.current = []; return; }
    // Sort by x, bucket into 40 columns, average y per column, fill gaps.
    const cols = Array.from({ length: 40 }, () => []);
    pts.forEach((p) => {
      const c = Math.min(39, Math.max(0, Math.floor((p.x / size.w) * 40)));
      cols[c].push(p.y / size.h);
    });
    const series = [];
    let last = cols.find((c) => c.length)?.[0] ?? 0.5;
    for (let i = 0; i < 40; i++) {
      if (cols[i].length) last = cols[i].reduce((a, b) => a + b, 0) / cols[i].length;
      series.push(Math.min(1, Math.max(0, last)));
    }
    pointsRef.current = [];
    onChange(series);
  };

  const onDown = (e) => {
    e.preventDefault();
    canvasRef.current.setPointerCapture(e.pointerId);
    pointsRef.current = [posOf(e)];
    setDrawing(true);
  };
  const onMove = (e) => {
    if (!drawing) return;
    pointsRef.current.push(posOf(e));
    drawAll();
  };
  const onUp = () => {
    if (!drawing) return;
    setDrawing(false);
    commitStroke();
  };

  return (
    <div ref={wrapRef} style={{ width: "100%" }}>
      <canvas
        ref={canvasRef}
        style={{
          width: "100%", height: `${height}px`, display: "block",
          background: "#fff", border: "1px solid #dfe3ee", borderRadius: 12,
          cursor: "crosshair", touchAction: "none",
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        aria-label="Draw a chart pattern"
      />
      <p style={{ fontSize: 13, color: "#636e72", margin: "6px 2px 0" }}>
        Draw with your mouse or finger — left is the past, right is now. Or pick a preset below.
      </p>
    </div>
  );
}

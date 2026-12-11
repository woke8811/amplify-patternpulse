import { useEffect, useRef } from "react";

// Small sparkline for one stock, highlighting the best-matching window.
export default function StockChart({ prices, matchStart, windowLen = 40, width = 260, height = 64 }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const span = max - min || 1;
    const x = (i) => (i / (prices.length - 1)) * (width - 4) + 2;
    const y = (v) => height - 6 - ((v - min) / span) * (height - 12);

    // full history, faint
    ctx.strokeStyle = "#b2bec3";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    prices.forEach((p, i) => (i === 0 ? ctx.moveTo(x(i), y(p)) : ctx.lineTo(x(i), y(p))));
    ctx.stroke();

    // matched window, bold
    if (matchStart != null) {
      const seg = prices.slice(matchStart, matchStart + windowLen);
      ctx.strokeStyle = "#6c5ce7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      seg.forEach((p, i) => {
        const px = x(matchStart + i);
        if (i === 0) ctx.moveTo(px, y(p)); else ctx.lineTo(px, y(p));
      });
      ctx.stroke();
      // shade the window
      ctx.fillStyle = "rgba(108,92,231,0.08)";
      ctx.fillRect(x(matchStart), 0, x(matchStart + seg.length - 1) - x(matchStart), height);
    }
  }, [prices, matchStart, windowLen, width, height]);

  return <canvas ref={ref} style={{ width: `${width}px`, height: `${height}px`, display: "block" }} />;
}

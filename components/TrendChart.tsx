"use client";

import { useId, useState } from "react";

export interface TrendChartPoint {
  label: string;
  value: number;
}

interface TrendChartProps {
  points: TrendChartPoint[];
  color: string;
  height?: number;
  yMax?: number;
  unit?: string;
  ariaLabel: string;
}

const PADDING = { top: 12, right: 12, bottom: 20, left: 8 };
const WIDTH = 480;

export default function TrendChart({ points, color, height = 140, yMax = 100, unit = "%", ariaLabel }: TrendChartProps) {
  const gradientId = useId();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (points.length === 0) {
    return <p className="text-sm text-[var(--subtle-foreground)] py-6 text-center">No attempts yet.</p>;
  }

  const innerW = WIDTH - PADDING.left - PADDING.right;
  const innerH = height - PADDING.top - PADDING.bottom;

  const xFor = (i: number) => (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW) + PADDING.left;
  const yFor = (v: number) => innerH - (Math.max(0, Math.min(v, yMax)) / yMax) * innerH + PADDING.top;

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${xFor(i)} ${yFor(p.value)}`).join(" ");
  const areaPath = `${linePath} L ${xFor(points.length - 1)} ${innerH + PADDING.top} L ${xFor(0)} ${innerH + PADDING.top} Z`;

  const gridLines = [0, 25, 50, 75, 100].filter((g) => g <= yMax);
  const hovered = hoverIndex !== null ? points[hoverIndex] : null;

  function handleMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * WIDTH;
    let nearest = 0;
    let best = Infinity;
    points.forEach((_, i) => {
      const d = Math.abs(xFor(i) - relX);
      if (d < best) {
        best = d;
        nearest = i;
      }
    });
    setHoverIndex(nearest);
  }

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        className="w-full"
        style={{ height }}
        role="img"
        aria-label={ariaLabel}
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIndex(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridLines.map((g) => (
          <line
            key={g}
            x1={PADDING.left}
            x2={WIDTH - PADDING.right}
            y1={yFor(g)}
            y2={yFor(g)}
            stroke="var(--border-color)"
            strokeWidth={1}
          />
        ))}

        <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
        <path d={linePath} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {points.map((p, i) => {
          const isLast = i === points.length - 1;
          const isHover = i === hoverIndex;
          if (!isLast && !isHover) return null;
          return (
            <circle
              key={i}
              cx={xFor(i)}
              cy={yFor(p.value)}
              r={isHover ? 5 : 4}
              fill={color}
              stroke="var(--surface)"
              strokeWidth={2}
            />
          );
        })}

        {hoverIndex !== null && (
          <line
            x1={xFor(hoverIndex)}
            x2={xFor(hoverIndex)}
            y1={PADDING.top}
            y2={innerH + PADDING.top}
            stroke={color}
            strokeWidth={1}
            strokeDasharray="3 3"
            opacity={0.5}
          />
        )}
      </svg>

      {hovered && (
        <div
          className="pointer-events-none absolute rounded-lg px-2.5 py-1.5 text-xs font-medium shadow-sm"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border-color)",
            color: "var(--foreground)",
            left: `${(xFor(hoverIndex!) / WIDTH) * 100}%`,
            top: 0,
            transform: "translate(-50%, -4px)",
          }}
        >
          {hovered.label}: <span style={{ color }}>{hovered.value}{unit}</span>
        </div>
      )}
    </div>
  );
}

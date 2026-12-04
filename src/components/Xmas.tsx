"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { XMAS, xmasActive } from "@/lib/xmas";

/**
 * Christmas dressing for the whole site: an offer strip with fairy lights,
 * wreaths in the top corners on wide screens, and light snow. All of it
 * switches itself off when the offer ends, and none of it takes a click.
 */

/** True while the offer runs. Checked again in the browser, so a cached page cannot show it late. */
function useXmas() {
  const [on, setOn] = useState(xmasActive());
  useEffect(() => setOn(xmasActive()), []);
  return on;
}

export function XmasOnly({ children }: { children: React.ReactNode }) {
  return useXmas() ? <>{children}</> : null;
}

const LEAVES = Array.from({ length: 22 }, (_, i) => i * (360 / 22));
const BERRIES = [18, 52, 95, 140, 215, 262, 300, 338];

export function Wreath({ size = 96, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      {LEAVES.map((a, i) => (
        <g key={a} transform={`rotate(${a} 50 50)`}>
          <ellipse cx="50" cy="17" rx="6.2" ry="12.5" fill={i % 2 ? "#1f6b3a" : "#2c8a4b"} transform="rotate(28 50 17)" />
          <ellipse cx="50" cy="23" rx="5.2" ry="11" fill={i % 2 ? "#17552d" : "#237a40"} transform="rotate(-32 50 23)" />
        </g>
      ))}
      {BERRIES.map((a, i) => (
        <g key={a} transform={`rotate(${a} 50 50)`}>
          <circle cx="50" cy={i % 2 ? 17 : 24} r="2.7" fill="#d8323c" />
          <circle cx="49.2" cy={(i % 2 ? 17 : 24) - 0.8} r="0.8" fill="#ffb3b3" />
        </g>
      ))}
      <g transform="translate(50 84)">
        <path d="M0 0 L-15 -8 L-15 8 Z" fill="#c9202b" />
        <path d="M0 0 L15 -8 L15 8 Z" fill="#c9202b" />
        <path d="M-2 2 L-9 15 L-3 12 L0 16 Z" fill="#a8161f" />
        <path d="M2 2 L9 15 L3 12 L0 16 Z" fill="#a8161f" />
        <circle r="3.6" fill="#e6d08a" />
      </g>
    </svg>
  );
}

const BULBS = ["#ff5a5f", "#e6d08a", "#49c774", "#5aa2ff"];

function Lights() {
  return (
    <svg className="xmas-lights" width="100%" height="20" aria-hidden="true">
      <defs>
        <pattern id="xmas-wire" width="208" height="20" patternUnits="userSpaceOnUse">
          {BULBS.map((c, i) => (
            <g key={c}>
              <path d={`M${i * 52} 1 Q${i * 52 + 26} 13 ${i * 52 + 52} 1`} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1" />
              <rect x={i * 52 + 24.5} y="6" width="3" height="3" fill="#3a4152" />
              <ellipse className={`xmas-bulb xmas-bulb-${i}`} cx={i * 52 + 26} cy="12.5" rx="3" ry="4.2" fill={c} style={{ filter: `drop-shadow(0 0 4px ${c})` }} />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="20" fill="url(#xmas-wire)" />
    </svg>
  );
}

/** The offer strip at the very top of every page. */
export function XmasStrip() {
  const on = useXmas();
  const path = usePathname() ?? "";
  if (!on || path.startsWith("/admin")) return null;
  return (
    <div className="xmas-strip relative z-[2]">
      <Link href="/pricing" className="flex items-center justify-center gap-2.5 px-4 py-2 text-center text-[12.5px] text-paper-100">
        <Wreath size={20} className="shrink-0" />
        <span>
          <strong>Christmas offer for law firms.</strong> Hold the number one spot in your suburb at half price for {XMAS.months} months. Ends {XMAS.endsLabel}.
        </span>
        <Wreath size={20} className="shrink-0 hidden sm:block" />
      </Link>
      <Lights />
    </div>
  );
}

interface Flake { left: number; size: number; dur: number; delay: number; drift: number; alpha: number }

export default function XmasDecor() {
  const on = useXmas();
  const path = usePathname() ?? "";
  const [flakes, setFlakes] = useState<Flake[]>([]);

  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = window.innerWidth < 700 ? 18 : 42;
    setFlakes(Array.from({ length: n }, () => ({
      left: Math.random() * 100,
      size: 2 + Math.random() * 3.5,
      dur: 11 + Math.random() * 16,
      delay: -Math.random() * 27,
      drift: (Math.random() - 0.5) * 140,
      alpha: 0.25 + Math.random() * 0.45,
    })));
  }, [on]);

  if (!on || path.startsWith("/admin")) return null;
  return (
    <div className="xmas-decor" aria-hidden="true">
      <div className="xmas-wreath xmas-wreath-l"><Wreath size={104} /></div>
      <div className="xmas-wreath xmas-wreath-r"><Wreath size={104} /></div>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="xmas-flake"
          style={{
            left: `${f.left}%`, width: f.size, height: f.size, opacity: f.alpha,
            animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`,
            ["--dx" as string]: `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

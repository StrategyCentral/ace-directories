"use client";

import { useEffect, useRef } from "react";

/**
 * The site background: Australia seen from orbit. The view is always shaded so
 * text on top stays readable: the land is dark, every town where we list a firm
 * twinkles, and the camera drifts slowly as if passing overhead. The real time
 * of day in AEST only adds a little warmth by day. It reacts to the pointer:
 * lights near the cursor flare, and a click sends a ripple across the map.
 * Add ?sky=day or ?sky=night to preview either.
 */

// Coastline, [lng, lat], clockwise from Cape York. Tasmania separately.
const MAINLAND: [number, number][] = [
  [142.5,-10.7],[143.5,-12.5],[143.8,-14.5],[145.3,-15.0],[145.8,-16.9],[146.3,-18.9],[148.3,-20.1],[149.2,-21.2],
  [150.8,-22.6],[150.9,-23.6],[152.6,-24.8],[153.2,-26.0],[153.6,-28.2],[153.1,-30.3],[152.5,-32.2],[151.3,-33.8],
  [150.7,-35.2],[150.0,-37.0],[149.9,-37.5],[147.9,-37.9],[146.3,-39.1],[144.9,-38.4],[143.5,-38.8],[141.6,-38.3],
  [140.4,-37.9],[139.7,-36.9],[139.6,-35.9],[138.5,-35.6],[138.5,-34.7],[137.8,-35.1],[137.6,-34.0],[137.9,-33.0],
  [137.0,-33.7],[136.0,-34.9],[135.2,-34.5],[134.2,-32.9],[132.5,-32.0],[131.1,-31.5],[129.0,-31.6],[126.1,-32.3],
  [124.2,-33.0],[123.5,-33.9],[120.0,-33.9],[118.0,-35.1],[116.6,-35.0],[115.2,-34.3],[115.0,-33.6],[115.7,-32.0],
  [115.0,-30.0],[114.2,-27.5],[113.3,-26.0],[113.6,-24.5],[113.7,-22.6],[114.2,-21.8],[116.7,-20.6],[119.0,-20.0],
  [121.2,-19.5],[122.3,-18.0],[122.2,-17.0],[123.6,-17.4],[124.4,-16.3],[125.2,-15.3],[126.2,-14.2],[127.6,-14.0],
  [128.2,-15.0],[129.6,-14.9],[130.2,-13.0],[130.9,-12.4],[132.6,-12.1],[132.6,-11.4],[135.2,-12.2],[136.8,-12.2],
  [136.0,-13.6],[135.5,-14.9],[137.0,-15.8],[139.0,-16.9],[140.8,-17.5],[141.4,-16.0],[141.7,-14.0],[141.6,-12.5],
  [142.2,-11.0],
];
const TASMANIA: [number, number][] = [
  [144.7,-40.7],[146.5,-41.1],[148.2,-40.8],[148.3,-42.0],[147.9,-43.2],[146.8,-43.6],[146.0,-43.5],[145.3,-42.6],[145.2,-41.9],
];
// Capitals and big centres: glow halos at night, flight paths by day.
const CITIES: [number, number, number][] = [
  [151.21,-33.87,5],[144.96,-37.81,5],[153.03,-27.47,4],[115.86,-31.95,4],[138.6,-34.93,3],[149.13,-35.28,2],
  [147.33,-42.88,2],[130.84,-12.46,2],[153.43,-28.0,2],[151.78,-32.93,2],[146.82,-19.26,1],[145.77,-16.92,1],
  [133.88,-23.7,1],[144.36,-38.15,1],[122.24,-17.96,1],[121.47,-30.75,1],
];

const LNG0 = 112, LNG1 = 154.6, LAT0 = -9.5, LAT1 = -44.4;
const KX = Math.cos((27 * Math.PI) / 180);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** How much of full daylight ever reaches the picture. Low on purpose: it sits behind text. */
const DAY_CAP = 0.2;

/** 0 = full night, 1 = full day, from the clock in AEST (UTC+10, no daylight saving). */
function daylight(now = new Date()): number {
  const h = (now.getUTCHours() + 10 + now.getUTCMinutes() / 60) % 24;
  return Math.min(smooth(5.4, 7.2, h), 1 - smooth(17.6, 19.6, h));
}

export default function AussieSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const force = new URLSearchParams(window.location.search).get("sky");
    const day = () => (force === "day" ? 1 : force === "night" ? 0 : daylight()) * DAY_CAP;
    // The slow orbit: zoom and pan, set each frame.
    const cam = { z: 1, x: 0, y: 0 };

    let W = 0, H = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
    let lights: { x: number; y: number; w: number; ph: number; sp: number; warm: boolean }[] = [];
    let raw: [number, number, number][] = [];
    const stars = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.1 + 0.3, ph: Math.random() * 6.3 }));
    const clouds = Array.from({ length: 7 }, (_, i) => ({ x: Math.random(), y: 0.12 + Math.random() * 0.76, s: 0.6 + Math.random() * 0.9, v: 0.004 + Math.random() * 0.006, seed: i * 7.3 }));
    const planes: { a: number; b: number; t: number; v: number }[] = [];
    const boats = Array.from({ length: 5 }, () => ({ t: Math.random(), v: (0.002 + Math.random() * 0.003) * (Math.random() < 0.5 ? -1 : 1) }));
    const ripples: { x: number; y: number; t: number }[] = [];
    let shooting: { x: number; y: number; t: number } | null = null;
    const mouse = { x: -9999, y: -9999, px: 0, py: 0 };
    let land: HTMLCanvasElement | null = null;
    let landDay = -1;

    const proj = (lng: number, lat: number): [number, number] => [ox + (lng - LNG0) * KX * scale, oy + (LAT0 - lat) * scale];

    function tracePath(c: CanvasRenderingContext2D, pts: [number, number][]) {
      pts.forEach(([lng, lat], i) => { const [x, y] = proj(lng, lat); if (i) c.lineTo(x, y); else c.moveTo(x, y); });
      c.closePath();
    }

    function placeLights() {
      lights = raw.map(([lng, lat, w]) => {
        const [x, y] = proj(lng, lat);
        return { x, y, w, ph: Math.random() * 6.3, sp: 0.6 + Math.random() * 1.8, warm: Math.random() < 0.8 };
      });
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      canvas!.width = Math.round(W * dpr); canvas!.height = Math.round(H * dpr);
      const mapW = (LNG1 - LNG0) * KX, mapH = LAT0 - LAT1;
      scale = Math.min((W * 0.94) / mapW, (H * 0.86) / mapH, 34);
      ox = (W - mapW * scale) / 2; oy = (H - mapH * scale) / 2 + H * 0.03;
      landDay = -1;
      placeLights();
    }

    /** The land is drawn to its own canvas and only redrawn when the light changes. */
    function drawLand(d: number) {
      land = land ?? document.createElement("canvas");
      land.width = canvas!.width; land.height = canvas!.height;
      const c = land.getContext("2d")!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      for (const shape of [MAINLAND, TASMANIA]) {
        c.beginPath(); tracePath(c, shape);
        const g = c.createLinearGradient(0, oy, 0, oy + (LAT0 - LAT1) * scale);
        // Day: sunlit ochre interior fading to green coasts. Night: deep navy.
        g.addColorStop(0, `rgba(${Math.round(30 + 150 * d)},${Math.round(60 + 80 * d)},${Math.round(120 - 30 * d)},${0.09 + 0.16 * d})`);
        g.addColorStop(0.55, `rgba(${Math.round(28 + 170 * d)},${Math.round(52 + 78 * d)},${Math.round(110 - 50 * d)},${0.10 + 0.17 * d})`);
        g.addColorStop(1, `rgba(${Math.round(24 + 60 * d)},${Math.round(56 + 110 * d)},${Math.round(120 - 20 * d)},${0.10 + 0.15 * d})`);
        c.fillStyle = g; c.fill();
        c.shadowColor = d > 0.5 ? "rgba(140,200,255,.55)" : "rgba(63,116,255,.6)";
        c.shadowBlur = 18;
        c.strokeStyle = `rgba(${Math.round(90 + 120 * d)},${Math.round(140 + 90 * d)},255,${0.28 + 0.3 * d})`;
        c.lineWidth = 1.2; c.lineJoin = "round"; c.stroke();
        c.shadowBlur = 0;
      }
      // City halos, stronger at night.
      const n = 1 - d;
      for (const [lng, lat, w] of CITIES) {
        const [x, y] = proj(lng, lat);
        const r = (10 + w * 7) * (scale / 22);
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(255,205,130,${0.05 * d + 0.42 * n})`);
        g.addColorStop(1, "rgba(255,205,130,0)");
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill();
      }
      landDay = d;
    }

    let last = 0, raf = 0, running = true;
    function frame(ms: number) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      if (ms - last < 33) return; // about 30 frames a second is plenty
      const dt = Math.min(0.1, (ms - last) / 1000); last = ms;
      const t = ms / 1000, d = day(), n = 1 - d;
      if (!land || Math.abs(d - landDay) > 0.02) drawLand(d);

      mouse.px += ((mouse.x > -999 ? (mouse.x / W - 0.5) * -14 : 0) - mouse.px) * 0.06;
      mouse.py += ((mouse.y > -999 ? (mouse.y / H - 0.5) * -10 : 0) - mouse.py) * 0.06;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, W, H);

      // Sky: a low sun tracking west by day, stars and a moon glow by night.
      if (d > 0.02) {
        const h = (new Date().getUTCHours() + 10 + new Date().getUTCMinutes() / 60) % 24;
        const sx = W * (1 - smooth(5.4, 19.6, force === "day" ? 12 : h)), sy = H * 0.12;
        const g = ctx!.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * 0.75);
        g.addColorStop(0, `rgba(255,214,150,${0.16 * d})`);
        g.addColorStop(0.35, `rgba(110,170,255,${0.08 * d})`);
        g.addColorStop(1, "rgba(110,170,255,0)");
        ctx!.fillStyle = g; ctx!.fillRect(0, 0, W, H);
      }
      if (n > 0.05) {
        for (const s of stars) {
          ctx!.globalAlpha = n * (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.9 + s.ph)));
          ctx!.fillStyle = "#dfe8ff";
          ctx!.fillRect(s.x * W, s.y * H, s.r, s.r);
        }
        ctx!.globalAlpha = 1;
        if (!shooting && Math.random() < 0.0018) shooting = { x: Math.random() * W * 0.8, y: Math.random() * H * 0.35, t: 0 };
        if (shooting) {
          shooting.t += dt * 1.6;
          const a = Math.max(0, 1 - shooting.t) * n;
          const x = shooting.x + shooting.t * 240, y = shooting.y + shooting.t * 90;
          const g = ctx!.createLinearGradient(x - 90, y - 34, x, y);
          g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${0.8 * a})`);
          ctx!.strokeStyle = g; ctx!.lineWidth = 1.4; ctx!.beginPath(); ctx!.moveTo(x - 90, y - 34); ctx!.lineTo(x, y); ctx!.stroke();
          if (shooting.t >= 1) shooting = null;
        }
      }

      // Camera: one slow pass every couple of minutes, never still, never fast.
      if (!reduce) {
        cam.z = 1.12 + 0.06 * Math.sin(t * 0.021);
        cam.x = Math.sin(t * 0.034) * W * 0.035;
        cam.y = Math.cos(t * 0.027) * H * 0.028;
      }
      ctx!.save();
      ctx!.translate(W / 2 + cam.x + mouse.px, H / 2 + cam.y + mouse.py);
      ctx!.scale(cam.z, cam.z);
      ctx!.translate(-W / 2, -H / 2);
      if (land) ctx!.drawImage(land, 0, 0, W, H);

      // Screen point to map point, undoing the camera.
      const unX = (x: number) => (x - W / 2 - cam.x - mouse.px) / cam.z + W / 2;
      const unY = (y: number) => (y - H / 2 - cam.y - mouse.py) / cam.z + H / 2;

      // Firms: twinkling lights. Lights flare near the pointer.
      const mx = unX(mouse.x), my = unY(mouse.y);
      for (const L of lights) {
        const tw = 0.55 + 0.45 * Math.sin(t * L.sp + L.ph);
        const dx = L.x - mx, dy = L.y - my, near = Math.max(0, 1 - (dx * dx + dy * dy) / 16900);
        const a = (0.10 * d + n * (0.35 + 0.5 * tw) * (0.6 + 0.08 * L.w)) + near * 0.6;
        if (a < 0.02) continue;
        const r = (0.7 + 0.16 * L.w) * (1 + near * 1.6) * (0.8 + 0.2 * n * tw);
        ctx!.globalAlpha = Math.min(1, a);
        ctx!.fillStyle = d > 0.6 && near < 0.1 ? "#cfe0ff" : L.warm ? "#ffd596" : "#eaf1ff";
        ctx!.beginPath(); ctx!.arc(L.x, L.y, r, 0, 6.3); ctx!.fill();
      }
      ctx!.globalAlpha = 1;

      // Boats working up and down the east coast (first 20 coastline points).
      for (const b of boats) {
        b.t = (b.t + b.v * dt * 4 + 1) % 1;
        const f = b.t * 19, i = Math.floor(f), k = f - i;
        const [x1, y1] = proj(...MAINLAND[i]), [x2, y2] = proj(...MAINLAND[i + 1]);
        const x = x1 + (x2 - x1) * k + 16, y = y1 + (y2 - y1) * k;
        ctx!.globalAlpha = 0.5 * d + 0.55 * n * (0.5 + 0.5 * Math.sin(t * 2 + b.t * 40));
        ctx!.fillStyle = d > 0.5 ? "#ffffff" : "#9fe0ff";
        ctx!.fillRect(x, y, 2, 2);
        if (d > 0.3) { ctx!.globalAlpha = 0.18 * d; ctx!.fillRect(x - (b.v > 0 ? -3 : 3) - 4, y + 0.5, 8, 1); }
      }
      ctx!.globalAlpha = 1;

      // Aircraft between the big cities: a contrail by day, a blinking light by night.
      if (planes.length < 3 && Math.random() < 0.012) {
        const a = Math.floor(Math.random() * 9); let b = Math.floor(Math.random() * 9); if (b === a) b = (a + 1) % 9;
        planes.push({ a, b, t: 0, v: 0.035 + Math.random() * 0.03 });
      }
      for (let i = planes.length - 1; i >= 0; i--) {
        const p = planes[i]; p.t += p.v * dt;
        if (p.t >= 1) { planes.splice(i, 1); continue; }
        const [ax, ay] = proj(CITIES[p.a][0], CITIES[p.a][1]), [bx, by] = proj(CITIES[p.b][0], CITIES[p.b][1]);
        const arc = Math.sin(p.t * Math.PI) * -26;
        const x = ax + (bx - ax) * p.t, y = ay + (by - ay) * p.t + arc;
        const t0 = Math.max(0, p.t - 0.14), x0 = ax + (bx - ax) * t0, y0 = ay + (by - ay) * t0 + Math.sin(t0 * Math.PI) * -26;
        const g = ctx!.createLinearGradient(x0, y0, x, y);
        g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${0.5 * d + 0.12 * n})`);
        ctx!.strokeStyle = g; ctx!.lineWidth = 1; ctx!.beginPath(); ctx!.moveTo(x0, y0); ctx!.lineTo(x, y); ctx!.stroke();
        ctx!.fillStyle = n > 0.5 && Math.sin(t * 9) > 0.2 ? "#ff5d5d" : "#ffffff";
        ctx!.globalAlpha = 0.9; ctx!.fillRect(x - 1, y - 1, 2, 2); ctx!.globalAlpha = 1;
      }

      // Cloud drifting east, with a soft shadow on the land by day.
      {
        const ca = 0.3 + d; // thin cloud, lit from below at night
        for (const c of clouds) {
          c.x = (c.x + c.v * dt) % 1.2;
          const cx = (c.x - 0.1) * W, cy = c.y * H + Math.sin(t * 0.12 + c.seed) * 8;
          for (let k = 0; k < 4; k++) {
            const px = cx + (k - 1.5) * 34 * c.s, py = cy + Math.sin(c.seed + k * 1.7) * 9 * c.s, r = (36 + 14 * Math.sin(c.seed * 3 + k)) * c.s;
            const sh = ctx!.createRadialGradient(px + 14, py + 20, 0, px + 14, py + 20, r);
            sh.addColorStop(0, `rgba(5,10,20,${0.3 * ca})`); sh.addColorStop(1, "rgba(5,10,20,0)");
            ctx!.fillStyle = sh; ctx!.beginPath(); ctx!.arc(px + 14, py + 20, r, 0, 6.3); ctx!.fill();
            const g = ctx!.createRadialGradient(px, py, 0, px, py, r);
            g.addColorStop(0, `rgba(200,215,245,${0.1 * ca})`); g.addColorStop(1, "rgba(255,255,255,0)");
            ctx!.fillStyle = g; ctx!.beginPath(); ctx!.arc(px, py, r, 0, 6.3); ctx!.fill();
          }
        }
      }

      // Click ripples.
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]; r.t += dt * 0.9;
        if (r.t >= 1) { ripples.splice(i, 1); continue; }
        ctx!.strokeStyle = `rgba(${d > 0.5 ? "150,200,255" : "255,214,150"},${0.5 * (1 - r.t)})`;
        ctx!.lineWidth = 1.5; ctx!.beginPath(); ctx!.arc(unX(r.x), unY(r.y), 12 + r.t * 170, 0, 6.3); ctx!.stroke();
      }
      ctx!.restore();
    }

    const onMove = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = mouse.y = -9999; };
    const onDown = (e: PointerEvent) => { if (ripples.length < 6) ripples.push({ x: e.clientX, y: e.clientY, t: 0 }); };
    const onVis = () => {
      running = !document.hidden;
      if (running && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVis);
      raf = requestAnimationFrame(frame);
    } else {
      running = true; frame(34); running = false; cancelAnimationFrame(raf);
    }

    fetch("/map-points.json").then((r) => r.json()).then((pts: [number, number, number][]) => {
      raw = Array.isArray(pts) ? pts : []; placeLights();
      if (reduce) { running = true; last = 0; frame(34); running = false; cancelAnimationFrame(raf); }
    }).catch(() => undefined);

    return () => {
      running = false; cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="aussie-sky" />;
}

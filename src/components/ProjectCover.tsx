'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import Image from 'next/image';
import { useRef } from 'react';
import type { Project } from '@/data/projects';

gsap.registerPlugin(useGSAP);

/**
 * Animated cover art for each project. Every cover runs a looping GSAP timeline
 * themed on the product, plays only while on screen, and stays still for
 * visitors who prefer reduced motion.
 */
export default function ProjectCover({ project, priority = false }: { project: Project; priority?: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // the side loops (stars, waves, lasers) are separate tweens: collect them all so
      // nothing keeps running while the cover is off screen
      const before = new Set(gsap.globalTimeline.getChildren(false, true, true));
      const tl = build(project.cover, el);
      if (!tl) return;
      const all = gsap.globalTimeline.getChildren(false, true, true).filter((t) => !before.has(t));
      const set = (on: boolean) => all.forEach((t) => t.paused(!on));
      set(false);
      const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { threshold: 0.15 });
      io.observe(el);
      return () => io.disconnect();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative h-full w-full overflow-hidden">
      {project.image ? (
        <>
          <div data-kb className="absolute inset-0">
            <Image
              src={project.image}
              alt={`${project.name} website`}
              fill
              priority={priority}
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-cover object-left"
            />
          </div>
          <div
            data-shine
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
        </>
      ) : (
        <svg
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label={`${project.name} animated illustration`}
        >
          <Art kind={project.cover} accent={project.accent} />
        </svg>
      )}
    </div>
  );
}

/* ---------- timelines ---------- */

const q = (el: HTMLElement, sel: string) => Array.from(el.querySelectorAll<SVGElement | HTMLElement>(sel));

function build(kind: Project['cover'], el: HTMLElement): gsap.core.Timeline | null {
  switch (kind) {
    case 'anima':
      return anima(el);
    case 'daska':
      return daska(el);
    case 'clipforge':
      return clipforge(el);
    case 'easyway':
      return easyway(el);
    case 'karas':
      return karas(el);
    case 'catalyst':
      return catalyst(el);
    case 'msgr':
      return imageDrift(el);
    default:
      return null;
  }
}

// self-improvement: the pawn climbs the board one tile at a time, lighting its path, then levels up
function anima(el: HTMLElement) {
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
  const pawn = el.querySelector('[data-pawn]');
  const tiles = q(el, '[data-path]');
  const stages = q(el, '[data-stage]');
  gsap.to(q(el, '[data-star]'), { opacity: 0.9, duration: 1.2, repeat: -1, yoyo: true, stagger: { each: 0.15, from: 'random' } });
  tl.set(tiles, { attr: { 'fill-opacity': 0 } })
    .set(q(el, '[data-aura]'), { attr: { r: 10 }, opacity: 0 })
    .set(q(el, '[data-levelup]'), { opacity: 0, y: 10 })
    .fromTo(q(el, '[data-die]'), { y: -60, rotation: -25 }, { y: 0, rotation: 0, duration: 0.7, ease: 'bounce.out', stagger: 0.12 });
  tiles.forEach((t, i) => {
    const x = Number(t.dataset.x);
    const y = Number(t.dataset.y);
    if (i === 0) {
      tl.set(pawn, { x, y });
    } else {
      tl.to(pawn, { x, y: y - 26, duration: 0.17, ease: 'power2.out' }).to(pawn, { y, duration: 0.17, ease: 'power2.in' });
    }
    tl.to(t, { attr: { 'fill-opacity': 0.85 }, duration: 0.2 }, '<');
    const stage = Math.min(stages.length - 1, Math.floor((i / tiles.length) * stages.length));
    tl.to(stages, { opacity: (j) => (j === stage ? 1 : 0.28), duration: 0.2 }, '<');
  });
  tl.to(q(el, '[data-aura]'), { attr: { r: 90 }, opacity: 0, duration: 1.1, ease: 'power2.out', startAt: { opacity: 0.9 } })
    .to(q(el, '[data-levelup]'), { opacity: 1, y: 0, duration: 0.4 }, '<')
    .to({}, { duration: 1.2 });
  return tl;
}

// task check-offs: each to-do gets ticked and moves into Done, the progress bar fills
function daska(el: HTMLElement) {
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
  const cards = q(el, '[data-task]');
  const counter = el.querySelector('[data-count]');
  const total = 4;
  tl.set(cards, { x: 0, y: 0 })
    .set(q(el, '[data-check]'), { attr: { 'stroke-dashoffset': 30 } })
    .set(q(el, '[data-box]'), { attr: { fill: 'transparent' } })
    .set(q(el, '[data-bar]'), { attr: { width: 140 / total } })
    .call(() => counter && (counter.textContent = `1 of ${total} done`));
  cards.forEach((c, i) => {
    tl.to(c.querySelector('[data-box]'), { attr: { fill: '#2fd18b' }, duration: 0.2 }, '+=0.5')
      .to(c.querySelector('[data-check]'), { attr: { 'stroke-dashoffset': 0 }, duration: 0.3 })
      .to(c, { x: 316, y: Number(c.dataset.dy), duration: 0.8, ease: 'power3.inOut' }, '+=0.15')
      .to(q(el, '[data-bar]'), { attr: { width: (140 * (2 + i)) / total }, duration: 0.5 }, '<0.3')
      .call(() => counter && (counter.textContent = `${2 + i} of ${total} done`));
  });
  tl.to({}, { duration: 1.4 });
  return tl;
}

// clipping and editing: the playhead scans the stream, finds the spike, cuts it and turns it into a vertical clip
function clipforge(el: HTMLElement) {
  gsap.to(q(el, '[data-wave]'), {
    scaleY: () => gsap.utils.random(0.35, 1.25),
    transformOrigin: '50% 100%',
    duration: 0.35,
    repeat: -1,
    repeatRefresh: true,
    yoyo: true,
    ease: 'sine.inOut',
    stagger: { each: 0.02, from: 'random' },
  });
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
  tl.set(q(el, '[data-head]'), { x: 0 })
    .set(q(el, '[data-sel]'), { scaleX: 0, transformOrigin: '0% 50%', opacity: 1 })
    .set(q(el, '[data-phone]'), { opacity: 0, y: 30, scale: 0.9, transformOrigin: '50% 50%' })
    .set(q(el, '[data-cap]'), { attr: { width: 0 } })
    .set(q(el, '[data-status]'), { opacity: 0 })
    .to(q(el, '[data-head]'), { x: 450, duration: 2.2, ease: 'none' })
    .to(q(el, '[data-sel]'), { scaleX: 1, duration: 0.6, ease: 'power2.out' }, '-=0.5')
    .to(q(el, '[data-status="cut"]'), { opacity: 1, duration: 0.2 })
    .to(q(el, '[data-flash]'), { opacity: 0.8, duration: 0.08, yoyo: true, repeat: 1 })
    .to(q(el, '[data-phone]'), { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.15 })
    .to(q(el, '[data-status="cut"]'), { opacity: 0, duration: 0.2 }, '<')
    .to(q(el, '[data-status="edit"]'), { opacity: 1, duration: 0.2 }, '<')
    .to(q(el, '[data-cap]'), { attr: { width: (i) => [86, 70, 92][i] ?? 80 }, duration: 0.8, stagger: 0.15 })
    .to(q(el, '[data-play]'), { scale: 1.2, transformOrigin: '50% 50%', duration: 0.3, yoyo: true, repeat: 3 }, '<')
    .to(q(el, '[data-status="edit"]'), { opacity: 0, duration: 0.2 })
    .to(q(el, '[data-status="post"]'), { opacity: 1, duration: 0.2 }, '<')
    .to({}, { duration: 1.2 })
    .to(q(el, '[data-status="post"]'), { opacity: 0, duration: 0.2 });
  return tl;
}

// AI vision: a scan line sweeps the camera feed, detection boxes lock on, events fly to the platform
function easyway(el: HTMLElement) {
  gsap.to(q(el, '[data-node]'), { attr: { r: 18 }, opacity: 0, duration: 1.6, repeat: -1, stagger: 0.3, ease: 'power1.out' });
  gsap.to(q(el, '[data-globe]'), { rotation: 360, svgOrigin: '620 260', duration: 40, repeat: -1, ease: 'none' });
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
  const boxes = q(el, '[data-det]');
  tl.set(boxes, { opacity: 0 })
    .set(q(el, '[data-detrect]'), { attr: { 'stroke-dashoffset': 600 } })
    .set(q(el, '[data-event]'), { opacity: 0, x: 0, y: 0 })
    .set(q(el, '[data-log]'), { opacity: 0, x: -8 })
    .fromTo(q(el, '[data-scan]'), { y: 0 }, { y: 330, duration: 1.8, ease: 'none' });
  boxes.forEach((b, i) => {
    tl.to(b, { opacity: 1, duration: 0.15 }, i === 0 ? '-=1.3' : '<0.35').to(
      b.querySelector('[data-detrect]'),
      { attr: { 'stroke-dashoffset': 0 }, duration: 0.45, ease: 'power2.out' },
      '<',
    );
  });
  tl.to(q(el, '[data-event]'), { opacity: 1, duration: 0.1 })
    .to(q(el, '[data-event]'), { x: 230, y: -40, duration: 0.8, ease: 'power2.in', stagger: 0.2 })
    .to(q(el, '[data-event]'), { opacity: 0, duration: 0.1 })
    .to(q(el, '[data-log]'), { opacity: 1, x: 0, duration: 0.3, stagger: 0.2 }, '<')
    .to({}, { duration: 1.3 })
    .to(boxes, { opacity: 0, duration: 0.3 });
  return tl;
}

// party night: lasers sweep, the floor pulses, tables get booked one by one
function catalyst(el: HTMLElement) {
  gsap.to(q(el, '[data-laser]'), {
    rotation: (i) => (i % 2 ? -28 : 28),
    svgOrigin: (i: number) => (i % 2 ? '800 0' : '0 0'),
    duration: 2.2,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
    stagger: 0.3,
  });
  gsap.to(q(el, '[data-floor]'), { opacity: 0.55, duration: 0.25, repeat: -1, yoyo: true, ease: 'steps(1)' });
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });
  const tables = q(el, '[data-table]');
  const toast = q(el, '[data-toast]');
  const label = el.querySelector('[data-toast-text]');
  tl.set(tables, { attr: { fill: '#1a1a1a' } }).set(toast, { opacity: 0, y: 12 });
  [2, 5, 0, 6, 3].forEach((t) => {
    tl.to(tables[t], { attr: { fill: '#ff2a2a' }, duration: 0.25 }, '+=0.55')
      .to(tables[t], { scale: 1.25, transformOrigin: '50% 50%', duration: 0.15, yoyo: true, repeat: 1 }, '<')
      .call(() => label && (label.textContent = `Table ${t + 1} booked via Telegram`))
      .to(toast, { opacity: 1, y: 0, duration: 0.3 }, '<');
  });
  tl.to({}, { duration: 1.2 }).to(toast, { opacity: 0, duration: 0.3 });
  return tl;
}

// seafront: waves roll, the boat bobs, steam rises from the plate
function karas(el: HTMLElement) {
  gsap.to(q(el, '[data-wave]'), { x: -80, duration: 4, repeat: -1, ease: 'none', stagger: 0.5 });
  gsap.to(q(el, '[data-boat]'), { y: 6, rotation: 3, transformOrigin: '50% 100%', duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to(q(el, '[data-sun]'), { scale: 1.08, transformOrigin: '50% 50%', duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  const tl = gsap.timeline({ repeat: -1 });
  tl.fromTo(
    q(el, '[data-steam]'),
    { y: 0, opacity: 0 },
    { y: -50, opacity: 0.7, duration: 1.4, stagger: 0.4, ease: 'sine.out' },
  ).to(q(el, '[data-steam]'), { opacity: 0, duration: 0.6, stagger: 0.4 }, '-=0.8');
  return tl;
}

// screenshot covers: slow camera drift plus a light sweep
function imageDrift(el: HTMLElement) {
  const tl = gsap.timeline({ repeat: -1, yoyo: true });
  tl.fromTo(q(el, '[data-kb]'), { scale: 1, x: 0 }, { scale: 1.07, x: 6, transformOrigin: '0% 50%', duration: 7, ease: 'sine.inOut' });
  gsap.fromTo(q(el, '[data-shine]'), { xPercent: 0 }, { xPercent: 520, duration: 2.4, repeat: -1, repeatDelay: 2.5, ease: 'power2.inOut' });
  return tl;
}

/* ---------- artwork ---------- */

const ISO_N = 7;
const ISO_S = 34;
const tileXY = (r: number, c: number) => ({
  x: (c - r) * ISO_S,
  y: ((c + r) * ISO_S) / 2 - (ISO_N * ISO_S) / 2 + ISO_S / 2,
});
const tilePath = (r: number, c: number) => {
  const { x, y } = tileXY(r, c);
  const s = ISO_S;
  return `M${x} ${y - s / 2}l${s} ${s / 2}l${-s} ${s / 2}l${-s} ${-s / 2}z`;
};
// zig-zag climb from the front corner to the far corner
const CLIMB: [number, number][] = [
  [6, 6], [5, 6], [5, 5], [4, 5], [4, 4], [3, 4], [3, 3], [2, 3], [2, 2], [1, 2], [1, 1], [0, 1], [0, 0],
];

function Die({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g data-die>
        <path d="M0 0l40-22 40 22-40 22z" fill="#fff" />
        <path d="M0 0l40 22v44L0 44z" fill="#cdd3ea" />
        <path d="M80 0L40 22v44l40-22z" fill="#a3a9c9" />
        <ellipse cx="40" cy="0" rx="6" ry="3.5" fill="#1a1440" />
        <ellipse cx="14" cy="26" rx="4" ry="5" fill="#1a1440" />
        <ellipse cx="26" cy="40" rx="4" ry="5" fill="#1a1440" />
        <ellipse cx="54" cy="26" rx="4" ry="5" fill="#1a1440" />
        <ellipse cx="66" cy="20" rx="4" ry="5" fill="#1a1440" />
        <ellipse cx="54" cy="44" rx="4" ry="5" fill="#1a1440" />
        <ellipse cx="66" cy="38" rx="4" ry="5" fill="#1a1440" />
      </g>
    </g>
  );
}

function Art({ kind, accent }: { kind: Project['cover']; accent: string }) {
  switch (kind) {
    case 'anima': {
      const e = ISO_N * ISO_S;
      const top = -(ISO_N * ISO_S) / 2;
      const end = tileXY(0, 0);
      return (
        <>
          <defs>
            <radialGradient id="an-bg" cx="50%" cy="40%" r="70%">
              <stop offset="0" stopColor="#2b1f6b" />
              <stop offset="1" stopColor="#0b0820" />
            </radialGradient>
          </defs>
          <rect width="800" height="500" fill="url(#an-bg)" />
          {Array.from({ length: 40 }, (_, i) => (
            <circle data-star key={i} cx={(i * 197) % 800} cy={(i * 89) % 500} r={(i % 3) + 0.8} fill="#fff" opacity={0.15 + (i % 4) * 0.08} />
          ))}
          <g transform="translate(400 270)">
            <path d={`M${-e} ${top + e / 2}l${e} ${e / 2}v18l${-e} ${-e / 2}z`} fill="#1f175e" opacity=".8" />
            <path d={`M${e} ${top + e / 2}l${-e} ${e / 2}v18l${e} ${-e / 2}z`} fill="#1f175e" />
            {Array.from({ length: ISO_N * ISO_N }, (_, k) => {
              const r = Math.floor(k / ISO_N);
              const c = k % ISO_N;
              return <path key={k} d={tilePath(r, c)} fill={(r + c) % 2 ? '#6d5cff' : '#4a3bd1'} />;
            })}
            {CLIMB.map(([r, c], i) => {
              const { x, y } = tileXY(r, c);
              return <path key={i} data-path data-x={x} data-y={y - 10} d={tilePath(r, c)} fill="#ffcf5c" fillOpacity="0" />;
            })}
            <circle data-aura cx={end.x} cy={end.y - 10} r="10" fill="none" stroke="#ffcf5c" strokeWidth="3" opacity="0" />
            <g data-pawn>
              <ellipse cx="0" cy="10" rx="11" ry="5" fill="#000" opacity=".25" />
              <path d="M-9 8 Q0 -22 9 8z" fill="#ff6fae" />
              <circle cx="0" cy="-14" r="8" fill="#ff9bc6" />
            </g>
          </g>
          <Die x={600} y={360} />
          <Die x={510} y={410} s={0.8} />
          <text x="40" y="70" fill="#fff" fontFamily="var(--font-display)" fontSize="34" fontWeight="700">
            Leela
          </text>
          {['Notice', 'Reflect', 'Grow'].map((t, i) => (
            <text key={t} data-stage x={40 + i * 92} y="104" fill="#d9d3ff" fontSize="18" opacity=".28">
              {t}
            </text>
          ))}
          <g data-levelup>
            <rect x="560" y="40" width="200" height="44" rx="22" fill="#ffcf5c" />
            <text x="660" y="68" textAnchor="middle" fill="#2b1f6b" fontSize="17" fontWeight="700">
              New insight unlocked
            </text>
          </g>
        </>
      );
    }
    case 'daska': {
      const colX = [262, 420, 578];
      const todo = ['Design login', 'Write API docs', 'Set up billing'];
      const done = ['Project setup'];
      return (
        <>
          <rect width="800" height="500" fill="#0c1430" />
          <rect x="60" y="40" width="680" height="440" rx="18" fill="#111b3d" stroke="#22305f" />
          <rect x="60" y="40" width="180" height="440" rx="18" fill="#0e1735" />
          <rect x="84" y="66" width="34" height="34" rx="9" fill={accent} />
          <text x="130" y="90" fill="#fff" fontSize="20" fontWeight="600">
            Daska
          </text>
          {['Today', 'Week', 'Month', 'Year', 'Projects'].map((t, i) => (
            <g key={t}>
              <rect x="80" y={128 + i * 44} width="140" height="34" rx="8" fill={i === 4 ? '#1d2c5e' : 'transparent'} />
              <text x="96" y={150 + i * 44} fill={i === 4 ? '#fff' : '#8494c7'} fontSize="15">
                {t}
              </text>
            </g>
          ))}
          <text x="80" y="404" fill="#8494c7" fontSize="13" data-count>
            1 of 4 done
          </text>
          <rect x="80" y="416" width="140" height="8" rx="4" fill="#1d2c5e" />
          <rect data-bar x="80" y="416" width="35" height="8" rx="4" fill="#2fd18b" />
          {['To do', 'In progress', 'Done'].map((t, i) => (
            <g key={t}>
              <circle cx={colX[i] + 8} cy="76" r="5" fill={['#7aa2ff', '#ffb020', '#2fd18b'][i]} />
              <text x={colX[i] + 20} y="81" fill="#cfd8f7" fontSize="14" fontWeight="600">
                {t}
              </text>
            </g>
          ))}
          <g>
            <rect x={colX[1]} y="100" width="144" height="70" rx="10" fill="#18244d" stroke="#25356b" />
            <text x={colX[1] + 14} y="128" fill="#cfd8f7" fontSize="13">
              Push alerts
            </text>
            <rect x={colX[1] + 14} y="146" width="116" height="5" rx="3" fill="#25356b" />
            <rect x={colX[1] + 14} y="146" width="64" height="5" rx="3" fill="#ffb020" />
          </g>
          {done.map((t, j) => (
            <g key={t}>
              <rect x={colX[2]} y={100 + j * 82} width="144" height="70" rx="10" fill="#18244d" stroke="#25356b" />
              <rect x={colX[2] + 12} y={114 + j * 82} width="16" height="16" rx="4" fill="#2fd18b" />
              <path d={`M${colX[2] + 16} ${122 + j * 82}l3 3 6-6`} stroke="#0c1430" strokeWidth="2.4" fill="none" />
              <text x={colX[2] + 36} y={127 + j * 82} fill="#8a97c4" fontSize="13" textDecoration="line-through">
                {t}
              </text>
            </g>
          ))}
          {todo.map((t, j) => (
            <g key={t} data-task data-dy={82}>
              <rect x={colX[0]} y={100 + j * 82} width="144" height="70" rx="10" fill="#1b2a5a" stroke="#2c3f7c" />
              <rect data-box x={colX[0] + 12} y={114 + j * 82} width="16" height="16" rx="4" fill="transparent" stroke="#2fd18b" strokeWidth="1.6" />
              <path
                data-check
                d={`M${colX[0] + 16} ${122 + j * 82}l3 3 6-6`}
                stroke="#0c1430"
                strokeWidth="2.4"
                fill="none"
                strokeDasharray="30"
                strokeDashoffset="30"
              />
              <text x={colX[0] + 36} y={127 + j * 82} fill="#e6ecff" fontSize="13">
                {t}
              </text>
              <rect x={colX[0] + 14} y={146 + j * 82} width="116" height="5" rx="3" fill="#2c3f7c" />
            </g>
          ))}
        </>
      );
    }
    case 'clipforge': {
      const bars = Array.from({ length: 40 }, (_, i) => {
        const spike = i >= 26 && i < 33;
        const h = spike ? 70 + Math.abs(Math.sin(i)) * 30 : 14 + Math.abs(Math.sin(i * 0.7)) * 34;
        return { x: 60 + i * 11.5, h, spike };
      });
      return (
        <>
          <rect width="800" height="500" fill="#14070d" />
          <rect x="40" y="300" width="500" height="170" rx="14" fill="#1d0a13" stroke="#3a1424" />
          <text x="60" y="328" fill="#ffb3c6" fontSize="14">
            Live stream
          </text>
          <circle cx="160" cy="323" r="5" fill="#ff3d6e" />
          {bars.map((b, i) => (
            <rect key={i} data-wave x={b.x} y={450 - b.h} width="7" height={b.h} rx="3" fill={b.spike ? accent : '#5a2a3c'} />
          ))}
          <rect data-sel x={60 + 25.5 * 11.5} y="336" width={8 * 11.5} height="120" rx="6" fill={accent} fillOpacity=".12" stroke={accent} strokeWidth="2" />
          <g data-head>
            <line x1="60" y1="336" x2="60" y2="456" stroke="#fff" strokeWidth="2" />
            <path d="M54 334h12l-6 8z" fill="#fff" />
          </g>
          <rect data-flash x="40" y="300" width="500" height="170" rx="14" fill="#fff" opacity="0" />
          <g transform="translate(560 30)">
                <g data-phone>
                  <rect width="180" height="300" rx="22" fill="#24101a" stroke="#4a2231" strokeWidth="2" />
                  <rect x="10" y="10" width="160" height="280" rx="16" fill="#3a1424" />
                  <g data-play>
                    <circle cx="90" cy="130" r="30" fill={accent} />
                    <path d="M82 116l24 14-24 14z" fill="#fff" />
                  </g>
                  <text x="22" y="40" fill="#fff" fontSize="13" opacity=".8">
                    @streamer
                  </text>
                  <rect x="22" y="222" width="120" height="8" rx="4" fill="#fff" opacity=".12" />
                  <rect data-cap x="22" y="222" width="86" height="8" rx="4" fill="#fff" />
                  <rect x="22" y="240" width="100" height="6" rx="3" fill="#fff" opacity=".12" />
                  <rect data-cap x="22" y="240" width="70" height="6" rx="3" fill="#ffb3c6" />
                  <rect x="22" y="262" width="136" height="16" rx="8" fill={accent} opacity=".9" />
                </g>
          </g>
          <g data-phone transform="translate(80 60) rotate(-6)">
            <rect width="120" height="200" rx="18" fill="#24101a" stroke="#4a2231" strokeWidth="2" />
            <rect x="8" y="8" width="104" height="184" rx="12" fill="#2a111c" />
            <rect data-cap x="18" y="160" width="92" height="6" rx="3" fill="#fff" opacity=".6" />
          </g>
          <g data-phone transform="translate(250 50) rotate(4)">
            <rect width="120" height="200" rx="18" fill="#24101a" stroke="#4a2231" strokeWidth="2" />
            <rect x="8" y="8" width="104" height="184" rx="12" fill="#2a111c" />
          </g>
          {[
            ['cut', 'Chat spike found, cutting clip'],
            ['edit', 'Auto-editing to 9:16 with captions'],
            ['post', 'Approved, posted to Shorts and Reels'],
          ].map(([k, t]) => (
            <g key={k} data-status={k} opacity="0">
              <rect x="560" y="352" width="220" height="40" rx="20" fill="#2a111c" stroke={accent} />
              <text x="670" y="377" textAnchor="middle" fill="#ffd6e1" fontSize="13">
                {t}
              </text>
            </g>
          ))}
        </>
      );
    }
    case 'easyway': {
      const dets = [
        { x: 92, y: 170, w: 90, h: 200, label: 'person 0.97' },
        { x: 220, y: 280, w: 110, h: 90, label: 'pallet 0.93' },
        { x: 340, y: 230, w: 70, h: 70, label: 'box 0.88' },
      ];
      return (
        <>
          <rect width="800" height="500" fill="#04130f" />
          <g data-globe>
            <circle cx="620" cy="260" r="140" fill="#062019" stroke="#0f3a2e" />
            {[-90, -45, 0, 45, 90].map((y) => (
              <ellipse key={y} cx="620" cy={260 + y} rx={Math.sqrt(140 ** 2 - y ** 2)} ry="10" fill="none" stroke="#0f3a2e" />
            ))}
            {[35, 80, 120].map((rx) => (
              <ellipse key={rx} cx="620" cy="260" rx={rx} ry="140" fill="none" stroke="#0f3a2e" />
            ))}
          </g>
          {[
            [540, 190],
            [690, 200],
            [600, 330],
            [700, 300],
          ].map(([x, y], i) => (
            <g key={i}>
              <line x1="620" y1="260" x2={x} y2={y} stroke={accent} strokeOpacity=".4" />
              <circle data-node cx={x} cy={y} r="6" fill="none" stroke={accent} strokeWidth="2" />
              <circle cx={x} cy={y} r="5" fill={accent} />
            </g>
          ))}
          <circle cx="620" cy="260" r="9" fill={accent} />
          {/* camera feed */}
          <rect x="40" y="60" width="420" height="360" rx="14" fill="#0a1f19" stroke="#145244" />
          <rect x="40" y="320" width="420" height="100" fill="#0d2a22" />
          <rect x="60" y="110" width="400" height="16" fill="#123a30" />
          <rect x="60" y="190" width="400" height="16" fill="#123a30" />
          <circle cx="137" cy="200" r="20" fill="#2a6a5a" />
          <path d="M107 370 v-110 q30 -40 60 0 v110z" fill="#2a6a5a" />
          <rect x="225" y="300" width="100" height="70" rx="4" fill="#24584a" />
          <rect x="345" y="236" width="60" height="60" rx="4" fill="#2f6b5b" />
          <circle cx="68" cy="84" r="6" fill="#ff4d4d" />
          <text x="82" y="89" fill="#8fe8cf" fontSize="13">
            CAM 03 · LIVE
          </text>
          <svg x="40" y="60" width="420" height="360">
            <rect data-scan x="0" y="0" width="420" height="30" fill={accent} opacity=".14" />
          </svg>
          {dets.map((d) => (
            <g key={d.label} data-det opacity="0">
              <rect
                data-detrect
                x={d.x}
                y={d.y}
                width={d.w}
                height={d.h}
                rx="4"
                fill={accent}
                fillOpacity=".06"
                stroke={accent}
                strokeWidth="2.5"
                strokeDasharray="600"
                strokeDashoffset="600"
              />
              <rect x={d.x} y={d.y - 22} width={d.label.length * 7.4 + 12} height="20" rx="4" fill={accent} />
              <text x={d.x + 6} y={d.y - 8} fill="#04130f" fontSize="12" fontWeight="700" fontFamily="var(--font-geist-mono)">
                {d.label}
              </text>
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <circle key={i} data-event cx={400} cy={300 - i * 30} r="6" fill={accent} opacity="0" />
          ))}
          {['Person detected, zone B', 'Pallet arrived, dock 2'].map((t, i) => (
            <g key={t} data-log opacity="0">
              <rect x="500" y={420 + i * 34 - 24} width="260" height="28" rx="8" fill="#082a21" stroke="#0f3a2e" />
              <circle cx="516" cy={420 + i * 34 - 10} r="4" fill={accent} />
              <text x="530" y={420 + i * 34 - 5} fill="#bff3e4" fontSize="13">
                {t}
              </text>
            </g>
          ))}
        </>
      );
    }
    case 'catalyst': {
      const tables = [
        [470, 372], [520, 372], [570, 372], [620, 372],
        [470, 432], [520, 432], [570, 432],
      ];
      return (
        <>
          <rect width="800" height="500" fill="#050505" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              data-laser
              d={i % 2 ? `M800 0 L${260 - i * 40} 520 L${300 - i * 40} 520z` : `M0 0 L${500 + i * 40} 520 L${540 + i * 40} 520z`}
              fill="#ff2a2a"
              opacity=".12"
            />
          ))}
          <image href="/projects/catalyst-logo.webp" x="170" y="20" width="460" height="257" preserveAspectRatio="xMidYMid meet" />
          {/* club floor plan */}
          <rect x="60" y="320" width="680" height="160" rx="14" fill="#0e0e0e" stroke="#2a2a2a" />
          <rect data-floor x="90" y="345" width="200" height="110" rx="10" fill="#ff2a2a" opacity=".25" />
          <text x="190" y="406" textAnchor="middle" fill="#fff" fontSize="14" fontFamily="var(--font-geist-mono)">
            DANCE FLOOR
          </text>
          <rect x="310" y="345" width="110" height="40" rx="8" fill="#1f1f1f" stroke="#ff2a2a" />
          <text x="365" y="370" textAnchor="middle" fill="#ff8080" fontSize="13" fontFamily="var(--font-geist-mono)">
            DJ
          </text>
          <rect x="310" y="400" width="110" height="55" rx="8" fill="#1f1f1f" />
          <text x="365" y="432" textAnchor="middle" fill="#999" fontSize="13" fontFamily="var(--font-geist-mono)">
            BAR
          </text>
          {tables.map(([x, y], i) => (
            <g key={i}>
              <circle data-table cx={x} cy={y} r="18" fill="#1a1a1a" stroke="#ff2a2a" strokeWidth="2" />
              <text x={x} y={y + 5} textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">
                {i + 1}
              </text>
            </g>
          ))}
          <g data-toast opacity="0">
            <rect x="490" y="290" width="240" height="36" rx="18" fill="#1a0505" stroke="#ff2a2a" />
            <text data-toast-text x="610" y="313" textAnchor="middle" fill="#ffd0d0" fontSize="13">
              Table booked via Telegram
            </text>
          </g>
        </>
      );
    }
    case 'karas':
      return (
        <>
          <defs>
            <linearGradient id="ka-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd9a8" />
              <stop offset="1" stopColor="#ff9f7a" />
            </linearGradient>
            <linearGradient id="ka-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1e8fc2" />
              <stop offset="1" stopColor="#0b4a75" />
            </linearGradient>
          </defs>
          <rect width="800" height="500" fill="url(#ka-sky)" />
          <circle data-sun cx="560" cy="250" r="70" fill="#fff4d6" />
          <path d="M0 250 Q120 200 240 240 T480 230 T800 220 V280 H0z" fill="#a86f6a" opacity=".5" />
          <rect y="270" width="800" height="230" fill="url(#ka-sea)" />
          <g data-boat transform="translate(0 0)">
            <path d="M600 300 h70 l-12 16 h-46z" fill="#fff" />
            <path d="M632 300 v-42 l26 36z" fill="#fff4d6" />
          </g>
          {[0, 1, 2, 3].map((row) => (
            <path
              key={row}
              data-wave
              d={`M-20 ${300 + row * 40} ${Array.from({ length: 12 }, () => `q20 -8 40 0 t40 0`).join(' ')}`}
              stroke="#fff4d6"
              strokeOpacity={0.5 - row * 0.08}
              strokeWidth="3"
              fill="none"
            />
          ))}
          <ellipse cx="220" cy="430" rx="150" ry="46" fill="#fff" />
          <ellipse cx="220" cy="424" rx="110" ry="30" fill="#f1ece4" />
          <path d="M150 420 q40 -40 90 -10 q30 -20 50 0 q-40 30 -80 20 q-30 10 -60 -10z" fill="#e06b3c" />
          <circle cx="250" cy="412" r="7" fill="#fff" />
          <circle cx="252" cy="411" r="3" fill="#222" />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              data-steam
              d={`M${190 + i * 30} 392 q-10 -14 0 -28 q10 -14 0 -28`}
              stroke="#fff"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              opacity="0"
            />
          ))}
          <text x="40" y="70" fill="#5b2a1e" fontFamily="var(--font-display)" fontSize="34" fontWeight="700">
            Karas
          </text>
          <text x="40" y="98" fill="#7a4433" fontSize="17">
            Limenas, Thassos
          </text>
        </>
      );
    default:
      return <rect width="800" height="500" fill={accent} />;
  }
}

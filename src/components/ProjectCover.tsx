import Image from 'next/image';
import type { Project } from '@/data/projects';

/** Drawn cover art for each project, or its real screenshot when one exists. */
export default function ProjectCover({ project, priority = false }: { project: Project; priority?: boolean }) {
  if (project.image) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <Image
          src={project.image}
          alt={`${project.name} website`}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 640px"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </div>
    );
  }
  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]"
      role="img"
      aria-label={`${project.name} illustration`}
    >
      <Art kind={project.cover} accent={project.accent} />
    </svg>
  );
}

function Iso({ n, s, a, b, edge }: { n: number; s: number; a: string; b: string; edge: string }) {
  const tiles = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const x = (c - r) * s;
      const y = ((c + r) * s) / 2 - (n * s) / 2;
      tiles.push(<path key={`${r}-${c}`} d={`M${x} ${y}l${s} ${s / 2}l${-s} ${s / 2}l${-s} ${-s / 2}z`} fill={(r + c) % 2 ? a : b} />);
    }
  const e = n * s;
  return (
    <g>
      <path d={`M${-e} 0l${e} ${e / 2}v18l${-e} ${-e / 2}z`} fill={edge} opacity=".8" />
      <path d={`M${e} 0l${-e} ${e / 2}v18l${e} ${-e / 2}z`} fill={edge} />
      {tiles}
    </g>
  );
}

function Die({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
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
  );
}

function Art({ kind, accent }: { kind: Project['cover']; accent: string }) {
  switch (kind) {
    case 'anima':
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
            <circle key={i} cx={(i * 197) % 800} cy={(i * 89) % 500} r={(i % 3) + 0.8} fill="#fff" opacity={0.15 + (i % 4) * 0.1} />
          ))}
          <g transform="translate(400 250)">
            <Iso n={7} s={34} a="#6d5cff" b="#4a3bd1" edge="#1f175e" />
            <circle cx="-34" cy="-40" r="13" fill="#ffcf5c" />
            <circle cx="68" cy="0" r="13" fill="#ff6fae" />
          </g>
          <Die x={560} y={330} />
          <Die x={470} y={380} s={0.8} />
          <text x="40" y="70" fill="#fff" fontFamily="var(--font-display)" fontSize="34" fontWeight="700">
            Leela
          </text>
          <text x="40" y="100" fill="#b9b0ff" fontSize="18">
            Your turn
          </text>
        </>
      );
    case 'daska': {
      const cols = [
        { t: 'To do', c: '#7aa2ff', n: [70, 54, 62] },
        { t: 'In progress', c: '#ffb020', n: [80, 48] },
        { t: 'Done', c: '#2fd18b', n: [58, 66, 50, 72] },
      ];
      return (
        <>
          <rect width="800" height="500" fill="#0c1430" />
          <rect x="60" y="56" width="680" height="420" rx="18" fill="#111b3d" stroke="#22305f" />
          <rect x="60" y="56" width="180" height="420" rx="18" fill="#0e1735" />
          <rect x="84" y="84" width="34" height="34" rx="9" fill={accent} />
          <text x="130" y="108" fill="#fff" fontSize="20" fontWeight="600">
            Daska
          </text>
          {['Today', 'Week', 'Month', 'Year', 'Projects'].map((t, i) => (
            <g key={t}>
              <rect x="80" y={146 + i * 44} width="140" height="34" rx="8" fill={i === 4 ? '#1d2c5e' : 'transparent'} />
              <text x="96" y={168 + i * 44} fill={i === 4 ? '#fff' : '#8494c7'} fontSize="15">
                {t}
              </text>
            </g>
          ))}
          {cols.map((col, i) => {
            const x = 262 + i * 158;
            return (
              <g key={col.t}>
                <circle cx={x + 8} cy="94" r="5" fill={col.c} />
                <text x={x + 20} y="99" fill="#cfd8f7" fontSize="14" fontWeight="600">
                  {col.t}
                </text>
                {col.n.map((w, j) => (
                  <g key={j}>
                    <rect x={x} y={118 + j * 82} width="144" height="70" rx="10" fill="#18244d" stroke="#25356b" />
                    <rect x={x + 14} y={134 + j * 82} width={w * 1.4} height="8" rx="4" fill="#3a4c86" />
                    <rect x={x + 14} y={152 + j * 82} width="116" height="5" rx="3" fill="#25356b" />
                    <rect x={x + 14} y={152 + j * 82} width={(116 * w) / 100} height="5" rx="3" fill={col.c} />
                  </g>
                ))}
              </g>
            );
          })}
        </>
      );
    }
    case 'clipforge':
      return (
        <>
          <rect width="800" height="500" fill="#14070d" />
          <g opacity=".9">
            {Array.from({ length: 64 }, (_, i) => {
              const h = 12 + Math.abs(Math.sin(i * 0.7) * 50) + (i > 38 && i < 48 ? 90 : 0);
              return <rect key={i} x={40 + i * 11.5} y={440 - h} width="7" height={h} rx="3" fill={i > 38 && i < 48 ? accent : '#4a2231'} />;
            })}
          </g>
          <rect x="478" y="300" width="96" height="150" rx="6" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="6 6" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${120 + i * 200} ${40 + (i === 1 ? -10 : 10)}) rotate(${(i - 1) * 6})`}>
              <rect width="150" height="250" rx="20" fill="#24101a" stroke="#4a2231" strokeWidth="2" />
              <rect x="10" y="10" width="130" height="230" rx="14" fill={i === 1 ? '#3a1424' : '#2a111c'} />
              <circle cx="75" cy="110" r="26" fill={i === 1 ? accent : '#5a2a3c'} />
              <path d="M68 98l20 12-20 12z" fill="#fff" />
              <rect x="22" y="196" width="86" height="8" rx="4" fill="#fff" opacity=".7" />
              <rect x="22" y="212" width="60" height="6" rx="3" fill="#fff" opacity=".35" />
            </g>
          ))}
          <text x="40" y="478" fill="#ffb3c6" fontSize="16">
            chat spike detected, clip cut and edited
          </text>
        </>
      );
    case 'easyway':
      return (
        <>
          <rect width="800" height="500" fill="#04130f" />
          <g transform="translate(400 260)">
            <circle r="190" fill="#062019" stroke="#0f3a2e" />
            {[-120, -60, 0, 60, 120].map((y) => (
              <ellipse key={y} cx="0" cy={y} rx={Math.sqrt(190 ** 2 - y ** 2)} ry="14" fill="none" stroke="#0f3a2e" />
            ))}
            {[40, 100, 160].map((rx) => (
              <ellipse key={rx} cx="0" cy="0" rx={rx} ry="190" fill="none" stroke="#0f3a2e" />
            ))}
            {[
              [-120, -70],
              [60, -130],
              [130, 40],
              [-40, 90],
              [-150, 60],
              [20, -20],
            ].map(([x, y], i) => (
              <g key={i}>
                <line x1="20" y1="-20" x2={x} y2={y} stroke={accent} strokeOpacity=".5" />
                <circle cx={x} cy={y} r="14" fill={accent} opacity=".18" />
                <circle cx={x} cy={y} r="6" fill={accent} />
              </g>
            ))}
          </g>
          <rect x="40" y="40" width="190" height="86" rx="12" fill="#082a21" stroke="#0f3a2e" />
          <text x="58" y="74" fill="#8fe8cf" fontSize="14">
            Devices online
          </text>
          <circle cx="64" cy="102" r="6" fill={accent} />
          <rect x="80" y="96" width="120" height="12" rx="6" fill="#0f3a2e" />
          <rect x="80" y="96" width="96" height="12" rx="6" fill={accent} />
        </>
      );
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
          <circle cx="560" cy="250" r="70" fill="#fff4d6" />
          <path d="M0 250 Q120 200 240 240 T480 230 T800 220 V280 H0z" fill="#a86f6a" opacity=".5" />
          <rect y="270" width="800" height="230" fill="url(#ka-sea)" />
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={380 + (i % 4) * 70} y={300 + i * 14} width={60 - i * 3} height="3" rx="2" fill="#fff4d6" opacity=".6" />
          ))}
          <ellipse cx="220" cy="430" rx="150" ry="46" fill="#fff" />
          <ellipse cx="220" cy="424" rx="110" ry="30" fill="#f1ece4" />
          <path d="M150 420 q40 -40 90 -10 q30 -20 50 0 q-40 30 -80 20 q-30 10 -60 -10z" fill="#e06b3c" />
          <circle cx="250" cy="412" r="7" fill="#fff" />
          <circle cx="252" cy="411" r="3" fill="#222" />
          <text x="40" y="70" fill="#5b2a1e" fontFamily="var(--font-display)" fontSize="34" fontWeight="700">
            Karas
          </text>
          <text x="40" y="98" fill="#7a4433" fontSize="17">
            Limenas, Thassos
          </text>
        </>
      );
    case 'hadan':
      return (
        <>
          <rect width="800" height="500" fill="#0b0b0b" />
          <text x="400" y="300" textAnchor="middle" fill="#1c1c1c" fontFamily="var(--font-display)" fontSize="230" fontWeight="800">
            HADAN
          </text>
          <g transform="translate(400 250)">
            <path d="M-90 -120 L-40 -140 Q0 -115 40 -140 L90 -120 L130 -60 L95 -40 L80 -70 L80 130 L-80 130 L-80 -70 L-95 -40 L-130 -60z" fill="#f2f2f2" />
            <path d="M-40 -140 Q0 -105 40 -140" fill="none" stroke="#bbb" strokeWidth="3" />
            <text y="10" textAnchor="middle" fill="#0b0b0b" fontFamily="var(--font-display)" fontSize="24" fontWeight="700">
              LOCKED IN
            </text>
          </g>
          {['00', '03', '05', '36'].map((t, i) => (
            <g key={i} transform={`translate(${44 + i * 70} 420)`}>
              <rect width="58" height="50" rx="8" fill="#1a1a1a" stroke="#2c2c2c" />
              <text x="29" y="33" textAnchor="middle" fill="#fff" fontFamily="var(--font-geist-mono)" fontSize="22">
                {t}
              </text>
            </g>
          ))}
          <text x="756" y="452" textAnchor="end" fill="#fff" fontSize="18">
            Next drop
          </text>
        </>
      );
    case 'jnt':
      return (
        <>
          <rect width="800" height="500" fill="#081022" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${90 + i * 120} ${70 + i * 70})`}>
              <rect width="420" height="260" rx="14" fill={['#0f1c3a', '#132550', '#1a3170'][i]} stroke="#2a3f7a" />
              <rect width="420" height="34" rx="14" fill="#203669" />
              <circle cx="22" cy="17" r="5" fill="#ff5f57" />
              <circle cx="40" cy="17" r="5" fill="#febc2e" />
              <circle cx="58" cy="17" r="5" fill="#28c840" />
              <rect x="28" y="70" width={200 - i * 30} height="18" rx="9" fill="#e8eeff" opacity=".85" />
              <rect x="28" y="100" width="150" height="10" rx="5" fill="#7d93cf" opacity=".6" />
              <rect x="28" y="150" width="110" height="36" rx="10" fill={accent} />
            </g>
          ))}
        </>
      );
    case 'calc':
      return (
        <>
          <rect width="800" height="500" fill="#121008" />
          <rect x="60" y="60" width="680" height="380" rx="16" fill="#1b180c" stroke="#34301a" />
          {['$ python main.py', '> 12 ** 2', '144', '> sqrt 2', '1.4142135623', '> 9 / 0', 'Error: cannot divide by zero', '> _'].map((t, i) => (
            <text
              key={i}
              x="96"
              y={120 + i * 40}
              fill={i % 2 === 0 && i > 0 && i < 7 ? accent : '#d9d2b0'}
              fontFamily="var(--font-geist-mono)"
              fontSize="22"
            >
              {t}
            </text>
          ))}
        </>
      );
    default:
      return <rect width="800" height="500" fill={accent} />;
  }
}

// @ts-nocheck
import { useState, useEffect, useCallback, useId, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, ContactShadows, Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowRight, Quote, Asterisk, Plus, Film } from 'lucide-react';

/* ───────── palette ──────── */
const INK = '#14110F';
const BONE = '#F2EBDD';
const CRIMSON = '#A82B2E';
const CRIMSON_HI = '#d65a5d';
const CHARCOAL = '#2B2724';
const CHARCOAL2 = '#3C3733';
const MAT = '#140f0c';

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='180'%20height='180'%3E%3Cfilter%20id='n'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='0.85'%20numOctaves='2'%20stitchTiles='stitch'/%3E%3CfeColorMatrix%20type='saturate'%20values='0'/%3E%3C/filter%3E%3Crect%20width='100%25'%20height='100%25'%20filter='url(%23n)'/%3E%3C/svg%3E\")";

const META = [
  { step: '01', category: 'COVER', folio: 'ADVEXA — TITLE' },
  { step: '02', category: 'PROBLEM', folio: 'THE TRANSPARENCY VOID' },
  { step: '03', category: 'BUSINESS NEED', folio: 'ONE PROBLEM · THREE VOICES' },
  { step: '04', category: 'EXISTING WORK', folio: 'FRAGMENTED TOOLING' },
  { step: '05', category: 'LITERATURE', folio: 'RESEARCH, MAPPED' },
  { step: '06', category: 'RESEARCH GAP', folio: 'THE MISSING CONNECTION' },
  { step: '07', category: 'INNOVATION', folio: 'THE FAIRNESS ENGINE' },
  { step: '08', category: 'IMPACT', folio: 'EVOLUTION ROADMAP' },
  { step: '09', category: 'POST-CREDITS', folio: 'PHASE II — TEASER' },
];
const TOTAL = META.length;
const FOCAL = [
  [300, 372], [332, 336], [640, 556], [600, 438], [644, 362],
  [640, 358], [640, 358], [640, 330], [722, 384],
];

/* ───────── count-up hook ───────── */
function useCountUp(target: number, dur = 1500) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - p, 3);
      setV(Math.round(target * e)); if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [target, dur]);
  return v;
}

/* ───────── NMIMS logo ───────── */
const LAUREL_L = [
  { x: 16, y: 80, r: -55 }, { x: 22, y: 90, r: -42 }, { x: 29, y: 99, r: -30 },
  { x: 37, y: 106, r: -18 }, { x: 45, y: 112, r: -8 },
];
const LAUREL_R = [
  { x: 84, y: 80, r: 55 }, { x: 78, y: 90, r: 42 }, { x: 71, y: 99, r: 30 },
  { x: 63, y: 106, r: 18 }, { x: 55, y: 112, r: 8 },
];
function NMIMSLogo({ scale = 1, plate = false }: { scale?: number; plate?: boolean }) {
  const uid = useId().replace(/:/g, ''); const clip = `sh-${uid}`;
  return (
    <div className="inline-flex items-center" style={{
      gap: 11 * scale, background: plate ? BONE : 'transparent', borderRadius: 7 * scale,
      padding: plate ? `${7 * scale}px ${11 * scale}px` : 0, boxShadow: plate ? '0 8px 22px rgba(0,0,0,0.3)' : 'none',
    }}>
      <svg width={42 * scale} height={52 * scale} viewBox="0 0 100 124" aria-label="NMIMS">
        <defs><clipPath id={clip}><path d="M12,6 H88 Q92,6 92,10 V66 Q92,92 50,112 Q8,92 8,66 V10 Q8,6 12,6 Z" /></clipPath></defs>
        <g clipPath={`url(#${clip})`}>
          <rect x="8" y="6" width="84" height="54" fill={CHARCOAL2} />
          <rect x="8" y="6" width="42" height="54" fill={CHARCOAL} />
          <path d="M48,6 C40,20 56,34 48,48 C44,54 52,58 50,60 L54,60 C56,58 48,54 52,48 C60,34 44,20 52,6 Z" fill={BONE} />
          <rect x="8" y="60" width="42" height="54" fill={INK} />
          <rect x="14" y="72" width="28" height="4" fill={BONE} />
          <rect x="14" y="82" width="26" height="4" fill={BONE} />
          <rect x="14" y="92" width="22" height="4" fill={BONE} />
          <rect x="50" y="60" width="42" height="54" fill={CRIMSON} />
        </g>
        <path d="M10,70 Q26,108 50,116" stroke={CHARCOAL} strokeWidth="2" fill="none" />
        <path d="M90,70 Q74,108 50,116" stroke={CHARCOAL} strokeWidth="2" fill="none" />
        {LAUREL_L.map((l, i) => <ellipse key={'l' + i} cx={l.x} cy={l.y} rx="3.2" ry="7" fill={CHARCOAL} transform={`rotate(${l.r} ${l.x} ${l.y})`} />)}
        {LAUREL_R.map((l, i) => <ellipse key={'r' + i} cx={l.x} cy={l.y} rx="3.2" ry="7" fill={CHARCOAL} transform={`rotate(${l.r} ${l.x} ${l.y})`} />)}
      </svg>
      <div style={{ color: INK, lineHeight: 1 }}>
        <div className="font-display uppercase" style={{ fontSize: 9 * scale, letterSpacing: '0.14em' }}>SVKM&rsquo;S</div>
        <div className="font-display" style={{ fontSize: 30 * scale, fontWeight: 500, letterSpacing: '-0.01em', marginTop: 1 * scale }}>NMIMS</div>
        <div style={{ height: 1 * scale, background: 'rgba(20,17,15,0.35)', margin: `${3 * scale}px 0` }} />
        <div style={{ fontSize: 8 * scale, whiteSpace: 'nowrap' }}>
          <span className="font-display italic" style={{ opacity: 0.85 }}>Deemed to be </span>
          <span className="font-display uppercase" style={{ letterSpacing: '0.22em' }}>University</span>
        </div>
      </div>
    </div>
  );
}

/* ═════════ 3D SCENES (react-three-fiber) ═════════ */
function BridgeRig() {
  const g = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (g.current) g.current.rotation.y += d * 0.12; });
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.5, 0.9, 0), new THREE.Vector3(-1.1, 2.3, 0.4),
    new THREE.Vector3(0, 2.6, 0.5), new THREE.Vector3(1.1, 2.3, 0.4), new THREE.Vector3(2.5, 1.0, 0),
  ]), []);
  const wins = [[-2.9, 0.6], [-2.5, 0.6], [-2.1, 0.6], [-2.9, 0.1], [-2.5, 0.1], [-2.1, 0.1], [-2.9, -0.4], [-2.5, -0.4], [-2.1, -0.4]];
  return (
    <group ref={g}>
      <RoundedBox args={[1.7, 2.6, 1.3]} position={[-2.5, -0.3, 0]} radius={0.1} smoothness={4}>
        <meshStandardMaterial color="#100b08" roughness={0.85} />
      </RoundedBox>
      {wins.map((p, i) => (
        <mesh key={i} position={[p[0], p[1], 0.66]}>
          <boxGeometry args={[0.22, 0.3, 0.05]} />
          <meshStandardMaterial color="#e8b06a" emissive="#e8b06a" emissiveIntensity={i % 3 ? 0.7 : 1.6} />
        </mesh>
      ))}
      <RoundedBox args={[1.5, 3.2, 1.2]} position={[2.5, 0, 0]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color="#0c0806" metalness={0.45} roughness={0.5} />
      </RoundedBox>
      {[-0.8, 0, 0.8].map((x, i) => (
        <mesh key={i} position={[2.5 + x, 0.2, 0.61]}>
          <boxGeometry args={[0.06, 2.4, 0.04]} />
          <meshStandardMaterial color="#e8b06a" emissive="#e8b06a" emissiveIntensity={0.9} />
        </mesh>
      ))}
      <mesh>
        <tubeGeometry args={[curve, 90, 0.085, 18, false]} />
        <meshStandardMaterial color="#cf5659" emissive="#cf5659" emissiveIntensity={1.7} metalness={0.3} roughness={0.3} />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 90, 0.15, 18, false]} />
        <meshBasicMaterial color="#cf5659" transparent opacity={0.12} />
      </mesh>
      {[0.15, 0.35, 0.55, 0.75, 0.92].map((t, i) => {
        const p = curve.getPoint(t);
        return (
          <Float key={i} speed={2 + i} floatIntensity={0.5}>
            <mesh position={p}>
              <sphereGeometry args={[0.075, 14, 14]} />
              <meshStandardMaterial color="#F2EBDD" emissive="#F2EBDD" emissiveIntensity={1.4} />
            </mesh>
          </Float>
        );
      })}
    </group>
  );
}
function Bridge3D() {
  return (
    <Canvas dpr={[1, 1.8]} camera={{ position: [0, 1.4, 7.5], fov: 40 }} gl={{ antialias: true }}>
      <color attach="background" args={['#120c09']} />
      <fog attach="fog" args={['#120c09', 9, 17]} />
      <ambientLight intensity={0.4} />
      <hemisphereLight args={['#f2c079', '#241009', 0.7]} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#ffd9a0" />
      <pointLight position={[-3, 2, 3]} intensity={45} color="#cf5659" distance={14} />
      <pointLight position={[3, 1, 2]} intensity={22} color="#9a7b3f" distance={12} />
      <BridgeRig />
      <ContactShadows position={[0, -1.7, 0]} opacity={0.55} scale={16} blur={2.6} far={4} color="#000" />
    </Canvas>
  );
}

function CoreRig() {
  const a = useRef<THREE.Group>(null); const b = useRef<THREE.Mesh>(null);
  useFrame((_, d) => {
    if (a.current) { a.current.rotation.y += d * 0.5; a.current.rotation.x += d * 0.15; }
    if (b.current) b.current.rotation.z -= d * 0.3;
  });
  return (
    <Float speed={2.2} rotationIntensity={0.5} floatIntensity={0.9}>
      <group ref={a}>
        <mesh>
          <icosahedronGeometry args={[0.95, 1]} />
          <MeshDistortMaterial color="#a82b2e" emissive="#7c1c1f" emissiveIntensity={0.85} distort={0.35} speed={2} roughness={0.2} metalness={0.4} />
        </mesh>
        <mesh ref={b}>
          <icosahedronGeometry args={[1.25, 1]} />
          <meshBasicMaterial color="#F2EBDD" wireframe transparent opacity={0.25} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.6, 0.02, 8, 90]} />
          <meshStandardMaterial color="#cf5659" emissive="#cf5659" emissiveIntensity={1.3} />
        </mesh>
        <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
          <torusGeometry args={[1.85, 0.015, 8, 90]} />
          <meshStandardMaterial color="#F2EBDD" emissive="#F2EBDD" emissiveIntensity={0.6} transparent opacity={0.7} />
        </mesh>
        {[0, 1, 2].map((i) => {
          const ang = i * 2.1;
          return (
            <mesh key={i} position={[Math.cos(ang) * 1.6, Math.sin(ang) * 1.6, 0]}>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshStandardMaterial color="#F2EBDD" emissive="#F2EBDD" emissiveIntensity={1.5} />
            </mesh>
          );
        })}
      </group>
    </Float>
  );
}
function Core3D() {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 4.6], fov: 40 }} gl={{ antialias: true, alpha: true }} style={{ background: 'transparent' }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 3, 3]} intensity={35} color="#cf5659" distance={12} />
      <pointLight position={[-3, -2, 2]} intensity={22} color="#F2EBDD" distance={12} />
      <CoreRig />
    </Canvas>
  );
}

function SealRig() {
  const g = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (g.current) g.current.rotation.y += d * 0.5; });
  return (
    <Float speed={3} floatIntensity={1.2} rotationIntensity={0.3}>
      <group ref={g} rotation={[Math.PI / 2.5, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.85, 0.95, 0.28, 48]} />
          <meshStandardMaterial color="#a82b2e" emissive="#7c1c1f" emissiveIntensity={0.9} roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.08, 5]} />
          <meshStandardMaterial color="#e8825a" emissive="#cf5659" emissiveIntensity={1.8} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#f4c08a" emissive="#e8825a" emissiveIntensity={2} />
        </mesh>
      </group>
    </Float>
  );
}
function Seal3D() {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0.6, 3.2], fov: 38 }} gl={{ antialias: true, alpha: true }} style={{ background: 'transparent' }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 0, 3]} intensity={28} color="#cf5659" distance={10} />
      <pointLight position={[2, 2, 2]} intensity={14} color="#f2c079" distance={10} />
      <SealRig />
    </Canvas>
  );
}

/* ───────── 2D cinematic SVG scenes ───────── */
function SceneInvoice({ className = '' }: { className?: string }) {
  const rows = [
    { y: 150, lw: 150, aw: 56 }, { y: 182, lw: 110, aw: 48 }, { y: 214, lw: 170, aw: 60 },
    { y: 246, lw: 130, aw: 52 }, { y: 278, lw: 95, aw: 44 },
  ];
  return (
    <svg className={className} viewBox="0 0 460 560" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="si-vig" cx="50%" cy="42%" r="70%">
          <stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#3a2410" stopOpacity="0.35" />
        </radialGradient>
        <filter id="si-grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" /><feColorMatrix type="saturate" values="0" /></filter>
      </defs>
      <rect width="460" height="560" fill="#F6F0E2" />
      <rect x="40" y="44" width="240" height="16" rx="2" fill="#14110F" opacity="0.78" />
      <rect x="40" y="70" width="150" height="8" rx="2" fill="#14110F" opacity="0.22" />
      <rect x="40" y="86" width="110" height="8" rx="2" fill="#14110F" opacity="0.16" />
      <line x1="40" y1="116" x2="420" y2="116" stroke="#14110F" strokeOpacity="0.2" />
      {rows.map((r, i) => (
        <g key={i}>
          <rect x="40" y={r.y} width={r.lw} height="9" rx="2" fill="#14110F" opacity="0.16" />
          <rect x={420 - r.aw} y={r.y} width={r.aw} height="9" rx="2" fill="#14110F" opacity="0.32" />
        </g>
      ))}
      <line x1="40" y1="320" x2="420" y2="320" stroke="#14110F" strokeOpacity="0.25" />
      <rect x="40" y="342" width="80" height="11" rx="2" fill="#14110F" opacity="0.55" />
      <text x="420" y="352" textAnchor="end" fontFamily="Fraunces, serif" fontSize="22" fontWeight="700" fill="#14110F">3,00,000</text>
      <rect x="40" y="376" width="110" height="9" rx="2" fill="#14110F" opacity="0.3" />
      <text x="420" y="385" textAnchor="end" fontFamily="Fraunces, serif" fontSize="17" fill="#14110F" opacity="0.6">1,80,000</text>
      <text x="420" y="432" textAnchor="end" fontFamily="Fraunces, serif" fontStyle="italic" fontSize="26" fontWeight="700" fill={CRIMSON}>-1,20,000</text>
      <text x="300" y="430" fontFamily="Fraunces, serif" fontStyle="italic" fontSize="22" fill={CRIMSON}>?</text>
      <ellipse cx="352" cy="424" rx="92" ry="30" fill="none" stroke={CRIMSON} strokeWidth="2.4" transform="rotate(-4 352 424)" opacity="0.9" />
      <g transform="rotate(-18 380 110)" opacity="0.82">
        <rect x="300" y="86" width="170" height="46" rx="3" fill="none" stroke={CRIMSON} strokeWidth="3" />
        <text x="385" y="118" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="700" letterSpacing="3" fill={CRIMSON}>DENIED</text>
      </g>
      <g transform="rotate(28 120 470)">
        <rect x="40" y="462" width="190" height="14" rx="7" fill="#1c1714" />
        <rect x="40" y="462" width="40" height="14" rx="7" fill="#9A7B3F" />
        <polygon points="230,462 252,469 230,476" fill="#cfc7b3" />
        <polygon points="248,467 254,469 248,471" fill="#14110F" />
      </g>
      <rect width="460" height="560" fill="url(#si-vig)" />
      <rect width="460" height="560" filter="url(#si-grain)" opacity="0.08" />
    </svg>
  );
}

function SceneArchive({ className = '' }: { className?: string }) {
  const cabs = (side: number) =>
    [0, 1, 2, 3, 4].map((i) => {
      const w = 70 - i * 9; const h = 520 - i * 70;
      const x = side === 0 ? 30 + i * 78 : 1200 - 30 - w - i * 78;
      const y = 700 - h + i * 18;
      return { x, y, w, h, depth: i };
    });
  return (
    <svg className={className} viewBox="0 0 1200 588" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="sa-glow" cx="50%" cy="58%" r="55%">
          <stop offset="0%" stopColor="#c64a2e" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#7a1d12" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0b0807" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sa-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cf5659" stopOpacity="0.32" /><stop offset="100%" stopColor="#cf5659" stopOpacity="0" />
        </linearGradient>
        <filter id="sa-grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" /><feColorMatrix type="saturate" values="0" /></filter>
      </defs>
      <rect width="1200" height="588" fill="#0b0807" />
      <rect width="1200" height="588" fill="url(#sa-glow)" />
      {[...cabs(0), ...cabs(1)].sort((a, b) => b.depth - a.depth).map((c, i) => (
        <g key={i}>
          <rect x={c.x} y={c.y} width={c.w} height={c.h} fill="#050302" />
          <rect x={c.x} y={c.y} width={c.w} height={c.h} fill="none" stroke="#c64a2e" strokeOpacity={0.08 + c.depth * 0.02} />
          {[0, 1, 2, 3].map((d) => (
            <line key={d} x1={c.x + 4} y1={c.y + 14 + d * (c.h / 5)} x2={c.x + c.w - 4} y2={c.y + 14 + d * (c.h / 5)} stroke="#c64a2e" strokeOpacity="0.12" />
          ))}
        </g>
      ))}
      <polygon points="600,300 470,40 730,40" fill="url(#sa-beam)" />
      <g fill="#040201">
        <circle cx="600" cy="330" r="26" />
        <path d="M566 360 Q600 348 634 360 L652 520 L548 520 Z" />
        <path d="M626 372 L672 318 L684 326 L640 384 Z" />
      </g>
      {[[210, 140], [340, 90], [820, 120], [960, 200], [470, 180], [720, 110], [150, 260], [1040, 300]].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={i % 3 === 0 ? 2 : 1.2} fill="#F2EBDD" opacity={0.25 + (i % 3) * 0.1} />
      ))}
      <rect y="430" width="1200" height="158" fill="#040201" opacity="0.55" />
      <rect width="1200" height="588" filter="url(#sa-grain)" opacity="0.16" />
    </svg>
  );
}

/* ───────── fit-to-viewport (no scroll) ───────── */
const DW = 1280, DH = 720, PADX = 24, PADY = 118;
function FitViewport({ children }: { children: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    const calc = () => {
      const cw = el.clientWidth, ch = el.clientHeight;
      const ns = Math.min((cw - PADX) / DW, (ch - PADY) / DH);
      setS(Math.max(0.26, Math.min(1, ns)));
    };
    calc();
    const ro = new ResizeObserver(calc); ro.observe(el);
    window.addEventListener('resize', calc);
    return () => { ro.disconnect(); window.removeEventListener('resize', calc); };
  }, []);
  return (
    <div ref={wrapRef} className="w-full h-full relative">
      <div className="absolute left-1/2 top-1/2" style={{ width: DW, height: DH, transform: `translate(-50%,-50%) scale(${s})` }}>{children}</div>
    </div>
  );
}

/* ═════════ SLIDES ═════════ */
function Kicker({ n, children, color = CRIMSON, sub = '#14110F88' }: { n: string; children: React.ReactNode; color?: string; sub?: string }) {
  return (
    <div className="font-mono2 text-[14px] tracking-[0.26em] uppercase flex items-center gap-3 font-bold" style={{ color }}>
      <span>{n}</span><span className="w-7 h-[2px]" style={{ background: color }} /><span style={{ color: sub, fontWeight: 500 }}>{children}</span>
    </div>
  );
}

/* ───────── slide 01 right panel — the verdict, explained (2.5D story + 3D seal) ─────────
   A single, legible narrative instead of a spinning turntable:
   a claim is read line-by-line (scan beam + emerald attributions),
   scored on a fairness ring that sweeps red→amber→green, then
   certified by the floating 3-D wax seal. = ADVEXA in one glance.        */
function VerdictScene() {
  const score = useCountUp(92, 1700);
  const bars = [90, 62, 94, 48, 74];
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* ambient depth */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(125% 95% at 72% 18%, #2c1510 0%, #160e0a 52%, #0b0706 100%)' }} />
      <motion.div className="absolute rounded-full pointer-events-none" style={{ width: 380, height: 380, right: '-8%', top: '-12%', background: 'radial-gradient(circle, rgba(168,43,46,0.38), transparent 70%)', filter: 'blur(28px)' }} animate={{ scale: [1, 1.14, 1], opacity: [0.55, 0.9, 0.55] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute rounded-full pointer-events-none" style={{ width: 320, height: 320, left: '-10%', bottom: '-14%', background: 'radial-gradient(circle, rgba(16,150,110,0.22), transparent 70%)', filter: 'blur(28px)' }} animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }} />

      {/* ——— CLAIM CARD ——— */}
      <motion.div className="absolute" style={{ top: '7%', left: '8%', right: '8%', height: '40%' }} initial={{ opacity: 0, y: 20, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: -2 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
        <motion.div className="relative w-full h-full rounded-[7px] overflow-hidden" style={{ background: '#F4EEE0', boxShadow: '0 34px 64px -20px rgba(0,0,0,0.72), inset 0 0 0 1px rgba(20,17,15,0.08)' }} animate={{ y: [0, -6, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}>
          <div className="absolute top-2.5 left-4 font-mono2 font-bold tracking-[0.2em]" style={{ color: CRIMSON, fontSize: 11 }}>CLAIM&nbsp;#4471</div>
          <div className="absolute top-2.5 right-4 font-mono2 tracking-[0.2em] flex items-center gap-1.5" style={{ color: '#14110F88', fontSize: 11 }}>
            <motion.span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: CRIMSON }} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.1, repeat: Infinity }} />AUDITING
          </div>
          <div className="absolute left-4 right-4 top-8 h-3 rounded" style={{ background: '#14110F', opacity: 0.82 }} />
          <div className="absolute left-4 right-14 top-[52px] bottom-4 flex flex-col justify-between">
            {bars.map((w, i) => (
              <div key={i} className="relative h-2.5 rounded-full overflow-hidden" style={{ background: '#14110F14' }}>
                <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: w + '%', background: '#14110F24' }} />
                <motion.div className="absolute inset-y-0 left-0 rounded-full" style={{ width: w + '%', transformOrigin: 'left', background: 'linear-gradient(90deg,#34d399,#10b981)', boxShadow: '0 0 12px rgba(16,185,129,0.6)' }} initial={{ scaleX: 0 }} animate={{ scaleX: [0, 1, 1, 0] }} transition={{ duration: 4.4, repeat: Infinity, times: [0, 0.22, 0.78, 1], delay: 0.4 + i * 0.16, ease: 'easeInOut' }} />
              </div>
            ))}
          </div>
          {/* sweeping scan beam */}
          <motion.div className="absolute top-0 bottom-0 pointer-events-none" style={{ width: '15%', background: 'linear-gradient(90deg, transparent, rgba(214,90,93,0.45), rgba(214,90,93,0.95), rgba(214,90,93,0.45), transparent)', boxShadow: '0 0 24px rgba(214,90,93,0.55)' }} animate={{ left: ['-18%', '118%'] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.7 }} />
        </motion.div>
      </motion.div>

      {/* ——— FLOW (evidence extracted) ——— */}
      <div className="absolute left-1/2 flex flex-col items-center gap-1.5" style={{ top: '48.5%', transform: 'translateX(-50%)' }}>
        <motion.div style={{ width: 2, height: 16, background: 'linear-gradient(#cf5659, transparent)' }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.4, repeat: Infinity }} />
        {[0, 1, 2].map((i) => (
          <motion.div key={i} className="rounded-full" style={{ width: 6, height: 6, background: CRIMSON_HI }} animate={{ y: [0, 12, 0], opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.18 }} />
        ))}
      </div>

      {/* ——— BOTTOM ROW: gauge + seal ——— */}
      <div className="absolute left-0 right-0" style={{ top: '57%', bottom: '4%' }}>
        {/* fairness gauge */}
        <div className="absolute left-[6%] top-0 bottom-0 w-[44%] flex items-center justify-center">
          <div className="relative" style={{ width: '82%', aspectRatio: '1 / 1' }}>
            <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full -rotate-90">
              <defs>
                <linearGradient id="vgaug" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#cf5659" />
                  <stop offset="52%" stopColor="#e0a13c" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
              <circle cx="60" cy="60" r="50" fill="none" stroke="#F2EBDD1f" strokeWidth="9" />
              {[0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2; return <line key={i} x1={60 + Math.cos(a) * 50} y1={60 + Math.sin(a) * 50} x2={60 + Math.cos(a) * 44} y2={60 + Math.sin(a) * 44} stroke="#F2EBDD33" strokeWidth="2" />; })}
              <motion.circle cx="60" cy="60" r="50" fill="none" stroke="url(#vgaug)" strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray={1} initial={{ strokeDashoffset: 1 }} animate={{ strokeDashoffset: 0.12 }} transition={{ duration: 1.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="font-display font-black leading-none tabular-nums" style={{ color: BONE, fontSize: 44 }}>{score}</div>
              <div className="font-mono2 tracking-[0.24em] uppercase mt-1.5 font-bold" style={{ color: `${BONE}99`, fontSize: 11 }}>Fairness Index</div>
              <motion.div className="mt-2 px-2.5 py-1 rounded-full font-mono2 tracking-[0.2em] font-bold flex items-center gap-1.5" style={{ background: '#34d3991f', color: '#86efac', border: '1px solid #34d39966', fontSize: 11 }} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.9, type: 'spring', stiffness: 200 }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#34d399' }} />VERIFIED&nbsp;FAIR
              </motion.div>
            </div>
          </div>
        </div>

        {/* 3-D certification seal */}
        <div className="absolute right-[5%] top-0 bottom-0 w-[44%] flex items-center justify-center">
          <div className="relative w-full h-full">
            <motion.div className="absolute left-1/2 top-[46%] rounded-full pointer-events-none" style={{ width: '58%', height: '58%', transform: 'translate(-50%,-50%)', border: `2px solid ${CRIMSON_HI}` }} animate={{ scale: [0.6, 1.55], opacity: [0.7, 0] }} transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.3, delay: 1.0 }} />
            <motion.div className="absolute inset-0" initial={{ opacity: 0, y: -26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, type: 'spring', stiffness: 110, damping: 13 }}>
              <Seal3D />
            </motion.div>
            <div className="absolute left-0 right-0 bottom-0 text-center font-mono2 tracking-[0.24em] uppercase font-bold" style={{ color: CRIMSON_HI, fontSize: 12 }}>Certified</div>
          </div>
        </div>
      </div>

      {/* corner ticks */}
      <div className="absolute left-3 top-3 w-5 h-5 border-l border-t pointer-events-none" style={{ borderColor: `${CRIMSON_HI}66` }} />
      <div className="absolute right-3 bottom-3 w-5 h-5 border-r border-b pointer-events-none" style={{ borderColor: `${CRIMSON_HI}66` }} />
    </div>
  );
}

function S1() {
  return (
    <div className="w-full h-full grid grid-cols-[1.02fr_0.98fr]">
      <div className="relative pr-12 flex flex-col justify-between py-1">
        <div className="font-mono2 text-[13px] tracking-[0.3em] uppercase flex items-center gap-3 font-bold" style={{ color: CRIMSON_HI }}>
          <span className="inline-block w-8 h-[2px]" style={{ background: CRIMSON_HI }} />A research proposal &middot; a product launch
        </div>
        <div>
          <h1 className="font-display text-[#F2EBDD] leading-[0.82] tracking-tight">
            <span className="block text-[112px] font-black tracking-[-0.06em]">ADVEXA<span className="italic font-light" style={{ color: CRIMSON_HI }}>.</span></span>
          </h1>
          <div className="h-[4px] w-24 my-7" style={{ background: CRIMSON }} />
          <p className="font-display italic text-[27px] text-[#F2EBDD]/90 max-w-[460px] leading-snug">Advanced Explainable Verification for Claim Auditing.</p>
          <p className="mt-4 text-[17px] text-[#F2EBDD]/70 max-w-[460px] leading-relaxed">An explainable AI framework that audits health-insurance claims &mdash; connecting clinical truth to financial fairness.</p>
        </div>
        <div className="flex items-end justify-between">
          <div className="font-mono2 text-[13px] tracking-[0.18em] text-[#F2EBDD]/60 uppercase">
            <div>Presented by</div>
            <div className="mt-1.5 text-[17px] text-[#F2EBDD] normal-case tracking-normal font-semibold">Mukesh Gond <span className="text-[#F2EBDD]/50">B063</span></div>
            <div className="text-[17px] text-[#F2EBDD] normal-case tracking-normal font-semibold">Tanvi Shinde <span className="text-[#F2EBDD]/50">B064</span></div>
            <div className="mt-3">Mentor</div>
            <div className="mt-1.5 text-[17px] text-[#F2EBDD] normal-case tracking-normal font-semibold">Prof. Yogesh Naik</div>
          </div>
          <NMIMSLogo plate scale={0.95} />
        </div>
      </div>
      <div className="relative overflow-hidden">
        <VerdictScene />
        <div className="absolute left-0 top-0 bottom-0 w-[5px]" style={{ background: CRIMSON }} />
        <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-[#0b0706] via-[#0b0706]/55 to-transparent pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: NOISE, backgroundSize: '160px', mixBlendMode: 'soft-light', opacity: 0.4 }} />
        <div className="absolute right-5 top-4 font-mono2 text-[12px] tracking-[0.25em] text-[#F2EBDD]/70">VOL. 01 / LAUNCH</div>
        <div className="absolute right-5 bottom-4 font-mono2 text-[12px] tracking-[0.25em] text-[#F2EBDD]/80">FIG. 00 &mdash; EVIDENCE, EXPLAINED &amp; CERTIFIED</div>
      </div>
    </div>
  );
}

function S2() {
  const n = useCountUp(120000);
  const rows = [
    { i: '01', n: 'HOSPITALS', p: 'Lost revenue & silent write-offs' },
    { i: '02', n: 'PATIENTS', p: 'Sudden out-of-pocket shock' },
    { i: '03', n: 'INSURERS', p: 'Endless dispute overhead' },
  ];
  return (
    <div className="w-full h-full grid grid-cols-[0.86fr_1.14fr] gap-12 items-center">
      <div className="relative">
        <div className="absolute -top-4 left-7 z-10 font-mono2 text-[13px] tracking-[0.2em] text-[#F2EBDD] px-3 py-1.5 font-bold" style={{ background: CRIMSON }}>FIG. 01</div>
        <div className="relative rounded-[3px] overflow-hidden border border-[#14110F]/10 h-[440px]" style={{ transform: 'rotate(-2deg)', boxShadow: '0 30px 60px -20px rgba(20,17,15,0.55)' }}>
          <SceneInvoice className="absolute inset-0 w-full h-full" />
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 460 560" preserveAspectRatio="xMidYMid slice">
            <motion.ellipse cx="352" cy="424" rx="92" ry="30" fill="none" stroke={CRIMSON} strokeWidth="3.2" transform="rotate(-4 352 424)" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 1.2, delay: 0.5, ease: 'easeInOut' }} />
          </svg>
        </div>
        <p className="mt-5 font-mono2 text-[13px] tracking-[0.16em] text-[#14110F]/65 uppercase leading-relaxed">A real claim, redacted. The red circle is the patient&rsquo;s question.</p>
      </div>
      <div className="flex flex-col">
        <Kicker n="02">Problem background</Kicker>
        <div className="mt-4 font-display leading-[0.85]">
          <span className="block text-[112px] font-black text-[#14110F] tracking-tighter tabular-nums">&nbsp;{n.toLocaleString('en-IN')}</span>
          <span className="block text-[46px] italic -mt-2" style={{ color: CRIMSON }}>rupees unexplained.</span>
        </div>
        <div className="mt-6 border-l-[3px] pl-5 max-w-[520px]" style={{ borderColor: CRIMSON }}>
          <Quote size={24} style={{ color: CRIMSON }} className="mb-1.5" />
          <p className="font-display italic text-[24px] text-[#14110F]/90 leading-snug">Hospitals bill. Insurers pay less. And nobody can explain the gap in plain language.</p>
        </div>
        <div className="mt-7 border-y-2 border-[#14110F]/15 divide-y-2 divide-[#14110F]/10">
          {rows.map((r) => (
            <div key={r.i} className="flex items-baseline justify-between py-3">
              <div className="flex items-baseline gap-4">
                <span className="font-mono2 text-[15px] font-bold" style={{ color: CRIMSON }}>{r.i}</span>
                <span className="font-display text-[22px] font-bold text-[#14110F]">{r.n}</span>
              </div>
              <span className="text-[17px] text-[#14110F]/70">{r.p}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function S3() {
  const cols = [
    { i: 'H', n: 'HOSPITALS', needs: ['Evidence-backed reimbursement', 'Faster, defensible submissions'] },
    { i: 'P', n: 'PATIENTS', needs: ['Itemised, plain-language deductions', 'Protection from arbitrary denials'] },
    { i: 'I', n: 'INSURERS', needs: ['Explainable, audit-ready decisions', 'Lower dispute & review cost'] },
  ];
  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-[64px] font-black text-[#14110F] leading-[0.92]">One problem.<br /><span className="italic" style={{ color: CRIMSON }}>Three voices.</span></h2>
        <p className="max-w-[340px] text-[17px] text-[#14110F]/70 pb-3 leading-relaxed">Each stakeholder needs the same thing &mdash; an explanation they can trust &mdash; but no tool today translates between them.</p>
      </div>
      <div className="mt-8 grid grid-cols-3 flex-1 border-t-2 border-[#14110F]/15">
        {cols.map((c, idx) => (
          <div key={c.n} className={`px-9 py-7 flex flex-col ${idx < 2 ? 'border-r-2 border-[#14110F]/10' : ''}`}>
            <span className="font-display text-[92px] leading-none font-black" style={{ color: CRIMSON }}>{c.i}</span>
            <span className="mt-1 font-mono2 text-[15px] tracking-[0.2em] text-[#14110F] font-bold">{c.n}</span>
            <span className="font-mono2 text-[12px] tracking-[0.2em] text-[#14110F]/50 mt-4 uppercase font-bold">Needs</span>
            <ul className="mt-3 space-y-3 text-[18px] text-[#14110F]/85 leading-snug">
              {c.needs.map((t) => <li key={t} className="flex gap-3"><span className="font-bold" style={{ color: CRIMSON }}>&mdash;</span><span>{t}</span></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-6 px-7 py-4 flex items-center justify-between rounded-[3px] relative overflow-hidden" style={{ background: CRIMSON, color: BONE }}>
        <motion.div className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-20deg]" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)' }} animate={{ x: ['-100%', '500%'] }} transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }} />
        <span className="font-display italic text-[24px] relative">The missing layer</span>
        <span className="font-mono2 text-[15px] tracking-[0.2em] uppercase flex items-center gap-3 relative font-bold">An explainable AI claim auditor <ArrowRight size={20} /></span>
      </div>
    </div>
  );
}

function S4() {
  const pins = [
    { ex: 'EXHIBIT A', t: 'Clinical NLP', k: 'Reads doctor notes, diagnoses & ICD codes beautifully.', m: 'any link to the money.', x: 20, y: 24, rot: -6, cx: 155, cy: 100 },
    { ex: 'EXHIBIT B', t: 'Fraud Detection', k: 'Spots abnormal billing patterns in real time.', m: 'everything that isn\u2019t fraud.', x: 465, y: 6, rot: 3, cx: 600, cy: 80 },
    { ex: 'EXHIBIT C', t: 'Explainable AI', k: 'Opens the black box with SHAP / LIME.', m: 'the clinical-financial context.', x: 910, y: 34, rot: 7, cx: 1045, cy: 110 },
  ];
  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-[56px] font-black text-[#14110F] leading-[0.92]">Three tools. <span className="italic" style={{ color: CRIMSON }}>None talk.</span></h2>
        <Kicker n="04">What exists today</Kicker>
      </div>
      <div className="mt-6 h-[470px] relative rounded-[3px]" style={{ backgroundImage: 'radial-gradient(rgba(20,17,15,0.12) 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 470" preserveAspectRatio="none">
          {pins.map((p, i) => <motion.line key={i} x1="600" y1="400" x2={p.cx} y2={p.cy} stroke={CRIMSON} strokeWidth="1.4" strokeDasharray="4 5" opacity="0.55" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.3 + i * 0.15 }} />)}
        </svg>
        {pins.map((p) => (
          <motion.div key={p.ex} whileHover={{ rotate: 0, scale: 1.05, zIndex: 20 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            className="absolute w-[290px] p-4 bg-[#FBF7EC] border border-[#14110F]/10 cursor-default"
            style={{ left: p.x, top: p.y, rotate: `${p.rot}deg`, boxShadow: '0 18px 40px -12px rgba(20,17,15,0.45)' }}>
            <div className="flex items-center justify-between">
              <span className="font-mono2 text-[13px] tracking-[0.2em] font-bold" style={{ color: CRIMSON }}>{p.ex}</span>
              <Asterisk size={16} className="text-[#14110F]/40" />
            </div>
            <div className="font-display text-[24px] font-bold text-[#14110F] mt-1.5 leading-tight">{p.t}</div>
            <div className="mt-2.5 text-[16px] text-[#14110F]/75 leading-snug">{p.k}</div>
            <div className="mt-3.5 pt-2.5 border-t border-[#14110F]/10 text-[15px] font-bold" style={{ color: CRIMSON }}>MISSING &mdash; {p.m}</div>
          </motion.div>
        ))}
        <div className="absolute w-32 h-32 rounded-full border-[3px] border-dashed bg-[#F2EBDD] flex flex-col items-center justify-center text-center" style={{ left: 536, top: 336, borderColor: CRIMSON }}>
          <span className="font-mono2 text-[12px] tracking-[0.2em] uppercase font-bold" style={{ color: CRIMSON }}>The</span>
          <span className="font-display text-[26px] font-black leading-none" style={{ color: CRIMSON }}>GAP</span>
        </div>
      </div>
    </div>
  );
}

/* ───────── slide 05 — LITERATURE (annotated bibliography + synthesis) ─────────
   ▸ PASTE YOUR REAL REFERENCES HERE. Keep each object's exact shape.
     - `LIT`  : the bibliography. Each theme has a roman numeral + 1–3 refs.
                `a` = authors, `y` = year, `t` = title (italic), `v` = venue,
                `f` = one-line finding, `g` = the seam it leaves open.
     - `SYNTH`: the right-hand coverage bars. `pct` = how mature that theme is
                on its own; the crimson hatched remainder = what it fails to
                connect. The final `bridge` row is intentionally 0% — that is
                ADVEXA. Edit freely; the layout reflows automatically.             */
const LIT = [
  { theme: 'Clinical NLP', roman: 'I', refs: [
    { id: 1, a: 'Lee, Yoon, et al.', y: '2023', t: 'Clinical-T5: Domain-Adaptive Pretraining for EHR Text', v: 'JAMIA', f: 'Distils diagnoses & procedures from free-text notes.', g: 'no reimbursement semantics' },
    { id: 2, a: 'Huang, Bandi, et al.', y: '2022', t: 'Clinical NLP for Coding & Documentation: A Review', v: 'J. Biomedical Informatics', f: 'Maps notes to ICD / CPT codes.', g: 'coding ≠ coverage judgement' },
  ]},
  { theme: 'Fraud & Financial Patterns', roman: 'II', refs: [
    { id: 3, a: 'Bauder, Khoshgoftaar', y: '2021', t: 'A Survey of Fraud Detection in Healthcare Claims', v: 'J. Big Data', f: 'GNN / anomaly models over billing streams.', g: 'binary fraud, not fairness' },
    { id: 4, a: 'van Capelleveen et al.', y: '2020', t: 'Outlier Detection for Suspicious Healthcare Claims', v: 'IEEE J-BHI', f: 'Flags abnormal line-item combinations.', g: 'no clinical grounding' },
  ]},
  { theme: 'Explainable AI', roman: 'III', refs: [
    { id: 5, a: 'Lundberg & Lee', y: '2017', t: 'A Unified Approach to Interpreting Predictions (SHAP)', v: 'NeurIPS', f: 'Consistent feature attributions for any model.', g: 'no claim-domain schema' },
  ]},
  { theme: 'Claims Automation', roman: 'IV', refs: [
    { id: 6, a: 'Koller, Duftschmid, et al.', y: '2021', t: 'Rule-Engine Pipelines for Claims Adjudication', v: 'Health Inf. Mgmt. J.', f: 'Automates standard billing determinations.', g: 'brittle, unexplained denials' },
  ]},
];
const SYNTH = [
  { t: 'Clinical NLP', pct: 86, miss: 'no $-link', bridge: false },
  { t: 'Fraud / Financial', pct: 78, miss: 'no clinical truth', bridge: false },
  { t: 'Explainable AI', pct: 72, miss: 'no claim schema', bridge: false },
  { t: 'Claims Automation', pct: 64, miss: 'opaque denials', bridge: false },
  { t: 'Clinical ↔ Financial bridge', pct: 0, miss: 'ADVEXA', bridge: true },
];

function S5() {
  return (
    <div className="w-full h-full grid grid-cols-[1.12fr_0.88fr] gap-7">
      {/* LEFT — annotated bibliography on bone */}
      <div className="flex flex-col min-h-0">
        <Kicker n="05">Literature review</Kicker>
        <h2 className="font-display text-[42px] font-black text-[#14110F] leading-[0.95] mt-2">The literature, <span className="italic" style={{ color: CRIMSON }}>annotated &mdash; not listed.</span></h2>
        <div className="mt-5 grid grid-cols-2 gap-x-7 gap-y-5 content-start">
          {LIT.map((grp, gi) => (
            <motion.div key={grp.roman} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.15 + gi * 0.1 }} className="flex flex-col">
              <div className="flex items-baseline gap-3 border-b-2 pb-1.5" style={{ borderColor: `${CRIMSON}55` }}>
                <span className="font-display text-[24px] font-black leading-none" style={{ color: CRIMSON }}>{grp.roman}</span>
                <span className="font-mono2 text-[13px] tracking-[0.16em] uppercase font-bold text-[#14110F]">{grp.theme}</span>
              </div>
              <div className="mt-2.5 space-y-2.5">
                {grp.refs.map((r) => (
                  <motion.div key={r.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.25 + r.id * 0.06 }} className="leading-tight">
                    <div className="text-[14px] text-[#14110F]"><span className="font-bold" style={{ color: CRIMSON }}>[{r.id}]</span> <span className="font-bold">{r.a}</span> <span className="text-[#14110F]/55">({r.y})</span> <span className="italic">{r.t}</span><span className="text-[#14110F]/55">, {r.v}.</span></div>
                    <div className="text-[13px] text-[#14110F]/75 mt-0.5">{r.f} <span className="font-bold" style={{ color: CRIMSON }}>&rarr; leaves open: {r.g}.</span></div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-3 font-mono2 text-[12px] tracking-[0.14em] uppercase text-[#14110F]/55">
          <span className="w-6 h-[2px]" style={{ background: CRIMSON }} />
          Six representative works across four themes &mdash; full bibliography in the written proposal.
        </div>
      </div>

      {/* RIGHT — synthesis on dark panel */}
      <div className="relative rounded-[4px] p-7 flex flex-col overflow-hidden" style={{ background: '#1c1714', color: BONE }}>
        <div className="absolute left-0 top-7 bottom-7 w-[3px]" style={{ background: CRIMSON }} />
        {/* faint moving grain inside the dark panel */}
        <motion.div className="absolute inset-0 pointer-events-none opacity-[0.07]" style={{ backgroundImage: NOISE, backgroundSize: '140px' }} animate={{ backgroundPosition: ['0 0', '140px 140px'] }} transition={{ duration: 14, repeat: Infinity, ease: 'linear' }} />
        <div className="relative font-mono2 text-[13px] tracking-[0.28em] uppercase font-bold" style={{ color: CRIMSON_HI }}>Synthesis</div>
        <h3 className="relative font-display text-[26px] font-black leading-tight mt-1.5">Each field is mature.<br /><span className="italic" style={{ color: CRIMSON_HI }}>The seams are not.</span></h3>
        <div className="relative mt-5 space-y-3.5 flex-1">
          {SYNTH.map((s, i) => (
            <div key={s.t}>
              <div className="flex items-baseline justify-between">
                <span className="font-mono2 text-[13px] tracking-[0.1em] uppercase font-bold" style={{ color: s.bridge ? CRIMSON_HI : `${BONE}cc` }}>{s.t}</span>
                <span className="font-mono2 text-[12px] font-bold" style={{ color: s.bridge ? CRIMSON_HI : `${BONE}80` }}>{s.bridge ? '0%' : `${s.pct}%`}</span>
              </div>
              <div className="mt-1 h-2.5 rounded-full overflow-hidden flex" style={{ background: `${BONE}14` }}>
                {s.bridge ? (
                  <motion.div className="h-full" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.1, delay: 0.7 }} style={{ backgroundImage: `repeating-linear-gradient(45deg, ${CRIMSON} 0 6px, ${CRIMSON_HI} 6px 12px)` }} />
                ) : (
                  <>
                    <motion.div className="h-full" initial={{ width: 0 }} animate={{ width: `${s.pct}%` }} transition={{ duration: 1, delay: 0.35 + i * 0.1 }} style={{ background: BONE }} />
                    <div className="h-full flex-1" style={{ backgroundImage: `repeating-linear-gradient(45deg, ${CRIMSON}66 0 4px, transparent 4px 8px)` }} />
                  </>
                )}
              </div>
              <div className="mt-0.5 text-[12px] font-bold" style={{ color: s.bridge ? CRIMSON_HI : `${CRIMSON_HI}cc` }}>{s.bridge ? '← the missing layer we build' : `seam: ${s.miss}`}</div>
            </div>
          ))}
        </div>
        <div className="relative mt-4 pt-4 border-t" style={{ borderColor: `${BONE}22` }}>
          <Quote size={22} style={{ color: CRIMSON_HI }} />
          <p className="font-display italic text-[21px] leading-snug mt-1.5">The literature covers each half &mdash; <span style={{ color: CRIMSON_HI }} className="not-italic font-black">ADVEXA is the bridge</span> the citations leave unbuilt.</p>
        </div>
      </div>
    </div>
  );
}

function S6() {
  const left = ['Doctor notes', 'Diagnosis & ICD codes', 'Treatment proof', 'Medical necessity'];
  const right = ['Hospital bill', 'Policy rules', 'Coverage limits', 'Final settlement'];
  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex items-end justify-between">
        <div>
          <Kicker n="06">Research gap</Kicker>
          <h2 className="font-display text-[56px] font-black text-[#14110F] leading-[0.92] mt-2">The missing layer is <span className="italic" style={{ color: CRIMSON }}>translation.</span></h2>
        </div>
        <p className="max-w-[360px] text-[17px] leading-relaxed text-[#14110F]/70 pb-2">Medical evidence and financial settlement both exist. The problem is that no explainable system connects them.</p>
      </div>

      <div className="mt-9 grid grid-cols-[1fr_260px_1fr] gap-8 items-stretch flex-1">
        <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.55 }} className="rounded-[6px] border-2 p-7 flex flex-col" style={{ borderColor: '#5E6B5255', background: '#EEE6D6' }}>
          <div className="font-mono2 text-[14px] tracking-[0.28em] uppercase font-bold" style={{ color: '#5E6B52' }}>Input world</div>
          <h3 className="mt-2 font-display text-[38px] font-black text-[#14110F] leading-none">Clinical Evidence</h3>
          <div className="mt-7 space-y-4">
            {left.map((t, i) => (
              <motion.div key={t} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }} className="flex items-center gap-4 text-[22px] text-[#14110F]/85 font-semibold">
                <span className="font-mono2 text-[14px] font-black" style={{ color: '#5E6B52' }}>0{i + 1}</span>
                <span>{t}</span>
              </motion.div>
            ))}
          </div>
          <div className="mt-auto font-mono2 text-[13px] tracking-[0.16em] uppercase text-[#14110F]/45 font-bold">what treatment proves</div>
        </motion.div>

        <div className="relative flex items-center justify-center">
          <motion.div className="absolute left-[-36px] right-[-36px] top-1/2 h-[5px] rounded-full" style={{ background: CRIMSON, transform: 'translateY(-50%)' }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.45, duration: 0.75, ease: [0.22, 1, 0.36, 1] }} />
          <motion.div className="relative w-[230px] h-[230px] rounded-full flex flex-col items-center justify-center text-center" style={{ background: INK, color: BONE, boxShadow: '0 24px 60px rgba(20,17,15,0.35), 0 0 0 6px rgba(168,43,46,0.16)' }} initial={{ opacity: 0, scale: 0.84 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.65, type: 'spring', stiffness: 120, damping: 15 }}>
            <div className="font-mono2 text-[13px] tracking-[0.24em] uppercase font-bold" style={{ color: CRIMSON_HI }}>Missing layer</div>
            <div className="font-display text-[36px] font-black leading-none mt-2">ADVEXA</div>
            <div className="mt-3 w-20 h-[3px]" style={{ background: CRIMSON_HI }} />
            <div className="mt-3 text-[15px] leading-snug text-[#F2EBDD]/80 max-w-[150px]">explainable evidence-to-payment bridge</div>
          </motion.div>
          <motion.div className="absolute left-1/2 top-1/2 w-4 h-4 rounded-full" style={{ background: BONE, boxShadow: `0 0 18px ${CRIMSON_HI}`, transform: 'translate(-50%,-50%)' }} animate={{ x: [-130, 130, -130] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} />
        </div>

        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.55 }} className="rounded-[6px] border-2 p-7 flex flex-col text-right" style={{ borderColor: `${CRIMSON}55`, background: '#EEE6D6' }}>
          <div className="font-mono2 text-[14px] tracking-[0.28em] uppercase font-bold" style={{ color: CRIMSON }}>Output world</div>
          <h3 className="mt-2 font-display text-[38px] font-black text-[#14110F] leading-none">Financial Decision</h3>
          <div className="mt-7 space-y-4">
            {right.map((t, i) => (
              <motion.div key={t} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }} className="flex items-center justify-end gap-4 text-[22px] text-[#14110F]/85 font-semibold">
                <span>{t}</span>
                <span className="font-mono2 text-[14px] font-black" style={{ color: CRIMSON }}>0{i + 1}</span>
              </motion.div>
            ))}
          </div>
          <div className="mt-auto font-mono2 text-[13px] tracking-[0.16em] uppercase text-[#14110F]/45 font-bold">what payment decides</div>
        </motion.div>
      </div>

      <div className="mt-6 flex items-center justify-between px-6 py-3 rounded-[4px]" style={{ background: CRIMSON, color: BONE }}>
        <span className="font-display italic text-[24px]">Research gap</span>
        <span className="font-mono2 text-[15px] tracking-[0.18em] uppercase font-bold">No explainable clinical-to-financial translation layer</span>
      </div>
    </div>
  );
}

function S7() {
  const inputs = [
    { n: '01', t: 'Clinical Synthesiser', d: 'Doctor notes &rarr; structured facts (BERT)', y: 150 },
    { n: '02', t: 'Bill Parser', d: 'Itemised charges & tariff codes', y: 250 },
    { n: '03', t: 'Policy Graph', d: 'Coverage rules, copays, limits', y: 350 },
    { n: '04', t: 'Settlement Ledger', d: 'What was actually paid out', y: 450 },
  ];
  const outputs = [
    { n: '05', t: 'Fairness Score', d: 'Calibrated 0&ndash;100 audit index', y: 170 },
    { n: '06', t: 'Reasoning Report', d: 'Plain-language, line-by-line logic', y: 300 },
    { n: '07', t: 'Action Verdict', d: 'Accept &middot; Review &middot; Appeal', y: 430 },
  ];
  const inY = [252, 278, 312, 338];
  const outY = [258, 300, 332];
  return (
    <div className="w-full h-full relative" style={{ backgroundImage: `linear-gradient(${CRIMSON}14 1px, transparent 1px), linear-gradient(90deg, ${CRIMSON}14 1px, transparent 1px)`, backgroundSize: '30px 30px' }}>
      <div className="absolute left-0 top-0">
        <Kicker n="07">The architecture</Kicker>
        <h2 className="font-display text-[40px] font-black text-[#14110F] leading-tight mt-2">The fairness engine <span className="italic" style={{ color: CRIMSON }}>as a 3-D blueprint.</span></h2>
      </div>
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 588" preserveAspectRatio="none">
        {inputs.map((_, i) => <g key={'i' + i}><motion.line x1="342" y1={inputs[i].y + 8} x2="498" y2={inY[i]} stroke={INK} strokeOpacity="0.35" strokeDasharray="3 4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.3 + i * 0.1 }} /><circle cx="342" cy={inputs[i].y + 8} r="3" fill={CRIMSON} /></g>)}
        {outputs.map((_, i) => <g key={'o' + i}><motion.line x1="702" y1={outY[i]} x2="858" y2={outputs[i].y + 8} stroke={INK} strokeOpacity="0.35" strokeDasharray="3 4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.5 + i * 0.1 }} /><circle cx="858" cy={outputs[i].y + 8} r="3" fill={CRIMSON} /></g>)}
      </svg>
      {inputs.map((it) => (
        <div key={it.n} className="absolute w-[310px] flex items-start gap-3 text-right flex-row-reverse" style={{ left: 24, top: it.y - 14 }}>
          <span className="font-mono2 text-[16px] font-bold mt-0.5" style={{ color: CRIMSON }}>{it.n}</span>
          <div>
            <div className="font-display text-[19px] font-bold text-[#14110F] leading-tight">{it.t}</div>
            <div className="text-[14px] text-[#14110F]/65 mt-0.5" dangerouslySetInnerHTML={{ __html: it.d }} />
          </div>
        </div>
      ))}
      {outputs.map((it) => (
        <div key={it.n} className="absolute w-[310px] flex items-start gap-3" style={{ left: 866, top: it.y - 14 }}>
          <span className="font-mono2 text-[16px] font-bold mt-0.5" style={{ color: CRIMSON }}>{it.n}</span>
          <div>
            <div className="font-display text-[19px] font-bold text-[#14110F] leading-tight">{it.t}</div>
            <div className="text-[14px] text-[#14110F]/65 mt-0.5" dangerouslySetInnerHTML={{ __html: it.d }} />
          </div>
        </div>
      ))}
      <div className="absolute" style={{ left: 490, top: 184, width: 220, height: 220 }}>
        <Core3D />
      </div>
      <div className="absolute font-mono2 text-[12px] tracking-[0.2em] uppercase text-[#14110F]/55 font-bold" style={{ left: 520, top: 410 }}>SHAP &middot; GNN &middot; rule-check</div>
    </div>
  );
}

function S8() {
  const frames = [
    { ph: 'PHASE 01 / TODAY', st: 'LIVE', t: 'Explainable Claim Auditor', d: 'Pre-submission check + SHAP dispute reports. Plugs into existing HIS.', pct: 33 },
    { ph: 'PHASE 02 / 6 MONTHS', st: 'NEXT', t: 'Hospital &harr; Insurer APIs', d: 'Real-time billing gateway; cuts manual review & disputes sharply.', pct: 66 },
    { ph: 'PHASE 03 / FUTURE', st: 'SCOPE', t: 'Predictive & On-Chain', d: 'GNN dispute prediction, real-time audit, tamper-proof claim logs.', pct: 100 },
  ];
  const perf = { backgroundImage: `repeating-linear-gradient(90deg, ${BONE} 0 9px, transparent 9px 22px)`, backgroundSize: '22px 100%' };
  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-[56px] font-black text-[#14110F] leading-[0.92]">From auditor <span className="italic" style={{ color: CRIMSON }}>to advocate.</span></h2>
        <Kicker n="08">Impact &amp; roadmap</Kicker>
      </div>
      <div className="mt-8 relative rounded-[5px] px-4 py-4" style={{ background: INK }}>
        <div className="h-3 overflow-hidden"><motion.div className="h-full w-[200%]" style={perf} animate={{ backgroundPositionX: ['0px', '-22px'] }} transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }} /></div>
        <div className="my-4 grid grid-cols-3 border-y-2" style={{ borderColor: `${BONE}26` }}>
          {frames.map((f, idx) => (
            <div key={f.st} className={`p-6 ${idx < 2 ? 'border-r-2' : ''}`} style={{ borderColor: `${BONE}1f` }}>
              <div className="flex justify-between font-mono2 text-[13px] tracking-[0.2em] uppercase font-bold" style={{ color: `${BONE}8c` }}>
                <span>{f.ph}</span><span style={{ color: CRIMSON_HI }}>{f.st}</span>
              </div>
              <h3 className="mt-4 font-display text-[30px] font-black leading-tight" style={{ color: BONE }} dangerouslySetInnerHTML={{ __html: f.t }} />
              <p className="mt-3 text-[16px] leading-relaxed" style={{ color: `${BONE}a6` }} dangerouslySetInnerHTML={{ __html: f.d }} />
              <div className="mt-5 h-[4px] rounded-full overflow-hidden" style={{ background: `${BONE}1a` }}>
                <motion.div className="h-full" style={{ background: CRIMSON_HI }} initial={{ width: 0 }} animate={{ width: `${f.pct}%` }} transition={{ duration: 1.1, delay: 0.3 + idx * 0.15 }} />
              </div>
            </div>
          ))}
        </div>
        <div className="h-3 overflow-hidden"><motion.div className="h-full w-[200%]" style={perf} animate={{ backgroundPositionX: ['0px', '-22px'] }} transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }} /></div>
      </div>
      <div className="mt-6 flex items-center gap-4 font-mono2 text-[14px] tracking-[0.2em] uppercase text-[#14110F]/60 font-bold">
        <div className="h-[2px] flex-1 bg-[#14110F]/20" />TIME<ArrowRight size={18} /><div className="h-[2px] flex-1 bg-[#14110F]/20" />
      </div>
    </div>
  );
}

function S9() {
  const feats = [
    { t: 'LLM Appeal Drafting', d: 'Clinical reasoning &rarr; regulator-grade appeal letters.' },
    { t: 'Auto-Filing Gateway', d: 'Disputes submitted to insurers without human friction.' },
  ];
  return (
    <div className="w-full h-full relative overflow-hidden rounded-[3px]">
      <SceneArchive className="absolute inset-0 w-full h-full" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0807] via-[#0b0807]/45 to-transparent" />
      <div className="absolute" style={{ left: 552, top: 170, width: 250, height: 250, pointerEvents: 'none' }}><Seal3D /></div>
      <div className="absolute top-5 left-3 right-3 flex items-center justify-between">
        <motion.div className="flex items-center gap-3 font-mono2 text-[14px] tracking-[0.3em] uppercase font-bold" style={{ color: `${BONE}cc` }} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          <Film size={18} style={{ color: CRIMSON_HI }} />Post-credits scene
        </motion.div>
        <div className="font-display italic text-[20px]" style={{ color: `${BONE}cc` }}>thank you &#10022;</div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-9">
        <motion.div className="font-mono2 text-[15px] tracking-[0.35em] uppercase font-bold" style={{ color: CRIMSON_HI }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>Phase II &mdash; introducing</motion.div>
        <motion.h2 className="mt-3 font-display text-[76px] font-black leading-[0.88]" style={{ color: BONE }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>The Autonomous<br /><span className="italic" style={{ color: CRIMSON_HI }}>Appeal Agent.</span></motion.h2>
        <motion.p className="mt-5 max-w-[680px] text-[19px] leading-relaxed" style={{ color: `${BONE}cc` }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>What if ADVEXA didn&rsquo;t just explain the deduction &mdash; but drafted the legally-grounded appeal and filed it back to the insurer, in milliseconds?</motion.p>
        <motion.div className="mt-6 grid grid-cols-2 gap-6 max-w-[680px]" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95 }}>
          {feats.map((f) => (
            <div key={f.t} className="border-l-[3px] pl-4" style={{ borderColor: `${CRIMSON_HI}aa` }}>
              <div className="font-display text-[19px] font-bold" style={{ color: BONE }} dangerouslySetInnerHTML={{ __html: f.t }} />
              <div className="text-[15px] mt-1" style={{ color: `${BONE}99` }} dangerouslySetInnerHTML={{ __html: f.d }} />
            </div>
          ))}
        </motion.div>
        <motion.div className="mt-7 font-mono2 text-[12px] tracking-[0.25em] uppercase" style={{ color: `${BONE}80` }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>A project by Mukesh Gond (B063) &amp; Tanvi Shinde (B064) &nbsp;&middot;&nbsp; Mentor Prof. Yogesh Naik &nbsp;&middot;&nbsp; SVKM&rsquo;s NMIMS, 2026</motion.div>
      </div>
    </div>
  );
}

const SLIDES = [S1, S2, S3, S4, S5, S6, S7, S8, S9];

/* ───────── persistent morphing chrome + roaming seal (live inside the scaled sheet) ───────── */
function InnerChrome({ cur }: { cur: number }) {
  const dark = cur === 0 || cur === 8;
  const txt = dark ? BONE : INK;
  const frame = dark ? 'rgba(242,235,221,0.16)' : 'rgba(20,17,15,0.18)';
  const folio = dark ? 'rgba(242,235,221,0.6)' : 'rgba(20,17,15,0.6)';
  const m = META[cur];
  const ticks = [{ left: 8, top: 8 }, { right: 8, top: 8 }, { left: 8, bottom: 8 }, { right: 8, bottom: 8 }];
  const f = FOCAL[cur];
  return (
    <>
      {/* morphing paper tint */}
      <motion.div className="absolute inset-0" style={{ zIndex: 0 }} animate={{ backgroundColor: dark ? '#100d0b' : BONE }} transition={{ duration: 0.6 }} />
      {/* frame + ticks */}
      <div className="absolute pointer-events-none" style={{ inset: 14, border: `1px solid ${frame}`, zIndex: 20 }} />
      {ticks.map((t, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 14 14" className="absolute pointer-events-none" style={{ ...(t as React.CSSProperties), zIndex: 20 }}>
          <line x1="7" y1="0" x2="7" y2="14" stroke={CRIMSON} strokeWidth="1.2" /><line x1="0" y1="7" x2="14" y2="7" stroke={CRIMSON} strokeWidth="1.2" />
        </svg>
      ))}
      {/* top folio */}
      <div className="absolute flex items-end justify-between pointer-events-none" style={{ left: 42, right: 42, top: 26, zIndex: 20 }}>
        <div className="flex items-baseline gap-4">
          <motion.span key={'c' + cur} className="font-mono2 text-[22px] tracking-[0.18em] font-black" style={{ color: CRIMSON }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>{cur === 0 ? 'COVER' : 'CHAPTER ' + m.step}</motion.span>
          <motion.span key={'k' + cur} className="font-mono2 text-[15px] tracking-[0.26em] uppercase font-bold" style={{ color: folio }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>{m.category}</motion.span>
        </div>
        <motion.span key={'w' + cur} className="font-mono2 text-[16px] tracking-[0.3em] uppercase font-bold" style={{ color: folio }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>ADVEXA</motion.span>
      </div>
      <motion.div className="absolute h-[2px] pointer-events-none" animate={{ backgroundColor: frame }} style={{ left: 42, right: 42, top: 60, zIndex: 20 }} />
      {/* bottom folio */}
      <motion.div className="absolute h-[2px] pointer-events-none" animate={{ backgroundColor: frame }} style={{ left: 42, right: 42, bottom: 52, zIndex: 20 }} />
      <div className="absolute flex items-center justify-between pointer-events-none" style={{ left: 42, right: 42, bottom: 26, zIndex: 20 }}>
        <motion.span key={'f' + cur} className="font-mono2 text-[14px] tracking-[0.26em] uppercase font-bold" style={{ color: folio }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>{m.folio}</motion.span>
        <span className="font-mono2 text-[16px] tracking-[0.18em] font-bold" style={{ color: folio }}><span style={{ color: CRIMSON }}>{m.step}</span> / 0{TOTAL - 1}</span>
      </div>
      {/* roaming seal — the morph motif */}
      <motion.div className="absolute pointer-events-none" style={{ zIndex: 25 }} animate={{ x: f[0], y: f[1] }} transition={{ type: 'spring', stiffness: 70, damping: 16 }}>
        <div className="relative" style={{ transform: 'translate(-50%,-50%)' }}>
          <motion.div className="absolute rounded-full" style={{ left: '50%', top: '50%', width: 60, height: 60, transform: 'translate(-50%,-50%)', background: `radial-gradient(circle, ${CRIMSON}55, transparent 70%)` }} animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0.9, 0.5] }} transition={{ duration: 2.2, repeat: Infinity }} />
          <motion.div key={'s' + cur} className="rounded-full" style={{ width: 22, height: 22, background: CRIMSON, boxShadow: `0 0 0 3px ${BONE}, 0 6px 18px rgba(168,43,46,0.6)` }} initial={{ scale: 0.4 }} animate={{ scale: [0.4, 1.35, 1] }} transition={{ duration: 0.6 }} />
        </div>
      </motion.div>
    </>
  );
}

/* ───────── app shell ───────── */
export default function App() {
  const [cur, setCur] = useState(0);
  const [projector, setProjector] = useState(true);
  const next = useCallback(() => setCur((c) => (c + 1) % TOTAL), []);
  const prev = useCallback(() => setCur((c) => (c - 1 + TOTAL) % TOTAL), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key.toLowerCase() === 'p') setProjector((p) => !p);
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [next, prev]);
  const Comp = SLIDES[cur];

  return (
    <div className="h-[100dvh] w-screen relative overflow-hidden select-none" style={{ background: projector ? '#0d0907' : MAT, color: BONE }}>
      {/* living ambient mat */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,0.6) 100%)' }} />
      {[
        { c: 'rgba(168,43,46,0.22)', x: '18%', y: '22%', d: 0, s: 620 },
        { c: 'rgba(154,123,63,0.14)', x: '82%', y: '80%', d: 2, s: 560 },
        { c: 'rgba(124,28,31,0.18)', x: '70%', y: '18%', d: 4, s: 480 },
      ].map((o, i) => (
        <motion.div key={i} className="absolute rounded-full pointer-events-none" style={{ left: o.x, top: o.y, width: o.s, height: o.s, background: `radial-gradient(circle, ${o.c}, transparent 70%)`, filter: 'blur(40px)' }} animate={{ x: [0, 40, -30, 0], y: [0, -30, 30, 0], scale: [1, 1.12, 0.95, 1] }} transition={{ duration: 18 + i * 3, repeat: Infinity, ease: 'easeInOut', delay: o.d }} />
      ))}
      <motion.div className="absolute left-0 right-0 h-[2px] pointer-events-none" style={{ background: 'linear-gradient(90deg, transparent, rgba(214,90,93,0.35), transparent)' }} animate={{ top: ['-2%', '102%'] }} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }} />

      {/* top mat bar */}
      <div className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between px-7 py-4">
        <div className="flex items-center gap-4">
          {cur === 0 ? (
            <div className="flex items-center gap-3">
              <span className="w-[3px] h-9 rounded-full" style={{ background: CRIMSON_HI }} />
              <div>
                <div className="font-mono2 text-[13px] tracking-[0.28em] font-bold" style={{ color: `${BONE}d9` }}>SVKM&rsquo;S NMIMS &middot; M.SC DATA SCIENCE</div>
                <div className="font-mono2 text-[11px] tracking-[0.25em] uppercase" style={{ color: `${BONE}66` }}>Research Proposal &middot; 2026</div>
              </div>
            </div>
          ) : (
            <>
              <NMIMSLogo plate scale={0.66} />
              <div className="w-px h-9" style={{ background: `${BONE}33` }} />
              <div>
                <div className="font-mono2 text-[14px] tracking-[0.3em] font-bold" style={{ color: `${BONE}d9` }}>ADVEXA</div>
                <div className="font-mono2 text-[11px] tracking-[0.25em] uppercase" style={{ color: `${BONE}66` }}>Explainable Claim Fairness</div>
              </div>
            </>
          )}
        </div>
        <div className="font-mono2 text-[13px] tracking-[0.25em] uppercase flex items-center gap-3 font-bold" style={{ color: `${BONE}66` }}>
          <kbd className="px-2.5 py-1 rounded" style={{ background: `${BONE}14`, border: `1px solid ${BONE}26` }}>&larr;</kbd>
          <kbd className="px-2.5 py-1 rounded" style={{ background: `${BONE}14`, border: `1px solid ${BONE}26` }}>&rarr;</kbd>
          <span className="ml-1">navigate</span>
        </div>
      </div>

      {/* stage */}
      <main
        className="absolute inset-0 z-10"
        style={{
          filter: projector ? 'contrast(1.18) brightness(1.07) saturate(1.08)' : 'none',
          transform: 'translateZ(0)',
          willChange: 'filter',
        }}
      >
        <FitViewport>
          <InnerChrome cur={cur} />
          <div className="absolute" style={{ left: 42, right: 42, top: 72, bottom: 60, zIndex: 10 }}>
            <AnimatePresence mode="wait">
              <motion.div key={cur} initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -16, filter: 'blur(7px)' }} transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }} className="w-full h-full" style={{ willChange: 'transform, opacity, filter' }}>
                <Comp />
              </motion.div>
            </AnimatePresence>
          </div>
        </FitViewport>
      </main>

      {/* grain over stage */}
      <div className="absolute inset-0 z-30 pointer-events-none" style={{ backgroundImage: NOISE, backgroundSize: '180px 180px', mixBlendMode: 'soft-light', opacity: projector ? 0.25 : 0.5 }} />

      {/* control pill */}
      <div className="absolute bottom-5 left-1/2 z-40 flex items-center gap-4 rounded-full px-4 py-2.5 backdrop-blur-md" style={{ background: `${BONE}12`, border: `1px solid ${BONE}26`, transform: 'translateX(-50%)' }}>
        <button onClick={prev} className="h-9 px-5 rounded-full font-mono2 text-[13px] tracking-[0.2em] uppercase flex items-center gap-2 transition hover:bg-[#F2EBDD]/10 font-bold" style={{ color: `${BONE}cc` }}>
          <ArrowRight size={16} style={{ transform: 'rotate(180deg)' }} />Prev
        </button>
        <button onClick={() => setProjector((p) => !p)} className="h-9 px-4 rounded-full font-mono2 text-[12px] tracking-[0.18em] uppercase transition font-bold" style={{ background: projector ? BONE : `${BONE}12`, color: projector ? INK : `${BONE}cc`, border: `1px solid ${BONE}26` }}>
          {projector ? 'Projector On' : 'Projector Off'}
        </button>
        <div className="flex items-center gap-2">
          {META.map((_, i) => (
            <button key={i} onClick={() => setCur(i)} className="h-2.5 rounded-full transition-all duration-300" style={i === cur ? { width: 32, background: BONE } : { width: 9, background: `${BONE}40` }} />
          ))}
        </div>
        <button onClick={next} className="h-9 px-5 rounded-full font-mono2 text-[13px] tracking-[0.2em] uppercase flex items-center gap-2 transition hover:brightness-110 font-bold" style={{ background: CRIMSON, color: BONE }}>
          Next<ArrowRight size={16} />
        </button>
        <div className="font-mono2 text-[13px] ml-1 font-bold" style={{ color: `${BONE}80` }}><span style={{ color: BONE }}>{META[cur].step}</span> / 0{TOTAL - 1}</div>
      </div>
    </div>
  );
}

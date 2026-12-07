// Motion graphics that animate what is being said. Two placements:
//   band     -> between the speaker's chin and the captions (never over a face; checked by plan.py + overlap QC)
//   cutaway  -> full-frame graphic over the voice for a few seconds (the speaker is hidden, not overlapped)
// Type system = the cold-intro one (Archivo expanded, JetBrains Mono, palette from coldintro/util).
// Every graphic is anchored to spoken words (plan.py), and each beat inside it is timed to a word onset.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
// every pictogram is a Lucide icon (lucide.dev, ISC); only the motion around it is drawn here
import {CalendarClock, ScanSearch, Trophy, ArrowDown, Bug as BugIcon, CircleCheck, Coins, Cpu, Crosshair, Eye, FileWarning, Globe, Lock, Radar as RadarIcon, Server, ServerOff, Shield as ShieldIcon, ShieldCheck, Swords, TriangleAlert} from 'lucide-react';
import {C03_CUTAWAYS, C03Graphic, type C03Type} from './MotionGraphicsC03';
import {C04_CUTAWAYS, type C04Type} from './MotionGraphicsC04';
import {C05_CUTAWAYS, type C05Type} from './MotionGraphicsC05';
import {C06_CUTAWAYS} from './MotionGraphicsC06';
import {C07_CUTAWAYS} from './MotionGraphicsC07';
import {C08_CUTAWAYS} from './MotionGraphicsC08';
import {axes, clamp, CLAIM_FAMILY, easeInOutCos, easeOutCubic, easeOutExpo, hash, INK, MONO_FAMILY, settle} from './coldintro/util';

export type MG = {
	type: C03Type | C04Type | C05Type | string | 'trophy' | 'alert' | 'bug' | 'network' | 'odometer' | 'flood' | 'code' | 'collapse' | 'shield' | 'access' | 'radar' | 'count';
	from: number;
	frames: number;
	top: number; // band top (px)
	h?: number; // band height (px); content is laid out at 240 and scaled
	wipe?: boolean;
	over?: boolean; // drawn above the captions (kinetic type that replaces them for its span)
	bg?: 'grid' | 'field' | 'ink' | 'cells'; // cutaway backdrop: grid (C01), field = tactical contour map, ink = plain // cutaways: false = hard cut in / out
	cx: number;
	accent: string;
	alt: string; // second colour
	label?: string;
	sub?: string;
	/** beat times inside the graphic, seconds from its start (word onsets): e.g. {shut: 0.1, steal: 1.4} */
	beats: Record<string, number>;
	text?: Record<string, string>;
};

export const RED = '#FF3D8B';
export const MONO: React.CSSProperties = {fontFamily: MONO_FAMILY, whiteSpace: 'pre'};

export const Typed: React.FC<{text: string; f: number; start?: number; size?: number; color?: string; accent: string; weight?: number; cps?: number}> = ({
	text,
	f,
	start = 0,
	size = 34,
	color = '#fff',
	accent,
	weight = 720,
	cps = 1.8,
}) => {
	const n = Math.max(0, Math.floor((f - start) * cps));
	if (f < start) return null;
	return (
		<div style={{...MONO, fontSize: size, fontVariationSettings: `'wght' ${weight}`, letterSpacing: '0.14em', color, textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
			{text.slice(0, n)}
			{n < text.length + 6 && Math.floor(f / 4) % 2 === 0 ? <span style={{color: accent}}>▍</span> : null}
		</div>
	);
};

export const Big: React.FC<{text: string; dt: number; size: number; accent: string; color?: string}> = ({text, dt, size, accent, color = '#fff'}) => {
	if (dt < 0) return null;
	const p = easeOutExpo(dt / 0.3);
	const rise = (1 - settle(dt / 0.36)) * 0.3 * size;
	return (
		<div
			style={{
				fontFamily: CLAIM_FAMILY,
				fontVariationSettings: axes(160 + 740 * p, 80 + 45 * p),
				fontSize: size,
				lineHeight: `${Math.round(size * 1.1)}px`,
				color,
				whiteSpace: 'pre',
				transform: `translateY(${rise.toFixed(1)}px)`,
				opacity: clamp(dt / 0.04),
				textShadow: `${(0.035 * size * p).toFixed(1)}px ${(0.035 * size * p).toFixed(1)}px 0 ${accent}, 0 6px 22px rgba(0,0,0,0.6)`,
			}}
		>
			{text}
		</div>
	);
};

// ---------------------------------------------------------------- band graphics
const BAND_W = 1000; // band content is laid out at 1000 x 240 and scaled to the planned band height
export const BandBox: React.FC<{mg: MG; f: number; fps: number; children: React.ReactNode}> = ({mg, f, children}) => {
	const out = clamp((mg.frames - f) / 6);
	const inn = easeOutExpo(f / 8);
	const k = (mg.h ?? 240) / 240;
	return (
		<div
			style={{
				position: 'absolute',
				top: mg.top,
				left: mg.cx - (BAND_W * k) / 2,
				width: BAND_W * k,
				height: mg.h ?? 240,
				opacity: out * clamp(f / 3),
				transform: `translateY(${((1 - inn) * 24 - (1 - out) * 30).toFixed(1)}px)`,
			}}
		>
			<div style={{width: BAND_W, height: 240, transform: `scale(${k.toFixed(4)})`, transformOrigin: 'top left', position: 'relative'}}>
				{/* backing panel: keeps the graphic legible over a busy shirt / mic; wipes open from the left */}
				<div style={{position: 'absolute', inset: 0, borderRadius: 22, background: 'rgba(8,8,14,0.62)', border: '1px solid rgba(255,255,255,0.10)',
					boxShadow: '0 18px 50px rgba(0,0,0,0.45)', clipPath: `inset(0 ${((1 - inn) * 100).toFixed(1)}% 0 0 round 22px)`}} />
				<div style={{position: 'absolute', inset: 0, padding: '0 34px', transformOrigin: '500px 130px', transform: `translate(${(5 * Math.sin(f / 37)).toFixed(2)}px, ${(3 * Math.sin(f / 23 + 0.7)).toFixed(2)}px) scale(${(1 + 0.025 * f / Math.max(mg.frames, 1)).toFixed(5)})`}}>{children}</div>
			</div>
		</div>
	);
};

/** a Lucide icon that pops in (settle) and glows in its colour */
export const Pop: React.FC<{Icon: React.ComponentType<{size?: number; color?: string; strokeWidth?: number}>; dt: number; size: number; color: string; sw?: number; style?: React.CSSProperties}> = ({Icon, dt, size, color, sw = 2, style}) =>
	dt < 0 ? null : (
		<div style={{transform: `translateY(${(4 * Math.sin(dt * 3.1 + size)).toFixed(2)}px) scale(${(settle(dt / 0.35) * (1 + 0.04 * Math.sin(dt * 4.2 + size * 0.37) * clamp((dt - 0.35) / 0.3))).toFixed(4)})`, opacity: clamp(dt / 0.05), filter: `drop-shadow(0 0 ${(10 + 4 * Math.sin(dt * 4.2)).toFixed(1)}px ${color})`, lineHeight: 0, ...style}}>
			<Icon size={size} color={color} strokeWidth={sw} />
		</div>
	);

const Alert: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const warn = t - (mg.beats.risk ?? 0.6);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, height: 240}}>
				<div style={{position: 'relative', width: 220, height: 220, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					{warn > 0
						? [0, 1, 2].map((k) => {
								const r = (t * 0.9 + k / 3) % 1;
								return <div key={k} style={{position: 'absolute', width: 140 + r * 120, height: 140 + r * 120, borderRadius: '50%', border: `3px solid ${RED}`, opacity: (1 - r) * 0.8}} />;
							})
						: null}
					<div style={{transform: `rotate(${(Math.sin(t * 2) * 6).toFixed(2)}deg)`}}>
						<Pop Icon={Globe} dt={t} size={150} color={warn > 0 ? RED : mg.accent} sw={1.6} />
					</div>
					<Pop Icon={TriangleAlert} dt={warn} size={78} color={RED} sw={2.4} style={{position: 'absolute', right: 6, top: 6, filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.8))'}} />
				</div>
				<div>
					<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={36} />
					<div style={{height: 10}} />
					<Big text={mg.text?.big ?? ''} dt={warn} size={58} accent={RED} />
					<div style={{height: 6}} />
					{mg.sub ? <Typed text={mg.sub} f={f} start={(mg.beats.sub ?? 1.4) * fps} accent={mg.accent} size={30} color="rgba(255,255,255,0.8)" weight={520} /> : null}
				</div>
			</div>
		</BandBox>
	);
};

const Bug: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const lock = easeOutExpo((t - (mg.beats.lock ?? 0.9)) / 0.35);
	const wig = Math.sin(t * 22) * 5 * (1 - lock);
	const pay = t - (mg.beats.pay ?? 1.6);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, height: 240}}>
				<div style={{position: 'relative', width: 220, height: 220, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<div style={{transform: `rotate(${wig.toFixed(2)}deg)`}}>
						<Pop Icon={BugIcon} dt={t} size={120} color="#fff" sw={2} />
					</div>
					<div style={{position: 'absolute', opacity: clamp(t / 0.3), transform: `scale(${(1.9 - 0.9 * lock).toFixed(3)}) rotate(${((1 - lock) * 90).toFixed(1)}deg)`, lineHeight: 0, filter: `drop-shadow(0 0 8px ${mg.alt})`}}>
						<Crosshair size={210} color={mg.alt} strokeWidth={1.4} />
					</div>
				</div>
				<div>
					<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={36} />
					<div style={{height: 10}} />
					<Big text={mg.text?.big ?? ''} dt={t - 0.25} size={64} accent={mg.alt} />
					<div style={{height: 6}} />
					{pay > 0 && mg.sub ? <Typed text={mg.sub} f={f} start={(mg.beats.pay ?? 1.6) * fps} accent={mg.alt} size={30} color="rgba(255,255,255,0.85)" weight={520} /> : null}
				</div>
			</div>
		</BandBox>
	);
};

const NODES = [
	[-150, -40],
	[-60, -80],
	[0, 10],
	[-110, 60],
	[90, -50],
	[120, 55],
];
const EDGES = [
	[0, 1],
	[1, 2],
	[0, 3],
	[3, 2],
	[2, 4],
	[2, 5],
	[4, 5],
	[1, 4],
];
const Network: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const shut = t - (mg.beats.shut ?? 0.1);
	const steal = t - (mg.beats.steal ?? 1.3);
	const built = easeOutCubic(t / 0.5);
	const dead = (k: number) => clamp((shut - k * 0.07) / 0.1);
	const ox = 260; // diagram centre inside the 860 band
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{position: 'relative', height: 240}}>
				<svg width={932} height={240} viewBox="0 -120 932 240" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{EDGES.map(([a, b], k) => {
						const off = Math.max(dead(a), dead(b)) > 0.5;
						return (
							<line key={k} x1={ox + NODES[a][0]} y1={NODES[a][1]} x2={ox + NODES[a][0] + (NODES[b][0] - NODES[a][0]) * built} y2={NODES[a][1] + (NODES[b][1] - NODES[a][1]) * built}
								stroke={off ? RED : mg.accent} strokeWidth={3} strokeDasharray={off ? '6 10' : undefined} opacity={off ? 0.45 : 0.9} />
						);
					})}
				</svg>
				{NODES.map(([x, y], k) => {
					const off = dead(k);
					const flick = off > 0 && off < 1 ? (Math.floor(f / 2) % 2 ? 1 : 0.2) : 1;
					const sz = k === 2 ? 64 : 48;
					return (
						<div key={k} style={{position: 'absolute', left: ox + x - sz / 2, top: 120 + y - sz / 2, opacity: flick, background: '#0d0c14', borderRadius: 12, lineHeight: 0}}>
							<Pop Icon={off >= 1 ? ServerOff : Server} dt={t - k * 0.05} size={sz} color={off >= 1 ? RED : mg.accent} sw={2} />
						</div>
					);
				})}
				{steal > 0
					? Array.from({length: 8}).map((_, k) => {
							const p = clamp((steal - k * 0.09) / 0.7);
							if (p <= 0) return null;
							const e = easeInOutCos(p);
							return (
								<div key={k} style={{position: 'absolute', left: ox - 20 + e * (300 + k * 16), top: 100 - Math.sin(e * Math.PI) * (60 + hash(k) * 50) + e * 30, opacity: 1 - clamp((p - 0.8) / 0.2), lineHeight: 0, filter: `drop-shadow(0 0 6px ${mg.alt})`}}>
									<Coins size={40} color={mg.alt} strokeWidth={2.2} />
								</div>
							);
						})
					: null}
				<div style={{position: 'absolute', right: 0, top: 30, textAlign: 'right'}}>
					{shut > -0.05 ? <Big text={mg.text?.a ?? ''} dt={shut} size={56} accent={RED} /> : null}
					<div style={{height: 14}} />
					{steal > -0.05 ? <Big text={mg.text?.b ?? ''} dt={steal} size={56} accent={mg.alt} /> : null}
				</div>
			</div>
		</BandBox>
	);
};

/** odometer from `from` digits to `to` digits; each column rolls downward */
const Odometer: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const A = mg.text?.from ?? '$1,000,000';
	const B = (mg.text?.to ?? '$10,000').padStart(A.length, ' ');
	const sw = t - (mg.beats.swap ?? 1.5);
	const size = 92;
	const strike = easeOutExpo((sw + 0.05) / 0.2);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Typed text={mg.label ?? ''} f={f} accent={mg.alt} size={36} />
			<div style={{display: 'flex', alignItems: 'flex-end', gap: 26, marginTop: 14}}>
				<div style={{display: 'flex', position: 'relative', height: size * 1.12, overflow: 'hidden'}}>
					{Array.from(A).map((ch, k) => {
						const to = B[k];
						const p = sw > 0 ? easeOutCubic((sw - (A.length - k) * 0.03) / 0.55) : 0;
						const born = easeOutExpo((t - 0.12 - k * 0.025) / 0.3);
						return (
							<div key={k} style={{position: 'relative', width: ch === ',' ? size * 0.32 : size * 0.72, height: size * 1.12}}>
								{[ch, to].map((c, j) => (
									<div
										key={j}
										style={{
											position: 'absolute',
											left: 0,
											right: 0,
											textAlign: 'center',
											top: (j - p) * size * 1.12 + (1 - born) * size * 0.5,
											fontFamily: CLAIM_FAMILY,
											fontVariationSettings: axes(900, 100),
											fontSize: size,
											lineHeight: `${Math.round(size * 1.12)}px`,
											color: j === 1 ? mg.alt : '#fff',
											opacity: born,
											textShadow: `3px 3px 0 ${j === 1 ? INK : mg.accent}, 0 6px 22px rgba(0,0,0,0.6)`,
										}}
									>
										{c}
									</div>
								))}
							</div>
						);
					})}
				</div>
			</div>
			<div style={{display: 'flex', gap: 30, marginTop: 10, ...MONO, fontSize: 28, letterSpacing: '0.2em'}}>
				<span style={{color: sw > 0 ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.9)', textDecoration: strike > 0.5 ? 'line-through' : undefined}}>{mg.text?.note ?? ''}</span>
				{sw > 0.2 ? <span style={{color: mg.alt}}>{mg.text?.toNote ?? ''}</span> : null}
			</div>
		</BandBox>
	);
};

const Collapse: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const grow = easeOutCubic(t / 0.45);
	const c = t - (mg.beats.collapse ?? 0.8);
	const now = c > 0 ? 1 - easeOutExpo(c / 0.5) * 0.99 : 1;
	const H0 = 160;
	const bar = (h: number, color: string, label: string) => (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: H0 + 40}}>
			<div style={{width: 110, height: Math.max(2, h), background: color, boxShadow: `0 0 18px ${color}`}} />
			<div style={{...MONO, fontSize: 24, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.85)', marginTop: 8}}>{label}</div>
		</div>
	);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{display: 'flex', alignItems: 'center', gap: 40, height: 240}}>
				<div style={{display: 'flex', gap: 26, alignItems: 'flex-end'}}>
					{bar(H0 * grow, 'rgba(255,255,255,0.85)', mg.text?.before ?? 'BEFORE')}
					{bar(H0 * grow * now, mg.accent, mg.text?.after ?? 'NOW')}
				</div>
				<div>
					<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={36} />
					<div style={{height: 8}} />
					<Big text={mg.text?.big ?? ''} dt={c - 0.15} size={Number(mg.text?.size ?? 110)} accent={mg.accent} />
				</div>
			</div>
		</BandBox>
	);
};

const Shield: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const lock = t - (mg.beats.lock ?? 0.8);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, height: 240}}>
				<div style={{position: 'relative', width: 200, height: 220, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					{lock > 0 ? <Pop Icon={ShieldCheck} dt={lock} size={170} color={mg.accent} sw={1.8} /> : <Pop Icon={ShieldIcon} dt={t} size={170} color={mg.accent} sw={1.8} />}
					<Pop Icon={Lock} dt={lock - 0.1} size={56} color="#fff" sw={2.4} style={{position: 'absolute', right: 0, bottom: 14}} />
				</div>
				<div>
					<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={36} />
					<div style={{height: 10}} />
					<Big text={mg.text?.big ?? ''} dt={lock} size={60} accent={mg.accent} />
				</div>
			</div>
		</BandBox>
	);
};

const Radar: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const found = t - (mg.beats.find ?? 2.5);
	const ang = (t * 300) % 360;
	const R = 100;
	const blips = Array.from({length: 7}).map((_, k) => ({a: hash(k + 3) * 360, r: 30 + hash(k + 11) * 55, at: 0.25 + k * 0.24}));
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, height: 240}}>
				<div style={{position: 'relative', width: 230, height: 230, flex: 'none'}}>
					<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.9}}>
						<Pop Icon={RadarIcon} dt={t} size={230} color={mg.accent} sw={1.2} />
					</div>
					{/* sweep: a plain rotating wedge over the Lucide radar */}
					<div style={{position: 'absolute', left: 115 - R, top: 115 - R, width: 2 * R, height: 2 * R, borderRadius: '50%', transform: `rotate(${ang}deg)`,
						background: `conic-gradient(from 0deg, ${mg.accent}88, transparent 60deg, transparent)`, opacity: clamp(t / 0.3)}} />
					{blips.map((b, k) => {
						const on = t - b.at;
						if (on < 0) return null;
						const x = 115 + Math.cos((b.a * Math.PI) / 180) * b.r;
						const y = 115 + Math.sin((b.a * Math.PI) / 180) * b.r;
						const ok = found - k * 0.08 > 0;
						return (
							<div key={k} style={{position: 'absolute', left: x - 17, top: y - 17, background: '#0d0c14', borderRadius: 17, lineHeight: 0}}>
								{ok ? <Pop Icon={CircleCheck} dt={found - k * 0.08} size={34} color="#C8FF3A" sw={2.6} /> : <Pop Icon={BugIcon} dt={on} size={34} color={RED} sw={2.4} />}
							</div>
						);
					})}
				</div>
				<div>
					<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={36} />
					<div style={{height: 10}} />
					<Big text={found > 0 ? mg.text?.big2 ?? '' : mg.text?.big ?? ''} dt={found > 0 ? found : t - 0.2} size={Number(mg.text?.size ?? 60)} accent={found > 0 ? '#C8FF3A' : mg.accent} />
				</div>
			</div>
		</BandBox>
	);
};

const Count: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const hit = t - (mg.beats.hit ?? 1.2);
	const n = hit > 0 ? 100 : Math.max(1, Math.round(100 * easeOutCubic(clamp(t / Math.max(0.3, mg.beats.hit ?? 1.2)))));
	const arrow = easeOutExpo(hit / 0.3);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={36} />
				<div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, marginTop: 6}}>
					<div
						style={{
							fontFamily: CLAIM_FAMILY,
							fontVariationSettings: axes(900, 112),
							fontSize: 120,
							lineHeight: '132px',
							color: '#fff',
							textShadow: `4px 4px 0 ${mg.accent}, 0 6px 22px rgba(0,0,0,0.6)`,
							transform: `scale(${hit > 0 ? 1 + 0.12 * Math.exp(-hit * 8) : 1})`,
						}}
					>
						{n}×
					</div>
					<div style={{opacity: arrow, transform: `translateY(${((1 - arrow) * -40).toFixed(1)}px)`, lineHeight: 0, filter: `drop-shadow(0 0 10px ${mg.alt})`}}>
						<ArrowDown size={110} color={mg.alt} strokeWidth={3} />
					</div>
				</div>
				{hit > 0.1 && mg.sub ? <Typed text={mg.sub} f={f} start={((mg.beats.hit ?? 1.2) + 0.1) * fps} accent={mg.alt} size={30} color="rgba(255,255,255,0.85)" weight={520} /> : null}
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- full-frame cutaways
export const Cutaway: React.FC<{mg: MG; f: number; children: React.ReactNode}> = ({mg, f, children}) => {
	// wipe=false: the cutaway hard-cuts in and out (user: "more plain cuts")
	const inP = mg.wipe === false ? 1 : easeOutExpo(f / 7);
	const outP = mg.wipe === false ? 1 : easeOutExpo((mg.frames - f) / 7);
	const w = Math.min(inP, outP);
	return (
		<AbsoluteFill style={{clipPath: `inset(0 0 0 ${((1 - w) * 100).toFixed(2)}%)`}}>
			<AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 35%, #1b1530 0%, #0b0a12 60%, #050507 100%)'}} />
			{mg.bg === 'cells' ? (
				<AbsoluteFill
					style={{
						background: 'radial-gradient(90% 60% at 50% 45%, rgba(200,255,58,0.10) 0%, rgba(5,6,4,0) 70%), #050604',
						backgroundImage: 'radial-gradient(circle, rgba(200,255,58,0.16) 0 3px, transparent 3.5px), radial-gradient(circle, rgba(255,255,255,0.06) 0 2px, transparent 2.5px)',
						backgroundSize: '72px 72px, 41px 41px',
						backgroundPosition: `${(f * 0.4) % 72}px ${(f * 0.25) % 72}px, ${(-f * 0.3) % 41}px 0px`,
					}}
				/>
			) : mg.bg === 'ink' ? null : mg.bg === 'field' ? (
				<AbsoluteFill
					style={{
						backgroundImage: 'repeating-radial-gradient(circle at 30% 60%, rgba(46,230,255,0.08) 0 2px, transparent 2px 46px), repeating-radial-gradient(circle at 80% 20%, rgba(242,181,58,0.06) 0 2px, transparent 2px 64px)',
						transform: `scale(${(1.04 + f * 0.0006).toFixed(4)})`,
					}}
				/>
			) : (
				<AbsoluteFill
					style={{
						backgroundImage: 'linear-gradient(rgba(160,124,255,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(160,124,255,0.09) 1px, transparent 1px)',
						backgroundSize: '60px 60px',
						transform: `translateY(${(-f * 0.6) % 60}px)`,
					}}
				/>
			)}
			{/* continuous camera (user: "they should have continuous movement"): linear push, never eases to a stop */}
			<AbsoluteFill style={{transformOrigin: '510px 700px', transform: `translate(${(7 * Math.sin(f / 41)).toFixed(2)}px, ${(5 * Math.sin(f / 29 + 1.3)).toFixed(2)}px) scale(${(1.02 + 0.05 * f / Math.max(mg.frames, 1)).toFixed(5)})`}}>
				{children}
			</AbsoluteFill>
			<div style={{position: 'absolute', left: (1 - w) * 1080 - 4, top: 0, bottom: 0, width: 6, background: mg.accent, boxShadow: `0 0 24px ${mg.accent}`, opacity: w < 1 ? 1 : 0}} />
		</AbsoluteFill>
	);
};

const Flood: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const n = Math.floor(clamp(f / (mg.frames - 8)) * 46);
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={34} />
				<div style={{height: 12}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? ''} dt={f / fps - 0.15} size={84} accent={mg.alt} />
				</div>
			</div>
			{Array.from({length: n}).map((_, k) => {
				const born = (f - (k * (mg.frames - 8)) / 46) / fps;
				const x = 90 + hash(k * 7 + 1) * 600;
				const y = 520 + hash(k * 13 + 5) * 520;
				const r = (hash(k * 3 + 2) - 0.5) * 16;
				const s = settle(born / 0.3);
				return (
					<div
						key={k}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: 330,
							padding: '12px 16px',
							background: 'rgba(14,12,22,0.94)',
							border: `2px solid ${k % 5 === 0 ? RED : mg.accent}`,
							boxShadow: `0 10px 30px rgba(0,0,0,0.6), 0 0 14px ${k % 5 === 0 ? RED : mg.accent}55`,
							transform: `rotate(${r}deg) scale(${(0.6 + 0.4 * s).toFixed(3)})`,
							opacity: clamp(born / 0.06),
							...MONO,
						}}
					>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, color: k % 5 === 0 ? RED : mg.accent, letterSpacing: '0.16em', fontVariationSettings: "'wght' 760"}}>
							<FileWarning size={24} color={k % 5 === 0 ? RED : mg.accent} strokeWidth={2.2} />
							{mg.text?.card1 ?? 'AI ▸ REPORT'}
						</div>
						<div style={{fontSize: 22, color: '#fff', letterSpacing: '0.08em', marginTop: 4, fontVariationSettings: "'wght' 620"}}>{mg.text?.card2 ?? 'VULNERABILITY'}</div>
					</div>
				);
			})}
		</Cutaway>
	);
};

const CODE = [0.62, 0.44, 0.7, 0.3, 0.55, 0.82, 0.4, 0.66, 0.5, 0.74, 0.36, 0.6, 0.48, 0.7, 0.28, 0.58];
const Code: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const line = Math.floor(t * 2.2);
	const COLORS = ['#A07CFF', '#2EE6FF', '#F2B53A', '#fff', '#FF7A2F'];
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={34} />
				<div style={{height: 12}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? ''} dt={t - (mg.beats.big ?? 0.4)} size={84} accent={mg.alt} />
				</div>
			</div>
			<div style={{position: 'absolute', left: 90, top: 520, width: 900, height: 560, background: '#0d0c14', border: '2px solid rgba(255,255,255,0.12)', boxShadow: '0 20px 60px rgba(0,0,0,0.7)'}}>
				<div style={{height: 36, background: '#17151f', display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 14}}>
					{['#FF3D8B', '#F2B53A', '#C8FF3A'].map((c) => (
						<div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c}} />
					))}
					<div style={{...MONO, color: 'rgba(255,255,255,0.5)', fontSize: 18, marginLeft: 12}}>consensus/validate.go</div>
				</div>
				{CODE.map((w, k) => {
					const cur = k === line % CODE.length;
					return (
						<div key={k} style={{position: 'relative', height: 30, display: 'flex', alignItems: 'center', background: cur ? 'rgba(160,124,255,0.18)' : undefined}}>
							<div style={{...MONO, width: 54, textAlign: 'right', paddingRight: 14, color: 'rgba(255,255,255,0.3)', fontSize: 16}}>{k + 1}</div>
							<div style={{marginLeft: (k % 4) * 22, width: 640 * w, height: 12, borderRadius: 6, background: COLORS[(k * 3) % COLORS.length], opacity: cur ? 0.95 : 0.4}} />
							{cur ? (
								<div style={{position: 'absolute', left: 80 + 640 * w + (k % 4) * 22 + 10, lineHeight: 0, transform: `translateX(${(Math.sin(t * 6) * 4).toFixed(1)}px)`}}>
									<Eye size={34} color="#fff" strokeWidth={2.4} />
								</div>
							) : null}
						</div>
					);
				})}
			</div>
		</Cutaway>
	);
};

const Access: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const both = t - (mg.beats.both ?? 0.8);
	const CY = 800;
	const beam = (side: number, color: string, at: number) => {
		const p = easeOutCubic((both - at) / 0.4);
		if (p <= 0) return null;
		const x1 = 540 + side * 100;
		return (
			<g>
				<line x1={x1} y1={CY} x2={x1 + side * 200 * p} y2={CY} stroke={color} strokeWidth={8} style={{filter: `drop-shadow(0 0 10px ${color})`}} />
				{Array.from({length: 4}).map((_, k) => {
					const q = ((t * 1.6 + k / 4) % 1) * p;
					return <circle key={k} cx={x1 + side * 200 * q} cy={CY} r={7} fill="#fff" />;
				})}
			</g>
		);
	};
	const side = (cx: number, Icon: typeof Swords, color: string, label: string, at: number) =>
		both - at < 0 ? null : (
			<div style={{position: 'absolute', left: cx - 120, top: CY - 75, width: 240, textAlign: 'center'}}>
				<div style={{display: 'inline-block'}}>
					<Pop Icon={Icon} dt={both - at} size={150} color={color} sw={1.8} />
				</div>
				<div style={{...MONO, fontSize: 34, color: '#fff', letterSpacing: '0.14em', marginTop: 18, opacity: clamp((both - at) / 0.2)}}>{label}</div>
			</div>
		);
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={34} />
				<div style={{height: 12}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? ''} dt={t - (mg.beats.big ?? 0.2)} size={84} accent={mg.accent} />
				</div>
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{beam(-1, RED, 0)}
				{beam(1, '#2EE6FF', 0.25)}
			</svg>
			<div style={{position: 'absolute', left: 540 - 95, top: CY - 95}}>
				<Pop Icon={Cpu} dt={t} size={190} color={mg.accent} sw={1.5} />
			</div>
			<div style={{position: 'absolute', left: 540 - 40, top: CY + 110, width: 80, textAlign: 'center', ...MONO, fontSize: 40, color: '#fff', fontVariationSettings: "'wght' 800", opacity: clamp(t / 0.3)}}>AI</div>
			{side(230, Swords, RED, mg.text?.left ?? 'ATTACKERS', 0)}
			{side(850, ShieldCheck, '#2EE6FF', mg.text?.right ?? 'DEFENDERS', 0.25)}
		</Cutaway>
	);
};

/** full-frame: "just a year ago, the top prize, if you found a vulnerability" -- calendar rewinds, trophy lands on "top",
 *  a scanner sweeps code and finds a bug on "vulnerability" */
const TrophyCut: React.FC<{mg: MG; f: number; fps: number}> = ({mg, f, fps}) => {
	const t = f / fps;
	const top = t - (mg.beats.top ?? 0.9);
	const vul = t - (mg.beats.vuln ?? 2.0);
	const rew = clamp(t / Math.max(0.4, mg.beats.top ?? 0.9));
	const scanX = 150 + easeInOutCos(clamp(vul / 0.6)) * 640;
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={34} />
				<div style={{height: 12}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? ''} dt={top} size={84} accent={mg.alt} />
				</div>
			</div>
			{/* calendar, with a tick ring that rewinds a full turn before the trophy lands */}
			<div style={{position: 'absolute', left: 150, top: 560, width: 220, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - 0.6 * clamp(top / 0.3)}}>
				{Array.from({length: 12}).map((_, k) => (
					<div key={k} style={{position: 'absolute', width: 6, height: 22, background: k / 12 < 1 - rew ? 'rgba(255,255,255,0.18)' : mg.accent, borderRadius: 3,
						transform: `rotate(${k * 30}deg) translateY(-100px)`, boxShadow: k / 12 < 1 - rew ? undefined : `0 0 8px ${mg.accent}`}} />
				))}
				<div style={{transform: `rotate(${(-rew * 360).toFixed(1)}deg)`}}>
					<Pop Icon={CalendarClock} dt={t} size={120} color="#fff" sw={1.8} />
				</div>
			</div>
			{/* trophy + rays */}
			<div style={{position: 'absolute', left: 560, top: 520, width: 300, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				{top > 0
					? Array.from({length: 10}).map((_, k) => (
							<div key={k} style={{position: 'absolute', width: 8, height: 70 * easeOutExpo(top / 0.4), background: mg.alt, opacity: 0.7, borderRadius: 4,
								transform: `rotate(${k * 36 + t * 25}deg) translateY(-140px)`}} />
						))
					: null}
				<Pop Icon={Trophy} dt={top} size={210} color={mg.alt} sw={1.6} />
			</div>
			{/* code strip + scanner finding a bug */}
			{vul > -0.4 ? (
				<div style={{position: 'absolute', left: 120, top: 880, width: 840, height: 230, background: '#0d0c14', border: '2px solid rgba(255,255,255,0.12)', borderRadius: 14, opacity: clamp((vul + 0.4) / 0.2), overflow: 'hidden'}}>
					{[0.7, 0.45, 0.8, 0.55, 0.65].map((w, k) => (
						<div key={k} style={{position: 'absolute', left: 30 + (k % 3) * 24, top: 28 + k * 38, width: 560 * w, height: 12, borderRadius: 6, background: ['#A07CFF', '#2EE6FF', '#F2B53A', '#fff', '#FF7A2F'][k], opacity: 0.45}} />
					))}
					{vul > 0 ? <div style={{position: 'absolute', left: scanX - 120, top: 0, bottom: 0, width: 4, background: mg.accent, boxShadow: `0 0 18px ${mg.accent}`}} /> : null}
					<div style={{position: 'absolute', left: scanX - 190, top: 60}}>
						{vul > 0 ? <Pop Icon={ScanSearch} dt={vul} size={110} color={mg.accent} sw={1.8} /> : null}
					</div>
					<div style={{position: 'absolute', left: 690, top: 50}}>
						<Pop Icon={BugIcon} dt={vul - 0.55} size={120} color={RED} sw={2} />
					</div>
				</div>
			) : null}
			{mg.sub && vul > 0.1 ? (
				<div style={{position: 'absolute', top: 1135, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
					<Typed text={mg.sub} f={f} start={((mg.beats.vuln ?? 2) + 0.1) * fps} accent={RED} size={30} color="rgba(255,255,255,0.85)" weight={560} />
				</div>
			) : null}
		</Cutaway>
	);
};

export const MotionGraphic: React.FC<{mg: MG; fps: number}> = ({mg, fps}) => {
	const f = useCurrentFrame();
	const P = {mg, f, fps};
	switch (mg.type) {
		case 'trophy':
			return <TrophyCut {...P} />;
		case 'alert':
			return <Alert {...P} />;
		case 'bug':
			return <Bug {...P} />;
		case 'network':
			return <Network {...P} />;
		case 'odometer':
			return <Odometer {...P} />;
		case 'collapse':
			return <Collapse {...P} />;
		case 'shield':
			return <Shield {...P} />;
		case 'radar':
			return <Radar {...P} />;
		case 'count':
			return <Count {...P} />;
		case 'flood':
			return <Flood {...P} />;
		case 'code':
			return <Code {...P} />;
		case 'access':
			return <Access {...P} />;
		default:
			return <C03Graphic {...P} />;
	}
};

export const isCutaway = (t: MG['type']) => C03_CUTAWAYS.includes(t as C03Type) || C04_CUTAWAYS.includes(t as C04Type) || C05_CUTAWAYS.includes(t as C05Type) || C06_CUTAWAYS.includes(t as string) || C07_CUTAWAYS.includes(t as string) || C08_CUTAWAYS.includes(t as string) || t === 'flood' || t === 'code' || t === 'access' || t === 'trophy';

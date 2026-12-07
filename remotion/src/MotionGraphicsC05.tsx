// C05 ("Fibre: three terabits per second") motion graphics. Own visual language, distinct from C01 (dark tech cards),
// C03 (tactical map / paper / stamps) and C04 (lime evolution ladder over a cell field):
//   an ENGINEERING SCHEMATIC in Celestia violet: a data bus backdrop of flowing traces, pipes carrying packets,
//   layered stacks that come apart, node grids that re-execute, throughput bars. Everything is a mechanism in motion.
// Type rules (user feedback on C03): display type is WHITE; colour only on shapes, icons, bars; nothing under ~30 px.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Bot, Building2, Check, Cpu, Database, FileCode2, Globe, Receipt, Server, ShieldCheck, Vote, X, Zap} from 'lucide-react';
import {axes, clamp, CLAIM_FAMILY, easeInOutCos, easeOutCubic, easeOutExpo, hash, INK, settle} from './coldintro/util';
import {BandBox, Cutaway, MONO, Pop, RED, Typed, type MG} from './MotionGraphics';
import {C06Graphic} from './MotionGraphicsC06';

export type C05Type = 'pipe' | 'tbars' | 'stack' | 'gauge' | 'economy' | 'monolith' | 'reexec' | 'oneserver' | 'scale';
export const C05_CUTAWAYS: C05Type[] = ['pipe', 'stack', 'economy', 'reexec', 'scale'];

type P = {mg: MG; f: number; fps: number};
const VIO = '#A879FF';
const VIO_D = 'rgba(168,121,255,0.18)';
const DIM = 'rgba(255,255,255,0.28)';

const Label: React.FC<P & {top?: number}> = ({mg, f, top = 14}) => (
	<div style={{position: 'absolute', left: 34, top}}>
		<Typed text={mg.label ?? ''} f={f} accent={VIO} size={30} color="#fff" weight={700} />
	</div>
);

const Head: React.FC<P & {top?: number}> = ({mg, f, top = 270}) => (
	<div style={{position: 'absolute', top, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
		<Typed text={mg.label ?? ''} f={f} accent={VIO} size={36} />
	</div>
);

/** ink word(s) on a solid chip */
export const Chip: React.FC<{text: string; dt: number; bg?: string; size?: number; strike?: number}> = ({text, dt, bg = '#fff', size = 40, strike = 0}) =>
	dt < 0 ? null : (
		<div style={{position: 'relative', display: 'inline-block', padding: '2px 16px', background: bg, borderRadius: 8, transform: `translateY(${(3 * Math.sin(dt * 2.6)).toFixed(2)}px) scale(${(settle(dt / 0.35) * (1 + 0.02 * Math.sin(dt * 3.3) * clamp((dt - 0.35) / 0.3))).toFixed(4)})`, opacity: clamp(dt / 0.05)}}>
			<div style={{fontFamily: CLAIM_FAMILY, fontVariationSettings: axes(880, 110), fontSize: size, lineHeight: `${Math.round(size * 1.15)}px`, color: INK, whiteSpace: 'pre'}}>{text}</div>
			{strike > 0 ? <div style={{position: 'absolute', left: 8, top: '52%', height: 6, width: `calc(${(strike * 100).toFixed(1)}% - 16px)`, background: INK}} /> : null}
		</div>
	);

/** white display word in the claim face */
export const Word: React.FC<{text: string; size: number; color?: string; o?: number}> = ({text, size, color = '#fff', o = 1}) => (
	<div style={{fontFamily: CLAIM_FAMILY, fontVariationSettings: axes(860, 100), fontSize: size, lineHeight: `${Math.round(size * 1.1)}px`, color, whiteSpace: 'pre', opacity: o}}>{text}</div>
);

/** the schematic backdrop: a slow data bus of horizontal traces with packets riding them */
const Bus: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill style={{background: 'radial-gradient(110% 70% at 50% 40%, #17112b 0%, #0a0812 62%, #050507 100%)'}}>
		<AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(168,121,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(168,121,255,0.05) 1px, transparent 1px)', backgroundSize: '48px 48px'}} />
		{Array.from({length: 14}).map((_, k) => {
			const y = 120 + k * 128 + (k % 2) * 20;
			const sp = 2 + hash(k * 5 + 2) * 4;
			const x = ((f * sp + hash(k * 11) * 1080) % 1240) - 120;
			return (
				<React.Fragment key={k}>
					<div style={{position: 'absolute', left: 0, right: 0, top: y, height: 1, background: 'rgba(168,121,255,0.10)'}} />
					<div style={{position: 'absolute', left: x, top: y - 2, width: 60, height: 5, borderRadius: 3, background: 'linear-gradient(90deg, rgba(168,121,255,0), rgba(168,121,255,0.55))'}} />
				</React.Fragment>
			);
		})}
	</AbsoluteFill>
);

export const Sch: React.FC<{mg: MG; f: number; children: React.ReactNode}> = ({mg, f, children}) => (
	<Cutaway mg={{...mg, bg: 'ink'}} f={f}>
		<Bus f={f} />
		{children}
	</Cutaway>
);

// ---------------------------------------------------------------- "Fiber is a block space product ... three terabits per second" (cutaway)
// beats.fibre (product named), beats.tb ("terabits"); text.big = readout, text.unit = units line
const Pipe: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const fib = t - (mg.beats.fibre ?? 0.1);
	const tb = t - (mg.beats.tb ?? 2.4);
	const X0 = 150,
		X1 = 870,
		Y = 650,
		H = 150;
	const open = easeOutExpo(fib / 0.6);
	// packets: positions advance with the integrated speed (approximate: piecewise)
	const travel = 8 * f + Math.max(0, tb) * fps * 30; // packets speed up on "terabits"
	const n = 22;
	const val = tb > 0 ? 3 * easeOutCubic(tb / 0.7) : 0;
	return (
		<Sch mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{/* the pipe */}
			<div style={{position: 'absolute', left: X0, top: Y, width: (X1 - X0) * open, height: H, borderRadius: 24, border: `5px solid ${tb > 0 ? VIO : '#fff'}`, background: 'rgba(20,14,40,0.75)', overflow: 'hidden',
				boxShadow: tb > 0 ? `0 0 ${(30 + 12 * Math.sin(t * 9)).toFixed(1)}px ${VIO}` : '0 0 18px rgba(255,255,255,0.15)'}}>
				{Array.from({length: n}).map((_, k) => {
					const lane = k % 3;
					const x = ((travel * (0.9 + 0.1 * lane) + k * 61) % (X1 - X0 + 120)) - 90;
					return <div key={k} style={{position: 'absolute', left: x, top: 22 + lane * 38, width: tb > 0 ? 74 : 44, height: 24, borderRadius: 6, background: k % 4 === 0 ? '#fff' : VIO, opacity: 0.9}} />;
				})}
			</div>
			<div style={{position: 'absolute', left: X0 - 120, top: Y + 30}}>
				<Pop Icon={Database} dt={fib} size={90} color="#fff" sw={2} />
			</div>
			<div style={{position: 'absolute', left: X1 + 26, top: Y + 30}}>
				<Pop Icon={Globe} dt={fib - 0.3} size={90} color="#fff" sw={2} />
			</div>
			{/* readout */}
			<div style={{position: 'absolute', top: 870, left: 0, width: 1020, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 18, opacity: clamp(tb / 0.05)}}>
				<div style={{...MONO, fontSize: 150, fontVariationSettings: "'wght' 820", color: '#fff', textShadow: `5px 5px 0 ${VIO}`}}>{val.toFixed(1)}</div>
				<div style={{fontFamily: CLAIM_FAMILY, fontVariationSettings: axes(860, 100), fontSize: 92, color: '#fff'}}>{mg.text?.big ?? 'Tb/s'}</div>
			</div>
			<div style={{position: 'absolute', top: 1060, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				{tb > 0.3 ? <Typed text={mg.text?.unit ?? ''} f={f} start={((mg.beats.tb ?? 2.4) + 0.3) * fps} accent={VIO} size={32} /> : null}
			</div>
		</Sch>
	);
};

// ---------------------------------------------------------------- "the next competitive product ... gigabytes per second ... 100x leap" (band)
const TBars: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const nx = t - (b.next ?? 0.3);
	const gb = t - (b.gb ?? 2.8);
	const x = t - (b.x ?? 4.0);
	const W = 600;
	const L = 250;
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			{/* Fibre row */}
			<div style={{position: 'absolute', left: 0, top: 68}}><Word text={mg.text?.a ?? 'FIBRE'} size={40} /></div>
			<div style={{position: 'absolute', left: L, top: 70, width: W * easeOutExpo(t / 0.9), height: 46, borderRadius: 8, background: VIO, boxShadow: `0 0 16px ${VIO}`}} />
			<div style={{position: 'absolute', left: L + W + 14, top: 72, opacity: clamp((t - 0.6) / 0.2)}}><Word text="Tb/s" size={38} /></div>
			{/* next-best row */}
			<div style={{position: 'absolute', left: 0, top: 150, opacity: clamp(nx / 0.15)}}><Word text={mg.text?.b ?? 'NEXT BEST'} size={40} /></div>
			<div style={{position: 'absolute', left: L, top: 152, width: Math.max(8, (W / 100) * easeOutExpo(gb / 0.4)), height: 46, borderRadius: 4, background: '#fff', opacity: clamp(gb / 0.05)}} />
			<div style={{position: 'absolute', left: L + 30, top: 154, opacity: clamp(gb / 0.2)}}><Word text="GB/s" size={38} /></div>
			{/* the 100x bracket */}
			{x > 0 ? (
				<>
					<div style={{position: 'absolute', left: L + 160, top: 128, width: (W - 160) * easeOutExpo(x / 0.4), height: 4, background: '#fff'}} />
					<div style={{position: 'absolute', left: L + 330, top: 146}}>
						<Chip text="100x" dt={x - 0.1} bg="#fff" size={46} />
					</div>
				</>
			) : null}
		</BandBox>
	);
};

// ---------------------------------------------------------------- "made possible by ... modular ... does not do consensus ... only data availability" (cutaway)
// beats.mod, beats.cons, beats.data
const LAYERS: {name: string; Icon: typeof Cpu}[] = [
	{name: 'EXECUTION', Icon: Cpu},
	{name: 'CONSENSUS', Icon: Vote},
	{name: 'DATA', Icon: Database},
];
const Stack: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const mod = t - (b.mod ?? 3.0);
	const cons = t - (b.cons ?? 4.5);
	const data = t - (b.data ?? 6.0);
	const split = easeInOutCos(mod / 0.6);
	return (
		<Sch mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{LAYERS.map((L, k) => {
				const dt = t - 0.1 - k * 0.15;
				const y = 420 + k * (150 + 56 * split);
				const xoff = (k - 1) * 40 * split;
				const struck = (k === 1 && cons > 0) || (k === 0 && data > 0);
				const sp = k === 1 ? easeOutExpo(cons / 0.3) : easeOutExpo(data / 0.3);
				const lit = k === 2 && data > 0;
				return (
					<div key={k} style={{position: 'absolute', left: 150 + xoff, top: y, width: 700, height: 140, borderRadius: 18, opacity: clamp(dt / 0.08) * (struck ? 1 - 0.55 * sp : 1),
						border: `5px solid ${lit ? VIO : '#fff'}`, background: lit ? 'rgba(168,121,255,0.28)' : 'rgba(14,10,26,0.92)',
						boxShadow: lit ? `0 0 ${(28 + 10 * Math.sin(t * 7)).toFixed(1)}px ${VIO}` : undefined, display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px',
						transform: `scale(${(lit ? 1 + 0.06 * (1 - settle(data / 0.4)) : settle(dt / 0.35)).toFixed(3)})`}}>
						<L.Icon size={70} color={lit ? VIO : '#fff'} strokeWidth={2.2} />
						<Word text={L.name} size={54} />
						<div style={{marginLeft: 'auto', opacity: struck ? sp : 0, lineHeight: 0}}>
							<X size={84} color={RED} strokeWidth={3} />
						</div>
					</div>
				);
			})}
			{/* "MODULAR" seams + the Fibre tag on the data layer */}
			<div style={{position: 'absolute', top: 1060 + 112 * split - 112, left: 0, width: 1020, display: 'flex', justifyContent: 'center', gap: 20}}>
				<Chip text={mg.text?.d ?? 'PUBLICATION · AVAILABILITY'} dt={data - 0.3} bg={VIO} size={40} />
			</div>
		</Sch>
	);
};

// ---------------------------------------------------------------- "Celestia is the only organization ... 100x throughput" (band)
const Gauge: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const only = t - (mg.beats.only ?? 1.0);
	const x = t - (mg.beats.x ?? 3.0);
	const ang = -180 + 180 * (0.08 + 0.88 * easeOutCubic(x / 0.8) * (x > 0 ? 1 : 0)) + (x > 0 ? 1.5 * Math.sin(t * 30) * (1 - clamp(x / 1)) : 0);
	const CX = 120,
		CY = 190,
		R = 110;
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<svg width={260} height={240} style={{position: 'absolute', left: 0, top: 0}}>
				<path d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`} stroke={DIM} strokeWidth={16} fill="none" strokeLinecap="round" />
				<path d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`} stroke={VIO} strokeWidth={16} fill="none" strokeLinecap="round"
					strokeDasharray={`${(Math.PI * R * (ang + 180)) / 180} 999`} />
				<line x1={CX} y1={CY} x2={CX + Math.cos((ang * Math.PI) / 180) * (R - 22)} y2={CY + Math.sin((ang * Math.PI) / 180) * (R - 22)} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
				<circle cx={CX} cy={CY} r={12} fill="#fff" />
			</svg>
			<div style={{position: 'absolute', left: 60, top: 196, opacity: clamp(x / 0.1)}}>
				<div style={{...MONO, fontSize: 34, fontVariationSettings: "'wght' 800", color: '#fff'}}>100x</div>
			</div>
			{/* the field of organisations: one lit */}
			{Array.from({length: 5}).map((_, k) => {
				const me = k === 2;
				const dim = only > 0 && !me ? 0.3 : 1;
				return (
					<div key={k} style={{position: 'absolute', left: 300 + k * 128, top: 74, opacity: clamp((t - 0.2 - k * 0.08) / 0.1) * dim, lineHeight: 0,
						transform: `scale(${me && only > 0 ? 1.2 + 0.05 * Math.sin(t * 6) : 1})`, filter: me && only > 0 ? `drop-shadow(0 0 12px ${VIO})` : undefined}}>
						<Building2 size={84} color={me && only > 0 ? VIO : '#fff'} strokeWidth={2} />
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 498, top: 172, transform: 'translateX(-50%)'}}>
				<Chip text={mg.text?.big ?? 'CELESTIA'} dt={only - 0.15} bg={VIO} size={38} />
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- "agent economy ... transactions for every single page call or API call" (cutaway)
const Economy: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const agent = t - (b.agent ?? 1.0);
	const every = t - (b.every ?? 3.0);
	const page = t - (b.page ?? 4.5);
	const api = t - (b.api ?? 5.4);
	const ends = [
		{Icon: Globe, name: mg.text?.p ?? 'PAGE', y: 560, dt: page},
		{Icon: FileCode2, name: mg.text?.a ?? 'API', y: 800, dt: api},
	];
	const bots = [470, 680, 890];
	const flying = every > 0 ? 18 : agent > 0 ? 4 : 0;
	const rows = Math.floor(clamp(every / 2.4) * 10 + (agent > 0 ? 1 : 0));
	return (
		<Sch mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{bots.map((y, k) => (
				<div key={k} style={{position: 'absolute', left: 120, top: y - 50}}>
					<Pop Icon={Bot} dt={agent - k * 0.12} size={100} color={VIO} sw={2} />
				</div>
			))}
			{ends.map((e, k) => (
				<div key={k} style={{position: 'absolute', left: 740, top: e.y - 60, width: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: e.dt > 0 ? 1 : 0.35}}>
					<div style={{transform: `scale(${e.dt > 0 ? 1 + 0.15 * (1 - settle(e.dt / 0.4)) : 1})`, lineHeight: 0, filter: e.dt > 0 ? 'drop-shadow(0 0 12px #fff)' : undefined}}>
						<e.Icon size={96} color="#fff" strokeWidth={2} />
					</div>
					<Word text={e.name} size={40} />
				</div>
			))}
			{/* calls: dots fly bot -> endpoint; each arrival drops a receipt */}
			{Array.from({length: flying}).map((_, k) => {
				const period = 1.1;
				const ph = ((t + hash(k * 3) * period) % period) / period;
				const from = bots[k % 3];
				const to = ends[k % 2].y;
				const x = 240 + (720 - 240) * easeInOutCos(ph);
				const y = from + (to - from) * easeInOutCos(ph);
				return <div key={k} style={{position: 'absolute', left: x, top: y - 8, width: 16, height: 16, borderRadius: 8, background: k % 2 ? '#fff' : VIO, boxShadow: `0 0 10px ${VIO}`}} />;
			})}
			{/* the ledger: one row per call */}
			<div style={{position: 'absolute', left: 300, top: 950, width: 420, height: 170, borderRadius: 16, border: '4px solid #fff', background: 'rgba(14,10,26,0.92)', overflow: 'hidden', opacity: clamp(agent / 0.2)}}>
				{Array.from({length: rows}).map((_, k) => (
					<div key={k} style={{position: 'absolute', left: 70, right: 20, top: 150 - (rows - k) * 14, height: 8, borderRadius: 4, background: k % 3 === 0 ? VIO : 'rgba(255,255,255,0.7)'}} />
				))}
				<div style={{position: 'absolute', left: 14, top: 14, lineHeight: 0}}><Receipt size={46} color="#fff" strokeWidth={2} /></div>
			</div>
			<div style={{position: 'absolute', top: 1150, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.tx ?? '1 CALL = 1 TX'} dt={every} bg={VIO} size={38} />
			</div>
		</Sch>
	);
};

// ---------------------------------------------------------------- "it has to be modular" (band): the monolith splits into modules
const Monolith: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const m = t - (mg.beats.mod ?? 0.6);
	const sp = easeInOutCos(m / 0.6);
	const icons = [Cpu, Vote, Database];
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			{icons.map((Icon, k) => {
				const w = 190;
				const x = 40 + k * w + k * 60 * sp;
				return (
					<div key={k} style={{position: 'absolute', left: x, top: 70, width: w, height: 130, background: sp > 0.5 ? (k === 2 ? 'rgba(168,121,255,0.3)' : 'rgba(14,10,26,0.9)') : 'rgba(255,255,255,0.12)',
						border: `4px solid ${sp > 0.5 ? (k === 2 ? VIO : '#fff') : 'rgba(255,255,255,0.6)'}`,
						borderRadius: sp > 0.2 ? 16 : k === 0 ? '16px 0 0 16px' : k === 2 ? '0 16px 16px 0' : 0,
						display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Icon size={64} color={k === 2 && sp > 0.5 ? VIO : '#fff'} strokeWidth={2.2} />
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 760, top: 90}}>
				<Chip text={mg.text?.big ?? 'MODULAR'} dt={m - 0.4} bg={VIO} size={44} />
			</div>
			<div style={{position: 'absolute', left: 760, top: 90, opacity: 1 - clamp((m - 0.3) / 0.1)}}>
				<Chip text={mg.text?.old ?? 'MONOLITH'} dt={t - 0.2} bg="#fff" size={44} strike={clamp(m / 0.25)} />
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- "every consensus node has to process every transaction ... a hundred times" (cutaway)
const ReExec: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const node = t - (b.node ?? 1.0);
	const tx = t - (b.tx ?? 2.0);
	const lim = t - (b.lim ?? 4.0);
	const hun = t - (b.hun ?? 6.0);
	const val = t - (b.val ?? 8.0);
	const C = 10,
		S = 58,
		X0 = 510 - (C * S) / 2,
		Y0 = 470;
	// execution wave: radiates from the top-centre source when the transaction lands
	const wave = tx > 0 ? tx * 260 : -1;
	let done = 0;
	const cells = Array.from({length: C * C}).map((_, k) => {
		const cx = X0 + (k % C) * S + S / 2;
		const cy = Y0 + Math.floor(k / C) * S + S / 2;
		const d = Math.hypot(cx - 510, cy - Y0 + 60);
		const on = wave > d;
		if (on) done++;
		const fresh = on ? 1 - clamp((wave - d) / 160) : 0;
		return {cx, cy, on, fresh, k};
	});
	const thr = lim > 0 ? 1 - 0.85 * easeOutExpo(lim / 0.8) : 1;
	return (
		<Sch mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{/* the transaction */}
			<div style={{position: 'absolute', left: 510 - 34, top: Y0 - 120 + (tx > 0 ? 0 : -30 * (1 - clamp(node / 0.4))), width: 68, height: 68, transform: 'rotate(45deg)', borderRadius: 10, background: VIO,
				boxShadow: `0 0 ${(22 + 10 * Math.sin(t * 8)).toFixed(1)}px ${VIO}`, opacity: clamp((node + 0.2) / 0.2)}} />
			{cells.map((c) => (
				<div key={c.k} style={{position: 'absolute', left: c.cx - 21, top: c.cy - 21, width: 42, height: 42, borderRadius: 8, opacity: clamp((node - (c.k % 10) * 0.02) / 0.15),
					border: `3px solid ${c.on ? VIO : 'rgba(255,255,255,0.55)'}`, background: c.on ? `rgba(168,121,255,${(0.25 + 0.6 * c.fresh).toFixed(2)})` : 'rgba(14,10,26,0.9)',
					transform: `scale(${(1 + 0.25 * c.fresh).toFixed(3)})`}} />
			))}
			{/* execution counter */}
			<div style={{position: 'absolute', top: 1080, left: 0, width: 1020, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 16, opacity: clamp(tx / 0.1)}}>
				<Cpu size={52} color={VIO} strokeWidth={2.2} />
				<div style={{...MONO, fontSize: 64, fontVariationSettings: "'wght' 820", color: '#fff'}}>{`x${done}`}</div>
			</div>
			{/* throughput squeezed */}
			<div style={{position: 'absolute', left: 870, top: Y0, width: 60, height: C * S, borderRadius: 12, border: '3px solid rgba(255,255,255,0.6)', opacity: clamp(lim / 0.1)}}>
				<div style={{position: 'absolute', left: 6, right: 6, bottom: 6, height: (C * S - 12) * thr, borderRadius: 8, background: thr < 0.5 ? RED : '#fff'}} />
			</div>
			<div style={{position: 'absolute', left: 836, top: Y0 + C * S + 14, opacity: clamp(lim / 0.1)}}>
				<Zap size={56} color={thr < 0.5 ? RED : '#fff'} strokeWidth={2.2} style={{marginLeft: 36}} />
			</div>
			<div style={{position: 'absolute', top: 1170, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.v ?? '100 VALIDATORS = 100 RUNS'} dt={hun} bg="#fff" size={38} />
			</div>
		</Sch>
	);
};

// ---------------------------------------------------------------- "one decoupled execution environment ... one server that's verifiable" (band)
const OneServer: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const one = t - (mg.beats.one ?? 0.4);
	const ver = t - (mg.beats.ver ?? 3.0);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: 30, top: 60}}>
				<Pop Icon={Server} dt={one} size={130} color={VIO} sw={2} />
			</div>
			{/* proof travelling out to verifiers */}
			{ver > 0
				? Array.from({length: 4}).map((_, k) => {
						const p = easeOutExpo((ver - k * 0.12) / 0.5);
						return (
							<div key={k} style={{position: 'absolute', left: 190 + 120 * p + k * 110 * p, top: 108, opacity: clamp((ver - k * 0.12) / 0.05), lineHeight: 0}}>
								<ShieldCheck size={62} color="#fff" strokeWidth={2.2} />
							</div>
						);
					})
				: null}
			<div style={{position: 'absolute', left: 200, top: 118, width: 560 * easeOutExpo(one / 0.6) * (ver > 0 ? 0 : 1), height: 6, background: 'rgba(255,255,255,0.35)'}} />
			<div style={{position: 'absolute', left: 740, top: 92}}>
				<Chip text={mg.text?.big ?? 'VERIFIABLE'} dt={ver - 0.4} bg={VIO} size={42} />
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- "one server ... more scalable than ... a hundred different servers" (cutaway)
const Scale: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const one = t - (b.one ?? 0.2);
	const sc = t - (b.scal ?? 2.0);
	const hun = t - (b.hun ?? 4.5);
	const lane = (y: number, fast: boolean, dt: number) => {
		const n = fast ? 14 : 3;
		return Array.from({length: n}).map((_, k) => {
			const per = fast ? 0.9 : 4.5;
			const ph = ((t + (k * per) / n) % per) / per;
			return <div key={k} style={{position: 'absolute', left: 90 + ph * 520, top: y - 9, width: 18, height: 18, transform: 'rotate(45deg)', background: VIO, opacity: clamp(dt / 0.2)}} />;
		});
	};
	return (
		<Sch mg={mg} f={f}>
			{/* top: one server */}
			<div style={{position: 'absolute', left: 90, top: 330, opacity: clamp(one / 0.1)}}><Word text={mg.text?.a ?? '1 SERVER'} size={56} /></div>
			<div style={{position: 'absolute', left: 90, top: 470, width: 520, height: 4, background: 'rgba(255,255,255,0.25)'}} />
			{lane(472, true, one)}
			<div style={{position: 'absolute', left: 640, top: 410}}>
				<Pop Icon={Server} dt={one} size={120} color={VIO} sw={2} />
			</div>
			<div style={{position: 'absolute', left: 90, top: 566, height: 46, width: 780 * easeOutExpo(sc / 0.6), borderRadius: 8, background: VIO, boxShadow: `0 0 16px ${VIO}`}} />
			{/* bottom: a hundred servers */}
			<div style={{position: 'absolute', left: 90, top: 700, opacity: clamp(hun / 0.1)}}><Word text={mg.text?.b ?? '100 SERVERS'} size={56} /></div>
			<div style={{position: 'absolute', left: 90, top: 840, width: 520, height: 4, background: 'rgba(255,255,255,0.25)', opacity: clamp(hun / 0.1)}} />
			{hun > 0 ? lane(842, false, hun) : null}
			{Array.from({length: 100}).map((_, k) => {
				const dt = hun - (k % 10) * 0.02 - Math.floor(k / 10) * 0.02;
				return <div key={k} style={{position: 'absolute', left: 640 + (k % 10) * 26, top: 770 + Math.floor(k / 10) * 15, width: 20, height: 11, borderRadius: 3, background: '#fff', opacity: clamp(dt / 0.1) * (0.6 + 0.4 * Math.sin(t * 9 + k))}} />;
			})}
			<div style={{position: 'absolute', left: 90, top: 946, height: 46, width: 780 * 0.08 * easeOutExpo((hun - 0.3) / 0.5), borderRadius: 8, background: '#fff', opacity: clamp((hun - 0.3) / 0.05)}} />
			{[{y: 520, o: clamp((sc + 0.4) / 0.2)}, {y: 900, o: clamp((hun - 0.2) / 0.2)}].map((l, k) => (
				<div key={k} style={{position: 'absolute', left: 90, top: l.y, opacity: l.o, display: 'flex', alignItems: 'center', gap: 12}}>
					<Zap size={32} color="#fff" strokeWidth={2.2} />
					<div style={{...MONO, fontSize: 30, fontVariationSettings: "'wght' 760", color: '#fff', letterSpacing: '0.12em'}}>THROUGHPUT</div>
				</div>
			))}
			{one > 0 && sc > 0 ? (
				<div style={{position: 'absolute', left: 890, top: 560, lineHeight: 0}}>
					<Pop Icon={Check} dt={sc - 0.4} size={50} color="#fff" sw={3} />
				</div>
			) : null}
		</Sch>
	);
};

export const C05Graphic: React.FC<P> = (props) => {
	switch (props.mg.type as C05Type) {
		case 'pipe':
			return <Pipe {...props} />;
		case 'tbars':
			return <TBars {...props} />;
		case 'stack':
			return <Stack {...props} />;
		case 'gauge':
			return <Gauge {...props} />;
		case 'economy':
			return <Economy {...props} />;
		case 'monolith':
			return <Monolith {...props} />;
		case 'reexec':
			return <ReExec {...props} />;
		case 'oneserver':
			return <OneServer {...props} />;
		case 'scale':
			return <Scale {...props} />;
		default:
			return <C06Graphic {...props} />;
	}
};

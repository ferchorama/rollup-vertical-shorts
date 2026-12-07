// C03 ("who holds the keys") motion graphics. Own visual language, distinct from C01's dark tech cards:
//   act I  THE FRONT LINE -> tactical war map (cutaway, contour field)
//   act II THE GATE       -> lab gate band, paper access-request form + rubber stamp (cutaway)
//   act III THE KEYS      -> kinetic type (cutaway), allow-list portcullis band, key-holder plates (cutaway), ballot stamp band
// Every pictogram is a Lucide icon; only the motion is drawn here. Beats are word onsets (seconds from the graphic start).
import React from 'react';
import {ArrowRight, Ban, ChevronsLeft, Crown, CircleHelp, Cpu, FileText, Hand, Hourglass, KeyRound, Lock, LockOpen, ScanSearch, ShieldCheck, Swords, User, UserCheck, UserX, Vote} from 'lucide-react';
import {axes, clamp, CLAIM_FAMILY, easeInOutCos, easeOutExpo, hash, INK, settle} from './coldintro/util';
import {BandBox, Big, Cutaway, MONO, Pop, RED, Typed, type MG} from './MotionGraphics';
import {C04Graphic} from './MotionGraphicsC04';

export type C03Type = 'powertree' | 'warmap' | 'gate' | 'dossier' | 'ablit' | 'kinetic' | 'allow' | 'keys' | 'ballot' | 'ask';
export const C03_CUTAWAYS: C03Type[] = ['warmap', 'dossier', 'kinetic', 'keys', 'powertree'];

type P = {mg: MG; f: number; fps: number};
const CYAN = '#2EE6FF';
const GOLD = '#F2B53A';
const PAPER_INK = '#16141d';
const STAMP_RED = '#D7263D';

/** decaying shake after an impact at dt = 0 */
const shake = (dt: number, amp = 10) => (dt < 0 ? 0 : Math.sin(dt * 95) * amp * Math.exp(-dt * 11));

/** rubber stamp: slams down from 2.4x, slight rotation, thick border */
const Stamp: React.FC<{text: string; dt: number; size: number; color: string; rot?: number; style?: React.CSSProperties}> = ({text, dt, size, color, rot = -9, style}) => {
	if (dt < 0) return null;
	const k = 1 + 1.4 * (1 - easeOutExpo(dt / 0.16));
	return (
		<div
			style={{
				display: 'inline-block',
				transform: `rotate(${rot}deg) scale(${k.toFixed(3)})`,
				opacity: clamp(dt / 0.04) * 0.94,
				border: `${Math.round(size * 0.09)}px solid ${color}`,
				borderRadius: Math.round(size * 0.14),
				padding: `${Math.round(size * 0.1)}px ${Math.round(size * 0.3)}px`,
				color,
				fontFamily: CLAIM_FAMILY,
				fontVariationSettings: axes(900, 112),
				fontSize: size,
				lineHeight: 1,
				letterSpacing: '0.05em',
				whiteSpace: 'pre',
				...style,
			}}
		>
			{text}
		</div>
	);
};

/** monospace typing without the glow (for paper) */
const InkTyped: React.FC<{text: string; f: number; start: number; size: number; color?: string; cps?: number}> = ({text, f, start, size, color = PAPER_INK, cps = 1.2}) => {
	if (f < start) return null;
	const n = Math.floor((f - start) * cps);
	return (
		<div style={{...MONO, fontSize: size, fontVariationSettings: "'wght' 780", letterSpacing: '0.06em', color}}>
			{text.slice(0, n)}
			{n < text.length && Math.floor(f / 3) % 2 === 0 ? '▍' : ''}
		</div>
	);
};

const Header: React.FC<P & {big?: string; bigBeat?: number; size?: number}> = ({mg, f, fps, big, bigBeat = 0.2, size = 70}) => (
	<div style={{position: 'absolute', top: 250, left: 0, width: 1020, textAlign: 'center'}}>
		<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={32} />
		<div style={{height: 10}} />
		{big ? (
			<div style={{display: 'flex', justifyContent: 'center'}}>
				<Big text={big} dt={f / fps - bigBeat} size={size} accent={mg.alt} />
			</div>
		) : null}
	</div>
);

// ---------------------------------------------------------------- act I: war map (host's "Western Front ... trenches ... hands over their head")
const WarMap: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const front = b.front ?? 0.5,
		trench = b.trench ?? 3.3,
		hands = b.hands ?? 4.0;
	const MX = 90,
		MY = 470,
		MW = 840,
		MH = 660;
	const adv = easeInOutCos(t / (front + 0.9)); // attackers sweep in until just after "Western Front"
	const creep = clamp((t - front - 0.9) / 5) * 70; // ...and keep creeping
	const fx = MW - 30 - adv * MW * 0.5 - creep;
	const N = 14;
	const pts = Array.from({length: N + 1}, (_, k) => [fx + (hash(k * 5 + 3) - 0.5) * 80 + Math.sin(t * 3 + k) * 4, (k * MH) / N]);
	const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
	const TX = 330;
	const zig = Array.from({length: 13}, (_, k) => `${k ? 'L' : 'M'}${TX + (k % 2 ? 20 : -20)} ${(k * MH) / 12}`).join(' ');
	const dig = clamp((t - trench) / 0.6);
	return (
		<Cutaway mg={mg} f={f}>
			<Header mg={mg} f={f} fps={fps} big={mg.text?.big} bigBeat={front} size={64} />
			<div style={{position: 'absolute', left: MX, top: MY, width: MW, height: MH, borderRadius: 18, overflow: 'hidden', background: 'rgba(4,10,12,0.6)', border: '2px solid rgba(255,255,255,0.14)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
				<svg width={MW} height={MH} style={{position: 'absolute', inset: 0}}>
					<path d={`${line} L ${MW + 10} ${MH} L ${MW + 10} 0 Z`} fill={RED} fillOpacity={0.2} />
					<path d={line} stroke={RED} strokeWidth={5} fill="none" style={{filter: `drop-shadow(0 0 8px ${RED})`}} />
					<path d={zig} stroke={CYAN} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dig} style={{filter: `drop-shadow(0 0 8px ${CYAN})`}} />
				</svg>
				{[0.16, 0.39, 0.62, 0.85].map((y, k) => (
					<div key={k} style={{position: 'absolute', left: fx + 46 - Math.abs(Math.sin(t * 4 + k)) * 14, top: y * MH - 34, opacity: clamp(t / 0.2) * 0.95, lineHeight: 0, filter: `drop-shadow(0 0 8px ${RED})`}}>
						<ChevronsLeft size={68} color={RED} strokeWidth={2.6} />
					</div>
				))}
				<div style={{position: 'absolute', right: 26, top: 22, ...MONO, fontSize: 30, letterSpacing: '0.16em', color: RED, fontVariationSettings: "'wght' 800", opacity: clamp(t / 0.25)}}>
					{mg.text?.atk ?? 'ATTACKERS'}
				</div>
				<div style={{position: 'absolute', left: 26, top: 22, ...MONO, fontSize: 30, letterSpacing: '0.16em', color: CYAN, fontVariationSettings: "'wght' 800", opacity: dig}}>
					{mg.text?.def ?? 'DEFENDERS'}
				</div>
				{[0.2, 0.42, 0.64, 0.86].map((y, k) => (
					<Pop
						key={k}
						Icon={Hand}
						dt={t - hands - k * 0.07}
						size={62}
						color={CYAN}
						sw={2.2}
						style={{position: 'absolute', left: TX - 112, top: y * MH - 31, rotate: `${(Math.sin(t * 26 + k * 2) * 7).toFixed(1)}deg`}}
					/>
				))}
			</div>
		</Cutaway>
	);
};

// ---------------------------------------------------------------- act II: the labs' gate (band)
const Gate: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const lim = t - (b.lim ?? 1.6);
	const def = t - (b.def ?? 4.6);
	const chip = (text: string, dt: number) =>
		dt < 0 ? null : (
			<div style={{transform: `translateY(${((1 - easeOutExpo(dt / 0.3)) * 16).toFixed(1)}px)`, opacity: clamp(dt / 0.06),
				...MONO, fontSize: 34, fontVariationSettings: "'wght' 800", letterSpacing: '0.08em', color: '#fff', padding: '6px 16px', border: `3px solid ${mg.accent}`, borderRadius: 10}}>
				{text}
			</div>
		);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{position: 'absolute', left: 34, top: 14}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={30} color="#fff" weight={700} />
			</div>
			<div style={{position: 'absolute', left: 34, top: 62, display: 'flex', gap: 16}}>
				{chip(mg.text?.a ?? 'ANTHROPIC', t - (b.a ?? 0.05))}
				{chip(mg.text?.b ?? 'OPENAI', t - (b.b ?? 0.6))}
			</div>
			<div style={{position: 'absolute', left: 34, top: 146, display: 'flex', alignItems: 'center', gap: 12}}>
				<Pop Icon={Lock} dt={lim} size={50} color={GOLD} sw={2.4} />
				<div style={{...MONO, fontSize: 30, fontVariationSettings: "'wght' 760", letterSpacing: '0.06em', color: '#fff', opacity: clamp(lim / 0.15)}}>{mg.text?.models ?? 'TOP-TIER CYBER MODELS'}</div>
				<div style={{width: 18}} />
				<Pop Icon={ArrowRight} dt={def} size={42} color="#fff" sw={2.6} />
				<Pop Icon={ShieldCheck} dt={def} size={50} color={CYAN} sw={2.4} />
				{def < 0 ? null : (
					<div style={{...MONO, fontSize: 30, fontVariationSettings: "'wght' 850", letterSpacing: '0.06em', color: INK, background: CYAN, padding: '2px 12px', borderRadius: 6,
						transform: `scale(${settle(def / 0.35).toFixed(3)})`}}>{mg.text?.yes ?? 'DEFENDERS'}</div>
				)}
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- act II: the Mythos access-request form (cutaway, paper + stamp)
const Dossier: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const got = t - (b.got ?? 4);
	const fr = (s: number | undefined, d: number) => (s ?? d) * fps;
	const field = (label: string, value: string, start: number, top: number) => (
		<div style={{position: 'absolute', left: 44, right: 44, top}}>
			<div style={{...MONO, fontSize: 19, letterSpacing: '0.22em', color: '#7a7264', fontVariationSettings: "'wght' 700"}}>{label}</div>
			<div style={{height: 50, borderBottom: '2px dashed rgba(22,20,29,0.3)', paddingTop: 4}}>
				<InkTyped text={value} f={f} start={start} size={36} />
			</div>
		</div>
	);
	const enter = easeOutExpo(f / 10);
	return (
		<Cutaway mg={mg} f={f}>
			<Header mg={mg} f={f} fps={fps} big={mg.text?.big} bigBeat={b.apply ?? 1.8} size={66} />
			<div
				style={{
					position: 'absolute',
					left: 160,
					top: 470,
					width: 700,
					height: 660,
					background: 'linear-gradient(180deg, #F1ECE1 0%, #E6DFD0 100%)',
					borderRadius: 6,
					boxShadow: '0 30px 80px rgba(0,0,0,0.7), inset 0 0 60px rgba(120,100,70,0.18)',
					transform: `translate(${shake(got, 9).toFixed(1)}px, ${((1 - enter) * 140).toFixed(1)}px) rotate(-1.4deg)`,
					opacity: clamp(f / 4),
				}}
			>
				<div style={{position: 'absolute', left: 44, right: 44, top: 38, display: 'flex', alignItems: 'center', gap: 16}}>
					<FileText size={46} color={PAPER_INK} strokeWidth={2.2} />
					<div style={{...MONO, fontSize: 38, letterSpacing: '0.12em', color: PAPER_INK, fontVariationSettings: "'wght' 850"}}>{mg.text?.title ?? 'ACCESS REQUEST'}</div>
				</div>
				<div style={{position: 'absolute', left: 44, right: 44, top: 104, height: 4, background: PAPER_INK}} />
				{field('MODEL', mg.text?.model ?? 'MYTHOS', fr(b.mythos, 0.6), 140)}
				{field('APPLICANT', mg.text?.who ?? 'CELESTIA LABS', fr(b.celestia, 3), 260)}
				{field('USE', mg.text?.use ?? 'SCAN FOR VULNERABILITIES', fr(b.scan, 5.6), 380)}
				<div style={{position: 'absolute', left: 44, top: 530, display: 'flex', alignItems: 'center', gap: 12, opacity: got < 0 ? 1 : 0.35}}>
					<Hourglass size={34} color="#7a7264" strokeWidth={2.2} />
					<div style={{...MONO, fontSize: 24, letterSpacing: '0.2em', color: '#7a7264', fontVariationSettings: "'wght' 700"}}>STATUS: PENDING</div>
				</div>
				<div style={{position: 'absolute', right: 30, top: 470}}>
					<Stamp text={mg.text?.stamp ?? 'APPROVED'} dt={got} size={76} color={STAMP_RED} rot={-11} />
				</div>
			</div>
		</Cutaway>
	);
};

// ---------------------------------------------------------------- act II -> III: open source, abliterated (band)
const Ablit: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const ab = t - (b.ablit ?? 1.8);
	const out = (Icon: typeof Swords, text: string, color: string, at: number) => {
		const dt = t - at;
		return dt < 0 ? null : (
			<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '4px 14px', border: `3px solid ${color}`, borderRadius: 10, opacity: clamp(dt / 0.06),
				transform: `scale(${settle(dt / 0.35).toFixed(3)})`}}>
				<Icon size={36} color={color} strokeWidth={2.4} />
				<div style={{...MONO, fontSize: 30, fontVariationSettings: "'wght' 800", letterSpacing: '0.06em', color: '#fff'}}>{text}</div>
			</div>
		);
	};
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{position: 'absolute', left: 34, top: 14}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={30} color="#fff" weight={700} />
			</div>
			<div style={{position: 'absolute', left: 34, top: 58, display: 'flex', alignItems: 'center', gap: 18, transform: `translateX(${shake(ab, 12).toFixed(1)}px)`}}>
				<Pop Icon={Cpu} dt={t} size={70} color={CYAN} sw={1.8} />
				{ab < 0 ? (
					<Pop Icon={Lock} dt={t - 0.2} size={58} color={GOLD} sw={2.2} />
				) : (
					<>
						<div style={{position: 'relative', lineHeight: 0}}>
							<Pop Icon={LockOpen} dt={ab} size={58} color={RED} sw={2.4} />
							{Array.from({length: 9}).map((_, k) => {
								const a = hash(k * 11 + 2) * Math.PI * 2;
								const d = easeOutExpo(ab / 0.5) * (50 + hash(k * 3) * 70);
								return <div key={k} style={{position: 'absolute', left: 26 + Math.cos(a) * d, top: 26 + Math.sin(a) * d, width: 12, height: 5, background: GOLD, opacity: 1 - clamp(ab / 0.6), rotate: `${(a * 57).toFixed(0)}deg`}} />;
							})}
						</div>
						<Big text={mg.text?.big ?? 'ABLITERATED'} dt={ab} size={66} accent={RED} />
					</>
				)}
			</div>
			<div style={{position: 'absolute', left: 34, top: 160, display: 'flex', gap: 18}}>
				{out(Swords, mg.text?.out1 ?? 'CYBER ATTACKS', RED, b.attack ?? 6.8)}
				{out(ScanSearch, mg.text?.out2 ?? 'VULN SCANS', CYAN, b.scan ?? 8.1)}
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- act III: kinetic question (cutaway, words land on their onsets)
// text.lN = one phrase per word onset (beats.bN); *word* = highlight bar (accent; the last phrase's bar is red).
// Only the current phrase is on screen, centred; the previous one leaves upward. It replaces the captions (over: true).
const Phrase: React.FC<{text: string; dt: number; out: number; bar: string}> = ({text, dt, out, bar}) => {
	if (dt < 0 || out >= 1) return null;
	const p = easeOutExpo(dt / 0.25);
	const SIZE = 104;
	return (
		<div style={{position: 'absolute', left: 80, width: 860, top: 640, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center',
			opacity: clamp(dt / 0.04) * (1 - out), transform: `translateY(${((1 - p) * 40 - out * 90).toFixed(1)}px)`}}>
			<div style={{textAlign: 'center', fontFamily: CLAIM_FAMILY, fontVariationSettings: axes(300 + 600 * p, 100), fontSize: SIZE, lineHeight: `${Math.round(SIZE * 1.12)}px`, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,0.6)'}}>
				{text.split(' ').map((w, i) => {
					const hot = w.startsWith('*');
					const word = w.replace(/\*/g, '');
					return (
						<React.Fragment key={i}>
							{i ? ' ' : null}
							<span style={hot ? {background: bar, color: INK, padding: '0 14px', borderRadius: 8, textShadow: 'none', boxDecorationBreak: 'clone'} : undefined}>{word}</span>
						</React.Fragment>
					);
				})}
			</div>
		</div>
	);
};

const Kinetic: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const lines = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({text: mg.text?.[`l${k}`], at: mg.beats[`b${k}`]})).filter((l) => l.text && l.at !== undefined) as {text: string; at: number}[];
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 300, left: 0, width: 1020, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={32} />
			</div>
			{lines.map((l, k) => {
				const next = lines[k + 1]?.at;
				const out = next === undefined ? 0 : clamp((t - next) / 0.12);
				return <Phrase key={k} text={l.text} dt={t - l.at} out={out} bar={k === lines.length - 1 ? RED : mg.accent} />;
			})}
		</Cutaway>
	);
};

// ---------------------------------------------------------------- act III: "who should have the power to say who gets to use these models and who doesn't" (cutaway, decision tree)
const PowerTree: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const pw = t - (b.power ?? 0.55);
	const say = t - (b.say ?? 1.1);
	const gets = t - (b.gets ?? 1.5);
	const no = t - (b.doesnt ?? 2.9);
	// no title: the captions carry the words, the tree carries the idea (a title here just repeated the captions)
	const TOP = {x: 510, y: 470},
		MID = {x: 510, y: 720},
		L = {x: 270, y: 960},
		R = {x: 750, y: 960};
	const draw = (dt: number) => clamp(dt / 0.35);
	const keyY = TOP.y - 200 + 200 * easeOutExpo(pw / 0.45);
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 260, left: 0, width: 1020, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={32} />
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<line x1={TOP.x} y1={TOP.y + 75} x2={MID.x} y2={TOP.y + 75 + (MID.y - 60 - TOP.y - 75) * draw(say)} stroke={GOLD} strokeWidth={6} />
				<path d={`M ${MID.x} ${MID.y + 60} L ${MID.x} ${MID.y + 100} L ${L.x} ${MID.y + 100} L ${L.x} ${L.y - 70}`} stroke={CYAN} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(gets)} />
				<path d={`M ${MID.x} ${MID.y + 60} L ${MID.x} ${MID.y + 100} L ${R.x} ${MID.y + 100} L ${R.x} ${R.y - 70}`} stroke={RED} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(no)} />
				{say > 0.35 ? <circle cx={MID.x} cy={TOP.y + 75 + ((t * 0.9) % 1) * (MID.y - 135 - TOP.y)} r={9} fill={GOLD} /> : null}
			</svg>
			{/* the seat of power: an empty "?" until the key lands in it */}
			<div style={{position: 'absolute', left: TOP.x - 75, top: TOP.y - 75, width: 150, height: 150, borderRadius: 75, background: '#0d0b14',
				border: `5px solid ${pw > 0.4 ? GOLD : 'rgba(255,255,255,0.5)'}`, boxShadow: pw > 0.4 ? `0 0 ${(26 + 10 * Math.sin(t * 6)).toFixed(1)}px ${GOLD}` : undefined,
				display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${settle(t / 0.35).toFixed(3)})`}}>
				{pw > 0.4 ? <Crown size={80} color={GOLD} strokeWidth={1.8} /> : <CircleHelp size={80} color="#fff" strokeWidth={1.8} />}
			</div>
			{pw > 0 && pw < 0.45 ? (
				<div style={{position: 'absolute', left: TOP.x - 40, top: keyY - 40, lineHeight: 0, rotate: `${(1 - pw / 0.45) * 90}deg`, filter: `drop-shadow(0 0 10px ${GOLD})`}}>
					<KeyRound size={80} color={GOLD} strokeWidth={2} />
				</div>
			) : null}
			<div style={{position: 'absolute', left: MID.x - 60, top: MID.y - 60, width: 120, height: 120, borderRadius: 24, background: '#0d0b14', border: `4px solid ${say > 0 ? '#fff' : 'rgba(255,255,255,0.35)'}`,
				display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<Cpu size={70} color="#fff" strokeWidth={1.8} />
			</div>
			<div style={{position: 'absolute', left: MID.x + 80, top: MID.y - 26}}>
				{say > 0 ? <Typed text={mg.text?.models ?? 'THESE MODELS'} f={f} start={(b.say ?? 1.1) * fps} accent={mg.accent} size={32} color="#fff" weight={760} /> : null}
			</div>
			{[
				[L, gets, CYAN, UserCheck, mg.text?.yes ?? 'GETS TO USE'],
				[R, no, RED, UserX, mg.text?.no ?? "DOESN'T"],
			].map(([pt, dt, color, Icon, text], k) => {
				const d = (dt as number) - 0.3;
				const c = pt as {x: number; y: number};
				return d < 0 ? null : (
					<React.Fragment key={k}>
						{[-1, 0, 1].map((j) => (
							<div key={j} style={{position: 'absolute', left: c.x + j * 92 - 38, top: c.y - 50, lineHeight: 0, opacity: k === 1 ? 0.75 : 1, filter: k === 0 ? `drop-shadow(0 0 10px ${CYAN})` : undefined}}>
								<Pop Icon={Icon as typeof UserX} dt={d - (j + 1) * 0.06} size={76} color={color as string} sw={2} />
							</div>
						))}
						<div style={{position: 'absolute', left: c.x - 160, width: 320, top: c.y + 50, display: 'flex', justifyContent: 'center'}}>
							<div style={{padding: '2px 14px', background: color as string, borderRadius: 8, transform: `scale(${settle(d / 0.35).toFixed(3)})`,
								fontFamily: CLAIM_FAMILY, fontVariationSettings: axes(880, 110), fontSize: 36, lineHeight: '44px', color: INK, whiteSpace: 'pre'}}>{text as string}</div>
						</div>
					</React.Fragment>
				);
			})}
		</Cutaway>
	);
};

// ---------------------------------------------------------------- act III: "only certain people" allow-list with a portcullis (band)
const Allow: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const gate = t - (b.gate ?? 0.8);
	const only = t - (b.only ?? 3.2);
	const picked = [1, 4];
	const N = 7;
	const rail = easeOutExpo(gate / 0.4);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{position: 'absolute', left: 34, top: 14}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={30} color="#fff" weight={700} />
			</div>
			{Array.from({length: N}).map((_, k) => {
				const yes = picked.includes(k);
				const Icon = only < 0 ? User : yes ? UserCheck : UserX;
				const color = only < 0 ? '#fff' : yes ? CYAN : RED;
				const lift = only > 0 && yes ? easeOutExpo(only / 0.3) * -8 : 0;
				return (
					<div key={k} style={{position: 'absolute', left: 40 + k * 128, top: 60 + lift, lineHeight: 0, opacity: only > 0 && !yes ? 0.4 : clamp((t - k * 0.04) / 0.1),
						transform: `scale(${only > 0 && yes ? 1 + 0.12 * settle(only / 0.35) : 1})`, filter: only > 0 && yes ? `drop-shadow(0 0 12px ${CYAN})` : undefined}}>
						<Icon size={88} color={color} strokeWidth={2} />
					</div>
				);
			})}
			{/* the gate: a gold rail drawn under everyone on "gating", locked at the end */}
			<div style={{position: 'absolute', left: 40, top: 160, width: 860 * rail, height: 6, borderRadius: 3, background: GOLD, opacity: gate > 0 ? 1 : 0, boxShadow: `0 0 12px ${GOLD}`}} />
			<div style={{position: 'absolute', left: 906, top: 142}}>
				<Pop Icon={Lock} dt={gate - 0.3} size={40} color={GOLD} sw={2.6} />
			</div>
			<div style={{position: 'absolute', left: 34, top: 180}}>
				{only > 0 ? <Typed text={mg.sub ?? ''} f={f} start={(b.only ?? 3.2) * fps} accent={CYAN} size={30} color="#fff" weight={760} /> : null}
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- act III: the key holders (cutaway)
const Keys: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const plate = (name: string, sub: string, at: number, top: number, from: number, color: string) => {
		const dt = t - at;
		if (dt < 0) return null;
		return (
			<div style={{position: 'absolute', left: 130, top, width: 760, height: 126, display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', boxSizing: 'border-box',
				background: 'rgba(12,10,18,0.92)', borderLeft: `10px solid ${color}`, borderRadius: 12, boxShadow: `0 16px 40px rgba(0,0,0,0.6), 0 0 22px ${color}44`,
				transform: `translateX(${((1 - easeOutExpo(dt / 0.35)) * from).toFixed(1)}px)`, opacity: clamp(dt / 0.06)}}>
				<Pop Icon={KeyRound} dt={dt} size={58} color={color} sw={2.2} />
				<div>
					<div style={{fontFamily: CLAIM_FAMILY, fontVariationSettings: axes(880, 118), fontSize: 54, lineHeight: '60px', color: '#fff', whiteSpace: 'pre'}}>{name}</div>
					<div style={{...MONO, fontSize: 28, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.85)', fontVariationSettings: "'wght' 700"}}>{sub}</div>
				</div>
			</div>
		);
	};
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 250, left: 0, width: 1020, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={mg.accent} size={32} />
				<div style={{height: 10}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? 'WHO CONTROLS'} dt={t - (b.control ?? 0)} size={84} accent={mg.alt} />
				</div>
				<div style={{display: 'flex', justifyContent: 'center', marginTop: 6}}>
					{t >= (b.access ?? 2.2) ? <Typed text={mg.text?.big2 ?? 'TOP-TIER CYBER ACCESS'} f={f} start={(b.access ?? 2.2) * fps} accent={mg.accent} size={36} color="#fff" weight={760} /> : null}
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, width: 1020, top: 560, display: 'flex', justifyContent: 'center', transform: `rotate(${(Math.sin(t * 1.6) * 8).toFixed(2)}deg)`}}>
				<Pop Icon={KeyRound} dt={t - 0.1} size={150} color={GOLD} sw={1.6} />
			</div>
			{plate(mg.text?.n1 ?? 'SAM ALTMAN', mg.text?.s1 ?? 'OPENAI · CEO', b.sam ?? 3.6, 780, -260, mg.accent)}
			{plate(mg.text?.n2 ?? 'DARIO AMODEI', mg.text?.s2 ?? 'ANTHROPIC · CEO', b.dario ?? 4.3, 930, 260, mg.alt)}
		</Cutaway>
	);
};

// ---------------------------------------------------------------- "they're not elected" (band, stamp)
const Ballot: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const hit = t - (mg.beats.not ?? 0.5);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{position: 'absolute', left: 40, top: 50, transform: `translateX(${shake(hit, 8).toFixed(1)}px)`}}>
				<Pop Icon={Vote} dt={t} size={130} color={mg.alt} sw={1.8} />
			</div>
			<div style={{position: 'absolute', left: 230, top: 64, transform: `translateY(${shake(hit, 5).toFixed(1)}px)`}}>
				<Stamp text={mg.text?.big ?? 'NOT ELECTED'} dt={hit} size={74} color={RED} rot={-6} style={{background: 'rgba(255,61,139,0.08)'}} />
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- the closing question (band)
const Ask: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const chip = (text: string, at: number, color: string) => {
		const dt = t - at;
		return dt < 0 ? null : (
			<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '4px 18px', background: color, borderRadius: 10, transform: `scale(${settle(dt / 0.35).toFixed(3)})`, opacity: clamp(dt / 0.05)}}>
				<CircleHelp size={42} color={INK} strokeWidth={2.6} />
				<div style={{...MONO, fontSize: 44, fontVariationSettings: "'wght' 850", letterSpacing: '0.06em', color: INK}}>{text}</div>
			</div>
		);
	};
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{position: 'absolute', left: 34, top: 22}}>
				<Big text={mg.text?.big ?? 'WHO GETS TO SAY'} dt={t - (b.who ?? 0.1)} size={74} accent={mg.accent} />
			</div>
			<div style={{position: 'absolute', left: 34, top: 140, display: 'flex', gap: 22}}>
				{chip(mg.text?.c1 ?? 'HOW?', b.how ?? 1.0, mg.accent)}
				{chip(mg.text?.c2 ?? 'WHERE?', b.where ?? 1.5, mg.alt)}
			</div>
		</BandBox>
	);
};

export const C03Graphic: React.FC<P> = (props) => {
	switch (props.mg.type as C03Type) {
		case 'warmap':
			return <WarMap {...props} />;
		case 'gate':
			return <Gate {...props} />;
		case 'dossier':
			return <Dossier {...props} />;
		case 'ablit':
			return <Ablit {...props} />;
		case 'powertree':
			return <PowerTree {...props} />;
		case 'kinetic':
			return <Kinetic {...props} />;
		case 'allow':
			return <Allow {...props} />;
		case 'keys':
			return <Keys {...props} />;
		case 'ballot':
			return <Ballot {...props} />;
		case 'ask':
			return <Ask {...props} />;
		default:
			return <C04Graphic {...props} />;
	}
};

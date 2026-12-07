// C08 ("Grok went online by itself") motion graphics. Own visual language: a LIVE TERMINAL in mint on near-black,
// scanlines, a blinking cursor; machines drawn as boxes that share or isolate; damage drawn as spreading red.
// Distinct from C01-C07. Type rules: display type WHITE; colour only on shapes/icons/glyphs; nothing under ~30 px.
// The terminal lines are a reconstruction of HIS account (label says so); package names are deliberately generic.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Bot, Boxes, Check, Compass, Globe, KeyRound, Mail, Monitor, Plug, ShieldAlert, ShieldCheck, X} from 'lucide-react';
import {clamp, easeInOutCos, easeOutExpo, settle} from './coldintro/util';
import {BandBox, Cutaway, MONO, Pop, RED, Typed, type MG} from './MotionGraphics';
import {Chip, Word} from './MotionGraphicsC05';

export type C08Type = 'hub' | 'inbox' | 'term' | 'legit' | 'rings' | 'pillars' | 'blast';
export const C08_CUTAWAYS: string[] = ['hub', 'term', 'blast'];

type P = {mg: MG; f: number; fps: number};
const MINT = '#39F5A0';

const Scan: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill style={{background: 'radial-gradient(110% 70% at 50% 40%, #0a1a13 0%, #06100c 62%, #030605 100%)'}}>
		<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(57,245,160,0.045) 0 2px, transparent 2px 6px)', transform: `translateY(${(f * 0.5) % 6}px)`}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: ((f * 9) % 2100) - 100, height: 80, background: 'linear-gradient(rgba(57,245,160,0), rgba(57,245,160,0.06), rgba(57,245,160,0))'}} />
	</AbsoluteFill>
);
const TG: React.FC<{mg: MG; f: number; children: React.ReactNode}> = ({mg, f, children}) => (
	<Cutaway mg={{...mg, bg: 'ink'}} f={f}>
		<Scan f={f} />
		{children}
	</Cutaway>
);
const Head: React.FC<P & {top?: number}> = ({mg, f, top = 270}) => (
	<div style={{position: 'absolute', top, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
		<Typed text={mg.label ?? ''} f={f} accent={MINT} size={34} />
	</div>
);
const Label: React.FC<P> = ({mg, f}) => (
	<div style={{position: 'absolute', left: 34, top: 14}}>
		<Typed text={mg.label ?? ''} f={f} accent={MINT} size={30} color="#fff" weight={700} />
	</div>
);
const Line: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; c: string; w?: number}> = ({x1, y1, x2, y2, p, c, w = 5}) => {
	const dx = x2 - x1,
		dy = y2 - y1;
	return <div style={{position: 'absolute', left: x1, top: y1 - w / 2, width: Math.hypot(dx, dy) * clamp(p), height: w, background: c, transformOrigin: '0 50%', transform: `rotate(${Math.atan2(dy, dx)}rad)`, borderRadius: w}} />;
};

// ---------------------------------------------------------------- "all your bots share the same computer ... connectors like your email" (cutaway)
const Hub: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const bots = t - (b.bots ?? 0.6);
	const same = t - (b.same ?? 1.2);
	const mail = t - (b.email ?? 3.5);
	const comp = t - (b.comp ?? 6.0);
	const CX = 510,
		CYc = 760;
	const pos = [[180, 530], [840, 530], [180, 990], [840, 990]]; // v3: bottom bots end ~1050 so the caption zone (>= ~1220) stays clear
	return (
		<TG mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{pos.map(([x, y], k) => (
				<React.Fragment key={k}>
					<Line x1={x} y1={y} x2={CX} y2={CYc} p={easeOutExpo((same - k * 0.08) / 0.4)} c={MINT} />
					<div style={{position: 'absolute', left: x - 60, top: y - 60}}><Pop Icon={Bot} dt={bots - k * 0.1} size={120} color="#fff" sw={2} /></div>
				</React.Fragment>
			))}
			<div style={{position: 'absolute', left: CX - 110, top: CYc - 110, width: 220, height: 220, borderRadius: 30, border: `6px solid ${comp > 0 ? MINT : '#fff'}`, background: 'rgba(6,20,14,0.95)',
				boxShadow: comp > 0 ? `0 0 ${(28 + 12 * Math.sin(t * 7)).toFixed(1)}px ${MINT}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp((same + 0.3) / 0.15)}}>
				<Monitor size={130} color={comp > 0 ? MINT : '#fff'} strokeWidth={1.8} />
			</div>
			{/* the email connector plugs into the same box */}
			<div style={{position: 'absolute', left: CX - 50 + 330 * (1 - easeOutExpo(mail / 0.6)), top: CYc - 260, opacity: clamp(mail / 0.1), lineHeight: 0}}><Mail size={100} color={MINT} strokeWidth={2} /></div>
			<div style={{position: 'absolute', left: CX - 26, top: CYc - 150, lineHeight: 0}}><Pop Icon={Plug} dt={mail - 0.5} size={52} color={MINT} sw={2.4} /></div>
			<div style={{position: 'absolute', top: 345, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.big ?? 'ONE SHARED COMPUTER'} dt={same + 0.2} bg={MINT} size={42} />
			</div>
		</TG>
	);
};

// ---------------------------------------------------------------- "installing stuff on the computer that has access to all my emails ... extremely scary" (band)
const Inbox: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const ins = t - (mg.beats.inst ?? 0.4);
	const mail = t - (mg.beats.mail ?? 2.6);
	const scary = t - (mg.beats.scary ?? 4.2);
	const bad = scary > 0;
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: 30, top: 70}}><Pop Icon={Bot} dt={t - 0.1} size={100} color="#fff" sw={2} /></div>
			<div style={{position: 'absolute', left: 150, top: 118, width: 120 * easeOutExpo(ins / 0.4), height: 8, background: MINT, borderRadius: 4}} />
			<div style={{position: 'absolute', left: 290, top: 54, width: 600, height: 150, borderRadius: 18, border: `5px solid ${bad ? RED : '#fff'}`, background: 'rgba(6,20,14,0.9)', opacity: clamp(t / 0.1)}}>
				<div style={{position: 'absolute', left: 24, top: 28, lineHeight: 0}}><Monitor size={84} color="#fff" strokeWidth={2} /></div>
				{/* install progress */}
				<div style={{position: 'absolute', left: 130, top: 60, width: 200, height: 28, borderRadius: 8, border: '3px solid rgba(255,255,255,0.6)'}}>
					<div style={{position: 'absolute', left: 3, top: 3, bottom: 3, width: 190 * clamp(ins / 3), borderRadius: 5, background: MINT}} />
				</div>
				{/* the inbox in the same box */}
				{Array.from({length: 3}).map((_, k) => (
					<div key={k} style={{position: 'absolute', left: 370 + k * 70, top: 40, lineHeight: 0}}>
						<Pop Icon={Mail} dt={mail - k * 0.1} size={64} color={bad ? RED : MINT} sw={2.2} />
					</div>
				))}
			</div>
			{bad ? <div style={{position: 'absolute', left: 896, top: 78}}><Pop Icon={ShieldAlert} dt={scary} size={90} color={RED} sw={2.2} /></div> : null}
		</BandBox>
	);
};

// ---------------------------------------------------------------- his account as a terminal: python/debian package, official source fails, goes online, different source (cutaway)
const Term: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const rows: {at: number; text: string; c: string; Icon?: typeof Globe}[] = [
		{at: b.py ?? 0.8, text: mg.text?.l1 ?? '> install <python package>', c: '#fff'},
		{at: b.deb ?? 2.4, text: mg.text?.l2 ?? '> install <debian package>', c: '#fff'},
		{at: b.fail ?? 3.4, text: mg.text?.l3 ?? 'official source ... FAILED', c: RED, Icon: X},
		{at: b.online ?? 5.0, text: mg.text?.l4 ?? 'going online by itself', c: MINT, Icon: Globe},
		{at: b.diff ?? 7.5, text: mg.text?.l5 ?? 'fetching: different source', c: '#FFB23A', Icon: ShieldAlert},
	];
	const diff = t - (b.diff ?? 7.5);
	return (
		<TG mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: 70, top: 350, width: 880, height: 700, borderRadius: 22, border: '4px solid rgba(255,255,255,0.7)', background: 'rgba(4,12,9,0.96)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', overflow: 'hidden'}}>
				<div style={{height: 58, borderBottom: '3px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', gap: 14, padding: '0 24px'}}>
					{[RED, '#FFB23A', MINT].map((c, k) => <div key={k} style={{width: 20, height: 20, borderRadius: 10, background: c}} />)}
					<div style={{marginLeft: 'auto', lineHeight: 0}}><Bot size={40} color={MINT} strokeWidth={2.2} /></div>
				</div>
				{rows.map((r, k) => {
					const dt = t - r.at;
					if (dt < 0) return null;
					const n = Math.floor(clamp(dt / 0.5) * r.text.length);
					return (
						<div key={k} style={{position: 'absolute', left: 30, top: 90 + k * 108, display: 'flex', alignItems: 'center', gap: 18}}>
							{r.Icon ? <r.Icon size={44} color={r.c} strokeWidth={2.6} /> : <div style={{...MONO, fontSize: 40, color: MINT, fontVariationSettings: "'wght' 800"}}>$</div>}
							<div style={{...MONO, fontSize: 36, fontVariationSettings: "'wght' 700", color: '#fff', letterSpacing: '0.02em'}}>{r.text.slice(0, n)}</div>
						</div>
					);
				})}
				{/* download progress from the unknown source */}
				{diff > 0 ? (
					<div style={{position: 'absolute', left: 30, top: 640, width: 820, height: 26, borderRadius: 8, border: '3px solid rgba(255,178,58,0.8)'}}>
						<div style={{position: 'absolute', left: 3, top: 3, bottom: 3, width: 810 * clamp(diff / 1.6), borderRadius: 5, background: '#FFB23A'}} />
					</div>
				) : null}
				{Math.floor(f / 8) % 2 === 0 ? <div style={{position: 'absolute', left: 30, top: 90 + rows.filter((r) => t > r.at).length * 108 + 6, width: 22, height: 40, background: MINT}} /> : null}
			</div>
		</TG>
	);
};

// ---------------------------------------------------------------- "what the hell are you doing? how do you know this is legit?" (band)
const Legit: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const lg = t - (mg.beats.legit ?? 1.5);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: 30, top: 66}}><Pop Icon={Globe} dt={t - 0.05} size={110} color="#FFB23A" sw={2} /></div>
			<div style={{position: 'absolute', left: 60, top: 84, ...MONO, fontSize: 64, fontVariationSettings: "'wght' 850", color: '#fff', opacity: clamp((t - 0.3) / 0.1)}}>?</div>
			<div style={{position: 'absolute', left: 170, top: 118, width: 300 * easeOutExpo((t - 0.2) / 0.5), height: 8, background: 'rgba(255,255,255,0.5)', borderRadius: 4}} />
			<div style={{position: 'absolute', left: 490, top: 66}}><Pop Icon={Mail} dt={t - 0.3} size={110} color="#fff" sw={2} /></div>
			{/* the verification box stays unchecked */}
			<div style={{position: 'absolute', left: 660, top: 80, width: 84, height: 84, borderRadius: 12, border: `6px solid ${lg > 0 ? RED : '#fff'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp((t - 0.4) / 0.1)}}>
				{lg > 0 ? <X size={64} color={RED} strokeWidth={3} /> : null}
			</div>
			<div style={{position: 'absolute', left: 770, top: 96}}><Chip text={mg.text?.big ?? 'LEGIT?'} dt={lg} bg="#fff" size={44} /></div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- "several layers of defense ... contain the amount of damage" (band)
const Rings: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const ly = t - (mg.beats.layers ?? 0.8);
	const ct = t - (mg.beats.contain ?? 4.0);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: 452, top: 82}}><Pop Icon={Bot} dt={t - 0.05} size={96} color="#fff" sw={2} /></div>
			{Array.from({length: 3}).map((_, k) => {
				const dt = ly - k * 0.25;
				const r = 80 + k * 52;
				return <div key={k} style={{position: 'absolute', left: 500 - r * 1.9, top: 130 - r * 0.62, width: r * 3.8, height: r * 1.24, borderRadius: '50%', border: `${ct > 0 ? 6 : 4}px solid ${ct > 0 ? MINT : 'rgba(255,255,255,0.7)'}`, opacity: clamp(dt / 0.15) * (1 - k * 0.15), transform: `scale(${settle(dt / 0.4).toFixed(3)})`, boxShadow: ct > 0 ? `0 0 12px ${MINT}` : undefined}} />;
			})}
		</BandBox>
	);
};

// ---------------------------------------------------------------- "one side is alignment ... the other is compartmentalization and access controls" (band)
const Pillars: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const al = t - (mg.beats.align ?? 1.0);
	const cm = t - (mg.beats.comp ?? 4.5);
	const Cell: React.FC<{x: number; dt: number; Icon: typeof Bot; Icon2?: typeof Bot; text: string}> = ({x, dt, Icon, Icon2, text}) => (
		<div style={{position: 'absolute', left: x, top: 62, width: 450, height: 150, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${dt > 0 ? MINT : 'rgba(255,255,255,0.35)'}`, background: dt > 0 ? 'rgba(57,245,160,0.12)' : 'transparent', display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px'}}>
			<Icon size={70} color={dt > 0 ? MINT : 'rgba(255,255,255,0.5)'} strokeWidth={2} />
			{Icon2 ? <Icon2 size={56} color={dt > 0 ? MINT : 'rgba(255,255,255,0.5)'} strokeWidth={2} /> : null}
			<Word text={text} size={40} o={dt > 0 ? 1 : 0.45} />
		</div>
	);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<div style={{position: 'absolute', left: 40, top: 14}}><Typed text={mg.label ?? ''} f={f} accent={MINT} size={30} color="#fff" weight={700} /></div>
			<Cell x={40} dt={al} Icon={Compass} text={mg.text?.a ?? 'ALIGNMENT'} />
			<Cell x={510} dt={cm} Icon={Boxes} Icon2={KeyRound} text={mg.text?.b ?? 'ISOLATION'} />
		</BandBox>
	);
};

// ---------------------------------------------------------------- payoff: shared computer = one owned, all owned; own computers = damage contained (cutaway)
const Blast: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const own = t - (b.own ?? 0.6);
	const all = t - (b.all ?? 1.4);
	const iso = t - (b.iso ?? 3.0);
	const dmg = t - (b.dmg ?? 4.6);
	const cont = t - (b.cont ?? 5.2);
	const share = t - (b.share ?? 0.3);
	const acc = t - (b.acc ?? 0.2);
	const pull = easeInOutCos(share / 0.7); // bots slide into the one shared box
	const BotCell: React.FC<{x: number; y: number; red: boolean; ok?: boolean; dt: number}> = ({x, y, red, ok, dt}) => (
		<div style={{position: 'absolute', left: x, top: y, lineHeight: 0, opacity: clamp(dt / 0.1), transform: `translateY(${(5 * Math.sin(t * 3.2 + x * 0.013)).toFixed(2)}px) scale(${(red ? 1.08 + 0.05 * Math.sin(t * 6 + x * 0.02) : 1).toFixed(3)})`, filter: red ? `drop-shadow(0 0 ${(8 + 6 * Math.sin(t * 6)).toFixed(1)}px ${RED})` : undefined}}>
			<Bot size={92} color={red ? RED : '#fff'} strokeWidth={2} />
			{ok ? <div style={{position: 'absolute', left: 64, top: -14}}><Pop Icon={ShieldCheck} dt={cont} size={44} color={MINT} sw={2.6} /></div> : null}
		</div>
	);
	return (
		<TG mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} top={215} />
			{/* shared */}
			<div style={{position: 'absolute', left: 80, top: 300, opacity: clamp(t / 0.1)}}><Word text={mg.text?.a ?? 'SHARED'} size={50} /></div>
			<div style={{position: 'absolute', left: 80, top: 370, width: 860, height: 220, borderRadius: 24, border: `6px solid ${all > 0 ? RED : '#fff'}`, background: all > 0 ? 'rgba(255,61,139,0.12)' : 'rgba(6,20,14,0.9)', opacity: clamp(share / 0.2), boxShadow: all > 0 ? `0 0 ${(16 + 12 * Math.sin(t * 5)).toFixed(1)}px ${RED}` : undefined}} />
			{Array.from({length: 4}).map((_, k) => <BotCell key={k} x={150 + k * 200 + (k - 1.5) * 60 * (1 - pull)} y={432 - 90 * (1 - pull)} red={(k === 0 && own > 0) || all - k * 0.12 > 0} dt={t - 0.1 - k * 0.06} />)}
			{Array.from({length: 4}).map((_, k) => (
				<div key={k} style={{position: 'absolute', left: 150 + k * 200 + (k - 1.5) * 60 * (1 - pull) + 60, top: 432 - 90 * (1 - pull) - 40, opacity: 1 - pull}}>
					<Pop Icon={KeyRound} dt={acc - k * 0.12} size={50} color={MINT} sw={2.6} />
				</div>
			))}
			{share > 0 && own < 0 ? <div style={{position: 'absolute', left: 80, top: 370, width: 860, height: 220, borderRadius: 24, boxShadow: `0 0 ${(18 + 10 * Math.sin(t * 5)).toFixed(1)}px ${MINT}`, opacity: pull}} /> : null}
			{/* isolated */}
			<div style={{position: 'absolute', left: 80, top: 660, opacity: clamp(iso / 0.1)}}><Word text={mg.text?.b ?? 'ISOLATED'} size={50} /></div>
			{Array.from({length: 4}).map((_, k) => {
				const red = k === 0 && dmg > 0;
				return (
					<div key={k} style={{position: 'absolute', left: 80 + k * 220, top: 730, width: 200, height: 220, borderRadius: 22, border: `${red && cont > 0 ? 8 : 5}px solid ${red ? RED : '#fff'}`, background: red ? 'rgba(255,61,139,0.12)' : 'rgba(6,20,14,0.9)',
						transform: `scale(${settle((iso - k * 0.1) / 0.35).toFixed(3)})`, opacity: clamp((iso - k * 0.1) / 0.05)}}>
						<BotCell x={54} y={62} red={red} ok={!red && dmg > 0} dt={iso - k * 0.1} />
					</div>
				);
			})}
			<div style={{position: 'absolute', top: 1010, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.big ?? 'DAMAGE CONTAINED'} dt={cont} bg={MINT} size={46} />
			</div>
		</TG>
	);
};

export const C08Graphic: React.FC<P> = (props) => {
	switch (props.mg.type as C08Type) {
		case 'hub':
			return <Hub {...props} />;
		case 'inbox':
			return <Inbox {...props} />;
		case 'term':
			return <Term {...props} />;
		case 'legit':
			return <Legit {...props} />;
		case 'rings':
			return <Rings {...props} />;
		case 'pillars':
			return <Pillars {...props} />;
		case 'blast':
			return <Blast {...props} />;
		default:
			return null;
	}
};
// unused helpers kept typed-checked
void easeInOutCos;
void Check;

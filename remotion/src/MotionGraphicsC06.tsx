// C06 ("corporations are proto-AGI") motion graphics. Own visual language: an ARCHITECT'S BLUEPRINT in warm orange
// (drafting grid, registration marks). v2 (user note: v1 was "very abstract"): every graphic shows the concrete THING
// he names, at the word that names it: robots and people walking apart, a bank skimming coins, an office whose
// employees fuse into one brain, two gears that slip, a corporation locked out of a chain, then swapped for an AI.
// Type rules: display type WHITE; colour only on shapes/icons; nothing under ~26 px. Labels quote his words.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ban, Bot, Brain, Building2, Coins, Cog, Landmark, ShoppingBag, Store, User, Users, Wallet, X} from 'lucide-react';
import {clamp, easeInOutCos, easeOutCubic, easeOutExpo, settle} from './coldintro/util';
import {BandBox, Cutaway, MONO, Pop, RED, Typed, type MG} from './MotionGraphics';
import {Chip} from './MotionGraphicsC05';
import {C07Graphic} from './MotionGraphicsC07';

export type C06Type = 'diverge' | 'middlemen' | 'proto' | 'misalign' | 'ledger' | 'swap';
export const C06_CUTAWAYS: string[] = ['diverge', 'proto', 'ledger', 'swap'];

type P = {mg: MG; f: number; fps: number};
const OR = '#FF8A3D';

const Blueprint: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill style={{background: 'radial-gradient(110% 70% at 50% 40%, #241509 0%, #120b06 62%, #070504 100%)'}}>
		<AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,138,61,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,138,61,0.08) 1px, transparent 1px), linear-gradient(rgba(255,138,61,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,138,61,0.035) 1px, transparent 1px)', backgroundSize: '120px 120px, 120px 120px, 24px 24px, 24px 24px', backgroundPosition: `0 ${(f * 0.3) % 120}px, 0 0, 0 ${(f * 0.3) % 24}px, 0 0`}} />
		{[[60, 200], [960, 200], [60, 1300], [960, 1300]].map(([x, y], k) => (
			<div key={k} style={{position: 'absolute', left: x - 16, top: y - 16, width: 32, height: 32, borderLeft: '2px solid rgba(255,138,61,0.4)', borderTop: '2px solid rgba(255,138,61,0.4)', transform: `rotate(${k * 90}deg)`}} />
		))}
	</AbsoluteFill>
);

const BP: React.FC<{mg: MG; f: number; children: React.ReactNode}> = ({mg, f, children}) => (
	<Cutaway mg={{...mg, bg: 'ink'}} f={f}>
		<Blueprint f={f} />
		{children}
	</Cutaway>
);

const Head: React.FC<P & {top?: number}> = ({mg, f, top = 270}) => (
	<div style={{position: 'absolute', top, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
		<Typed text={mg.label ?? ''} f={f} accent={OR} size={36} />
	</div>
);
const Label: React.FC<P> = ({mg, f}) => (
	<div style={{position: 'absolute', left: 34, top: 14}}>
		<Typed text={mg.label ?? ''} f={f} accent={OR} size={30} color="#fff" weight={700} />
	</div>
);
/** small white mono caption that fades in */
const Tag: React.FC<{text: string; dt: number; size?: number; color?: string; style?: React.CSSProperties}> = ({text, dt, size = 30, color = '#fff', style}) =>
	dt < 0 ? null : <div style={{...MONO, fontSize: size, fontVariationSettings: "'wght' 760", color, letterSpacing: 2, whiteSpace: 'pre', lineHeight: 1.15, opacity: clamp(dt / 0.25), ...style}}>{text}</div>;

/** a horizontal arrow (dir +1 right, -1 left) that grows from x0 */
const HArrow: React.FC<{x0: number; y: number; len: number; dir: 1 | -1; p: number; color: string}> = ({x0, y, len, dir, p, color}) => {
	const L = len * p;
	const left = dir > 0 ? x0 : x0 - L;
	return (
		<div style={{position: 'absolute', left, top: y - 5, width: L, height: 10, background: color, borderRadius: 5, boxShadow: `0 0 12px ${color}`}}>
			{p > 0.15 ? <div style={{position: 'absolute', [dir > 0 ? 'right' : 'left']: -22, top: -13, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', [dir > 0 ? 'borderLeft' : 'borderRight']: `28px solid ${color}`}} /> : null}
		</div>
	);
};

// ---------------------------------------------------------------- host: "agents are moving in one direction, humans and social consensus is moving in another" (cutaway)
// One mixed crowd of people and robots splits: the robots walk off right, the people walk off left.
const Diverge: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const ag = t - (mg.beats.agents ?? 0.1);
	const hu = t - (mg.beats.humans ?? 0.7);
	const pa = easeInOutCos(ag / 1.1),
		ph = easeInOutCos(hu / 1.1);
	const S = 100,
		Y = 600;
	const walk = (p: number, k: number) => (p > 0 && p < 1 ? -Math.abs(Math.sin(t * 9 + k)) * 14 : 0);
	// mixed row: person, bot, person, bot, person, bot
	const row = [0, 1, 2, 3, 4, 5].map((k) => ({k, bot: k % 2 === 1, x0: 160 + k * 120}));
	return (
		<BP mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{row.map(({k, bot, x0}) => {
				const j = Math.floor(k / 2);
				const x = bot ? x0 + (640 + j * 120 - x0) * pa : x0 + (40 + j * 120 - x0) * ph;
				const p = bot ? pa : ph;
				const Icon = bot ? Bot : User;
				return (
					<div key={k} style={{position: 'absolute', left: x, top: Y + walk(p, k), opacity: clamp((t - k * 0.05) / 0.15), lineHeight: 0, filter: `drop-shadow(0 0 10px ${bot ? OR : '#fff'})`}}>
						<Icon size={S} color={bot ? OR : '#fff'} strokeWidth={2} />
					</div>
				);
			})}
			<HArrow x0={620} y={760} len={340} dir={1} p={easeOutExpo((ag - 0.6) / 0.5)} color={OR} />
			<HArrow x0={400} y={760} len={340} dir={-1} p={easeOutExpo((hu - 0.6) / 0.5)} color="#fff" />
			<Tag text="AGENTS" dt={ag - 0.7} size={40} style={{position: 'absolute', left: 640, top: 800}} />
			<Tag text={'HUMANS +\nSOCIAL CONSENSUS'} dt={hu - 0.7} size={34} style={{position: 'absolute', left: 40, top: 800}} />
		</BP>
	);
};

// ---------------------------------------------------------------- "systems where we don't have to trust corporations ... get rid of the middlemen ... can become corrupt" (band)
// person -> BANK -> person, coins flowing; the bank skims every coin. "rid": the bank is pulled out, coins go direct.
// "corrupt": the pulled-out bank turns red on its pile of skimmed coins.
const Middlemen: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const corp = t - (b.corp ?? 0.6);
	const rid = t - (b.rid ?? 2.6);
	const bad = t - (b.corrupt ?? 5.0);
	const gone = easeInOutCos(rid / 0.6);
	const LY = 125; // the payment line
	// coin loop (1.2 s): before "rid" it stops at the bank and comes out smaller (the cut); after, it goes direct
	const ph = ((t * 0.85) % 1);
	const viaBank = rid < 0.3;
	const cx = viaBank ? (ph < 0.5 ? 140 + ph * 2 * 320 : 560 + (ph - 0.5) * 2 * 300) : 140 + ph * 720;
	const cs = viaBank && ph >= 0.5 ? 30 : 44;
	const bankX = 455 + 270 * gone,
		bankY = 72 + 90 * gone,
		bankS = 1 - 0.45 * gone;
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: 30, top: 75}}><Pop Icon={User} dt={t - 0.1} size={96} color="#fff" sw={2} /></div>
			<div style={{position: 'absolute', left: 874, top: 75}}><Pop Icon={User} dt={t - 0.2} size={96} color="#fff" sw={2} /></div>
			<div style={{position: 'absolute', left: 140, top: LY - 3, width: 720 * easeOutExpo(t / 0.5), height: 6, background: gone > 0.5 ? OR : 'rgba(255,255,255,0.35)', borderRadius: 3}} />
			{/* the coin in flight */}
			{t > 0.6 && !(viaBank && corp < 0) ? (
				<div style={{position: 'absolute', left: cx - cs / 2, top: LY - cs / 2, lineHeight: 0}}>
					<Coins size={cs} color={viaBank ? '#fff' : OR} strokeWidth={2.4} />
				</div>
			) : null}
			{/* the bank in the middle of the payment */}
			{corp > 0 ? (
				<div style={{position: 'absolute', left: bankX, top: bankY, lineHeight: 0, transformOrigin: '50% 100%', transform: `scale(${(settle(corp / 0.35) * bankS).toFixed(3)})`}}>
					<Landmark size={92} color={bad > 0 ? RED : OR} strokeWidth={2} style={{filter: `drop-shadow(0 0 10px ${bad > 0 ? RED : OR})`}} />
				</div>
			) : null}
			{corp > 0.3 && gone < 0.5 ? <Tag text="MIDDLEMAN" dt={corp - 0.3} size={26} style={{position: 'absolute', left: 422, top: 192}} /> : null}
			{/* skimmed coins pile up beside the bank */}
			{corp > 0.6
				? Array.from({length: Math.min(3, Math.floor((corp - 0.6) / 1.2) + 1)}).map((_, k) => (
						<div key={k} style={{position: 'absolute', left: bankX + 96 - 42 * gone, top: 160 - 8 * k + 12 * gone, lineHeight: 0}}>
							<Coins size={30} color={bad > 0 ? RED : OR} strokeWidth={2.4} />
						</div>
					))
				: null}
		</BandBox>
	);
};

// ---------------------------------------------------------------- "corporations are basically like proto-AGI ... an early version of AGI ... this amalgamation of human intelligence" (cutaway)
// An office building with an employee in every window. "proto-AGI": the label lands. "amalgamation": every employee
// sends a line up to one brain above the roof.
const Proto: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const corp = t - (b.corp ?? 0.2);
	const proto = t - (b.proto ?? 1.6);
	const early = t - (b.early ?? 3.0);
	const amal = t - (b.amal ?? 5.0);
	const BX = 250,
		BY = 560,
		BW = 520,
		BH = 450,
		C = 4,
		R = 4;
	const win = Array.from({length: C * R}).map((_, k) => ({k, x: BX + 40 + (k % C) * 116, y: BY + 30 + Math.floor(k / C) * 104}));
	const brain = {x: 510, y: 410};
	return (
		<BP mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{/* the building */}
			<div style={{position: 'absolute', left: BX, top: BY + BH * (1 - easeOutExpo(corp / 0.6)), width: BW, height: BH * easeOutExpo(corp / 0.6), border: `5px solid ${proto > 0 ? OR : '#fff'}`, borderBottomWidth: 10, borderRadius: 8, background: 'rgba(255,138,61,0.06)', opacity: clamp(corp / 0.1)}} />
			{/* the employees: one per window */}
			{win.map(({k, x, y}) => {
				const on = corp - 0.4 - k * 0.04;
				const linked = amal - k * 0.03;
				return (
					<React.Fragment key={k}>
						<div style={{position: 'absolute', left: x, top: y, width: 92, height: 84, borderRadius: 6, border: `3px solid ${linked > 0 ? OR : 'rgba(255,255,255,0.55)'}`, opacity: clamp(on / 0.1)}} />
						<div style={{position: 'absolute', left: x + 22, top: y + 14, lineHeight: 0, opacity: clamp(on / 0.1)}}>
							<User size={50} color={linked > 0 ? OR : '#fff'} strokeWidth={2.2} />
						</div>
						{/* their intelligence, pooled */}
						{linked > 0
							? (() => {
									const sx = x + 46,
										sy = y + 20;
									const dx = brain.x - sx,
										dy = brain.y + 60 - sy;
									return <div style={{position: 'absolute', left: sx, top: sy, width: Math.hypot(dx, dy) * easeOutExpo(linked / 0.5), height: 3, background: OR, opacity: 0.55, transformOrigin: '0 50%', transform: `rotate(${Math.atan2(dy, dx)}rad)`}} />;
								})()
							: null}
					</React.Fragment>
				);
			})}
			<div style={{position: 'absolute', left: brain.x - 85, top: brain.y - 85, lineHeight: 0}}>
				<Pop Icon={Brain} dt={amal - 0.5} size={170} color={OR} sw={1.8} />
			</div>
			<div style={{position: 'absolute', top: BY + BH + 30, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.big ?? 'PROTO-AGI'} dt={proto} bg="#fff" size={56} />
			</div>
			<div style={{position: 'absolute', top: BY + BH + 112, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Tag text="AN EARLY VERSION OF AGI" dt={early} size={30} />
			</div>
		</BP>
	);
};

// ---------------------------------------------------------------- "corporations can become misaligned with human, individual human interests" (band)
// Two meshing gears, CORPORATION and HUMAN INTERESTS, turning together. "misaligned": they slip apart.
const Misalign: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const mis = t - (mg.beats.mis ?? 1.0);
	const apart = easeInOutCos(mis / 0.7);
	const G = 128,
		GY = 74;
	const lx = 250,
		rx = 362 + 90 * apart;
	const spinL = t * 70;
	const T0 = mg.beats.mis ?? 1.0;
	const spinR = -70 * (mis < 0 ? t : T0 + 0.25 * easeOutCubic(mis / 0.5)); // coasts to a stop once it slips
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<Tag text="CORPORATION" dt={t - 0.2} size={28} style={{position: 'absolute', left: 30, top: 122}} />
			<div style={{position: 'absolute', left: lx, top: GY, lineHeight: 0, transform: `rotate(${spinL}deg)`, opacity: clamp(t / 0.1)}}><Cog size={G} color={OR} strokeWidth={1.8} /></div>
			<div style={{position: 'absolute', left: lx + G / 2 - 24, top: GY + G / 2 - 24, lineHeight: 0}}><Building2 size={48} color={OR} strokeWidth={2.2} /></div>
			<div style={{position: 'absolute', left: rx, top: GY, lineHeight: 0, transform: `rotate(${spinR}deg)`, opacity: clamp((t - 0.1) / 0.1)}}><Cog size={G} color="#fff" strokeWidth={1.8} /></div>
			<div style={{position: 'absolute', left: rx + G / 2 - 24, top: GY + G / 2 - 24, lineHeight: 0}}><Users size={48} color="#fff" strokeWidth={2.2} /></div>
			{mis > 0.4 ? <div style={{position: 'absolute', left: 374, top: GY + 30, lineHeight: 0, opacity: easeOutExpo((mis - 0.4) / 0.3)}}><X size={70} color={RED} strokeWidth={3.2} /></div> : null}
			<Tag text="HUMAN INTERESTS" dt={t - 0.3} size={28} style={{position: 'absolute', left: 600, top: 122}} />
			<Tag text="MISALIGNED" dt={mis - 0.5} size={26} style={{position: 'absolute', left: 600, top: 168}} />
		</BandBox>
	);
};

// ---------------------------------------------------------------- "economic systems in a world where we can't trust corporations" (cutaway)
// ---------------------------------------------------------------- "economic systems in a world where we can't trust AI to be aligned" (cutaway)
// v3 (user: "too abstract, no correlation with the speech, make them more user friendly"): ONE everyday market scene,
// used twice so the two lines rhyme. A shopper pays a shop: coin one way, shopping bag the other, over a BLOCKCHAIN
// rail = "economic systems". Above the deal hangs the party you'd have to trust, stamped with a ban sign:
// first a corporation; the second time the same slot turns into a robot ("can't trust AI to be aligned").
const Market: React.FC<{
	f: number;
	fps: number;
	row: number; // the market appears ("economic")
	ban: number; // the ban stamp lands ("corporations")
	morph: number; // 0 = corporation, 1 = AI (swap only)
	chip: string;
	chipDt: number;
}> = ({f, fps, row, ban, morph, chip, chipDt}) => {
	const t = f / fps;
	const Y = 700; // rail height
	const loop = (t * 0.75) % 1;
	const hang = 420 + 10 * Math.sin(t * 2.2); // the untrusted party hovers over the deal
	const shake = ban > 0 && ban < 0.5 ? Math.sin(ban * 70) * 8 * (1 - ban / 0.5) : 0;
	const stamp = ban > 0 ? settle(ban / 0.35) : 0;
	const RED_BAN = RED;
	return (
		<>
			{/* the shopper (with wallet) and the shop */}
			<div style={{position: 'absolute', left: 60, top: Y - 150}}><Pop Icon={User} dt={row} size={140} color="#fff" sw={2} /></div>
			<div style={{position: 'absolute', left: 150, top: Y - 40}}><Pop Icon={Wallet} dt={row - 0.15} size={64} color={OR} sw={2.2} /></div>
			<div style={{position: 'absolute', left: 790, top: Y - 170}}><Pop Icon={Store} dt={row - 0.1} size={170} color="#fff" sw={1.8} /></div>
			<Tag text="SHOPPER" dt={row - 0.3} size={26} style={{position: 'absolute', left: 70, top: Y + 40}} />
			<Tag text="SHOP" dt={row - 0.3} size={26} style={{position: 'absolute', left: 840, top: Y + 40}} />
			{/* the blockchain rail the deal runs on */}
			<div style={{position: 'absolute', left: 230, top: Y - 4, width: 540 * easeOutExpo((row - 0.2) / 0.5), height: 8, background: OR, borderRadius: 4, boxShadow: `0 0 14px ${OR}`}} />
			<Tag text="BLOCKCHAIN" dt={row - 0.5} size={24} color={OR} style={{position: 'absolute', left: 420, top: Y + 22}} />
			{/* payment one way, goods the other, forever */}
			{row > 0.5 ? (
				<>
					<div style={{position: 'absolute', left: 240 + loop * 470, top: Y - 66, lineHeight: 0}}><Coins size={52} color={OR} strokeWidth={2.4} /></div>
					<div style={{position: 'absolute', left: 720 - loop * 470, top: Y + 70, lineHeight: 0}}><ShoppingBag size={52} color="#fff" strokeWidth={2.2} /></div>
				</>
			) : null}
			<div style={{position: 'absolute', top: Y + 150, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Tag text="ECONOMIC SYSTEMS" dt={row - 0.2} size={36} />
			</div>
			{/* the party you would have to trust, hovering over the deal */}
			<div style={{position: 'absolute', left: 425 + shake, top: hang - 60, lineHeight: 0, opacity: clamp(row / 0.2)}}>
				<div style={{position: 'absolute', lineHeight: 0, opacity: 1 - morph, transform: `scale(${(1 - 0.3 * morph).toFixed(3)})`, transformOrigin: '85px 85px'}}>
					<Building2 size={170} color={ban > 0 ? RED_BAN : '#fff'} strokeWidth={1.8} />
				</div>
				<div style={{position: 'absolute', lineHeight: 0, opacity: morph, transform: `scale(${(0.7 + 0.3 * morph).toFixed(3)})`, transformOrigin: '85px 85px'}}>
					<Bot size={170} color={RED_BAN} strokeWidth={1.8} />
				</div>
				{ban > 0 ? (
					<div style={{position: 'absolute', left: -25, top: -25, lineHeight: 0, transform: `scale(${(2 - stamp).toFixed(3)}) rotate(${(-12 * (1 - stamp)).toFixed(1)}deg)`, opacity: clamp(ban / 0.08), transformOrigin: '110px 110px'}}>
						<Ban size={220} color={RED_BAN} strokeWidth={2.4} />
					</div>
				) : null}
			</div>
			<div style={{position: 'absolute', top: Y + 230, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Chip text={chip} dt={chipDt} bg="#fff" size={44} />
			</div>
		</>
	);
};
const Ledger: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const row = t - (mg.beats.row ?? 0.1);
	const corp = t - (mg.beats.corp ?? 2.0);
	return (
		<BP mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			<Market f={f} fps={fps} row={row} ban={corp} morph={0} chip={mg.text?.big ?? "CAN'T TRUST CORPORATIONS"} chipDt={corp - 0.3} />
		</BP>
	);
};
// v4 (user: "No motion graphics should be used more than once in the same video"): no longer re-uses the Market scene.
// "economic systems in a world where we can't trust AI to be aligned": three AI agents trade coins around a loop
// (the economy now runs between AIs); on "trust" each agent's alignment turns into a red question mark.
const Swap: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const ai = t - (mg.beats.ai ?? 1.2);
	const CX = 510, CY = 690, R = 235;
	const spin = t * 0.9; // the whole loop keeps turning
	const angs = [-90, 30, 150].map((a) => (a * Math.PI) / 180 + spin * 0.35);
	const red = ai > 0;
	return (
		<BP mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{/* the trading loop */}
			<div style={{position: 'absolute', left: CX - R, top: CY - R, width: 2 * R, height: 2 * R, borderRadius: '50%', border: `6px dashed ${red ? RED : OR}`, opacity: 0.85 * clamp(t / 0.25), transform: `rotate(${(spin * 40).toFixed(1)}deg)`, boxShadow: `0 0 18px ${red ? RED : OR}`}} />
			{/* coins travelling agent to agent, forever */}
			{[0, 1, 2].map((k) => {
				const a = angs[0] + ((t * 1.6 + k / 3) % 1) * 2 * Math.PI;
				return <div key={k} style={{position: 'absolute', left: CX + R * Math.cos(a) - 26, top: CY + R * Math.sin(a) - 26, lineHeight: 0, opacity: clamp((t - 0.25) / 0.2)}}><Coins size={52} color={OR} strokeWidth={2.4} /></div>;
			})}
			{/* the AI agents */}
			{angs.map((a, k) => {
				const x = CX + R * Math.cos(a), y = CY + R * Math.sin(a);
				const q = ai - k * 0.15;
				return (
					<div key={k} style={{position: 'absolute', left: x - 75, top: y - 75, width: 150, height: 150, borderRadius: 30, background: '#0b0d14', border: `5px solid ${q > 0 ? RED : '#fff'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${settle((t - 0.05 - k * 0.08) / 0.35).toFixed(3)})`}}>
						<Bot size={100} color={q > 0 ? RED : '#fff'} strokeWidth={2} />
						{q > 0 ? (
							<div style={{position: 'absolute', right: -30, top: -34, width: 70, height: 70, borderRadius: 35, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', ...MONO, fontSize: 52, fontVariationSettings: "'wght' 850", color: '#fff',
								transform: `scale(${(settle(q / 0.3) * (1 + 0.08 * Math.sin(q * 7))).toFixed(3)}) rotate(${(8 * Math.sin(q * 5 + k)).toFixed(1)}deg)`}}>?</div>
						) : null}
					</div>
				);
			})}
			<Tag text={'AI AGENTS\nTRADING'} dt={t - 0.3} size={30} style={{position: 'absolute', left: CX - 90, top: CY - 36, width: 180, textAlign: 'center'}} />
			<div style={{position: 'absolute', top: 1035, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.big ?? "CAN'T TRUST AI TO BE ALIGNED"} dt={ai - 0.2} bg="#fff" size={44} />
			</div>
		</BP>
	);
};

export const C06Graphic: React.FC<P> = (props) => {
	switch (props.mg.type as C06Type) {
		case 'diverge':
			return <Diverge {...props} />;
		case 'middlemen':
			return <Middlemen {...props} />;
		case 'proto':
			return <Proto {...props} />;
		case 'misalign':
			return <Misalign {...props} />;
		case 'ledger':
			return <Ledger {...props} />;
		case 'swap':
			return <Swap {...props} />;
		default:
			return <C07Graphic {...props} />;
	}
};

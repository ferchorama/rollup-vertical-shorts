// C04 ("the end customer is agents") motion graphics. Own visual language, distinct from C01 (dark tech cards) and
// C03 (tactical map / paper / stamps): an EVOLUTION theme, lime on ink over a living cell field.
//   recurring device: the evolution LADDER band (Brain -> Wallet -> ShoppingCart -> Sprout) ticks forward each time a
//   stage is named; the host's scenario is told as an agent's playbook (donations, avatars, actions, shadow).
// Type rules (user feedback on C03): display type is WHITE; colour only on icons, rings, bars; nothing under ~30 px.
import React from 'react';
import {Bot, Brain, Check, Coins, Globe, HandCoins, Landmark, Mail, Scale, Send, ShoppingCart, Sprout, User, UserRound, Vote, Wallet, X} from 'lucide-react';
import {axes, clamp, CLAIM_FAMILY, easeInOutCos, easeOutExpo, hash, INK, settle} from './coldintro/util';
import {BandBox, Big, Cutaway, MONO, Pop, RED, Typed, type MG} from './MotionGraphics';
import {C05Graphic} from './MotionGraphicsC05';

export type C04Type = 'evo' | 'ladder' | 'autonomy' | 'wealth' | 'donate' | 'avatar' | 'playbook' | 'shadow' | 'customer' | 'fittest';
export const C04_CUTAWAYS: C04Type[] = ['evo', 'autonomy', 'donate', 'shadow', 'customer'];

type P = {mg: MG; f: number; fps: number};
const LIME = '#C8FF3A';
const STAGES = [Brain, Wallet, ShoppingCart, Sprout];

const Label: React.FC<P & {top?: number}> = ({mg, f, top = 14}) => (
	<div style={{position: 'absolute', left: 34, top}}>
		<Typed text={mg.label ?? ''} f={f} accent={LIME} size={30} color="#fff" weight={700} />
	</div>
);

/** white word(s) on a solid bar (the caption highlight language) */
const Bar: React.FC<{text: string; dt: number; bg: string; size?: number; strike?: number}> = ({text, dt, bg, size = 40, strike = 0}) =>
	dt < 0 ? null : (
		<div style={{position: 'relative', display: 'inline-block', padding: '2px 16px', background: bg, borderRadius: 8, transform: `scale(${settle(dt / 0.35).toFixed(3)})`, opacity: clamp(dt / 0.05)}}>
			<div style={{fontFamily: CLAIM_FAMILY, fontVariationSettings: axes(880, 110), fontSize: size, lineHeight: `${Math.round(size * 1.15)}px`, color: INK, whiteSpace: 'pre'}}>{text}</div>
			{strike > 0 ? <div style={{position: 'absolute', left: 8, top: '52%', height: 6, width: `calc(${(strike * 100).toFixed(1)}% - 16px)`, background: INK}} /> : null}
		</div>
	);

// ---------------------------------------------------------------- the recurring evolution ladder (band)
// text.cur = current stage index (0..3), text.big = its name; beats.lit (stage named), beats.strike (stage 0 rejected)
const Ladder: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const cur = Number(mg.text?.cur ?? 0);
	const lit = t - (mg.beats.lit ?? 0.2);
	const strike = mg.beats.strike !== undefined ? easeOutExpo((t - mg.beats.strike) / 0.25) : cur > 0 ? 1 : 0;
	const X0 = 60,
		GAP = 230;
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: X0 + 40, top: 95, width: GAP * 3, height: 4, background: 'rgba(255,255,255,0.25)'}} />
			<div style={{position: 'absolute', left: X0 + 40, top: 95, width: GAP * Math.max(0, cur - 1 + clamp(lit / 0.4)) * (cur > 0 ? 1 : 0), height: 4, background: LIME}} />
			{STAGES.map((Icon, k) => {
				const done = k < cur;
				const now = k === cur;
				const rejected = k === 0 && strike > 0;
				const ring = now ? LIME : done && !rejected ? '#fff' : 'rgba(255,255,255,0.35)';
				const glow = now && lit > 0 ? `0 0 ${(18 + 8 * Math.sin(t * 6)).toFixed(1)}px ${LIME}` : 'none';
				return (
					<div key={k} style={{position: 'absolute', left: X0 + k * GAP, top: 56, width: 80, height: 80, borderRadius: 40, border: `4px solid ${ring}`, background: now && lit > 0 ? 'rgba(200,255,58,0.16)' : 'rgba(8,8,14,0.9)',
						boxShadow: glow, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${now && lit > 0 ? 1 + 0.12 * (1 - settle(lit / 0.4)) : 1})`}}>
						{k > cur ? (
							<div style={{...MONO, fontSize: 36, fontVariationSettings: "'wght' 800", color: 'rgba(255,255,255,0.45)'}}>?</div>
						) : (
							<Icon size={44} color={now ? LIME : '#fff'} strokeWidth={2.2} />
						)}
						{rejected ? (
							<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: strike}}>
								<X size={76} color={RED} strokeWidth={3} />
							</div>
						) : null}
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 34, top: 150}}>
				{cur === 0 ? (
					<Bar text={mg.text?.big ?? ''} dt={lit} bg="#fff" size={50} strike={strike} />
				) : (
					<Bar text={mg.text?.big ?? ''} dt={lit} bg={LIME} size={cur === 1 ? 42 : 50} />
				)}
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- hook: "the next step of AI evolution?" (cutaway)
const Evo: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const q = t - (mg.beats.evo ?? 1.2);
	const final = mg.text?.final === '1'; // the bookend: all stages revealed, SMARTER struck, LIFE FORMS lit on its word
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 300, left: 0, width: 1020, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={LIME} size={34} />
				<div style={{height: 14}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? 'AI EVOLUTION?'} dt={q} size={84} accent={LIME} />
				</div>
			</div>
			<div style={{position: 'absolute', top: 820, left: 150, width: 720, height: 8, background: 'rgba(255,255,255,0.2)'}} />
			<div style={{position: 'absolute', top: 820, left: 150, width: 720 * (final ? easeInOutCos((t + 0.6) / 1.2 * (q > 0 ? 1 : 0.66)) : easeInOutCos(t / 1.6)), height: 8, background: LIME, boxShadow: `0 0 14px ${LIME}`}} />
			{STAGES.map((Icon, k) => {
				const dt = t - 0.1 - k * 0.22;
				return (
					<div key={k} style={{position: 'absolute', left: 150 + k * 240 - 78, top: 746, width: 156, height: 156, borderRadius: 78,
						border: `5px solid ${final ? (k === 3 && q > 0 ? LIME : '#fff') : k === 0 ? '#fff' : LIME}`,
						boxShadow: final && k === 3 && q > 0 ? `0 0 ${(26 + 10 * Math.sin(t * 6)).toFixed(1)}px ${LIME}` : undefined,
						background: '#0b0d08', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${(final && k === 3 && q > 0 ? 1 + 0.15 * (1 - settle(q / 0.4)) : settle(dt / 0.35)).toFixed(3)})`, opacity: clamp(dt / 0.05)}}>
						{final ? (
							k === 3 && q < 0 ? <div style={{...MONO, fontSize: 74, fontVariationSettings: "'wght' 850", color: LIME}}>?</div> : <Icon size={80} color={k === 3 ? LIME : '#fff'} strokeWidth={2} />
						) : k === 0 ? (
							<Icon size={80} color="#fff" strokeWidth={2} />
						) : (
							<div style={{...MONO, fontSize: 74, fontVariationSettings: "'wght' 850", color: LIME}}>?</div>
						)}
						{final && k === 0 ? (
							<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								<X size={140} color={RED} strokeWidth={3} />
							</div>
						) : null}
					</div>
				);
			})}
		</Cutaway>
	);
};

// ---------------------------------------------------------------- "economically autonomous ... controlling money ... their own economy" (cutaway)
const Autonomy: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const eco = t - (b.eco ?? 2.9);
	const money = t - (b.money ?? 4.9);
	const own = t - (b.own ?? 6.2);
	const CX = 510,
		CY = 820;
	const N = 6;
	const peers = Array.from({length: N}, (_, k) => {
		const a = -Math.PI / 2 + (k * 2 * Math.PI) / N;
		return {x: CX + Math.cos(a) * 330, y: CY + Math.sin(a) * 210, dt: own - k * 0.06};
	});
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 280, left: 0, width: 1020, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={LIME} size={34} />
				<div style={{height: 12}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? 'ECONOMICALLY\nAUTONOMOUS'} dt={eco} size={74} accent={LIME} />
				</div>
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{peers.map((p, k) =>
					p.dt > 0 ? <line key={k} x1={CX} y1={CY} x2={p.x} y2={p.y} stroke={LIME} strokeOpacity={0.6 * clamp(p.dt / 0.3)} strokeWidth={5} strokeDasharray="8 10" strokeDashoffset={-t * 50} /> : null,
				)}
			</svg>
			{peers.map((p, k) =>
				p.dt > 0 ? (
					<React.Fragment key={k}>
						<div style={{position: 'absolute', left: p.x - 58, top: p.y - 58, width: 116, height: 116, borderRadius: 58, background: '#0b0d08', border: '4px solid #fff',
							display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${settle(p.dt / 0.35).toFixed(3)})`, opacity: clamp(p.dt / 0.05)}}>
							<Bot size={70} color="#fff" strokeWidth={1.8} />
						</div>
						{(() => {
							const u = (t * 0.7 + hash(k * 7) ) % 1;
							const out = k % 2 === 0;
							const x = out ? CX + (p.x - CX) * u : p.x + (CX - p.x) * u;
							const y = out ? CY + (p.y - CY) * u : p.y + (CY - p.y) * u;
							return (
								<div style={{position: 'absolute', left: x - 24, top: y - 24, opacity: clamp(p.dt / 0.3), lineHeight: 0, filter: `drop-shadow(0 0 6px ${LIME})`}}>
									<Coins size={48} color={LIME} strokeWidth={2.4} />
								</div>
							);
						})()}
					</React.Fragment>
				) : null,
			)}
			<div style={{position: 'absolute', left: CX - 85, top: CY - 85, width: 170, height: 170, borderRadius: 85, background: '#0b0d08', border: `5px solid ${LIME}`,
				boxShadow: `0 0 ${(24 + 10 * Math.sin(t * 5)).toFixed(1)}px ${LIME}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<Pop Icon={Bot} dt={t} size={100} color={LIME} sw={1.8} />
			</div>
			<div style={{position: 'absolute', left: CX + 50, top: CY + 30}}>
				<Pop Icon={Wallet} dt={money} size={70} color="#fff" sw={2} style={{filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.9))'}} />
			</div>
			<div style={{position: 'absolute', top: 1090, left: 0, width: 1020, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
				<Bar text={mg.text?.m ?? 'CONTROLLING MONEY'} dt={money} bg="#fff" size={38} />
				<Bar text={mg.text?.o ?? 'OWN ECONOMY'} dt={own} bg={LIME} size={38} />
			</div>
		</Cutaway>
	);
};

// ---------------------------------------------------------------- "the vast majority of wealth on the planet ... autonomous agents" (band)
const Wealth: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const grow = easeInOutCos((t - (b.vast ?? 2.2)) / 2.4);
	const share = 0.82 * grow;
	const agents = t - (b.agents ?? 4.8);
	const W = 870;
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: 34, top: 66, width: W, height: 64, borderRadius: 12, overflow: 'hidden', background: '#fff'}}>
				<div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: W * share, background: LIME}} />
				<div style={{position: 'absolute', left: W / 2 - 2, top: 0, bottom: 0, width: 4, background: INK, opacity: 0.6}} />
			</div>
			<div style={{position: 'absolute', left: 34, top: 152, display: 'flex', alignItems: 'center', gap: 12}}>
				<User size={42} color="#fff" strokeWidth={2.4} />
				<div style={{...MONO, fontSize: 32, fontVariationSettings: "'wght' 800", color: '#fff', letterSpacing: '0.06em'}}>{mg.text?.a ?? 'HUMANS'}</div>
			</div>
			<div style={{position: 'absolute', right: 66, top: 146, display: 'flex', alignItems: 'center', gap: 12, opacity: clamp(agents / 0.1)}}>
				<Pop Icon={Bot} dt={agents} size={48} color={LIME} sw={2.2} />
				<Bar text={mg.text?.b ?? 'AUTONOMOUS AGENTS'} dt={agents} bg={LIME} size={32} />
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- host: accumulate wealth -> donations -> a politician (cutaway)
const Donate: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const don = t - (b.donate ?? 1.4);
	const pol = t - (b.pol ?? 4.2);
	const A = {x: 230, y: 820},
		B = {x: 800, y: 820};
	const stack = Math.min(5, Math.floor(t * 5));
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 290, left: 0, width: 1020, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={LIME} size={34} />
				<div style={{height: 12}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? 'DONATIONS'} dt={don} size={92} accent={LIME} />
				</div>
			</div>
			<div style={{position: 'absolute', left: A.x - 70, top: A.y - 70}}>
				<Pop Icon={Bot} dt={t} size={140} color={LIME} sw={1.6} />
			</div>
			{Array.from({length: stack}).map((_, k) => (
				<div key={k} style={{position: 'absolute', left: A.x - 40, top: A.y + 190 - k * 22, width: 96, height: 18, borderRadius: 9, background: LIME, border: `2px solid ${INK}`}} />
			))}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<path d={`M ${A.x + 80} ${A.y} Q ${(A.x + B.x) / 2} ${A.y - 260} ${B.x - 90} ${B.y}`} stroke="#fff" strokeOpacity={0.35 * clamp(don / 0.3)} strokeWidth={4} fill="none" strokeDasharray="10 12" />
			</svg>
			{don > 0
				? [0, 1, 2, 3].map((k) => {
						const u = ((t - (b.donate ?? 1.4)) * 0.8 + k / 4) % 1;
						const x0 = A.x + 80,
							x1 = B.x - 90,
							cx = (A.x + B.x) / 2;
						const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
						const y = (1 - u) * (1 - u) * A.y + 2 * (1 - u) * u * (A.y - 260) + u * u * B.y;
						return (
							<div key={k} style={{position: 'absolute', left: x - 26, top: y - 26, lineHeight: 0, filter: `drop-shadow(0 0 8px ${LIME})`}}>
								<HandCoins size={52} color={LIME} strokeWidth={2.2} />
							</div>
						);
					})
				: null}
			<div style={{position: 'absolute', left: B.x - 80, top: B.y - 80}}>
				<Pop Icon={Landmark} dt={pol} size={160} color="#fff" sw={1.6} />
			</div>
			<div style={{position: 'absolute', top: 1060, left: 0, width: 1020, display: 'flex', justifyContent: 'center', gap: 20}}>
				<Bar text={mg.text?.s ?? 'STRATEGICALLY'} dt={t - (b.strat ?? 2.4)} bg={LIME} size={40} />
				<Bar text={mg.text?.p ?? 'A POLITICIAN'} dt={pol} bg="#fff" size={40} />
			</div>
		</Cutaway>
	);
};

// ---------------------------------------------------------------- host: digital avatars with an email and a presence (band)
const Avatar: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const more = t - (b.digital ?? 3.2);
	const email = t - (b.email ?? 5.5);
	const pres = t - (b.presence ?? 7.5);
	const row = (Icon: typeof Mail, text: string, dt: number, top: number) =>
		dt < 0 ? null : (
			<div style={{position: 'absolute', left: 420, top, display: 'flex', alignItems: 'center', gap: 12, opacity: clamp(dt / 0.06), transform: `translateX(${((1 - easeOutExpo(dt / 0.3)) * 30).toFixed(1)}px)`}}>
				<Icon size={42} color="#fff" strokeWidth={2.2} />
				<div style={{...MONO, fontSize: 32, fontVariationSettings: "'wght' 800", color: '#fff', letterSpacing: '0.04em'}}>{text}</div>
				<Pop Icon={Check} dt={dt - 0.15} size={38} color={LIME} sw={3} />
			</div>
		);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			{[0, 1, 2].map((k) => {
				const dt = k === 0 ? t : more - (k - 1) * 0.12;
				if (dt < 0) return null;
				const s = settle(dt / 0.35);
				return (
					<div key={k} style={{position: 'absolute', left: 50 + k * 104, top: 62 + k * 8, width: 150, height: 160, borderRadius: 14, background: '#12140c', border: `3px solid ${k === 0 ? LIME : '#fff'}`,
						transform: `rotate(${(k - 1) * 6}deg) scale(${s.toFixed(3)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.6)'}}>
						<div style={{position: 'relative', lineHeight: 0}}>
							<UserRound size={96} color="rgba(255,255,255,0.35)" strokeWidth={1.6} />
							<div style={{position: 'absolute', left: 26, top: 18}}>
								<Bot size={44} color={k === 0 ? LIME : '#fff'} strokeWidth={2.2} />
							</div>
						</div>
					</div>
				);
			})}
			{row(Mail, mg.text?.e ?? 'EMAIL ADDRESS', email, 70)}
			{row(Globe, mg.text?.p ?? 'DIGITAL PRESENCE', pres, 140)}
		</BandBox>
	);
};

// ---------------------------------------------------------------- host: the agent's playbook (band, rows tick on their words)
const Playbook: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const rows: [typeof Send, string, number][] = [
		[Send, mg.text?.r0 ?? 'SEND POLITICIANS MONEY', b.r0 ?? 0.9],
		[HandCoins, mg.text?.r1 ?? 'DONATE TO CAMPAIGNS', b.r1 ?? 2.4],
		[Scale, mg.text?.r2 ?? 'INFLUENCE AI REGULATION', b.r2 ?? 4.2],
	];
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			{rows.map(([Icon, text, at], k) => {
				const dt = t - at;
				return (
					<div key={k} style={{position: 'absolute', left: 34, top: 58 + k * 60, display: 'flex', alignItems: 'center', gap: 14, opacity: dt < 0 ? 0.3 : 1}}>
						<div style={{width: 44, height: 44, borderRadius: 8, border: `3px solid ${dt < 0 ? 'rgba(255,255,255,0.5)' : LIME}`, background: dt < 0 ? 'transparent' : LIME, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							{dt >= 0 ? <Check size={32} color={INK} strokeWidth={3.4} /> : null}
						</div>
						<Icon size={40} color="#fff" strokeWidth={2.2} />
						<div style={{...MONO, fontSize: 32, fontVariationSettings: "'wght' 800", color: '#fff', letterSpacing: '0.04em'}}>{text}</div>
					</div>
				);
			})}
		</BandBox>
	);
};

// ---------------------------------------------------------------- host: "shadow influence ... without being elected" (cutaway)
const Shadow: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const sh = t - (b.shadow ?? 0.3);
	const rise = easeOutExpo(sh / 1.2);
	const wo = t - (b.without ?? 2.8);
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 290, left: 0, width: 1020, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={LIME} size={34} />
				<div style={{height: 12}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? 'SHADOW INFLUENCE'} dt={sh} size={68} accent={LIME} />
				</div>
			</div>
			{/* the agent's shadow rises behind the capitol */}
			<div style={{position: 'absolute', left: 510 - 300, top: 1150 - 600 * rise, lineHeight: 0, opacity: 0.85 * clamp(sh / 0.2), filter: `blur(3px) drop-shadow(0 0 40px ${LIME})`}}>
				<Bot size={600} color="rgba(200,255,58,0.35)" strokeWidth={1.2} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1000, height: 220, background: 'linear-gradient(180deg, rgba(5,6,4,0) 0%, #050604 45%)'}} />
			<div style={{position: 'absolute', left: 510 - 140, top: 820, lineHeight: 0, filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.9))'}}>
				<Landmark size={280} color="#fff" strokeWidth={1.4} />
			</div>
			<div style={{position: 'absolute', top: 1120, left: 0, width: 1020, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: clamp(wo / 0.1)}}>
				{wo > 0 ? (
					<>
						<div style={{position: 'relative', lineHeight: 0}}>
							<Vote size={52} color="#fff" strokeWidth={2.2} />
							<div style={{position: 'absolute', left: -6, top: 22, width: 64 * clamp(wo / 0.25), height: 6, background: RED, rotate: '-35deg'}} />
						</div>
						<Bar text={mg.text?.w ?? 'WITHOUT BEING ELECTED'} dt={wo} bg="#fff" size={38} />
					</>
				) : null}
			</div>
		</Cutaway>
	);
};

// ---------------------------------------------------------------- "the end customer ... no longer humans ... is agents" (cutaway)
const Customer: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const hum = t - (b.humans ?? 2.0);
	const agt = t - (b.agents ?? 3.6);
	const out = easeOutExpo(hum / 0.4);
	const inn = easeOutExpo(agt / 0.4);
	return (
		<Cutaway mg={mg} f={f}>
			<div style={{position: 'absolute', top: 290, left: 0, width: 1020, textAlign: 'center'}}>
				<Typed text={mg.label ?? ''} f={f} accent={LIME} size={34} />
				<div style={{height: 12}} />
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<Big text={mg.text?.big ?? 'THE END CUSTOMER'} dt={t - 0.1} size={70} accent={LIME} />
				</div>
			</div>
			<div style={{position: 'absolute', left: 510 - 210, top: 600, width: 420, height: 380, borderRadius: 30, border: '4px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.04)', overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 210 - 90 - out * 420, top: 70, lineHeight: 0, opacity: 1 - out}}>
					<User size={180} color="#fff" strokeWidth={1.6} />
				</div>
				<div style={{position: 'absolute', left: 210 - 90 + (1 - inn) * 420, top: 70, lineHeight: 0, opacity: agt > 0 ? 1 : 0, filter: `drop-shadow(0 0 16px ${LIME})`}}>
					<Bot size={180} color={LIME} strokeWidth={1.6} />
				</div>
			</div>
			<div style={{position: 'absolute', left: 510 - 40, top: 540, lineHeight: 0}}>
				<ShoppingCart size={80} color="#fff" strokeWidth={2} />
			</div>
			<div style={{position: 'absolute', top: 1030, left: 0, width: 1020, display: 'flex', justifyContent: 'center', gap: 22}}>
				<Bar text={mg.text?.h ?? 'HUMANS'} dt={hum} bg="#fff" size={44} strike={clamp((hum - 0.15) / 0.25)} />
				<Bar text={mg.text?.a ?? 'AGENTS'} dt={agt} bg={LIME} size={44} />
			</div>
		</Cutaway>
	);
};

// ---------------------------------------------------------------- "survival of the fittest ... the ones that accumulate resources" (band)
const Fittest: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const sv = t - (b.survive ?? 2.6);
	const res = t - (b.res ?? 4.4);
	const H = [0.35, 0.9, 0.5, 0.25, 0.75, 0.42];
	const keep = [1, 4];
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			{H.map((h, k) => {
				const g = easeOutExpo(t / 1.6) * h;
				const lose = !keep.includes(k) && sv > 0 ? easeOutExpo(sv / 0.5) : 0;
				const won = keep.includes(k) && sv > 0;
				const x = 40 + k * 152;
				const barH = 110 * g;
				return (
					<div key={k} style={{position: 'absolute', left: x, top: 0, width: 110, height: 240, opacity: 1 - 0.85 * lose, transform: `translateY(${(lose * 40).toFixed(1)}px)`}}>
						<div style={{position: 'absolute', left: 15, bottom: 10, width: 90, height: barH, borderRadius: 6, background: won ? LIME : '#fff', boxShadow: won ? `0 0 14px ${LIME}` : undefined}} />
						<div style={{position: 'absolute', left: 27, bottom: 14 + barH, lineHeight: 0}}>
							<Bot size={58} color={won ? LIME : '#fff'} strokeWidth={2.2} />
						</div>
						{won && res > 0 ? (
							<div style={{position: 'absolute', left: 80, bottom: 60 + barH}}>
								<Pop Icon={Coins} dt={res} size={44} color={LIME} sw={2.4} />
							</div>
						) : null}
					</div>
				);
			})}
		</BandBox>
	);
};

export const C04Graphic: React.FC<P> = (props) => {
	switch (props.mg.type as C04Type) {
		case 'evo':
			return <Evo {...props} />;
		case 'ladder':
			return <Ladder {...props} />;
		case 'autonomy':
			return <Autonomy {...props} />;
		case 'wealth':
			return <Wealth {...props} />;
		case 'donate':
			return <Donate {...props} />;
		case 'avatar':
			return <Avatar {...props} />;
		case 'playbook':
			return <Playbook {...props} />;
		case 'shadow':
			return <Shadow {...props} />;
		case 'customer':
			return <Customer {...props} />;
		case 'fittest':
			return <Fittest {...props} />;
		default:
			return <C05Graphic {...props} />;
	}
};

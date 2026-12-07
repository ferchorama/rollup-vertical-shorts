// C07 ("why Celestia removed token-holder governance") motion graphics. Own visual language: a COMMIT GRAPH in cyan:
// chains of blocks that fork, rulebooks written by a community, a governance module pulled out of the stack, a
// token-weighted balance tipping to a whale. Distinct from C01-C06 (cards, map/paper, lime evolution, violet schematic,
// orange blueprint). Type rules: display type WHITE; colour only on shapes/icons; nothing under ~30 px.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Bot, Coins, Crown, GitFork, Heart, Landmark, ScrollText, Trophy, Users, Vote, Wallet, X} from 'lucide-react';
import {clamp, easeInOutCos, easeOutCubic, easeOutExpo, hash, settle} from './coldintro/util';
import {BandBox, Cutaway, MONO, Pop, RED, Typed, type MG} from './MotionGraphics';
import {Chip, Word} from './MotionGraphicsC05';
import {C08Graphic} from './MotionGraphicsC08';

export type C07Type = 'social' | 'rulebook' | 'fork' | 'feature' | 'module' | 'whale' | 'feds';
export const C07_CUTAWAYS: string[] = ['rulebook', 'fork', 'module', 'whale', 'feds'];

type P = {mg: MG; f: number; fps: number};
const CY = '#2EE6FF';

/** backdrop: faint vertical commit lanes with nodes drifting down */
const Commits: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill style={{background: 'radial-gradient(110% 70% at 50% 40%, #071c22 0%, #050d10 62%, #030506 100%)'}}>
		{Array.from({length: 9}).map((_, k) => {
			const x = 70 + k * 115;
			return (
				<React.Fragment key={k}>
					<div style={{position: 'absolute', left: x, top: 0, bottom: 0, width: 2, background: 'rgba(46,230,255,0.07)'}} />
					{Array.from({length: 4}).map((__, j) => {
						const y = ((f * (0.8 + hash(k) * 0.8) + j * 520 + hash(k * 3 + j) * 400) % 2100) - 80;
						return <div key={j} style={{position: 'absolute', left: x - 7, top: y, width: 16, height: 16, borderRadius: 8, border: '2px solid rgba(46,230,255,0.28)'}} />;
					})}
				</React.Fragment>
			);
		})}
	</AbsoluteFill>
);
const CG: React.FC<{mg: MG; f: number; children: React.ReactNode}> = ({mg, f, children}) => (
	<Cutaway mg={{...mg, bg: 'ink'}} f={f}>
		<Commits f={f} />
		{children}
	</Cutaway>
);
const Head: React.FC<P & {top?: number}> = ({mg, f, top = 270}) => (
	<div style={{position: 'absolute', top, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
		<Typed text={mg.label ?? ''} f={f} accent={CY} size={36} />
	</div>
);
const Label: React.FC<P> = ({mg, f}) => (
	<div style={{position: 'absolute', left: 40, top: 14}}>
		<Typed text={mg.label ?? ''} f={f} accent={CY} size={30} color="#fff" weight={700} />
	</div>
);
const Block: React.FC<{x: number; y: number; s?: number; c?: string; dt: number; glow?: boolean; link?: boolean}> = ({x, y, s = 90, c = '#fff', dt, glow, link = true}) => (
	<div style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: 14, border: `5px solid ${c}`, background: c === '#fff' ? 'rgba(10,20,24,0.92)' : 'rgba(46,230,255,0.16)',
		transform: `scale(${settle(dt / 0.35).toFixed(3)})`, opacity: clamp(dt / 0.05), boxShadow: glow ? `0 0 18px ${c}` : undefined}}>
		{link ? <div style={{position: 'absolute', left: -s * 0.42, top: s / 2 - 6, width: s * 0.36, height: 7, background: c}} /> : null}
	</div>
);

// ---------------------------------------------------------------- "the whole purpose of a blockchain is the social consensus layer" (band)
const Social: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const s = t - (mg.beats.social ?? 1.6);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			{Array.from({length: 5}).map((_, k) => <Block key={k} x={40 + k * 105} y={140} s={72} dt={t - 0.1 - k * 0.07} link={k > 0} />)}
			<div style={{position: 'absolute', left: 40, top: 58, width: 492, height: 62, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${s > 0 ? CY : 'rgba(255,255,255,0.35)'}`, background: s > 0 ? 'rgba(46,230,255,0.14)' : 'transparent',
				boxShadow: s > 0 ? `0 0 ${(14 + 6 * Math.sin(t * 6)).toFixed(1)}px ${CY}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'space-around', opacity: clamp((t - 0.3) / 0.1)}}>
				{Array.from({length: 5}).map((_, k) => <Users key={k} size={40} color={s > 0 ? CY : '#fff'} strokeWidth={2.2} />)}
			</div>
			<div style={{position: 'absolute', left: 570, top: 72, width: 390, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.big ?? 'SOCIAL LAYER'} dt={s} bg={CY} size={36} />
			</div>
			<div style={{position: 'absolute', left: 570, top: 150, width: 390, display: 'flex', justifyContent: 'center', opacity: clamp(t / 0.2)}}><Word text={mg.text?.b ?? 'THE CHAIN'} size={34} o={0.9} /></div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- "a group of people with a certain set of values ... define the rules ... protocol rules" (cutaway)
const Rulebook: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const ppl = t - (b.people ?? 1.0);
	const val = t - (b.values ?? 2.5);
	const def = t - (b.define ?? 4.0);
	const rul = t - (b.rules ?? 6.0);
	const drop = easeInOutCos(rul / 0.7);
	const lines = Math.floor(clamp(def / 1.4) * 5);
	return (
		<CG mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{Array.from({length: 5}).map((_, k) => (
				<div key={k} style={{position: 'absolute', left: 190 + k * 135, top: 380}}>
					<Pop Icon={Users} dt={ppl - k * 0.08} size={100} color="#fff" sw={2} />
				</div>
			))}
			{Array.from({length: 5}).map((_, k) => (
				<div key={k} style={{position: 'absolute', left: 222 + k * 135, top: 340}}>
					<Pop Icon={Heart} dt={val - k * 0.06} size={40} color={CY} sw={2.6} />
				</div>
			))}
			{/* the rulebook being written, then lowered onto the chain */}
			<div style={{position: 'absolute', left: 330, top: 530 + 150 * drop, width: 360, height: 250 - 80 * drop, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${CY}`, background: 'rgba(8,24,30,0.95)', opacity: clamp(def / 0.1), overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 22, top: 18, lineHeight: 0}}><ScrollText size={56} color={CY} strokeWidth={2.2} /></div>
				{Array.from({length: lines}).map((_, k) => <div key={k} style={{position: 'absolute', left: 100, top: 30 + k * 40, width: 220 - (k % 2) * 60, height: 12, borderRadius: 6, background: '#fff'}} />)}
			</div>
			{/* the rules flow down into the chain */}
			{drop > 0.6 ? [0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 400 + k * 110, top: 852, width: 6, height: 36, borderRadius: 3, background: CY, opacity: 0.5 + 0.5 * Math.sin(t * 9 + k)}} />) : null}
			{Array.from({length: 6}).map((_, k) => <Block key={k} x={90 + k * 140} y={890} s={96} dt={t - 0.1 - k * 0.06} c={rul - 0.7 - k * 0.08 > 0 ? CY : '#fff'} glow={rul - 0.7 - k * 0.08 > 0} link={k > 0} />)}
			<div style={{position: 'absolute', top: 1025, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.big ?? 'PROTOCOL RULES'} dt={rul - 0.5} bg={CY} size={44} />
			</div>
		</CG>
	);
};

// ---------------------------------------------------------------- "they can hard fork the chain ... change the rules by hard forking" (cutaway)
const Fork: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const fk = t - (mg.beats.fork ?? 0.6);
	const ch = t - (mg.beats.change ?? 2.0);
	const up = easeInOutCos(fk / 0.7);
	const Y = 860;
	return (
		<CG mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{Array.from({length: 4}).map((_, k) => <Block key={k} x={70 + k * 130} y={Y} s={96} dt={t - 0.05 - k * 0.06} link={k > 0} />)}
			{/* old branch continues flat, dimmed */}
			{Array.from({length: 3}).map((_, k) => (
				<div key={k} style={{opacity: 1 - 0.6 * up}}>
					<Block x={590 + k * 130} y={Y} s={96} dt={t - 0.3 - k * 0.06} />
				</div>
			))}
			{/* new branch rises */}
			{fk > 0
				? Array.from({length: 3}).map((_, k) => <Block key={k} x={590 + k * 130} y={Y - 230 * up} s={96} c={CY} glow dt={fk - 0.2 - k * 0.1} link={k > 0} />)
				: null}
			{fk > 0 ? <div style={{position: 'absolute', left: 560, top: Y + 48, width: 260 * up, height: 7, background: CY, transformOrigin: '0 50%', transform: `rotate(${-41 * up}deg)`}} /> : null}
			<div style={{position: 'absolute', left: 250, top: Y - 400}}><Pop Icon={GitFork} dt={fk} size={110} color={CY} sw={2.2} /></div>
			{/* v3 (user: "This does not make any sense"): the community STANDS ON the old chain, then walks along the
			    fork onto the new branch. They travel above the blocks, never through them. */}
			{Array.from({length: 3}).map((_, k) => {
				const p = easeInOutCos((ch - (2 - k) * 0.12) / 0.8); // the front walker leaves first, so they never pass through each other
				const x0 = 86 + k * 130, y0 = Y - 78;               // on top of old blocks 1-3
				const x1 = 606 + k * 130, y1 = Y - 230 - 78;        // on top of the three new blocks
				return (
					<div key={k} style={{position: 'absolute', left: x0 + (x1 - x0) * p, top: y0 + (y1 - y0) * p - 110 * Math.sin(Math.PI * p) + 6 * Math.sin(t * 7 + k), opacity: clamp((t - 0.2) / 0.1), lineHeight: 0}}>
						<Users size={64} color={p > 0.5 ? CY : '#fff'} strokeWidth={2.2} />
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 86, top: Y + 130, ...MONO, fontSize: 30, fontVariationSettings: "'wght' 760", letterSpacing: 2, color: '#fff', opacity: clamp((t - 0.3) / 0.2) * (1 - clamp((ch - 0.2) / 0.3))}}>THE COMMUNITY</div>
			<div style={{position: 'absolute', left: 590, top: Y - 230 - 200}}>
				<Chip text={mg.text?.big ?? 'NEW RULES'} dt={ch - 0.2} bg={CY} size={42} />
			</div>
		</CG>
	);
};

// ---------------------------------------------------------------- "hard forking ... gives the social consensus layer power to change the rules ... based on their values" (band)
const Feature: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const most = t - (mg.beats.most ?? 1.0);
	return (
		<BandBox mg={mg} f={f} fps={fps}>
			<Label mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: 50, top: 70}}><Pop Icon={GitFork} dt={t - 0.1} size={100} color={CY} sw={2} /></div>
			<div style={{position: 'absolute', left: 175, top: 70}}><Pop Icon={Trophy} dt={most} size={100} color="#FFD23F" sw={2} /></div>
			<div style={{position: 'absolute', left: 300, top: 60, width: 660, display: 'flex', justifyContent: 'center', opacity: clamp(t / 0.2)}}><Word text={mg.text?.a ?? 'HARD FORKING'} size={46} /></div>
			<div style={{position: 'absolute', left: 300, top: 132, width: 660, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.big ?? 'MOST IMPORTANT FEATURE'} dt={most} bg={CY} size={34} />
			</div>
		</BandBox>
	);
};

// ---------------------------------------------------------------- "token holder governance ... we went to great lengths to remove the Cosmos governance module" (cutaway)
const Module: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const tok = t - (b.token ?? 0.8);
	const rm = t - (b.remove ?? 5.0);
	const cos = t - (b.cosmos ?? 6.0);
	const out = easeInOutCos(rm / 0.8);
	return (
		<CG mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			{/* the chain's module stack */}
			<div style={{position: 'absolute', left: 170, top: 420, width: 680, height: 560, borderRadius: 22, border: '4px dashed rgba(255,255,255,0.45)', opacity: clamp(t / 0.1)}} />
			{Array.from({length: 3}).map((_, k) => (
				<div key={k} style={{position: 'absolute', left: 220, top: 460 + k * 130, width: 580, height: 100, borderRadius: 14, border: '4px solid #fff', background: 'rgba(10,20,24,0.92)', transform: `scale(${settle((t - 0.1 - k * 0.1) / 0.35).toFixed(3)})`, opacity: clamp((t - 0.1 - k * 0.1) / 0.05)}}>
					{Array.from({length: 4}).map((__, j) => <div key={j} style={{position: 'absolute', left: 30 + j * 135, top: 38, width: 100, height: 22, borderRadius: 6, background: 'rgba(255,255,255,0.3)'}} />)}
				</div>
			))}
			{/* the governance module: lit on "token", then pulled out and dropped */}
			<div style={{position: 'absolute', left: 220 + 420 * out, top: 850 + 120 * easeOutCubic((rm - 0.6) / 0.6), width: 580, height: 110, borderRadius: 14, border: `5px solid ${tok > 0 ? CY : '#fff'}`, background: 'rgba(46,230,255,0.16)',
				transform: `rotate(${12 * easeOutCubic((rm - 0.6) / 0.6)}deg)`, opacity: clamp((t - 0.4) / 0.1) * (1 - clamp((rm - 0.9) / 0.4)), display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px',
				boxShadow: tok > 0 && rm < 0 ? `0 0 ${(18 + 8 * Math.sin(t * 7)).toFixed(1)}px ${CY}` : undefined}}>
				<Vote size={58} color={CY} strokeWidth={2.2} />
				<Coins size={58} color={CY} strokeWidth={2.2} />
				<Word text={mg.text?.m ?? 'GOVERNANCE'} size={50} />
				{rm > 0.4 ? <div style={{marginLeft: 'auto', lineHeight: 0, opacity: easeOutExpo((rm - 0.4) / 0.3)}}><X size={80} color={RED} strokeWidth={3} /></div> : null}
			</div>
			<div style={{position: 'absolute', top: 330, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				<Chip text={mg.text?.big ?? 'COSMOS GOVERNANCE MODULE'} dt={cos} bg="#fff" size={40} strike={clamp((cos - 0.3) / 0.3)} />
			</div>
		</CG>
	);
};

// ---------------------------------------------------------------- "whoever has the most tokens ... you're already screwed when AI becomes economic" (band)
// v5 (user: "From 'If the rules of your chain ...' to '...becomes economic' there are too many cuts"): a FULL-FRAME
// cutaway over "whoever has the most tokens ... you're already screwed when AI becomes economic". It starts on a cut
// and ends on the cut to Andy, so the stammer cuts inside are never seen.
// Story (house style, concrete): many small holders with one coin each vs. one big holder with a coin tower. The crown
// (= who makes the rules) lands on the biggest tower. Then a robot rolls in with a taller tower and takes the crown.
const Tower: React.FC<{x: number; base: number; n: number; c: string; t: number; k: number}> = ({x, base, n, c, t, k}) => (
	<>
		{Array.from({length: Math.max(0, Math.floor(n))}).map((_, i) => (
			<div key={i} style={{position: 'absolute', left: x + 2 * Math.sin(t * 3 + i + k), top: base - (i + 1) * 22, width: 96, height: 18, borderRadius: 9, border: `3px solid ${c}`, background: 'rgba(8,20,26,0.9)', boxSizing: 'border-box'}} />
		))}
	</>
);
const Whale: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const most = t - (b.most ?? 0.6);
	const scr = t - (b.screwed ?? 1.6);
	const ai = t - (b.ai ?? 2.3);
	const BASE = 960;
	const grow = easeOutExpo(most / 0.6);
	const botIn = easeInOutCos((ai + 0.35) / 0.6);           // the robot rolls in just before "AI"
	const take = easeInOutCos((ai - 0.15) / 0.5);            // ...and the crown flies over to it
	const whaleX = 540, botX = 1100 - 370 * botIn;
	const crownX0 = whaleX + 18, crownY0 = BASE - 22 * (4 + 6 * grow) - 150;
	const crownX1 = botX + 18, crownY1 = BASE - 22 * 12 - 150;
	const cx = crownX0 + (crownX1 - crownX0) * take;
	const cyy = crownY0 + (crownY1 - crownY0) * take - 35 * Math.sin(Math.PI * take) + 6 * Math.sin(t * 4);
	return (
		<CG mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', top: 340, left: 0, width: 1020, display: 'flex', justifyContent: 'center'}}>
				{scr > 0
					? <Chip text={mg.text?.big ?? "YOU'RE ALREADY SCREWED"} dt={scr} bg={RED} size={44} />
					: <Chip text={mg.text?.a ?? 'MOST TOKENS MAKE THE RULES'} dt={most} bg={CY} size={42} />}
			</div>
			<div style={{position: 'absolute', inset: 0, transformOrigin: '510px 1040px', transform: 'translateX(52px) scale(1.2)'}}>
			{/* many small holders, one coin each */}
			{Array.from({length: 4}).map((_, k) => (
				<React.Fragment key={k}>
					<div style={{position: 'absolute', left: 90 + k * 95, top: BASE - 150 + 4 * Math.sin(t * 3.4 + k), lineHeight: 0, opacity: clamp((t - k * 0.05) / 0.15)}}><Users size={80} color="#fff" strokeWidth={2} /></div>
					<div style={{position: 'absolute', left: 100 + k * 95, top: BASE - 22, width: 60, height: 18, borderRadius: 9, border: `3px solid ${CY}`, boxSizing: 'border-box', opacity: clamp((t - 0.1 - k * 0.05) / 0.15)}} />
				</React.Fragment>
			))}
			{/* the big holder and its tower */}
			<Tower x={whaleX} base={BASE} n={4 + 6 * grow} c={ai > 0 ? 'rgba(255,255,255,0.5)' : CY} t={t} k={0} />
			<div style={{position: 'absolute', left: whaleX + 4, top: BASE + 12, lineHeight: 0}}><Pop Icon={Wallet} dt={t - 0.1} size={88} color="#fff" sw={2} /></div>
			{/* the robot rolls in with a taller tower */}
			{ai > -0.4 ? (
				<>
					<Tower x={botX} base={BASE} n={12 * botIn} c={RED} t={t} k={2} />
					<div style={{position: 'absolute', left: botX + 4, top: BASE + 12 + 5 * Math.sin(t * 9), lineHeight: 0}}><Bot size={88} color={RED} strokeWidth={2.2} /></div>
				</>
			) : null}
			{/* the crown: who makes the rules */}
			<div style={{position: 'absolute', left: cx, top: cyy, lineHeight: 0, transform: `rotate(${(8 * Math.sin(t * 3)).toFixed(1)}deg) scale(${settle(most / 0.35).toFixed(3)})`, opacity: clamp(most / 0.05), filter: `drop-shadow(0 0 ${(12 + 6 * Math.sin(t * 5)).toFixed(1)}px #FFD23F)`}}>
				<Crown size={64} color="#FFD23F" strokeWidth={2.4} />
			</div>
			<div style={{position: 'absolute', left: 90, top: BASE + 30, ...MONO, fontSize: 28, fontVariationSettings: "'wght' 760", letterSpacing: 2, color: '#fff', opacity: clamp((t - 0.3) / 0.2)}}>HOLDERS</div>
			{ai > 0.3 ? <div style={{position: 'absolute', left: botX + 30, top: BASE + 110, ...MONO, fontSize: 28, fontVariationSettings: "'wght' 760", letterSpacing: 2, color: '#fff', opacity: clamp((ai - 0.3) / 0.2)}}>AI</div> : null}
			</div>
		</CG>
	);
};

// ---------------------------------------------------------------- his hypothetical: "the CIA's venture arm accumulating as much Celestia as possible ... run by the feds" (cutaway)
const Feds: React.FC<P> = ({mg, f, fps}) => {
	const t = f / fps;
	const b = mg.beats;
	const cia = t - (b.cia ?? 2.0);
	const acc = t - (b.acc ?? 3.2);
	const feds = t - (b.feds ?? 6.0);
	const hold = clamp(acc / 2.6) * 0.72;
	const Y = 1000;
	return (
		<CG mg={mg} f={f}>
			<Head mg={mg} f={f} fps={fps} />
			<div style={{position: 'absolute', left: 120, top: 380}}><Pop Icon={Landmark} dt={cia} size={170} color={feds > 0 ? RED : '#fff'} sw={1.8} /></div>
			<div style={{position: 'absolute', left: 330, top: 440}}><Chip text={mg.text?.v ?? 'VENTURE ARM'} dt={cia - 0.2} bg="#fff" size={46} /></div>
			{/* tokens streaming in */}
			{acc > 0
				? Array.from({length: 10}).map((_, k) => {
						const ph = ((t * 1.3 + k / 10) % 1);
						return <div key={k} style={{position: 'absolute', left: 900 - ph * 620, top: 640 - Math.sin(ph * Math.PI) * 60, lineHeight: 0, opacity: hold < 0.72 ? 1 : 0.3}}><Coins size={44} color={CY} strokeWidth={2.4} /></div>;
					})
				: null}
			{/* holdings bar with the majority line */}
			<div style={{position: 'absolute', left: 120, top: 760, width: 780, height: 60, borderRadius: 12, border: '4px solid rgba(255,255,255,0.6)', opacity: clamp(acc / 0.1)}}>
				<div style={{position: 'absolute', left: 6, top: 6, bottom: 6, width: (780 - 12) * hold, borderRadius: 8, background: hold > 0.5 ? RED : CY}} />
				<div style={{position: 'absolute', left: 390, top: -16, bottom: -16, width: 4, background: '#fff'}} />
			</div>
			<div style={{position: 'absolute', left: 120 + 392 - 200, width: 400, top: 712, display: 'flex', justifyContent: 'center', opacity: clamp(acc / 0.1)}}>
				<div style={{...MONO, fontSize: 26, fontVariationSettings: "'wght' 760", color: '#fff', letterSpacing: 3}}>MOST TOKENS</div>
			</div>
			<div style={{position: 'absolute', left: 120, top: 830, opacity: clamp(acc / 0.1)}}>
				<div style={{...MONO, fontSize: 32, fontVariationSettings: "'wght' 760", color: '#fff'}}>AS MUCH AS POSSIBLE</div>
			</div>
			{/* the chain: flips to their control */}
			{Array.from({length: 6}).map((_, k) => <Block key={k} x={110 + k * 140} y={Y} s={90} dt={t - 0.2 - k * 0.05} c={feds - k * 0.06 > 0 ? RED : '#fff'} glow={feds - k * 0.06 > 0} link={k > 0} />)}
		</CG>
	);
};

export const C07Graphic: React.FC<P> = (props) => {
	switch (props.mg.type as C07Type) {
		case 'social':
			return <Social {...props} />;
		case 'rulebook':
			return <Rulebook {...props} />;
		case 'fork':
			return <Fork {...props} />;
		case 'feature':
			return <Feature {...props} />;
		case 'module':
			return <Module {...props} />;
		case 'whale':
			return <Whale {...props} />;
		case 'feds':
			return <Feds {...props} />;
		default:
			return <C08Graphic {...props} />;
	}
};

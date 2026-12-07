// Information graphic for verified numbers / key terms, in the cold-intro type system:
// JetBrains Mono label typed on (like Tag), Archivo expanded figures born thin and swelling to 900
// (like Claim), solid accent bar with ink knock-out (like Highlight). Only ever shows text that is
// spoken in the clip; build_props.py checks every card string against the transcript.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {axes, clamp, CLAIM_FAMILY, easeOutExpo, INK, MONO_FAMILY, settle} from './coldintro/util';

export type Card = {
	from: number;
	frames: number;
	top: number; // px from the top of the 1080x1920 frame (inside the X safe zone)
	cx: number; // horizontal centre
	label: string;
	accent: string;
	/** one figure, or a from -> to swap (`swapAt` frames after the card starts) */
	value: string;
	note?: string;
	to?: string;
	toNote?: string;
	swapAt?: number;
	size: number;
};

const Figure: React.FC<{text: string; dt: number; size: number; accent: string; struck?: number; bar?: boolean}> = ({
	text,
	dt,
	size,
	accent,
	struck = 0,
	bar = false,
}) => {
	if (dt < 0) return null;
	const p = easeOutExpo(dt / 0.3);
	const rise = (1 - settle(dt / 0.36)) * 0.3 * size;
	const bp = bar ? easeOutExpo((dt - 0.06) / 0.24) : 0;
	return (
		<div style={{position: 'relative', display: 'inline-block', transform: `translateY(${rise.toFixed(1)}px)`, opacity: clamp(dt / 0.04)}}>
			{bar ? (
				<div
					style={{
						position: 'absolute',
						left: -0.12 * size,
						top: 0.06 * size,
						height: size * 1.02,
						width: `calc(${(bp * 100).toFixed(1)}% + ${(0.24 * size * bp).toFixed(1)}px)`,
						background: accent,
						boxShadow: `0 10px 40px rgba(0,0,0,0.45), 0 0 ${(30 * (1 - bp) + 6).toFixed(0)}px ${accent}`,
					}}
				/>
			) : null}
			<div
				style={{
					position: 'relative',
					fontFamily: CLAIM_FAMILY,
					fontVariationSettings: axes(160 + 740 * p, 80 + 45 * p),
					fontSize: size,
					lineHeight: `${Math.round(size * 1.12)}px`,
					whiteSpace: 'pre',
					color: bar && bp > 0.5 ? INK : '#fff',
					textShadow: bar && bp > 0.5 ? undefined : `${(0.035 * size * p).toFixed(1)}px ${(0.035 * size * p).toFixed(1)}px 0 ${accent}, 0 6px 22px rgba(0,0,0,0.55)`,
					opacity: 1 - 0.45 * struck,
				}}
			>
				{text}
			</div>
			{struck > 0 ? (
				<div
					style={{
						position: 'absolute',
						left: -0.05 * size,
						top: size * 0.56,
						height: Math.max(6, size * 0.08),
						width: `${(struck * 110).toFixed(1)}%`,
						background: accent,
						boxShadow: `0 0 18px ${accent}`,
					}}
				/>
			) : null}
		</div>
	);
};

export const InfoCard: React.FC<{card: Card; fps: number}> = ({card, fps}) => {
	const f = useCurrentFrame();
	const t = f / fps;
	const out = clamp((card.frames - f) / 6); // 6-frame exit
	const exitY = (1 - easeOutExpo(out)) * -40;
	const typed = Math.max(0, Math.floor((f - 2) * 1.8));
	const label = card.label.slice(0, typed);
	const swapT = card.swapAt != null ? card.swapAt / fps : null;
	const struck = swapT != null ? easeOutExpo((t - swapT) / 0.22) : 0;
	return (
		<AbsoluteFill style={{pointerEvents: 'none', opacity: out, transform: `translateY(${exitY.toFixed(1)}px)`}}>
			<div style={{position: 'absolute', top: card.top, left: card.cx - 470, width: 940, textAlign: 'center'}}>
				<div
					style={{
						display: 'inline-flex',
						alignItems: 'center',
						gap: 14,
						fontFamily: MONO_FAMILY,
						fontVariationSettings: "'wght' 720",
						fontSize: 34,
						letterSpacing: '0.14em',
						color: '#fff',
						textShadow: '0 2px 10px rgba(0,0,0,0.7)',
						whiteSpace: 'pre',
						minHeight: 40,
					}}
				>
					<div style={{width: 14, height: 14, background: card.accent, boxShadow: `0 0 12px ${card.accent}`, transform: `scale(${easeOutExpo(f / 10)})`}} />
					{label}
					{typed < card.label.length + 6 && Math.floor(f / 4) % 2 === 0 ? <span style={{color: card.accent}}>▍</span> : null}
				</div>
				<div style={{marginTop: 10, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 34}}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<Figure text={card.value} dt={t - 0.12} size={card.size} accent={card.accent} struck={struck} />
						{card.note ? <Note text={card.note} dt={t - 0.3} /> : null}
					</div>
					{card.to && swapT != null ? (
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<Figure text={card.to} dt={t - swapT} size={card.size} accent={card.accent} bar />
							{card.toNote ? <Note text={card.toNote} dt={t - swapT - 0.15} /> : null}
						</div>
					) : null}
				</div>
			</div>
		</AbsoluteFill>
	);
};

const Note: React.FC<{text: string; dt: number}> = ({text, dt}) =>
	dt < 0 ? null : (
		<div
			style={{
				marginTop: 6,
				fontFamily: MONO_FAMILY,
				fontVariationSettings: "'wght' 520",
				fontSize: 28,
				letterSpacing: '0.2em',
				color: 'rgba(255,255,255,0.78)',
				textShadow: '0 2px 10px rgba(0,0,0,0.7)',
				opacity: clamp(dt / 0.15),
				whiteSpace: 'pre',
			}}
		>
			{text}
		</div>
	);

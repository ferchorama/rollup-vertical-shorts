// Stinger transition for @remotion/transitions: a branded full-frame wipe (cold-intro palette) travels right -> left,
// fully covers the picture at progress 0.5, and the hard cut happens underneath it at exactly that point.
// Placement on the beat is done by plan.py (the midpoint of the transition is nudged onto a beat).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {ACCENT, INK, MONO_FAMILY} from './coldintro/util';

export type StingerProps = {width: number; height: number; colors: string[]; label: string};

// slow through the middle (the frame is covered while the cut happens), fast at both ends
const travel = (p: number) => {
	const d = 2 * p - 1;
	return 0.5 + 0.5 * Math.sign(d) * Math.pow(Math.abs(d), 1.7);
};

const Slabs: React.FC<{p: number} & StingerProps> = ({p, width: W, height: H, colors, label}) => {
	if (p <= 0 || p >= 1) return null;
	const SKEW = 12;
	const lean = H * Math.tan((SKEW * Math.PI) / 180); // horizontal shift top-to-bottom caused by the skew
	const stripes = [120, 160]; // leading / trailing colour stripes (px)
	const ink = W + 2 * lean + 160; // the ink slab alone covers the whole skewed frame at the midpoint
	const groupW = 2 * (stripes[0] + stripes[1]) + ink;
	// start / end fully off-frame INCLUDING the skew lean (top and bottom corners), or a sliver stays visible
	const x0 = W + lean / 2 + 40, x1 = -groupW - lean / 2 - 40;
	const x = x0 + (x1 - x0) * travel(p);
	const band = (w: number, bg: string, key: string, child?: React.ReactNode) => (
		<div key={key} style={{width: w, height: '100%', background: bg, flex: 'none', position: 'relative'}}>
			{child}
		</div>
	);
	return (
		<AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: 0, bottom: 0, left: x, display: 'flex', transform: `skewX(-${SKEW}deg)`, transformOrigin: '50% 50%'}}>
				{band(stripes[0], colors[0], 'a')}
				{band(stripes[1], colors[1], 'b')}
				{band(
					ink,
					INK,
					'ink',
					<div style={{position: 'absolute', left: 0, right: 0, top: '50%', transform: `translateY(-50%) skewX(${SKEW}deg)`, textAlign: 'center',
						fontFamily: MONO_FAMILY, fontVariationSettings: "'wght' 800", fontSize: 40, letterSpacing: '0.4em', color: ACCENT}}>
						{label}
					</div>,
				)}
				{band(stripes[1], colors[2] ?? colors[1], 'c')}
				{band(stripes[0], colors[3] ?? colors[0], 'd')}
			</div>
		</AbsoluteFill>
	);
};

const StingerPresentation: React.FC<TransitionPresentationComponentProps<StingerProps>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
	const entering = presentationDirection === 'entering';
	const visible = entering ? presentationProgress >= 0.5 : presentationProgress < 0.5; // hard cut under the slab
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: visible ? 1 : 0}}>{children}</AbsoluteFill>
			{entering ? <Slabs p={presentationProgress} {...passedProps} /> : null}
		</AbsoluteFill>
	);
};

export const stinger = (props: StingerProps): TransitionPresentation<StingerProps> => ({component: StingerPresentation, props});

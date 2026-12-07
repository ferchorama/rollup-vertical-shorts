// Blinds transition for @remotion/transitions: vertical bars (slats) grow in place to close over the outgoing shot,
// the hard cut happens underneath at progress 0.5 (all bars fully closed), then the bars shrink away to reveal the
// incoming shot. Nothing travels across the frame (no swipe). Bars are cold-intro ink with an accent edge.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {INK} from './coldintro/util';

export type BlindsProps = {width: number; bars: number; colors: string[]};

const easeInOut = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const DMAX = 0.35; // stagger across the bars, as a fraction of each half

const Bars: React.FC<{p: number} & BlindsProps> = ({p, width: W, bars: n, colors}) => {
	if (p <= 0 || p >= 1) return null;
	const bw = W / n;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: n}).map((_, i) => {
				const d = (i / (n - 1)) * DMAX;
				// closing: every bar is fully closed at p = 0.5 (2p = 1 -> (1 - d) / (1 - DMAX) >= 1)
				const close = easeInOut((2 * p - d) / (1 - DMAX));
				const open = easeInOut((2 * p - 1 - d) / (1 - DMAX));
				const closing = p < 0.5;
				const s = closing ? close : 1 - open;
				const accent = colors[i % colors.length];
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							top: 0,
							bottom: 0,
							left: Math.floor(i * bw) - 1,
							width: Math.ceil(bw) + 2, // overlap by a pixel each side: no seams when closed
							transform: `scaleX(${s.toFixed(4)})`,
							transformOrigin: closing ? 'left center' : 'right center',
							background: INK,
							boxShadow: `inset ${closing ? -6 : 6}px 0 0 ${accent}`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

const BlindsPresentation: React.FC<TransitionPresentationComponentProps<BlindsProps>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
	const entering = presentationDirection === 'entering';
	const visible = entering ? presentationProgress >= 0.5 : presentationProgress < 0.5; // hard cut behind closed bars
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: visible ? 1 : 0}}>{children}</AbsoluteFill>
			{entering ? <Bars p={presentationProgress} {...passedProps} /> : null}
		</AbsoluteFill>
	);
};

export const blinds = (props: BlindsProps): TransitionPresentation<BlindsProps> => ({component: BlindsPresentation, props});

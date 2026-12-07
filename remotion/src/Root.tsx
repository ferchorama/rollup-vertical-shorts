import React from 'react';
import {Composition} from 'remotion';
import {Short, type ShortProps} from './Short';

const empty: ShortProps = {
	fps: 30, width: 1080, height: 1920, durationInFrames: 30, segments: [], captions: [], tags: [], cards: [],
	mgs: [], scrim: null,
	fonts: {claim: 'fonts/Archivo[wdth,wght].ttf', serif: 'fonts/InstrumentSerif-Italic.ttf', mono: 'fonts/JetBrainsMono[wght].ttf'},
	grain: 0.035, intensity: 1,
};

export const Root: React.FC = () => (
	<Composition
		id="Short"
		component={Short as unknown as React.FC<Record<string, unknown>>}
		defaultProps={empty as unknown as Record<string, unknown>}
		durationInFrames={30}
		fps={30}
		width={1080}
		height={1920}
		calculateMetadata={({props}) => {
			const p = props as unknown as ShortProps;
			return {durationInFrames: p.durationInFrames, fps: p.fps, width: p.width, height: p.height};
		}}
	/>
);

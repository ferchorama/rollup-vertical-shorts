// Vertical (9:16) short. Picture = pre-cropped, pre-upscaled plates (one file per picture segment),
// joined by hard cuts or one @remotion/transitions presentation. Captions, speaker tag and grain are
// the cold-intro components (src/coldintro, byte-identical copies, see SOURCE.sha256), fed with a
// layout solved by remokit.py's own `Layout` class at 1080x1920.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {blinds} from './Blinds';
import {Captions} from './coldintro/Captions';
import {Tag} from './coldintro/Tag';
import {Grain} from './coldintro/Grain';
import type {ClipShot} from './coldintro/types';
import {CLAIM_FAMILY, MONO_FAMILY, SERIF_FAMILY} from './coldintro/util';
import {InfoCard, type Card} from './InfoCard';
import {MotionGraphic, type MG} from './MotionGraphics';

export type Segment = {
	file: string; // public-relative plate, 1080x1920: `head` frames of pre-roll, then the in-sync frames, then `tail`
	frames: number; // in-sync length on the timeline
	head: number; // plate frames before the in-point, consumed by the transition that precedes this segment
	tail: number; // plate frames after `frames`, consumed by the transition that follows
	transition: number; // 0 = hard cut, N = blinds of N frames into the next segment (cut at N/2)
};

export type CaptionShot = ClipShot & {from: number};

export type ShortProps = {
	fps: number;
	width: number;
	height: number;
	durationInFrames: number;
	segments: Segment[];
	captions: CaptionShot[];
	tags: (ClipShot & {from: number; tagOffsetY: number})[];
	cards: Card[];
	mgs: (MG & {from: number})[];
	scrim: string | null;
	fonts: {claim: string; serif: string; mono: string};
	grain: number;
	intensity: number;
};

// same loader as the cold-intro Intro.tsx (font families and axis ranges unchanged)
const useFonts = (fonts: ShortProps['fonts']) => {
	const [handle] = useState(() => delayRender('fonts'));
	useEffect(() => {
		const list: [string, string, FontFaceDescriptors][] = [
			[CLAIM_FAMILY, fonts.claim, {weight: '100 900', stretch: '62% 125%'}],
			[SERIF_FAMILY, fonts.serif, {style: 'italic'}],
			[MONO_FAMILY, fonts.mono, {weight: '100 800'}],
		];
		Promise.all(
			list.map(async ([family, file, desc]) => {
				const ff = new FontFace(family, `url(${staticFile(file)})`, desc);
				await ff.load();
				(document.fonts as unknown as {add: (f: FontFace) => void}).add(ff);
			}),
		)
			.then(() => continueRender(handle))
			.catch((err) => {
				console.error(err);
				continueRender(handle);
			});
	}, [fonts, handle]);
};

const Plate: React.FC<{file: string}> = ({file}) => (
	<AbsoluteFill style={{backgroundColor: '#000'}}>
		<OffthreadVideo src={staticFile(file)} muted style={{width: '100%', height: '100%'}} />
	</AbsoluteFill>
);

const CaptionLayer: React.FC<{shot: CaptionShot; fps: number; intensity: number}> = ({shot, fps, intensity}) => {
	const f = useCurrentFrame();
	return <Captions shot={shot} frame={f} fps={fps} intensity={intensity} />;
};

const TagLayer: React.FC<{shot: ClipShot & {tagOffsetY: number}; fps: number}> = ({shot, fps}) => {
	const f = useCurrentFrame();
	// Tag.tsx pins itself at top: 92; the X overlay owns the top ~200 px, so the whole tag is moved down.
	return (
		<AbsoluteFill style={{transform: `translateY(${shot.tagOffsetY}px)`}}>
			<Tag shot={shot} f={f} fps={fps} />
		</AbsoluteFill>
	);
};

export const Short: React.FC<ShortProps> = (p) => {
	useFonts(p.fonts);
	const frame = useCurrentFrame();
	const items: React.ReactNode[] = [];
	p.segments.forEach((s, k) => {
		items.push(
			<TransitionSeries.Sequence key={`s${k}`} durationInFrames={s.head + s.frames + s.tail}>
				<Plate file={s.file} />
			</TransitionSeries.Sequence>,
		);
		if (s.transition > 0 && k < p.segments.length - 1) {
			items.push(
				<TransitionSeries.Transition
					key={`t${k}`}
					presentation={blinds({width: p.width, bars: 9, colors: ['#A07CFF', '#FF7A2F', '#2EE6FF', '#F2B53A']})} // blinds: bars close, hard cut underneath at N/2, bars open
					timing={linearTiming({durationInFrames: s.transition})}
				/>,
			);
		}
	});
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<TransitionSeries>{items}</TransitionSeries>
			{p.scrim ? <Img src={staticFile(p.scrim)} style={{position: 'absolute', inset: 0, width: p.width, height: p.height}} /> : null}
			{p.cards.map((c, k) => (
				<Sequence key={`c${k}`} from={c.from} durationInFrames={c.frames} layout="none">
					<InfoCard card={c} fps={p.fps} />
				</Sequence>
			))}
			{(p.mgs ?? []).map((m, k) =>
				m.over ? null : (
					<Sequence key={`m${k}`} from={m.from} durationInFrames={m.frames} layout="none">
						<AbsoluteFill style={{pointerEvents: 'none'}}>
							<MotionGraphic mg={m} fps={p.fps} />
						</AbsoluteFill>
					</Sequence>
				),
			)}
			{p.tags.map((t, k) => (
				<Sequence key={`g${k}`} from={t.from} durationInFrames={t.frames} layout="none">
					<TagLayer shot={t} fps={p.fps} />
				</Sequence>
			))}
			{p.captions.map((c, k) => (
				<Sequence key={`k${k}`} from={c.from} durationInFrames={c.frames} layout="none">
					<CaptionLayer shot={c} fps={p.fps} intensity={p.intensity} />
				</Sequence>
			))}
			{/* kinetic-type cutaways ARE the captions for their span: drawn above the caption layer, which they cover */}
			{(p.mgs ?? []).map((m, k) =>
				m.over ? (
					<Sequence key={`mo${k}`} from={m.from} durationInFrames={m.frames} layout="none">
						<AbsoluteFill style={{pointerEvents: 'none'}}>
							<MotionGraphic mg={m} fps={p.fps} />
						</AbsoluteFill>
					</Sequence>
				) : null,
			)}
			{p.grain > 0 ? <Grain frame={frame} amount={p.grain} /> : null}
		</AbsoluteFill>
	);
};

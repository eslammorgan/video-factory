import React from 'react';
import {Composition} from 'remotion';
import {Video, Props} from './Video';
import {Zad, ZadProps, zadDuration} from './zad/Zad';
import sample from '../jobs/sample-gowaha-fridge.json';
import style from '../styles/howitworks.json';
import zadSample from '../jobs/zad-sample-walidayn.json';

// Preview defaults. Real renders pass --props=public/build/<id>/props.json made by scripts/make-video.mjs.
const defaults: Props = {style: style as any, job: sample as any, voice: null, sceneFrames: (sample as any).scenes.map(() => 90), outroFrames: 60};
const zadDefaults: ZadProps = {job: zadSample as any, frames: (zadSample as any).scenes.map((s: any) => Math.round((s.seconds || 3.4) * 30)), voice: null};

export const Root: React.FC = () => (
  <>
    <Composition id="Video" component={Video as any} width={1080} height={1920} fps={30} durationInFrames={600} defaultProps={defaults}
      calculateMetadata={({props}) => ({durationInFrames: (props as Props).sceneFrames.reduce((a, b) => a + b, 0) + (props as Props).outroFrames})} />
    <Composition id="Zad" component={Zad as any} width={1080} height={1920} fps={30} durationInFrames={600} defaultProps={zadDefaults}
      calculateMetadata={({props}) => ({durationInFrames: zadDuration((props as ZadProps).frames)})} />
  </>
);

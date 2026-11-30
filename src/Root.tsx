import React from 'react';
import {Composition} from 'remotion';
import {Video, Props} from './Video';
import sample from '../jobs/sample-gowaha-fridge.json';
import style from '../styles/howitworks.json';

// Preview defaults (no voice). Real renders pass --props=build/<id>/props.json made by scripts/prepare.mjs.
const defaults: Props = {style: style as any, job: sample as any, voice: null, sceneFrames: (sample as any).scenes.map(() => 90), outroFrames: 60};

export const Root: React.FC = () => (
  <Composition
    id="Video"
    component={Video as any}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={600}
    defaultProps={defaults}
    calculateMetadata={({props}) => ({durationInFrames: (props as Props).sceneFrames.reduce((a, b) => a + b, 0) + (props as Props).outroFrames})}
  />
);

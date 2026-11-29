import React from 'react';
import {Composition} from 'remotion';
import cues from './cues.json';
import {Infill} from './Infill';

export const Root: React.FC = () => <Composition id="Infill" component={Infill} durationInFrames={cues.total} fps={30} width={1080} height={1920} />;

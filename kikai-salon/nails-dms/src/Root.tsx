import React from 'react';
import {Composition} from 'remotion';
import cues from './cues.json';
import {NailDMs} from './NailDMs';

export const Root: React.FC = () => <Composition id="NailDMs" component={NailDMs} durationInFrames={cues.total} fps={30} width={1080} height={1920} />;

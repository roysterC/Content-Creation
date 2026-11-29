"""ElevenLabs text-to-speech for the Kikai reels (narrator: Axell, British male).

    from elevenlabs_tts import say
    seconds = say("Right, nail techs!", "public/vo/v1.wav")

The API key is never in the code or the environment: the session's network
proxy adds it to requests for api.elevenlabs.io. Writes a mono 44.1 kHz WAV,
trimmed of leading/trailing silence, and returns its length in seconds.
"""
import io
import json
import os
import ssl
import subprocess
import urllib.request

import numpy as np
import soundfile as sf

AXELL = '2mltbVQP21Fq8XgIfRQJ'  # "Axell - Energetic YouTube Personality", chosen Nov 2026
MODEL = 'eleven_multilingual_v2'
SETTINGS = {'stability': 0.35, 'similarity_boost': 0.8, 'style': 0.6, 'use_speaker_boost': True}

# Spoken spellings: v2 takes no phonemes, so say the brand the way it's pronounced (KEE-kye).
SAY_AS = {'Kikai': 'Kee-kai', 'BIAB': 'B.I.A.B.', 'DMs': 'D.M.s'}

_CA = '/root/.ccr/ca-bundle.crt'


def _ctx():
    return ssl.create_default_context(cafile=_CA) if os.path.exists(_CA) else ssl.create_default_context()


def _trim(a, sr, thresh=0.008, pad=0.05):
    idx = np.where(np.abs(a) > thresh)[0]
    if len(idx) == 0:
        return a
    return a[max(0, idx[0] - int(pad * sr)) : min(len(a), idx[-1] + int(pad * sr))]


def say(text, out_wav, voice=AXELL, model=MODEL, settings=None, previous=None, following=None):
    """Voice one line. `previous`/`following` give ElevenLabs the neighbouring lines so the
    delivery flows across clips."""
    spoken = text
    for k, v in SAY_AS.items():
        spoken = spoken.replace(k, v)
    body = {'text': spoken, 'model_id': model, 'voice_settings': settings or SETTINGS}
    if previous:
        body['previous_text'] = previous
    if following:
        body['next_text'] = following
    req = urllib.request.Request(
        f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128',
        data=json.dumps(body).encode(),
        headers={'Content-Type': 'application/json', 'Accept': 'audio/mpeg'},
    )
    with urllib.request.urlopen(req, context=_ctx(), timeout=120) as r:
        mp3 = r.read()
    wav = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', '44100', '-f', 'wav', 'pipe:1'],
                         input=mp3, capture_output=True, check=True).stdout
    a, sr = sf.read(io.BytesIO(wav))
    a = _trim(a, sr)
    sf.write(out_wav, a, sr)
    return round(len(a) / sr, 3)

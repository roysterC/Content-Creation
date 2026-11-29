#!/bin/bash
# One-shot setup for a fresh workspace. Safe to re-run.  Usage: ./setup.sh
set -e
cd "$(dirname "$0")"
source tools/env.sh
echo "== node deps (Remotion toolchain, shared by every project)"
npm ci --no-audit --no-fund --loglevel=error
echo "== TTS deps (Kokoro voices + model shards)"
# onnxruntime-node guesses a GPU when nvcc is missing and 404s on the CUDA build: skip it (CPU is all we use)
(cd tools/tts && ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm ci --no-audit --no-fund --loglevel=error)
mkdir -p tools/tts/model
if [ ! -s tools/tts/model/kokoro-q8.onnx ]; then
  cat tools/tts/node_modules/kokoro-q8-shards/kokoro-q8.part{0..5}.bin > tools/tts/model/kokoro-q8.onnx
fi
echo "== shared film grain -> projects that use it"
for d in kikai-salon/hands-full kikai-salon/hook-storyboards kikai-salon/free-consult kikai-salon/nails-dms kikai-salon/infill-11pm; do cp --update=none kikai-salon/_shared/grain/grain*.png "$d/public/"; done
echo "== Instagram voice profile -> where the ig-* skills read it"
mkdir -p ~/.claude/instagram && cp kikai-salon/instagram/voice.md ~/.claude/instagram/voice.md
cp kikai-salon/instagram/swipe.md ~/.claude/instagram/swipe.md 2>/dev/null || true
echo "== python deps"
python3 -m pip install -q --break-system-packages kokoro-onnx soundfile scipy numpy pillow 2>/dev/null || python3 -m pip install -q kokoro-onnx soundfile scipy numpy pillow
echo "== checks"
command -v ffmpeg >/dev/null && echo "ffmpeg: ok" || echo "ffmpeg: MISSING (install ffmpeg, or: pip install imageio-ffmpeg)"
[ -n "$CHROME" ] && echo "chromium: $CHROME" || echo "chromium: not found; Remotion will try to download its own on first render"
python3 -c "import kokoro_onnx, soundfile, scipy; print('python: ok')"
echo "done"

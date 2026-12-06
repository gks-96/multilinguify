import {
  bytesToBase64,
  monoToStereoPcm16,
  resampleMono,
  wavFromPcm16,
} from "./pcmWav";

const TARGET_RATE = 44100;

// Speech is configured as LINEAR16, 44100 Hz, 2 channels. The iOS recorder
// uploads a WAV of that PCM. Chrome and Safari MediaRecorder cannot produce it.
// ScriptProcessorNode still runs on iPhone Safari, which has no audio worklet
// file in this static export.
const INCLUDE_WAV_HEADER = true;

export function createWebWavRecorder() {
  let context = null;
  let stream = null;
  let source = null;
  let processor = null;
  let mute = null;
  let chunks = [];
  let inputRate = TARGET_RATE;
  let capturing = false;

  function cleanup() {
    capturing = false;
    if (processor) {
      processor.onaudioprocess = null;
      processor.disconnect();
    }
    if (source) {
      source.disconnect();
    }
    if (mute) {
      mute.disconnect();
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    const closing = context;
    processor = null;
    source = null;
    mute = null;
    stream = null;
    context = null;
    if (closing && closing.state !== "closed") {
      closing.close();
    }
  }

  return {
    async start() {
      cleanup();
      chunks = [];

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass || !navigator.mediaDevices?.getUserMedia) {
        throw new Error("This browser cannot capture microphone PCM");
      }

      context = new AudioContextClass();
      inputRate = context.sampleRate || TARGET_RATE;
      await context.resume();

      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (context.state === "suspended") {
        await context.resume();
      }

      source = context.createMediaStreamSource(stream);
      processor = context.createScriptProcessor(4096, 1, 1);
      capturing = true;
      processor.onaudioprocess = (event) => {
        if (!capturing) {
          return;
        }
        chunks.push(new Float32Array(event.inputBuffer.getChannelData(0)));
      };

      mute = context.createGain();
      mute.gain.value = 0;
      source.connect(processor);
      processor.connect(mute);
      mute.connect(context.destination);
    },

    async stop() {
      const rate = inputRate;
      capturing = false;
      const recorded = chunks;
      chunks = [];
      cleanup();

      if (recorded.length === 0) {
        return "";
      }

      const length = recorded.reduce((sum, chunk) => sum + chunk.length, 0);
      const mono = new Float32Array(length);
      let offset = 0;
      for (const chunk of recorded) {
        mono.set(chunk, offset);
        offset += chunk.length;
      }

      const pcm = monoToStereoPcm16(resampleMono(mono, rate, TARGET_RATE));
      const bytes = INCLUDE_WAV_HEADER ? wavFromPcm16(pcm) : pcm;
      return bytesToBase64(bytes);
    },
  };
}

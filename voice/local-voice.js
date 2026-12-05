import './vosk-0.0.8.js';

import { hasSavedModel, modelURL } from './model-cache.js';
const captureURL = new URL('./capture.js', import.meta.url).href;

export async function loadLocalVoice() {
  if (await hasSavedModel() === false) {
    // Report an unavailable first download before starting the WASM worker.
    const response = await fetch(modelURL, { method: 'HEAD', cache: 'no-cache' });
    if (!response.ok) throw new Error('Speech model is unavailable');
  }
  const model = new window.Vosk.Model(modelURL, -1);
  const events = new AbortController();
  let timeout;
  try {
    await new Promise((resolve, reject) => {
      const options = { signal: events.signal };
      model.addEventListener('load', ({ detail }) => {
        if (detail.result) resolve();
        else reject(new Error('Speech model could not load'));
      }, options);
      model.addEventListener('error', ({ detail }) => reject(new Error(detail.error)), options);
      timeout = setTimeout(() => reject(new Error('Speech model download timed out')), 180000);
    });
  } catch (error) {
    // The bundled release's terminate() expects an initialized model.
    model.worker.terminate();
    throw error;
  } finally {
    clearTimeout(timeout);
    events.abort();
  }
  return callbacks => listen(model, callbacks);
}

function listen(model, callbacks) {
  const audio = new AudioContext();
  let stream, source, capture, recognizer;
  let stopped = false, healthTimer, phraseTimer;
  let lastFrame, lastReply, mutedSince;

  function stop() {
    if (stopped) return;
    stopped = true;
    clearInterval(healthTimer);
    clearTimeout(phraseTimer);
    stream?.getTracks().forEach(track => track.stop());
    source?.disconnect();
    if (capture) {
      capture.port.onmessage = null;
      capture.disconnect();
    }
    recognizer?.remove();
    audio.close().catch(() => {});
  }

  const microphone = navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }).then(input => {
    if (stopped) input.getTracks().forEach(track => track.stop());
    else {
      stream = input;
      lastFrame = lastReply = performance.now();
      const track = stream.getAudioTracks()[0];
      healthTimer = setInterval(() => {
        const now = performance.now();
        if (!track || track.readyState === 'ended' || now - lastFrame > 5500 ||
            now - lastReply > 15000 || (mutedSince != null && now - mutedSince > 5500)) {
          stop();
          if (callbacks.interrupted) callbacks.interrupted();
          else callbacks.error(new Error('Microphone interrupted'));
        }
        mutedSince = track?.muted ? (mutedSince ?? now) : null;
      }, 1000);
    }
  });

  Promise.all([microphone, audio.resume(), audio.audioWorklet.addModule(captureURL)]).then(() => {
    if (stopped) return;
    recognizer = new model.KaldiRecognizer(audio.sampleRate);
    let ready = false;
    function heardAudio() {
      lastReply = performance.now();
      if (ready) return;
      ready = true;
      callbacks.listening();
    }
    recognizer.on('partialresult', ({ result }) => {
      if (stopped) return;
      heardAudio();
      callbacks.preview(result.partial);
      // Background conversation can prevent Vosk from finding a natural pause.
      if (result.partial && phraseTimer == null) {
        phraseTimer = setTimeout(() => recognizer.retrieveFinalResult(), 4500);
      }
    });
    recognizer.on('result', ({ result }) => {
      if (stopped) return;
      heardAudio();
      clearTimeout(phraseTimer);
      phraseTimer = null;
      callbacks.result(result.text);
    });
    recognizer.on('error', ({ error }) => { if (!stopped) callbacks.error(new Error(error)); });

    source = audio.createMediaStreamSource(stream);
    capture = new AudioWorkletNode(audio, 'speech-capture', { channelCount: 1 });
    capture.port.onmessage = ({ data }) => {
      if (stopped) return;
      lastFrame = performance.now();
      recognizer.acceptWaveformFloat(data, audio.sampleRate);
    };
    // The worklet sends samples to the recognizer and outputs silence to the speakers.
    source.connect(capture).connect(audio.destination);
  }).catch(error => {
    if (stopped) return;
    callbacks.error(error);
    stop();
  });

  return stop;
}

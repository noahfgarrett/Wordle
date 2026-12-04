import './vosk-0.0.8.js';

const modelURL = new URL('./vosk-model-small-en-us-0.15.tar.gz', import.meta.url).href;
const captureURL = new URL('./capture.js', import.meta.url).href;

export async function loadLocalVoice() {
  const response = await fetch(modelURL, { method: 'HEAD', cache: 'force-cache' });
  if (!response.ok) throw new Error('Speech model is unavailable');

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
  let stream, source, capture, recognizer, timer;
  let stopped = false;

  function stop() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    stream?.getTracks().forEach(track => track.stop());
    source?.disconnect();
    if (capture) {
      capture.port.onmessage = null;
      capture.disconnect();
    }
    recognizer?.remove();
    audio.close().catch(() => {});
  }

  const microphone = navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } }).then(input => {
    if (stopped) input.getTracks().forEach(track => track.stop());
    else stream = input;
  });

  Promise.all([microphone, audio.resume(), audio.audioWorklet.addModule(captureURL)]).then(() => {
    if (stopped) return;
    recognizer = new model.KaldiRecognizer(audio.sampleRate);
    recognizer.on('partialresult', ({ result }) => { if (!stopped) callbacks.preview(result.partial); });
    recognizer.on('result', ({ result }) => { if (!stopped && result.text) callbacks.result(result.text); });
    recognizer.on('error', ({ error }) => { if (!stopped) callbacks.error(new Error(error)); });

    source = audio.createMediaStreamSource(stream);
    capture = new AudioWorkletNode(audio, 'speech-capture', { channelCount: 1 });
    capture.port.onmessage = ({ data }) => { if (!stopped) recognizer.acceptWaveformFloat(data, audio.sampleRate); };
    // The worklet sends samples to the recognizer and outputs silence to the speakers.
    source.connect(capture).connect(audio.destination);
    callbacks.listening();
    timer = setTimeout(callbacks.timeout, 8000);
  }).catch(error => {
    if (stopped) return;
    callbacks.error(error);
    stop();
  });

  return stop;
}

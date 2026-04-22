import { useState, useRef, useCallback } from 'react';
import { FREQUENCIES } from '../utils/constants';

export function HearingSimulator({ thresholds }) {
  const [ear, setEar] = useState('right');
  const [mode, setMode] = useState('idle'); // idle | recording | recorded | playing
  const contextRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const audioBlobRef = useRef(null);

  const startRecording = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    streamRef.current = stream;
    chunksRef.current = [];

    const recorder = new MediaRecorder(stream);
    recorder.ondataavailable = e => chunksRef.current.push(e.data);
    recorder.onstop = () => {
      audioBlobRef.current = new Blob(chunksRef.current, { type: 'audio/webm' });
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
    recorder.start();
    recorderRef.current = recorder;
    setMode('recording');
  }, []);

  const stopRecording = useCallback(() => {
    recorderRef.current?.stop();
    setMode('recorded');
  }, []);

  const buildFilterChain = (context, source) => {
    const earThresholds = thresholds[ear];
    let lastNode = source;

    // Peaking filters at each tested frequency with broad Q for smooth coverage
    FREQUENCIES.forEach(freq => {
      const threshold = earThresholds[freq] ?? 0;
      if (threshold <= 0) return;
      const filter = context.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 0.9; // moderate bandwidth — broad enough to fill gaps, avoids stacking artifacts
      filter.gain.value = -threshold;
      lastNode.connect(filter);
      lastNode = filter;
    });

    // High-shelf for loss at and above the highest tested frequency
    const freqsSorted = FREQUENCIES.filter(f => (earThresholds[f] ?? 0) > 0);
    if (freqsSorted.length > 0) {
      const highestFreq = freqsSorted[freqsSorted.length - 1];
      const highThreshold = earThresholds[highestFreq];
      const shelf = context.createBiquadFilter();
      shelf.type = 'highshelf';
      shelf.frequency.value = highestFreq;
      shelf.gain.value = -highThreshold * 0.5; // partial shelf so it doesn't double-count the peak
      lastNode.connect(shelf);
      lastNode = shelf;
    }

    return lastNode;
  };

  const playAudio = useCallback(async (withFilter) => {
    if (!audioBlobRef.current) return;
    setMode('playing');

    const arrayBuffer = await audioBlobRef.current.arrayBuffer();
    const context = new AudioContext();
    contextRef.current = context;

    const audioBuffer = await context.decodeAudioData(arrayBuffer);
    const source = context.createBufferSource();
    source.buffer = audioBuffer;

    const lastNode = withFilter ? buildFilterChain(context, source) : source;
    lastNode.connect(context.destination);
    source.start();
    source.onended = () => {
      context.close();
      setMode('recorded');
    };
  }, [ear, thresholds]);

  const reset = useCallback(() => {
    contextRef.current?.close();
    streamRef.current?.getTracks().forEach(t => t.stop());
    audioBlobRef.current = null;
    chunksRef.current = [];
    setMode('idle');
  }, []);

  const hasData = Object.keys(thresholds[ear]).length > 0;

  return (
    <div className="card mb-4">
      <div className="card-body">
        <h5 className="card-title">Hearing Loss Simulator</h5>
        <p className="text-muted small mb-3">
          Record your voice, then compare how it sounds normally vs. through this hearing profile.
        </p>
        <div className="d-flex gap-2 mb-3">
          {['right', 'left'].map(e => (
            <button
              key={e}
              className={`btn btn-sm ${ear === e ? (e === 'right' ? 'btn-danger' : 'btn-primary') : 'btn-outline-secondary'}`}
              onClick={() => setEar(e)}
              disabled={mode !== 'idle'}
            >
              {e === 'right' ? 'Right ear' : 'Left ear'}
            </button>
          ))}
        </div>
        {!hasData && (
          <p className="text-warning small">No test data for the {ear} ear yet.</p>
        )}
        <div className="d-flex gap-2 flex-wrap align-items-center">
          {mode === 'idle' && (
            <button className="btn btn-danger" onClick={startRecording} disabled={!hasData}>
              Record
            </button>
          )}
          {mode === 'recording' && (
            <>
              <span className="text-danger small">Recording...</span>
              <button className="btn btn-secondary" onClick={stopRecording}>
                Stop
              </button>
            </>
          )}
          {mode === 'recorded' && (
            <>
              <button className="btn btn-primary" onClick={() => playAudio(true)}>
                Play with hearing loss
              </button>
              <button className="btn btn-outline-secondary" onClick={() => playAudio(false)}>
                Play normal
              </button>
              <button className="btn btn-outline-danger" onClick={reset}>
                Record again
              </button>
            </>
          )}
          {mode === 'playing' && (
            <span className="text-muted small">Playing...</span>
          )}
        </div>
      </div>
    </div>
  );
}

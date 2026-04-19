import { useState, useEffect, useRef } from 'react';
import { useAudio } from '../hooks/useAudio';
import { FREQUENCIES, DB_MIN, DB_STEP } from '../utils/constants';

const INCREMENT_MS = 1500;

export function TestControls({ onThresholdRecord }) {
  const [ear, setEar] = useState('right');
  const [freqIndex, setFreqIndex] = useState(0);
  const [decibels, setDecibels] = useState(DB_MIN);
  const [phase, setPhase] = useState('idle'); // idle | testing | paused | done
  const { startTone, stopTone, setVolume } = useAudio();

  const decibelsRef = useRef(DB_MIN);
  const freqIndexRef = useRef(0);
  const intervalRef = useRef(null);

  const clearTimer = () => clearInterval(intervalRef.current);

  const beginFrequency = (index, db) => {
    decibelsRef.current = db;
    freqIndexRef.current = index;
    setFreqIndex(index);
    setDecibels(db);
    startTone(FREQUENCIES[index], db, ear);

    intervalRef.current = setInterval(() => {
      const next = decibelsRef.current + DB_STEP;
      decibelsRef.current = next;
      setDecibels(next);
      setVolume(next);
    }, INCREMENT_MS);
  };

  const handleStart = () => {
    setPhase('testing');
    beginFrequency(0, DB_MIN);
  };

  const handleHeard = () => {
    clearTimer();
    stopTone();
    onThresholdRecord(ear, FREQUENCIES[freqIndexRef.current], decibelsRef.current);

    const nextIndex = freqIndexRef.current + 1;
    if (nextIndex < FREQUENCIES.length) {
      beginFrequency(nextIndex, DB_MIN);
    } else {
      setPhase('done');
    }
  };

  const handlePause = () => {
    clearTimer();
    stopTone();
    setPhase('paused');
  };

  const handleResume = () => {
    setPhase('testing');
    beginFrequency(freqIndexRef.current, decibelsRef.current);
  };

  const handlePrevious = () => {
    clearTimer();
    stopTone();
    const prevIndex = freqIndexRef.current - 1;
    setPhase('testing');
    beginFrequency(prevIndex, DB_MIN);
  };

  const handleReset = () => {
    clearTimer();
    stopTone();
    setPhase('idle');
    setFreqIndex(0);
    setDecibels(DB_MIN);
  };

  useEffect(() => () => clearTimer(), []);

  if (phase === 'idle') {
    return (
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">Hearing Test</h5>
          <div className="d-flex gap-2 mb-3">
            {['right', 'left'].map(e => (
              <button
                key={e}
                className={`btn ${ear === e ? (e === 'right' ? 'btn-danger' : 'btn-primary') : 'btn-outline-secondary'}`}
                onClick={() => setEar(e)}
              >
                {e === 'right' ? 'Right ear' : 'Left ear'}
              </button>
            ))}
          </div>
          <button className="btn btn-success btn-lg" onClick={handleStart}>
            Start test
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Test complete</h5>
          <p className="text-muted">All frequencies tested for the {ear} ear.</p>
          <button className="btn btn-outline-secondary" onClick={handleReset}>
            Test again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card mb-4">
      <div className="card-body">
        <h5 className="card-title mb-3">Hearing Test</h5>
        <div className="d-flex gap-2 mb-3">
          {['right', 'left'].map(e => (
            <button
              key={e}
              className={`btn btn-sm ${ear === e ? (e === 'right' ? 'btn-danger' : 'btn-primary') : 'btn-outline-secondary'}`}
              onClick={() => setEar(e)}
              disabled={phase === 'testing'}
            >
              {e === 'right' ? 'Right ear' : 'Left ear'}
            </button>
          ))}
        </div>
        <p className="text-muted mb-1 fw-semibold">
          {FREQUENCIES[freqIndex]} Hz
          <span className="fw-normal fs-6 ms-2">({freqIndex + 1} / {FREQUENCIES.length})</span>
        </p>
        <p className="text-muted mb-4">
          Current level: <strong>{decibels} dB</strong>
          {phase === 'paused' && <span className="ms-2 text-warning">— paused</span>}
          {phase === 'testing' && <span className="ms-2">— click the button as soon as you hear the tone.</span>}
        </p>
        <div className="d-flex gap-2 flex-wrap">
          {phase === 'testing' && (
            <>
              <button className="btn btn-success btn-lg" onClick={handleHeard}>
                I heard it
              </button>
              <button className="btn btn-outline-secondary" onClick={handlePause}>
                Pause
              </button>
            </>
          )}
          {phase === 'paused' && (
            <button className="btn btn-outline-primary" onClick={handleResume}>
              Resume
            </button>
          )}
          {freqIndex > 0 && (
            <button className="btn btn-outline-secondary" onClick={handlePrevious}>
              ← Previous frequency
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

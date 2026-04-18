import { useState } from 'react';
import { useAudio } from '../hooks/useAudio';
import { FREQUENCIES, DB_MIN, DB_MAX, DB_STEP } from '../utils/constants';

export function TestControls({ onThresholdRecord }) {
  const [ear, setEar] = useState('right');
  const [freqIndex, setFreqIndex] = useState(0);
  const [decibels, setDecibels] = useState(30);
  const [playing, setPlaying] = useState(false);
  const { startTone, stopTone } = useAudio();

  const frequency = FREQUENCIES[freqIndex];

  const handlePlay = () => {
    startTone(frequency, decibels);
    setPlaying(true);
  };

  const handleStop = () => {
    stopTone();
    setPlaying(false);
  };

  const handleRecord = () => {
    handleStop();
    onThresholdRecord(ear, frequency, decibels);
    if (freqIndex < FREQUENCIES.length - 1) {
      setFreqIndex(i => i + 1);
    }
  };

  return (
    <div className="card mb-4">
      <div className="card-body">
        <h5 className="card-title">Tone Test</h5>

        <div className="row g-3 mb-3">
          <div className="col-auto">
            <label className="form-label fw-semibold">Ear</label>
            <div className="d-flex gap-2">
              {['right', 'left'].map(e => (
                <button
                  key={e}
                  className={`btn btn-sm ${ear === e ? (e === 'right' ? 'btn-danger' : 'btn-primary') : 'btn-outline-secondary'}`}
                  onClick={() => setEar(e)}
                >
                  {e.charAt(0).toUpperCase() + e.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold">
              Frequency: <span className="text-muted">{frequency} Hz</span>
            </label>
            <input
              type="range"
              className="form-range"
              min={0}
              max={FREQUENCIES.length - 1}
              value={freqIndex}
              onChange={e => { handleStop(); setFreqIndex(Number(e.target.value)); }}
            />
            <div className="d-flex justify-content-between small text-muted">
              {FREQUENCIES.map(f => <span key={f}>{f}</span>)}
            </div>
          </div>

          <div className="col-md-4">
            <label className="form-label fw-semibold">
              Level: <span className="text-muted">{decibels} dB HL</span>
            </label>
            <input
              type="range"
              className="form-range"
              min={DB_MIN}
              max={DB_MAX}
              step={DB_STEP}
              value={decibels}
              onChange={e => { setDecibels(Number(e.target.value)); if (playing) startTone(frequency, Number(e.target.value)); }}
            />
          </div>
        </div>

        <div className="d-flex gap-2">
          <button className="btn btn-success" onClick={handlePlay} disabled={playing}>
            ▶ Play
          </button>
          <button className="btn btn-secondary" onClick={handleStop} disabled={!playing}>
            ■ Stop
          </button>
          <button className="btn btn-primary" onClick={handleRecord}>
            Record threshold
          </button>
        </div>
      </div>
    </div>
  );
}

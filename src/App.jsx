import { useState } from 'react';
import { TestControls } from './components/TestControls';
import { AudiogramChart } from './components/AudiogramChart';
import { HearingSimulator } from './components/HearingSimulator';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [thresholds, setThresholds] = useState({ right: {}, left: {} });

  const handleThresholdRecord = (ear, frequency, decibels) => {
    setThresholds(prev => ({
      ...prev,
      [ear]: { ...prev[ear], [frequency]: decibels },
    }));
  };

  const handleDownload = () => {
    const rows = [['Ear', 'Frequency (Hz)', 'Threshold (dB)']];
    for (const ear of ['right', 'left']) {
      for (const [freq, db] of Object.entries(thresholds[ear])) {
        rows.push([ear, freq, db]);
      }
    }
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audiogram.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasResults = Object.keys(thresholds.right).length > 0 || Object.keys(thresholds.left).length > 0;

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h1 className="mb-0">FreeAudiogram</h1>
        {hasResults && (
          <button className="btn btn-outline-secondary" onClick={handleDownload}>
            Download results (CSV)
          </button>
        )}
      </div>

      <TestControls onThresholdRecord={handleThresholdRecord} />

      {hasResults && <HearingSimulator thresholds={thresholds} />}

      <div className="row">
        <div className="col-md-6">
          <AudiogramChart ear="right" thresholds={thresholds.right} />
        </div>
        <div className="col-md-6">
          <AudiogramChart ear="left" thresholds={thresholds.left} />
        </div>
      </div>
    </div>
  );
}

export default App;

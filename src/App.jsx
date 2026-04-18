import { useState } from 'react';
import { TestControls } from './components/TestControls';
import { AudiogramChart } from './components/AudiogramChart';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [thresholds, setThresholds] = useState({ right: {}, left: {} });

  const handleThresholdRecord = (ear, frequency, decibels) => {
    setThresholds(prev => ({
      ...prev,
      [ear]: { ...prev[ear], [frequency]: decibels },
    }));
  };

  return (
    <div className="container py-4">
      <h1 className="mb-4">FreeAudiogram</h1>

      <TestControls onThresholdRecord={handleThresholdRecord} />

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

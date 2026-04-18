import { useEffect, useRef } from 'react';
import { Chart } from 'chart.js/auto';
import { FREQUENCIES, DB_MIN, DB_MAX } from '../utils/constants';

const EAR_COLORS = {
  right: { border: '#dc3545', background: 'rgba(220,53,69,0.15)' },
  left:  { border: '#0d6efd', background: 'rgba(13,110,253,0.15)' },
};

export function AudiogramChart({ ear, thresholds }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    Chart.getChart(canvasRef.current)?.destroy();
    const { border, background } = EAR_COLORS[ear];
    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: FREQUENCIES,
        datasets: [{
          label: `${ear === 'right' ? 'Right' : 'Left'} Ear`,
          data: FREQUENCIES.map(() => null),
          borderColor: border,
          backgroundColor: background,
          pointRadius: 5,
          borderWidth: 2,
          spanGaps: false,
        }],
      },
      options: {
        responsive: true,
        scales: {
          y: {
            reverse: true,
            min: DB_MIN,
            max: DB_MAX,
            title: { display: true, text: 'Hearing Level (dB HL)' },
          },
          x: {
            title: { display: true, text: 'Frequency (Hz)' },
          },
        },
        plugins: {
          title: {
            display: true,
            text: `${ear === 'right' ? 'Right' : 'Left'} Ear Audiogram`,
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [ear]);

  useEffect(() => {
    if (!chartRef.current) return;
    chartRef.current.data.datasets[0].data = FREQUENCIES.map(f => thresholds[f] ?? null);
    chartRef.current.update();
  }, [thresholds]);

  return <canvas ref={canvasRef} />;
}

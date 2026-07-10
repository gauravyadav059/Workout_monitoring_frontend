import { useEffect, useRef, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { apiClient } from '../../../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const PerformanceChart = ({ days = 7 }) => {
  const chartRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  });

  useEffect(() => {
    let active = true;
    const fetchPerformance = async () => {
      try {
        setLoading(true);
        // Call the backend endpoint
        const res = await apiClient.get(`/graph?days=${days}`);
        if (!active) return;

        setChartData({
          labels: res.labels || [],
          datasets: [
            {
              label: 'Actual Workout (mins)',
              data: res.actualData || [],
              borderColor: '#00b4d8',
              backgroundColor: (context) => {
                const chart = context.chart;
                const { ctx, chartArea } = chart;
                if (!chartArea) return 'transparent';
                const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                gradient.addColorStop(0, 'rgba(0, 180, 216, 0.4)');
                gradient.addColorStop(1, 'rgba(0, 180, 216, 0.0)');
                return gradient;
              },
              borderWidth: 3,
              tension: 0.4,
              fill: true,
              pointBackgroundColor: '#00b4d8',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 6,
              pointHoverRadius: 8
            },
            {
              label: 'Planned Workout (mins)',
              data: res.plannedData || [],
              borderColor: '#06d6a0',
              backgroundColor: 'transparent',
              borderWidth: 2,
              borderDash: [5, 5],
              tension: 0.4,
              pointBackgroundColor: '#06d6a0',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 5,
              pointHoverRadius: 7
            }
          ]
        });
      } catch (err) {
        console.warn(`Could not load performance chart data from backend. Falling back to local data. Error:`, err);
        if (!active) return;

        // Construct mock fallback data depending on the range
        const mockLabels = days === 7 
          ? ['12/05', '13/05', '14/05', '15/05', '16/05', '17/05', '18/05']
          : Array.from({ length: days }, (_, i) => {
              const date = new Date();
              date.setDate(date.getDate() - (days - 1 - i));
              const d = String(date.getDate()).padStart(2, '0');
              const m = String(date.getMonth() + 1).padStart(2, '0');
              return `${d}/${m}`;
            });

        const mockActual = days === 7
          ? [45, 60, 105, 50, 130, 80, 95]
          : Array.from({ length: days }, () => Math.floor(Math.random() * 100) + 30);

        const mockPlanned = days === 7
          ? [60, 60, 90, 60, 120, 90, 90]
          : Array.from({ length: days }, () => Math.floor(Math.random() * 80) + 40);

        setChartData({
          labels: mockLabels,
          datasets: [
            {
              label: 'Actual Workout (mins)',
              data: mockActual,
              borderColor: '#00b4d8',
              backgroundColor: (context) => {
                const chart = context.chart;
                const { ctx, chartArea } = chart;
                if (!chartArea) return 'transparent';
                const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                gradient.addColorStop(0, 'rgba(0, 180, 216, 0.4)');
                gradient.addColorStop(1, 'rgba(0, 180, 216, 0.0)');
                return gradient;
              },
              borderWidth: 3,
              tension: 0.4,
              fill: true,
              pointBackgroundColor: '#00b4d8',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 6,
              pointHoverRadius: 8
            },
            {
              label: 'Planned Workout (mins)',
              data: mockPlanned,
              borderColor: '#06d6a0',
              backgroundColor: 'transparent',
              borderWidth: 2,
              borderDash: [5, 5],
              tension: 0.4,
              pointBackgroundColor: '#06d6a0',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 5,
              pointHoverRadius: 7
            }
          ]
        });
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchPerformance();
    return () => {
      active = false;
    };
  }, [days]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          usePointStyle: true,
          padding: 20,
          boxWidth: 8,
          color: '#a0aab2',
          font: {
            family: "'Outfit', sans-serif",
            size: 13
          }
        }
      },
      tooltip: {
        titleFont: { family: "'Outfit', sans-serif" },
        bodyFont: { family: "'Outfit', sans-serif" }
      }
    },
    scales: {
      x: {
        ticks: {
          color: '#a0aab2',
          font: {
            family: "'Outfit', sans-serif",
            size: 12
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        }
      },
      y: {
        min: 0,
        ticks: {
          color: '#a0aab2',
          font: {
            family: "'Outfit', sans-serif",
            size: 12
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        }
      }
    }
  };

  return (
    <div className="chart-container" style={{ position: 'relative', minHeight: '300px' }}>
      <style>{`
        @keyframes chart-spinner-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      {loading && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(26, 21, 44, 0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: '12px',
          zIndex: 5,
          color: 'var(--text-light)',
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.95rem',
          transition: 'all 0.3s ease'
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.8rem'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              border: '3px solid rgba(255, 255, 255, 0.1)',
              borderTop: '3px solid #00b4d8',
              borderRadius: '50%',
              animation: 'chart-spinner-spin 1s linear infinite'
            }} />
            <span style={{ letterSpacing: '0.5px', color: 'rgba(255, 255, 255, 0.8)' }}>
              Syncing Performance...
            </span>
          </div>
        </div>
      )}
      <Line ref={chartRef} data={chartData} options={options} />
    </div>
  );
};

export default PerformanceChart;

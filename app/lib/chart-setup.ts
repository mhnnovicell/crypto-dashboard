import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineController,
  DoughnutController,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
  type ChartOptions,
} from 'chart.js';
import 'chartjs-adapter-date-fns';

// Register Chart.js components globally
ChartJS.register(
  CategoryScale,
  LinearScale,
  LineController,
  DoughnutController,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
);

export { ChartJS as Chart };

/**
 * Create chart options for a price line chart.
 */
export function createChartOptions(isPositive: boolean): ChartOptions<'line'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: isPositive ? '#22c55e' : '#ef4444',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          title: (items) => {
            if (items.length > 0 && items[0].parsed.x != null) {
              const date = new Date(items[0].parsed.x);
              return date.toLocaleString();
            }
            return '';
          },
          label: (item) => {
            return `${Number(item.parsed.y).toLocaleString('da-DK', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} kr.`;
          },
        },
      },
    },
    scales: {
      x: {
        type: 'time',
        grid: {
          color: 'rgba(255, 255, 255, 0.06)',
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.5)',
          maxTicksLimit: 8,
          font: { size: 11 },
        },
        border: { display: false },
      },
      y: {
        position: 'right',
        grid: {
          color: 'rgba(255, 255, 255, 0.06)',
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.5)',
          font: { size: 11 },
          callback: (value) => {
            return `${Number(value).toLocaleString('da-DK')} kr.`;
          },
        },
        border: { display: false },
      },
    },
    elements: {
      point: { radius: 0, hoverRadius: 5 },
      line: { tension: 0.4, borderWidth: 2 },
    },
  };
}

/**
 * Create a vertical gradient for the chart area fill.
 */
export function createGradient(
  ctx: CanvasRenderingContext2D,
  chartArea: { top: number; bottom: number },
  isPositive: boolean,
) {
  const gradient = ctx.createLinearGradient(
    0,
    chartArea.top,
    0,
    chartArea.bottom,
  );

  if (isPositive) {
    gradient.addColorStop(0, 'rgba(34, 197, 94, 0.3)');
    gradient.addColorStop(1, 'rgba(34, 197, 94, 0.0)');
  } else {
    gradient.addColorStop(0, 'rgba(239, 68, 68, 0.3)');
    gradient.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
  }

  return gradient;
}

export { ChartJS };

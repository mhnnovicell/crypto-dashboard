import { useState, useMemo, useRef, useEffect } from 'react';
import { Chart, createChartOptions, createGradient } from '~/lib/chart-setup';
import { usePriceHistory } from '~/hooks/useCryptoData';
import type { TimeFrame } from '~/types/crypto';
import type { ChartData } from 'chart.js';

interface PriceChartProps {
  coinId: string;
  currentPrice?: number;
  priceChange?: number;
}

const TIMEFRAMES: TimeFrame[] = ['1H', '24H', '7D', '30D', '1Y'];

export function PriceChart({
  coinId,
  currentPrice,
  priceChange = 0,
}: PriceChartProps) {
  const [timeframe, setTimeframe] = useState<TimeFrame>('24H');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<Chart<'line'> | null>(null);
  const { data: priceHistory, loading } = usePriceHistory(coinId, timeframe);

  const isPositive = priceChange >= 0;

  const chartData: ChartData<'line'> = useMemo(() => {
    return {
      labels: priceHistory.map((p) => p.timestamp),
      datasets: [
        {
          label: 'Price',
          data: priceHistory.map((p) => p.price),
          borderColor: isPositive ? '#22c55e' : '#ef4444',
          backgroundColor: (context: any) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return 'transparent';
            return createGradient(ctx, chartArea, isPositive);
          },
          fill: true,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: isPositive ? '#22c55e' : '#ef4444',
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 2,
        },
      ],
    };
  }, [priceHistory, isPositive]);

  const options = useMemo(() => createChartOptions(isPositive), [isPositive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || loading) return;

    // Destroy previous chart instance
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    chartInstanceRef.current = new Chart(canvas, {
      type: 'line',
      data: chartData,
      options,
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [chartData, options, loading]);

  return (
    <div className='w-full'>
      <div className='flex justify-end mb-4'>
        <div className='flex gap-1 p-1 rounded-lg bg-white/5 border border-white/10'>
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                timeframe === tf
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-white/40 hover:text-white/60 border border-transparent'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className='relative h-[400px] w-full'>
        {loading ? (
          <div className='absolute inset-0 flex items-center justify-center'>
            <div className='flex items-center gap-3 text-white/30'>
              <div className='w-5 h-5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin' />
              <span className='text-sm'>Loading chart...</span>
            </div>
          </div>
        ) : (
          <canvas ref={canvasRef} />
        )}
      </div>
    </div>
  );
}

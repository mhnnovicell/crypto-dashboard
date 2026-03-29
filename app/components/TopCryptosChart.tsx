import { useState, useMemo, useRef, useEffect } from 'react';
import { Chart, createGradient } from '~/lib/chart-setup';
import { usePriceHistory } from '~/hooks/useCryptoData';
import { formatPrice } from '~/lib/utils';
import type { TimeFrame, CoinMarketData } from '~/types/crypto';
import type { ChartData, ChartOptions } from 'chart.js';

interface TopCryptosChartProps {
  marketData: CoinMarketData[];
}

const TIMEFRAMES: TimeFrame[] = ['1H', '24H', '7D', '30D', '1Y'];

const CHART_COLORS = [
  { line: '#818cf8', bg: 'rgba(129, 140, 248, 0.30)' }, // indigo
  { line: '#38bdf8', bg: 'rgba(56, 189, 248, 0.25)' }, // sky
  { line: '#a78bfa', bg: 'rgba(167, 139, 250, 0.25)' }, // violet
  { line: '#34d399', bg: 'rgba(52, 211, 153, 0.25)' }, // emerald
  { line: '#fb923c', bg: 'rgba(251, 146, 60, 0.25)' }, // orange
];

export function TopCryptosChart({ marketData }: TopCryptosChartProps) {
  const topCoins = useMemo(() => marketData.slice(0, 5), [marketData]);
  const [selectedCoins, setSelectedCoins] = useState<string[]>(() =>
    topCoins.slice(0, 3).map((c) => c.id),
  );
  const [timeframe, setTimeframe] = useState<TimeFrame>('7D');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<Chart<'line'> | null>(null);

  // Fetch price history for each selected coin
  const coin0 = selectedCoins[0] ?? '';
  const coin1 = selectedCoins[1] ?? '';
  const coin2 = selectedCoins[2] ?? '';
  const coin3 = selectedCoins[3] ?? '';
  const coin4 = selectedCoins[4] ?? '';

  const h0 = usePriceHistory(coin0 || 'bitcoin', timeframe);
  const h1 = usePriceHistory(coin1 || 'bitcoin', timeframe);
  const h2 = usePriceHistory(coin2 || 'bitcoin', timeframe);
  const h3 = usePriceHistory(coin3 || 'bitcoin', timeframe);
  const h4 = usePriceHistory(coin4 || 'bitcoin', timeframe);

  const histories = [h0, h1, h2, h3, h4];

  const toggleCoin = (coinId: string) => {
    setSelectedCoins((prev) => {
      if (prev.includes(coinId)) {
        if (prev.length <= 1) return prev; // keep at least one
        return prev.filter((id) => id !== coinId);
      }
      if (prev.length >= 5) return prev; // max 5
      return [...prev, coinId];
    });
  };

  const loading = selectedCoins.some((_, i) => histories[i]?.loading);

  const chartData: ChartData<'line'> = useMemo(() => {
    const datasets = selectedCoins.map((coinId, i) => {
      const history = histories[i];
      const coinInfo = topCoins.find((c) => c.id === coinId);
      const color = CHART_COLORS[i % CHART_COLORS.length];

      // Normalize prices to percentage change from first value
      const prices = history?.data ?? [];
      const firstPrice = prices[0]?.price ?? 1;
      const normalized = prices.map(
        (p) => ((p.price - firstPrice) / firstPrice) * 100,
      );

      return {
        label: coinInfo?.name ?? coinId,
        data: normalized,
        borderColor: color.line,
        backgroundColor:
          i === 0
            ? (context: any) => {
                const chart = context.chart;
                const { ctx, chartArea } = chart;
                if (!chartArea) return 'transparent';
                const grad = ctx.createLinearGradient(
                  0,
                  chartArea.top,
                  0,
                  chartArea.bottom,
                );
                grad.addColorStop(0, color.bg);
                grad.addColorStop(1, 'transparent');
                return grad;
              }
            : 'transparent',
        fill: i === 0,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: color.line,
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
        borderWidth: 2,
        tension: 0.4,
      };
    });

    // Use timestamps from the first selected coin for labels
    const labels = (histories[0]?.data ?? []).map((p) => p.timestamp);

    return { labels, datasets };
  }, [selectedCoins, histories, topCoins]);

  const options: ChartOptions<'line'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(10, 10, 30, 0.95)',
          titleColor: '#fff',
          bodyColor: 'rgba(255,255,255,0.8)',
          borderColor: 'rgba(99, 102, 241, 0.3)',
          borderWidth: 1,
          padding: 14,
          cornerRadius: 10,
          displayColors: true,
          usePointStyle: true,
          callbacks: {
            title: (items) => {
              if (items.length > 0 && items[0].parsed.x != null) {
                return new Date(items[0].parsed.x).toLocaleString('da-DK');
              }
              return '';
            },
            label: (item) => {
              const val = Number(item.parsed.y);
              return ` ${item.dataset.label}: ${val >= 0 ? '+' : ''}${val.toFixed(2)}%`;
            },
          },
        },
      },
      scales: {
        x: {
          type: 'time',
          grid: { color: 'rgba(255, 255, 255, 0.03)' },
          ticks: {
            color: 'rgba(255, 255, 255, 0.3)',
            maxTicksLimit: 8,
            font: { size: 11, family: 'monospace' },
          },
          border: { display: false },
        },
        y: {
          position: 'right',
          grid: { color: 'rgba(255, 255, 255, 0.03)' },
          ticks: {
            color: 'rgba(255, 255, 255, 0.3)',
            font: { size: 11, family: 'monospace' },
            callback: (value) =>
              `${Number(value) >= 0 ? '+' : ''}${Number(value).toFixed(1)}%`,
          },
          border: { display: false },
        },
      },
      elements: {
        point: { radius: 0, hoverRadius: 5 },
        line: { tension: 0.4, borderWidth: 2 },
      },
    }),
    [],
  );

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
    <div className='glow-card rounded-xl p-5'>
      {/* Header */}
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5'>
        <div>
          <h2 className='text-lg font-bold text-white/90'>Market Compare</h2>
          <p className='text-xs text-white/30 mt-0.5'>
            Normalized % change — select up to 5 coins
          </p>
        </div>

        {/* Timeframe tabs */}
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

      {/* Coin selector pills */}
      <div className='flex flex-wrap gap-2 mb-5'>
        {topCoins.map((coin, i) => {
          const isSelected = selectedCoins.includes(coin.id);
          const color = isSelected
            ? CHART_COLORS[selectedCoins.indexOf(coin.id) % CHART_COLORS.length]
            : null;

          return (
            <button
              key={coin.id}
              onClick={() => toggleCoin(coin.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                isSelected
                  ? 'bg-white/5 text-white/90'
                  : 'bg-transparent text-white/30 border-white/10 hover:border-white/20 hover:text-white/50'
              }`}
              style={
                isSelected && color
                  ? {
                      borderColor: `${color.line}40`,
                      boxShadow: `0 0 8px ${color.line}15`,
                    }
                  : undefined
              }
            >
              <img
                src={coin.image}
                alt={coin.symbol}
                className='w-4 h-4 rounded-full'
              />
              <span className='uppercase font-mono'>{coin.symbol}</span>
              {isSelected && (
                <span
                  className='w-2 h-2 rounded-full'
                  style={{ backgroundColor: color?.line }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Chart */}
      <div className='relative h-[350px] w-full'>
        {loading ? (
          <div className='absolute inset-0 flex items-center justify-center'>
            <div className='flex items-center gap-3 text-white/30'>
              <div className='w-5 h-5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin' />
              <span className='text-sm'>Loading chart data...</span>
            </div>
          </div>
        ) : (
          <canvas ref={canvasRef} />
        )}
      </div>

      {/* Legend */}
      <div className='flex flex-wrap gap-4 mt-4 pt-4 border-t border-white/5'>
        {selectedCoins.map((coinId, i) => {
          const coin = topCoins.find((c) => c.id === coinId);
          const color = CHART_COLORS[i % CHART_COLORS.length];
          const change = coin?.price_change_percentage_24h ?? 0;

          return (
            <div key={coinId} className='flex items-center gap-2 text-xs'>
              <span
                className='w-3 h-0.5 rounded-full'
                style={{ backgroundColor: color.line }}
              />
              <span className='text-white/60 font-medium'>{coin?.name}</span>
              <span className='text-white/80 font-mono'>
                {formatPrice(coin?.current_price ?? 0)}
              </span>
              <span
                className={`font-mono ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
              >
                {change >= 0 ? '+' : ''}
                {change.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

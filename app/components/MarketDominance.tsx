import { useRef, useEffect, useMemo } from 'react';
import { Chart } from '~/lib/chart-setup';
import { formatLargeNumber } from '~/lib/utils';
import type { CoinMarketData } from '~/types/crypto';

interface MarketDominanceProps {
  marketData: CoinMarketData[];
}

const COLORS = [
  '#818cf8', // BTC — indigo
  '#38bdf8', // ETH — sky
  '#a78bfa', // 3rd — violet
  '#34d399', // 4th — emerald
  '#fb923c', // 5th — orange
  '#f472b6', // 6th — pink
  'rgba(255,255,255,0.15)', // Others
];

export function MarketDominance({ marketData }: MarketDominanceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart<'doughnut'> | null>(null);

  const totalMarketCap = useMemo(
    () => marketData.reduce((sum, c) => sum + c.market_cap, 0),
    [marketData],
  );

  const segments = useMemo(() => {
    const top = marketData.slice(0, 6);
    const topTotal = top.reduce((sum, c) => sum + c.market_cap, 0);
    const others = totalMarketCap - topTotal;

    const items = top.map((c) => ({
      label: c.symbol.toUpperCase(),
      image: c.image,
      value: c.market_cap,
      pct: (c.market_cap / totalMarketCap) * 100,
    }));

    if (others > 0) {
      items.push({
        label: 'Andre',
        image: '',
        value: others,
        pct: (others / totalMarketCap) * 100,
      });
    }

    return items;
  }, [marketData, totalMarketCap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || segments.length === 0) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    chartRef.current = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: segments.map((s) => s.label),
        datasets: [
          {
            data: segments.map((s) => s.value),
            backgroundColor: COLORS.slice(0, segments.length),
            borderColor: 'rgba(6, 6, 17, 0.8)',
            borderWidth: 2,
            hoverBorderColor: 'rgba(255,255,255,0.2)',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(10, 10, 30, 0.95)',
            titleColor: '#fff',
            bodyColor: 'rgba(255,255,255,0.8)',
            borderColor: 'rgba(99, 102, 241, 0.3)',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              label: (item) => {
                const pct = segments[item.dataIndex]?.pct ?? 0;
                const val = formatLargeNumber(item.parsed);
                return ` ${item.label}: ${pct.toFixed(1)}% (${val})`;
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [segments]);

  return (
    <div className='glow-card rounded-xl p-5'>
      <h3 className='text-sm font-semibold text-white/60 uppercase tracking-wider mb-4'>
        Markedsdominans
      </h3>

      <div className='flex items-center gap-6'>
        {/* Chart */}
        <div className='relative w-36 h-36 shrink-0'>
          <canvas ref={canvasRef} />
          {/* Center label */}
          <div className='absolute inset-0 flex flex-col items-center justify-center'>
            <span className='text-[10px] text-white/30'>Total</span>
            <span className='text-xs font-mono font-bold text-white/70'>
              {formatLargeNumber(totalMarketCap)}
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className='flex-1 space-y-1.5'>
          {segments.map((seg, i) => (
            <div key={seg.label} className='flex items-center gap-2'>
              <span
                className='w-2.5 h-2.5 rounded-full shrink-0'
                style={{ backgroundColor: COLORS[i] }}
              />
              {seg.image && (
                <img
                  src={seg.image}
                  alt={seg.label}
                  className='w-4 h-4 rounded-full'
                />
              )}
              <span className='text-xs text-white/60 font-medium'>
                {seg.label}
              </span>
              <span className='text-xs font-mono text-white/40 ml-auto'>
                {seg.pct.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import type { CoinMarketData } from '~/types/crypto';

interface MarketHeatmapProps {
  marketData: CoinMarketData[];
}

function getChangeColor(pct: number): string {
  if (pct <= -7) return 'rgba(220, 38, 38, 0.7)';
  if (pct <= -4) return 'rgba(239, 68, 68, 0.55)';
  if (pct <= -2) return 'rgba(248, 113, 113, 0.4)';
  if (pct < 0) return 'rgba(252, 165, 165, 0.25)';
  if (pct === 0) return 'rgba(255, 255, 255, 0.06)';
  if (pct < 2) return 'rgba(134, 239, 172, 0.25)';
  if (pct < 4) return 'rgba(74, 222, 128, 0.4)';
  if (pct < 7) return 'rgba(34, 197, 94, 0.55)';
  return 'rgba(22, 163, 74, 0.7)';
}

function getTextColor(pct: number): string {
  if (pct <= -4) return '#fca5a5';
  if (pct < 0) return '#fecaca';
  if (pct < 4) return '#bbf7d0';
  return '#86efac';
}

export function MarketHeatmap({ marketData }: MarketHeatmapProps) {
  const coins = useMemo(() => {
    // Use top 30 coins, sized proportional to sqrt of market cap for visual balance
    return marketData.slice(0, 30).map((c) => ({
      ...c,
      weight: Math.sqrt(c.market_cap),
    }));
  }, [marketData]);

  const totalWeight = useMemo(
    () => coins.reduce((sum, c) => sum + c.weight, 0),
    [coins],
  );

  return (
    <div className='glow-card rounded-xl p-5'>
      <div className='flex items-center justify-between mb-4'>
        <h3 className='text-sm font-semibold text-white/60 uppercase tracking-wider'>
          Marked Heatmap
        </h3>
        <div className='flex items-center gap-1 text-[10px] text-white/30'>
          <span className='inline-block w-3 h-2 rounded-sm bg-red-500/50' />
          Negativ
          <span className='mx-1'>|</span>
          <span className='inline-block w-3 h-2 rounded-sm bg-emerald-500/50' />
          Positiv
        </div>
      </div>

      <div className='flex flex-wrap gap-1'>
        {coins.map((coin) => {
          const pct = coin.price_change_percentage_24h;
          const areaRatio = coin.weight / totalWeight;
          // Min 5%, max 25% width each for readability
          const widthPct = Math.max(5, Math.min(25, areaRatio * 100 * 3));

          return (
            <Link
              key={coin.id}
              to='/coin/$coinId'
              params={{ coinId: coin.id }}
              className='rounded-lg flex flex-col items-center justify-center text-center transition-all hover:scale-105 hover:z-10 cursor-pointer border border-white/5 hover:border-white/15'
              style={{
                backgroundColor: getChangeColor(pct),
                width: `calc(${widthPct.toFixed(1)}% - 4px)`,
                minHeight: areaRatio > 0.1 ? '72px' : '56px',
                flexGrow: areaRatio > 0.05 ? 1 : 0,
              }}
            >
              <div className='flex items-center gap-1'>
                <img
                  src={coin.image}
                  alt={coin.symbol}
                  className='w-4 h-4 rounded-full'
                />
                <span className='text-xs font-bold text-white/90 uppercase'>
                  {coin.symbol}
                </span>
              </div>
              <span
                className='text-[11px] font-mono font-semibold mt-0.5'
                style={{ color: getTextColor(pct) }}
              >
                {pct >= 0 ? '+' : ''}
                {pct.toFixed(2)}%
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import TrendingDown from 'lucide-react/dist/esm/icons/trending-down';
import { formatPrice, formatPercentage } from '~/lib/utils';
import type { CoinMarketData } from '~/types/crypto';

interface TopMoversProps {
  marketData: CoinMarketData[];
}

export function TopMovers({ marketData }: TopMoversProps) {
  const { gainers, losers } = useMemo(() => {
    const sorted = marketData.toSorted(
      (a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h,
    );
    return {
      gainers: sorted.slice(0, 5),
      losers: sorted.slice(-5).toReversed(),
    };
  }, [marketData]);

  return (
    <div className='glow-card rounded-xl p-5'>
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
        {/* Gainers */}
        <div>
          <div className='flex items-center gap-2 mb-3'>
            <TrendingUp className='w-4 h-4 text-emerald-400' />
            <h3 className='text-sm font-semibold text-white/60 uppercase tracking-wider'>
              Top Gainers
            </h3>
          </div>
          <div className='space-y-1'>
            {gainers.map((coin, i) => (
              <MoverRow key={coin.id} coin={coin} rank={i + 1} type='gain' />
            ))}
          </div>
        </div>

        {/* Losers */}
        <div>
          <div className='flex items-center gap-2 mb-3'>
            <TrendingDown className='w-4 h-4 text-red-400' />
            <h3 className='text-sm font-semibold text-white/60 uppercase tracking-wider'>
              Top Losers
            </h3>
          </div>
          <div className='space-y-1'>
            {losers.map((coin, i) => (
              <MoverRow key={coin.id} coin={coin} rank={i + 1} type='loss' />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MoverRow({
  coin,
  rank,
  type,
}: {
  coin: CoinMarketData;
  rank: number;
  type: 'gain' | 'loss';
}) {
  const change = coin.price_change_percentage_24h;
  const isPositive = change >= 0;

  return (
    <Link
      to='/coin/$coinId'
      params={{ coinId: coin.id }}
      className='flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors group'
    >
      <span className='text-xs font-mono text-white/20 w-4'>{rank}</span>
      <img
        src={coin.image}
        alt={coin.symbol}
        className='w-6 h-6 rounded-full'
      />
      <div className='flex-1 min-w-0'>
        <div className='flex items-center gap-1.5'>
          <span className='text-sm font-medium text-white/80 truncate group-hover:text-white transition-colors'>
            {coin.name}
          </span>
          <span className='text-[10px] font-mono text-white/30 uppercase'>
            {coin.symbol}
          </span>
        </div>
      </div>
      <span className='text-xs font-mono text-white/50'>
        {formatPrice(coin.current_price)}
      </span>
      <span
        className={`text-xs font-mono font-semibold min-w-[60px] text-right ${
          isPositive ? 'text-emerald-400' : 'text-red-400'
        }`}
      >
        {isPositive ? '+' : ''}
        {change.toFixed(2)}%
      </span>
    </Link>
  );
}

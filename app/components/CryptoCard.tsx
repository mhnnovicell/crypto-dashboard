import { Link } from '@tanstack/react-router';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import TrendingDown from 'lucide-react/dist/esm/icons/trending-down';
import Star from 'lucide-react/dist/esm/icons/star';
import StarOff from 'lucide-react/dist/esm/icons/star-off';
import { formatPrice, formatPercentage, formatLargeNumber } from '~/lib/utils';
import { useCryptoStore } from '~/stores/useCryptoStore';
import { MiniChart } from './MiniChart';
import type { CoinMarketData } from '~/types/crypto';

interface CryptoCardProps {
  coin: CoinMarketData;
}

export function CryptoCard({ coin }: CryptoCardProps) {
  // Use targeted selectors to avoid re-renders from unrelated store changes — Rule 5.8
  const addToWatchlist = useCryptoStore((s) => s.addToWatchlist);
  const removeFromWatchlist = useCryptoStore((s) => s.removeFromWatchlist);
  const inWatchlist = useCryptoStore((s) => s.watchlist.includes(coin.id));
  const livePrice = useCryptoStore((s) => s.livePrices[coin.symbol]);

  const currentPrice = livePrice?.price ?? coin.current_price;
  const priceChange = livePrice?.change24h ?? coin.price_change_percentage_24h;
  const isPositive = priceChange >= 0;

  return (
    <div className='group relative glow-card rounded-xl hover:glow-card-hover p-[1px]'>
      <div className='relative rounded-xl bg-[#0a0a1a]/80 p-4 h-full'>
        {/* Rank badge */}
        <div className='absolute top-3 right-3 text-[10px] font-mono text-white/20'>
          #{coin.market_cap_rank}
        </div>

        {/* Header: coin info + watchlist toggle */}
        <div className='flex items-center gap-3 mb-4'>
          <Link
            to='/coin/$coinId'
            params={{ coinId: coin.id }}
            className='flex items-center gap-3 flex-1 min-w-0'
          >
            <div className='relative'>
              <img
                alt={coin.symbol}
                src={coin.image}
                className='w-10 h-10 rounded-full'
              />
              <div className='absolute inset-0 rounded-full bg-indigo-500/10 blur-md opacity-0 group-hover:opacity-100 transition-opacity' />
            </div>
            <div className='min-w-0'>
              <p className='font-semibold text-sm text-white/90 truncate group-hover:text-white transition-colors'>
                {coin.name}
              </p>
              <p className='text-xs text-white/40 uppercase font-mono'>
                {coin.symbol}
              </p>
            </div>
          </Link>
          <button
            onClick={() =>
              inWatchlist
                ? removeFromWatchlist(coin.id)
                : addToWatchlist(coin.id)
            }
            className='p-1.5 rounded-lg hover:bg-white/5 transition-colors'
            aria-label={
              inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'
            }
          >
            {inWatchlist ? (
              <Star className='w-4 h-4 text-amber-400 fill-amber-400' />
            ) : (
              <StarOff className='w-4 h-4 text-white/20 hover:text-white/40' />
            )}
          </button>
        </div>

        {/* Price + sparkline */}
        <div className='flex items-end justify-between mb-3'>
          <div>
            <p className='text-lg font-bold text-white/95 font-mono'>
              {formatPrice(currentPrice)}
            </p>
            <div
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium mt-1 ${
                isPositive
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-red-500/10 text-red-400 border border-red-500/20'
              }`}
            >
              {isPositive ? (
                <TrendingUp className='w-3 h-3' />
              ) : (
                <TrendingDown className='w-3 h-3' />
              )}
              {formatPercentage(priceChange)}
            </div>
          </div>
          {coin.sparkline_in_7d && (
            <div className='w-24 h-12'>
              <MiniChart
                data={coin.sparkline_in_7d.price}
                isPositive={isPositive}
              />
            </div>
          )}
        </div>

        {/* Footer stats */}
        <div className='flex justify-between pt-3 border-t border-white/5 text-[11px] text-white/30 font-mono'>
          <span>MCap {formatLargeNumber(coin.market_cap)}</span>
          <span>Vol {formatLargeNumber(coin.total_volume)}</span>
        </div>
      </div>
    </div>
  );
}

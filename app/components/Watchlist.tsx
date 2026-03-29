import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import Star from 'lucide-react/dist/esm/icons/star';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import TrendingDown from 'lucide-react/dist/esm/icons/trending-down';
import X from 'lucide-react/dist/esm/icons/x';
import { useCryptoStore } from '~/stores/useCryptoStore';
import { formatPrice, formatPercentage } from '~/lib/utils';
import type { CoinMarketData } from '~/types/crypto';

interface WatchlistProps {
  marketData: CoinMarketData[];
}

export function Watchlist({ marketData }: WatchlistProps) {
  const watchlist = useCryptoStore((s) => s.watchlist);
  const removeFromWatchlist = useCryptoStore((s) => s.removeFromWatchlist);
  const livePrices = useCryptoStore((s) => s.livePrices);

  // Build index map for O(1) lookups — Rule 7.2
  const coinById = useMemo(
    () => new Map(marketData.map((c) => [c.id, c])),
    [marketData],
  );

  const watchlistCoins = useMemo(
    () =>
      watchlist
        .map((id) => coinById.get(id))
        .filter(Boolean) as CoinMarketData[],
    [watchlist, coinById],
  );

  if (watchlistCoins.length === 0) {
    return (
      <div className='glow-card rounded-xl p-5'>
        <div className='flex items-center gap-2 mb-4'>
          <Star className='w-5 h-5 text-amber-400' />
          <h3 className='text-base font-semibold text-white/90'>Watchlist</h3>
        </div>
        <p className='text-white/30 text-sm text-center py-8'>
          Your watchlist is empty. Use search to add coins.
        </p>
      </div>
    );
  }

  return (
    <div className='glow-card rounded-xl overflow-hidden'>
      <div className='flex items-center gap-2 px-5 pt-5 pb-3'>
        <Star className='w-5 h-5 text-amber-400 fill-amber-400' />
        <h3 className='text-base font-semibold text-white/90'>Watchlist</h3>
        <span className='text-xs font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'>
          {watchlistCoins.length}
        </span>
      </div>
      <div className='divide-y divide-white/5'>
        {watchlistCoins.map((coin) => {
          const livePrice = livePrices[coin.symbol];
          const price = livePrice?.price ?? coin.current_price;
          const change =
            livePrice?.change24h ?? coin.price_change_percentage_24h;
          const isPositive = change >= 0;

          return (
            <div
              key={coin.id}
              className='flex items-center justify-between px-5 py-3 hover:bg-white/[0.02] transition-colors group'
            >
              <Link
                to='/coin/$coinId'
                params={{ coinId: coin.id }}
                className='flex items-center gap-3 flex-1 min-w-0'
              >
                <img
                  alt={coin.symbol}
                  src={coin.image}
                  className='w-8 h-8 rounded-full'
                />
                <div className='min-w-0'>
                  <p className='font-medium text-sm text-white/80 truncate'>
                    {coin.name}
                  </p>
                  <p className='text-xs text-white/30 uppercase font-mono'>
                    {coin.symbol}
                  </p>
                </div>
              </Link>

              <div className='flex items-center gap-3'>
                <div className='text-right'>
                  <p className='font-semibold text-sm text-white/80 font-mono'>
                    {formatPrice(price)}
                  </p>
                  <div className='flex items-center gap-1 justify-end'>
                    {isPositive ? (
                      <TrendingUp className='w-3 h-3 text-emerald-400' />
                    ) : (
                      <TrendingDown className='w-3 h-3 text-red-400' />
                    )}
                    <span
                      className={`text-xs font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}
                    >
                      {formatPercentage(change)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => removeFromWatchlist(coin.id)}
                  className='p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-white/5 transition-all'
                  aria-label={`Remove ${coin.name} from watchlist`}
                >
                  <X className='w-3.5 h-3.5 text-white/30' />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

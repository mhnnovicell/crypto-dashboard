import { useMemo } from 'react';
import { useCryptoStore } from '~/stores/useCryptoStore';
import { formatPrice, formatPercentage } from '~/lib/utils';
import type { CoinMarketData } from '~/types/crypto';

interface LiveTickerProps {
  marketData: CoinMarketData[];
}

export function LiveTicker({ marketData }: LiveTickerProps) {
  const livePrices = useCryptoStore((s) => s.livePrices);
  const topCoins = useMemo(() => marketData.slice(0, 20), [marketData]);

  if (topCoins.length === 0) return null;

  const renderCoin = (coin: CoinMarketData, keyPrefix = '') => {
    const livePrice = livePrices[coin.symbol];
    const price = livePrice?.price ?? coin.current_price;
    const change = livePrice?.change24h ?? coin.price_change_percentage_24h;
    const isPositive = change >= 0;

    return (
      <div
        key={`${keyPrefix}${coin.id}`}
        className='flex items-center gap-2 shrink-0 px-3 py-1 rounded-md bg-white/[0.02]'
      >
        <img
          alt={coin.symbol}
          src={coin.image}
          className='w-4 h-4 rounded-full'
        />
        <span className='text-xs font-medium uppercase text-white/50 font-mono'>
          {coin.symbol}
        </span>
        <span className='text-xs font-semibold text-white/80 font-mono'>
          {formatPrice(price)}
        </span>
        <span
          className={`text-xs font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}
        >
          {formatPercentage(change)}
        </span>
      </div>
    );
  };

  return (
    <div className='w-full overflow-hidden glass-surface border-0 border-b border-white/5'>
      <div className='flex animate-scroll gap-4 py-2 px-4'>
        {topCoins.map((coin) => renderCoin(coin))}
        {topCoins.map((coin) => renderCoin(coin, 'dup-'))}
      </div>
    </div>
  );
}

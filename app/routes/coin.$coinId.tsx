import { createFileRoute, Link } from '@tanstack/react-router';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left';
import Star from 'lucide-react/dist/esm/icons/star';
import StarOff from 'lucide-react/dist/esm/icons/star-off';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import TrendingDown from 'lucide-react/dist/esm/icons/trending-down';
import ExternalLink from 'lucide-react/dist/esm/icons/external-link';
import { useQuery } from '@tanstack/react-query';
import { getCoinDetail } from '~/lib/api';
import { useCryptoStore } from '~/stores/useCryptoStore';
import { useBinanceWebSocket } from '~/hooks/useBinanceWebSocket';
import {
  formatPrice,
  formatLargeNumber,
  formatPercentage,
  formatSupply,
} from '~/lib/utils';
import { PriceChart } from '~/components/PriceChart';
import type { CoinDetail } from '~/types/crypto';

export const Route = createFileRoute('/coin/$coinId')({
  component: CoinDetailPage,
});

function CoinDetailPage() {
  const { coinId } = Route.useParams();

  const {
    data: coin,
    isLoading: loading,
    error,
  } = useQuery<CoinDetail>({
    queryKey: ['coinDetail', coinId],
    queryFn: () => getCoinDetail(coinId),
  });

  const addToWatchlist = useCryptoStore((s) => s.addToWatchlist);
  const removeFromWatchlist = useCryptoStore((s) => s.removeFromWatchlist);
  const inWatchlist = useCryptoStore((s) => s.watchlist.includes(coinId));
  const livePrices = useCryptoStore((s) => s.livePrices);

  useBinanceWebSocket(coin ? [coin.symbol] : []);

  if (loading) {
    return (
      <div className='flex flex-col items-center justify-center min-h-[60vh] gap-3'>
        <div className='w-8 h-8 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin' />
        <p className='text-white/30 text-sm'>Loading coin data...</p>
      </div>
    );
  }

  if (error || !coin) {
    return (
      <div className='max-w-7xl mx-auto px-4 py-6'>
        <Link
          to='/'
          className='inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors mb-4'
        >
          <ArrowLeft className='w-4 h-4' />
          Back to Dashboard
        </Link>
        <div className='text-center py-12 glow-card rounded-xl p-8'>
          <p className='text-red-400 text-lg'>
            {error?.message || 'Coin not found'}
          </p>
        </div>
      </div>
    );
  }

  const livePrice = livePrices[coin.symbol];
  const currentPrice = livePrice?.price ?? coin.market_data.current_price.dkk;
  const priceChange =
    livePrice?.change24h ?? coin.market_data.price_change_percentage_24h;
  const isPositive = priceChange >= 0;

  return (
    <div className='max-w-7xl mx-auto px-4 py-6 space-y-6 grid-bg'>
      {/* Page header */}
      <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <Link to='/'>
            <button className='p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-indigo-500/30 transition-all'>
              <ArrowLeft className='w-5 h-5 text-white/60' />
            </button>
          </Link>
          <div className='relative'>
            <img
              alt={coin.name}
              src={coin.image.large}
              className='w-12 h-12 rounded-full'
            />
            <div className='absolute inset-0 rounded-full bg-indigo-500/20 blur-md' />
          </div>
          <div>
            <div className='flex items-center gap-2'>
              <h1 className='text-2xl font-bold text-white/95'>{coin.name}</h1>
              <span className='text-xs font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'>
                #{coin.market_data.market_cap_rank}
              </span>
            </div>
            <p className='text-white/40 uppercase font-mono text-sm'>
              {coin.symbol}
            </p>
          </div>
        </div>
        <button
          onClick={() =>
            inWatchlist ? removeFromWatchlist(coinId) : addToWatchlist(coinId)
          }
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
            inWatchlist
              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
              : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:border-indigo-500/30'
          }`}
        >
          {inWatchlist ? (
            <Star className='w-4 h-4 fill-amber-400' />
          ) : (
            <StarOff className='w-4 h-4' />
          )}
          {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
        </button>
      </div>

      {/* Price chart */}
      <div className='glow-card rounded-xl p-6'>
        <div className='flex items-baseline gap-4 mb-6'>
          <span className='text-4xl font-bold text-white/95 font-mono'>
            {formatPrice(currentPrice)}
          </span>
          <div
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium ${
              isPositive
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-red-500/10 text-red-400 border border-red-500/20'
            }`}
          >
            {isPositive ? (
              <TrendingUp className='w-4 h-4' />
            ) : (
              <TrendingDown className='w-4 h-4' />
            )}
            {formatPercentage(priceChange)}
          </div>
        </div>
        <PriceChart
          coinId={coinId}
          currentPrice={currentPrice}
          priceChange={priceChange}
        />
      </div>

      {/* Statistics grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {/* Market stats */}
        <div className='glow-card rounded-xl p-5'>
          <h3 className='font-semibold text-white/90 mb-4'>
            Market Statistics
          </h3>
          <div className='space-y-3'>
            <StatRow
              label='Market Cap'
              value={formatLargeNumber(coin.market_data.market_cap.dkk)}
            />
            <StatRow
              label='24h Volume'
              value={formatLargeNumber(coin.market_data.total_volume.dkk)}
            />
            <StatRow
              label='24h High'
              value={formatPrice(coin.market_data.high_24h.dkk)}
            />
            <StatRow
              label='24h Low'
              value={formatPrice(coin.market_data.low_24h.dkk)}
            />
            <StatRow
              label='All-Time High'
              value={formatPrice(coin.market_data.ath.dkk)}
            />
            <StatRow
              label='All-Time Low'
              value={formatPrice(coin.market_data.atl.dkk)}
            />
          </div>
        </div>

        {/* Supply & performance */}
        <div className='glow-card rounded-xl p-5'>
          <h3 className='font-semibold text-white/90 mb-4'>
            Supply & Performance
          </h3>
          <div className='space-y-3'>
            <StatRow
              label='Circulating Supply'
              value={formatSupply(coin.market_data.circulating_supply)}
            />
            {coin.market_data.total_supply && (
              <StatRow
                label='Total Supply'
                value={formatSupply(coin.market_data.total_supply)}
              />
            )}
            {coin.market_data.max_supply && (
              <StatRow
                label='Max Supply'
                value={formatSupply(coin.market_data.max_supply)}
              />
            )}
            <StatRow
              label='7d Change'
              value={formatPercentage(
                coin.market_data.price_change_percentage_7d,
              )}
              isChange
              changeValue={coin.market_data.price_change_percentage_7d}
            />
            <StatRow
              label='30d Change'
              value={formatPercentage(
                coin.market_data.price_change_percentage_30d,
              )}
              isChange
              changeValue={coin.market_data.price_change_percentage_30d}
            />
            {coin.links.homepage[0] && (
              <div className='flex justify-between items-center py-2'>
                <span className='text-sm text-white/40'>Website</span>
                <a
                  href={coin.links.homepage[0]}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-sm text-indigo-400 flex items-center gap-1 hover:text-indigo-300 transition-colors'
                >
                  Visit <ExternalLink className='w-3 h-3' />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {coin.description.en && (
        <div className='glow-card rounded-xl p-5'>
          <h3 className='font-semibold text-white/90 mb-3'>
            About {coin.name}
          </h3>
          <div
            className='text-sm text-white/50 leading-relaxed [&_a]:text-indigo-400 [&_a]:hover:text-indigo-300 [&_a]:transition-colors'
            dangerouslySetInnerHTML={{
              __html: coin.description.en
                .split('. ')
                .slice(0, 5)
                .join('. ')
                .concat('.'),
            }}
          />
        </div>
      )}
    </div>
  );
}

// ── Helper component ─────────────────────────────────────────────

function StatRow({
  label,
  value,
  isChange = false,
  changeValue = 0,
}: {
  label: string;
  value: string;
  isChange?: boolean;
  changeValue?: number;
}) {
  return (
    <div className='flex justify-between items-center py-2 border-b border-white/5 last:border-0'>
      <span className='text-sm text-white/40'>{label}</span>
      <span
        className={`text-sm font-semibold font-mono ${
          isChange
            ? changeValue >= 0
              ? 'text-emerald-400'
              : 'text-red-400'
            : 'text-white/80'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

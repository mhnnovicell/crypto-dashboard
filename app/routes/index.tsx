import { createFileRoute } from '@tanstack/react-router';
import { lazy, Suspense, useMemo } from 'react';
import BarChart3 from 'lucide-react/dist/esm/icons/bar-chart-3';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign';
import Activity from 'lucide-react/dist/esm/icons/activity';
import { useMarketData } from '~/hooks/useCryptoData';
import { useBinanceWebSocket } from '~/hooks/useBinanceWebSocket';
import { useCryptoStore } from '~/stores/useCryptoStore';
import { formatLargeNumber, formatPercentage } from '~/lib/utils';
import { CryptoCard } from '~/components/CryptoCard';
import { Watchlist } from '~/components/Watchlist';
import { LiveTicker } from '~/components/LiveTicker';
import { StatsCard } from '~/components/StatsCard';
import { CoinConverter } from '~/components/CoinConverter';
import { TrendingCoins } from '~/components/TrendingCoins';
import { PortfolioTracker } from '~/components/PortfolioTracker';
import { MarketHeatmap } from '~/components/MarketHeatmap';

// Lazy-load Chart.js-heavy components (~300KB) — Rule 2.4
const TopCryptosChart = lazy(() =>
  import('~/components/TopCryptosChart').then((m) => ({
    default: m.TopCryptosChart,
  })),
);
const FearGreedIndex = lazy(() =>
  import('~/components/FearGreedIndex').then((m) => ({
    default: m.FearGreedIndex,
  })),
);
const TopMovers = lazy(() =>
  import('~/components/TopMovers').then((m) => ({ default: m.TopMovers })),
);
const MarketDominance = lazy(() =>
  import('~/components/MarketDominance').then((m) => ({
    default: m.MarketDominance,
  })),
);

export const Route = createFileRoute('/')({
  component: DashboardPage,
});

const chartFallback = (
  <div className='glow-card rounded-xl p-5 flex items-center justify-center min-h-[200px]'>
    <div className='w-5 h-5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin' />
  </div>
);

function DashboardPage() {
  const { data: marketData, loading, error } = useMarketData();
  const watchlist = useCryptoStore((s) => s.watchlist);

  // Connect WebSocket for all watchlist coins
  const watchlistSymbols = marketData
    .filter((coin) => watchlist.includes(coin.id))
    .map((coin) => coin.symbol);

  useBinanceWebSocket(watchlistSymbols);

  // Combine into single iteration — Rule 7.6
  const { totalMarketCap, totalVolume, avgChange, topGainer } = useMemo(() => {
    let cap = 0;
    let vol = 0;
    let changeSum = 0;
    let best: (typeof marketData)[0] | null = null;

    for (const c of marketData) {
      cap += c.market_cap;
      vol += c.total_volume;
      changeSum += c.price_change_percentage_24h;
      if (
        !best ||
        c.price_change_percentage_24h > best.price_change_percentage_24h
      ) {
        best = c;
      }
    }

    return {
      totalMarketCap: cap,
      totalVolume: vol,
      avgChange: changeSum / (marketData.length || 1),
      topGainer: best,
    };
  }, [marketData]);

  if (loading && marketData.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center min-h-[60vh] gap-3'>
        <div className='w-8 h-8 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin' />
        <p className='text-white/30 text-sm'>Loading market data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex items-center justify-center min-h-[60vh]'>
        <div className='text-center glow-card rounded-xl p-8'>
          <p className='text-red-400 text-lg mb-2'>Failed to load data</p>
          <p className='text-white/30 text-sm'>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className='flex flex-col grid-bg min-h-screen'>
      {/* Live scrolling ticker */}
      <LiveTicker marketData={marketData} />

      <div className='max-w-7xl mx-auto w-full px-4 py-6 space-y-6'>
        {/* Market overview stats */}
        <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
          <StatsCard
            title='Total Market Cap'
            value={formatLargeNumber(totalMarketCap)}
            icon={<DollarSign className='w-5 h-5' />}
          />
          <StatsCard
            title='24h Volume'
            value={formatLargeNumber(totalVolume)}
            icon={<BarChart3 className='w-5 h-5' />}
          />
          <StatsCard
            title='Avg. 24h Change'
            value={formatPercentage(avgChange)}
            icon={<TrendingUp className='w-5 h-5' />}
            changeType={avgChange >= 0 ? 'positive' : 'negative'}
          />
          <StatsCard
            title='Top Gainer'
            value={`${topGainer?.symbol?.toUpperCase() ?? '—'} ${formatPercentage(topGainer?.price_change_percentage_24h ?? 0)}`}
            icon={<Activity className='w-5 h-5' />}
            changeType='positive'
          />
        </div>

        {/* Interactive multi-coin chart */}
        <Suspense fallback={chartFallback}>
          <TopCryptosChart marketData={marketData} />
        </Suspense>

        {/* Market insights row */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          <Suspense fallback={chartFallback}>
            <FearGreedIndex />
          </Suspense>
          <Suspense fallback={chartFallback}>
            <MarketDominance marketData={marketData} />
          </Suspense>
          <CoinConverter marketData={marketData} />
        </div>

        {/* Top movers */}
        <Suspense fallback={chartFallback}>
          <TopMovers marketData={marketData} />
        </Suspense>

        {/* Heatmap */}
        <MarketHeatmap marketData={marketData} />

        {/* Trending + Portfolio */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <TrendingCoins />
          <PortfolioTracker marketData={marketData} />
        </div>

        {/* Watchlist + coins grid */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          {/* Sidebar: Watchlist */}
          <div className='lg:col-span-1 order-2 lg:order-1'>
            <Watchlist marketData={marketData} />
          </div>

          {/* Main: Top coins */}
          <div className='lg:col-span-2 order-1 lg:order-2'>
            <div className='flex items-center gap-3 mb-4'>
              <h2 className='text-xl font-bold text-white/90'>
                Top Cryptocurrencies
              </h2>
              <span className='text-xs font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'>
                Top 20
              </span>
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              {marketData.slice(0, 20).map((coin) => (
                <CryptoCard key={coin.id} coin={coin} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

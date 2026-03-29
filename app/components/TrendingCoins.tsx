import { Link } from '@tanstack/react-router';
import Flame from 'lucide-react/dist/esm/icons/flame';
import { useTrendingCoins } from '~/hooks/useCryptoData';

export function TrendingCoins() {
  const { data: trending, loading } = useTrendingCoins();

  return (
    <div className='glow-card rounded-xl p-5'>
      <div className='flex items-center gap-2 mb-4'>
        <Flame className='w-4 h-4 text-orange-400' />
        <h3 className='text-sm font-semibold text-white/60 uppercase tracking-wider'>
          Trending Nu
        </h3>
      </div>

      {loading ? (
        <div className='flex items-center justify-center h-32'>
          <div className='w-5 h-5 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin' />
        </div>
      ) : (
        <div className='space-y-1'>
          {trending.map((t, i) => {
            const coin = t.item;
            const change = coin.data?.price_change_percentage_24h?.dkk;

            return (
              <Link
                key={coin.id}
                to='/coin/$coinId'
                params={{ coinId: coin.id }}
                className='flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors group'
              >
                <span className='text-xs font-mono text-white/20 w-4'>
                  {i + 1}
                </span>
                <img
                  src={coin.thumb}
                  alt={coin.symbol}
                  className='w-6 h-6 rounded-full'
                />
                <div className='flex-1 min-w-0'>
                  <span className='text-sm font-medium text-white/80 truncate group-hover:text-white transition-colors'>
                    {coin.name}
                  </span>
                  <span className='text-[10px] font-mono text-white/30 uppercase ml-1.5'>
                    {coin.symbol}
                  </span>
                </div>
                {coin.market_cap_rank && (
                  <span className='text-[10px] font-mono text-white/20'>
                    #{coin.market_cap_rank}
                  </span>
                )}
                {change != null && (
                  <span
                    className={`text-xs font-mono font-semibold ${
                      change >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {change >= 0 ? '+' : ''}
                    {change.toFixed(1)}%
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useState, useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import PieChart from 'lucide-react/dist/esm/icons/pie-chart';
import Plus from 'lucide-react/dist/esm/icons/plus';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2';
import X from 'lucide-react/dist/esm/icons/x';
import { useCryptoStore } from '~/stores/useCryptoStore';
import { formatPrice, formatPercentage } from '~/lib/utils';
import type { CoinMarketData } from '~/types/crypto';

interface PortfolioTrackerProps {
  marketData: CoinMarketData[];
}

export function PortfolioTracker({ marketData }: PortfolioTrackerProps) {
  const portfolio = useCryptoStore((s) => s.portfolio);
  const setHolding = useCryptoStore((s) => s.setHolding);
  const removeHolding = useCryptoStore((s) => s.removeHolding);

  const [showAdd, setShowAdd] = useState(false);
  const [addCoinId, setAddCoinId] = useState('');
  const [addAmount, setAddAmount] = useState('');

  // Build index map for O(1) lookups — Rule 7.2
  const coinById = useMemo(
    () => new Map(marketData.map((c) => [c.id, c])),
    [marketData],
  );

  const holdings = useMemo(
    () =>
      Object.entries(portfolio)
        .map(([coinId, amount]) => {
          const coin = coinById.get(coinId);
          if (!coin) return null;
          const value = coin.current_price * amount;
          const change24h = coin.price_change_percentage_24h;
          return { coinId, amount, coin, value, change24h };
        })
        .filter(Boolean) as {
        coinId: string;
        amount: number;
        coin: CoinMarketData;
        value: number;
        change24h: number;
      }[],
    [portfolio, coinById],
  );

  const totalValue = useMemo(
    () => holdings.reduce((sum, h) => sum + h.value, 0),
    [holdings],
  );

  const totalChange = useMemo(
    () =>
      holdings.length > 0
        ? holdings.reduce(
            (sum, h) => sum + h.change24h * (h.value / totalValue),
            0,
          )
        : 0,
    [holdings, totalValue],
  );

  const availableCoins = useMemo(
    () => marketData.filter((c) => !portfolio[c.id]),
    [marketData, portfolio],
  );

  const handleAdd = () => {
    const amount = Number(addAmount);
    if (addCoinId && amount > 0) {
      setHolding(addCoinId, amount);
      setAddCoinId('');
      setAddAmount('');
      setShowAdd(false);
    }
  };

  return (
    <div className='glow-card rounded-xl p-5'>
      <div className='flex items-center justify-between mb-4'>
        <div className='flex items-center gap-2'>
          <PieChart className='w-4 h-4 text-violet-400' />
          <h3 className='text-sm font-semibold text-white/60 uppercase tracking-wider'>
            Portefølje
          </h3>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className='p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-all'
        >
          {showAdd ? (
            <X className='w-3.5 h-3.5' />
          ) : (
            <Plus className='w-3.5 h-3.5' />
          )}
        </button>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className='flex items-center gap-2 mb-4 p-3 rounded-lg bg-white/5 border border-white/5'>
          <select
            value={addCoinId}
            onChange={(e) => setAddCoinId(e.target.value)}
            className='flex-1 bg-transparent text-white/80 text-xs outline-none cursor-pointer'
          >
            <option value='' className='bg-[#0a0a1e]'>
              Vælg coin...
            </option>
            {availableCoins.map((c) => (
              <option
                key={c.id}
                value={c.id}
                className='bg-[#0a0a1e] text-white'
              >
                {c.symbol.toUpperCase()} — {c.name}
              </option>
            ))}
          </select>
          <input
            type='number'
            min='0'
            step='any'
            value={addAmount}
            onChange={(e) => setAddAmount(e.target.value)}
            placeholder='Antal'
            className='w-24 bg-transparent text-right text-white font-mono text-xs outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
          />
          <button
            onClick={handleAdd}
            disabled={!addCoinId || !addAmount}
            className='px-3 py-1.5 rounded-md bg-indigo-500/20 text-indigo-300 text-xs font-medium border border-indigo-500/30 hover:bg-indigo-500/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed'
          >
            Tilføj
          </button>
        </div>
      )}

      {/* Summary */}
      {holdings.length > 0 && (
        <div className='mb-4 p-3 rounded-lg bg-white/5 border border-white/5'>
          <div className='text-[10px] text-white/30 uppercase tracking-wider'>
            Total Værdi
          </div>
          <div className='flex items-baseline gap-2 mt-0.5'>
            <span className='text-lg font-bold font-mono text-white/90'>
              {formatPrice(totalValue)}
            </span>
            <span
              className={`text-xs font-mono font-semibold ${
                totalChange >= 0 ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {formatPercentage(totalChange)} (24h)
            </span>
          </div>
        </div>
      )}

      {/* Holdings list */}
      {holdings.length === 0 ? (
        <p className='text-xs text-white/20 text-center py-6'>
          Ingen holdings endnu — tryk + for at tilføje
        </p>
      ) : (
        <div className='space-y-1'>
          {holdings
            .toSorted((a, b) => b.value - a.value)
            .map((h) => (
              <div
                key={h.coinId}
                className='flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors group'
              >
                <Link
                  to='/coin/$coinId'
                  params={{ coinId: h.coinId }}
                  className='flex items-center gap-3 flex-1 min-w-0'
                >
                  <img
                    src={h.coin.image}
                    alt={h.coin.symbol}
                    className='w-6 h-6 rounded-full'
                  />
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-1.5'>
                      <span className='text-sm font-medium text-white/80 truncate'>
                        {h.coin.name}
                      </span>
                    </div>
                    <span className='text-[10px] font-mono text-white/30'>
                      {h.amount} {h.coin.symbol.toUpperCase()}
                    </span>
                  </div>
                </Link>
                <div className='text-right'>
                  <div className='text-xs font-mono text-white/70'>
                    {formatPrice(h.value)}
                  </div>
                  <div
                    className={`text-[10px] font-mono ${
                      h.change24h >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {h.change24h >= 0 ? '+' : ''}
                    {h.change24h.toFixed(2)}%
                  </div>
                </div>
                <button
                  onClick={() => removeHolding(h.coinId)}
                  className='p-1 rounded text-white/10 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all'
                >
                  <Trash2 className='w-3.5 h-3.5' />
                </button>
              </div>
            ))}
        </div>
      )}

      {/* Allocation bar */}
      {holdings.length > 1 && (
        <div className='mt-4 pt-3 border-t border-white/5'>
          <div className='text-[10px] text-white/20 uppercase tracking-wider mb-2'>
            Fordeling
          </div>
          <div className='flex rounded-full overflow-hidden h-2'>
            {holdings
              .sort((a, b) => b.value - a.value)
              .map((h, i) => {
                const pct = (h.value / totalValue) * 100;
                const colors = [
                  '#818cf8',
                  '#38bdf8',
                  '#a78bfa',
                  '#34d399',
                  '#fb923c',
                  '#f472b6',
                  '#fbbf24',
                ];
                return (
                  <div
                    key={h.coinId}
                    className='h-full transition-all'
                    style={{
                      width: `${pct}%`,
                      backgroundColor: colors[i % colors.length],
                    }}
                    title={`${h.coin.symbol.toUpperCase()} ${pct.toFixed(1)}%`}
                  />
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

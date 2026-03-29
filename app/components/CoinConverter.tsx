import { useState, useMemo } from 'react';
import ArrowDownUp from 'lucide-react/dist/esm/icons/arrow-down-up';
import { formatPrice } from '~/lib/utils';
import type { CoinMarketData } from '~/types/crypto';

interface CoinConverterProps {
  marketData: CoinMarketData[];
}

export function CoinConverter({ marketData }: CoinConverterProps) {
  const coins = useMemo(() => marketData.slice(0, 20), [marketData]);

  const [fromId, setFromId] = useState('bitcoin');
  const [toId, setToId] = useState('ethereum');
  const [amount, setAmount] = useState('1');

  const fromCoin = useMemo(
    () => coins.find((c) => c.id === fromId),
    [coins, fromId],
  );
  const toCoin = useMemo(() => coins.find((c) => c.id === toId), [coins, toId]);

  const fromPrice = fromCoin?.current_price ?? 0;
  const toPrice = toCoin?.current_price ?? 0;

  const parsed = Number(amount) || 0;
  const converted = toPrice > 0 ? (parsed * fromPrice) / toPrice : 0;
  const dkkValue = parsed * fromPrice;

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
    setAmount(converted > 0 ? converted.toFixed(6) : '1');
  };

  return (
    <div className='glow-card rounded-xl p-5'>
      <h3 className='text-sm font-semibold text-white/60 uppercase tracking-wider mb-4'>
        Konverter
      </h3>

      <div className='space-y-3'>
        {/* From */}
        <div className='flex items-center gap-2 bg-white/5 rounded-lg p-3 border border-white/5'>
          <CoinSelect coins={coins} value={fromId} onChange={setFromId} />
          <input
            type='number'
            min='0'
            step='any'
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className='flex-1 bg-transparent text-right text-white font-mono text-sm outline-none min-w-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
            placeholder='0'
          />
        </div>

        {/* Swap button */}
        <div className='flex justify-center'>
          <button
            onClick={swap}
            className='p-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 hover:border-indigo-500/30 transition-all'
          >
            <ArrowDownUp className='w-4 h-4' />
          </button>
        </div>

        {/* To */}
        <div className='flex items-center gap-2 bg-white/5 rounded-lg p-3 border border-white/5'>
          <CoinSelect coins={coins} value={toId} onChange={setToId} />
          <span className='flex-1 text-right text-white font-mono text-sm'>
            {converted > 1
              ? converted.toFixed(4)
              : converted > 0
                ? converted.toFixed(8)
                : '0'}
          </span>
        </div>

        {/* DKK equivalent */}
        <div className='text-center text-xs text-white/30 font-mono pt-1'>
          ≈ {formatPrice(dkkValue)}
        </div>

        {/* Rate */}
        {fromCoin && toCoin && toPrice > 0 && (
          <div className='text-center text-[11px] text-white/20 font-mono'>
            1 {fromCoin.symbol.toUpperCase()} ={' '}
            {(fromPrice / toPrice).toFixed(6)} {toCoin.symbol.toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
}

function CoinSelect({
  coins,
  value,
  onChange,
}: {
  coins: CoinMarketData[];
  value: string;
  onChange: (id: string) => void;
}) {
  const selected = coins.find((c) => c.id === value);

  return (
    <div className='flex items-center gap-2 shrink-0'>
      {selected && (
        <img
          src={selected.image}
          alt={selected.symbol}
          className='w-6 h-6 rounded-full'
        />
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className='bg-transparent text-white/80 text-sm font-medium outline-none cursor-pointer appearance-none pr-1'
      >
        {coins.map((c) => (
          <option key={c.id} value={c.id} className='bg-[#0a0a1e] text-white'>
            {c.symbol.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
}

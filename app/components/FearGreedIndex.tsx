import { useEffect, useState } from 'react';

interface FearGreedData {
  value: number;
  classification: string;
  timestamp: string;
}

const LABELS: Record<string, string> = {
  'Extreme Fear': 'Ekstrem Frygt',
  Fear: 'Frygt',
  Neutral: 'Neutral',
  Greed: 'Grådighed',
  'Extreme Greed': 'Ekstrem Grådighed',
};

function getColor(value: number) {
  if (value <= 20) return '#ef4444';
  if (value <= 40) return '#f97316';
  if (value <= 60) return '#eab308';
  if (value <= 80) return '#22c55e';
  return '#10b981';
}

// Init-once guard — Rule 8.1
let fgFetched = false;

export function FearGreedIndex() {
  const [data, setData] = useState<FearGreedData | null>(null);

  useEffect(() => {
    if (fgFetched && data) return;

    const cacheKey = 'fg:v1:index';
    try {
      const raw = sessionStorage.getItem(cacheKey);
      if (raw) {
        const cached = JSON.parse(raw) as {
          data: FearGreedData;
          expires: number;
        };
        if (cached.expires > Date.now()) {
          setData(cached.data);
          fgFetched = true;
          return;
        }
      }
    } catch {
      /* ignore */
    }

    fetch('https://api.alternative.me/fng/?limit=1')
      .then((r) => r.json())
      .then((json) => {
        const entry = json.data?.[0];
        if (entry) {
          const parsed: FearGreedData = {
            value: Number(entry.value),
            classification: entry.value_classification,
            timestamp: entry.timestamp,
          };
          setData(parsed);
          fgFetched = true;
          try {
            sessionStorage.setItem(
              cacheKey,
              JSON.stringify({
                data: parsed,
                expires: Date.now() + 600_000,
              }),
            );
          } catch {
            /* quota */
          }
        }
      })
      .catch(() => {});
  }, []);

  const value = data?.value ?? 50;
  const label = data
    ? (LABELS[data.classification] ?? data.classification)
    : '...';
  const color = getColor(value);

  // SVG gauge: 180-degree arc
  const radius = 70;
  const circumference = Math.PI * radius;
  const progress = (value / 100) * circumference;

  return (
    <div className='glow-card rounded-xl p-5 flex flex-col items-center'>
      <h3 className='text-sm font-semibold text-white/60 uppercase tracking-wider mb-4'>
        Fear & Greed Index
      </h3>

      <div className='relative w-44 h-24'>
        <svg
          viewBox='0 0 160 85'
          className='w-full h-full'
          style={{ overflow: 'visible' }}
        >
          {/* Background arc */}
          <path
            d='M 10 80 A 70 70 0 0 1 150 80'
            fill='none'
            stroke='rgba(255,255,255,0.06)'
            strokeWidth='10'
            strokeLinecap='round'
          />
          {/* Colored arc */}
          <path
            d='M 10 80 A 70 70 0 0 1 150 80'
            fill='none'
            stroke={color}
            strokeWidth='10'
            strokeLinecap='round'
            strokeDasharray={`${progress} ${circumference}`}
            style={{
              filter: `drop-shadow(0 0 6px ${color}60)`,
              transition: 'stroke-dasharray 1s ease, stroke 0.5s ease',
            }}
          />
        </svg>
        {/* Center text */}
        <div className='absolute inset-0 flex flex-col items-center justify-end pb-0'>
          <span
            className='text-3xl font-bold font-mono'
            style={{ color, textShadow: `0 0 12px ${color}40` }}
          >
            {value}
          </span>
        </div>
      </div>

      <span className='text-sm font-semibold mt-2' style={{ color }}>
        {label}
      </span>

      {/* Scale labels */}
      <div className='flex justify-between w-full mt-3 px-2'>
        <span className='text-[10px] text-red-400/60'>0 — Frygt</span>
        <span className='text-[10px] text-emerald-400/60'>Grådighed — 100</span>
      </div>
    </div>
  );
}

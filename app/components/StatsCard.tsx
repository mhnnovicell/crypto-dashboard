import type { ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
}

export function StatsCard({
  title,
  value,
  icon,
  change,
  changeType = 'neutral',
}: StatsCardProps) {
  const changeColorClass =
    changeType === 'positive'
      ? 'text-emerald-400'
      : changeType === 'negative'
        ? 'text-red-400'
        : 'text-white/40';

  return (
    <div className='glow-card rounded-xl p-4 hover:glow-card-hover'>
      <div className='flex items-start gap-3'>
        <div className='p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'>
          {icon}
        </div>
        <div className='flex-1 min-w-0'>
          <p className='text-[11px] uppercase tracking-wider text-white/30 font-medium mb-1'>
            {title}
          </p>
          <p className='text-lg font-bold text-white/90 font-mono truncate'>
            {value}
          </p>
          {change && (
            <p className={`text-xs font-mono mt-0.5 ${changeColorClass}`}>
              {change}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

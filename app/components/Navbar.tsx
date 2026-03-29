import { Button, Chip } from '@heroui/react';
import { Link } from '@tanstack/react-router';
import Activity from 'lucide-react/dist/esm/icons/activity';
import Search from 'lucide-react/dist/esm/icons/search';
import Wifi from 'lucide-react/dist/esm/icons/wifi';
import WifiOff from 'lucide-react/dist/esm/icons/wifi-off';
import { useCryptoStore } from '~/stores/useCryptoStore';

interface NavbarProps {
  onSearchOpen: () => void;
}

export function Navbar({ onSearchOpen }: NavbarProps) {
  const wsConnected = useCryptoStore((s) => s.wsConnected);

  return (
    <nav className='sticky top-0 z-50 flex items-center justify-between w-full px-6 h-16 glass-surface'>
      <Link to='/' className='flex items-center gap-3 text-inherit group'>
        <div className='relative'>
          <Activity className='w-7 h-7 text-indigo-400 group-hover:text-indigo-300 transition-colors' />
          <div className='absolute inset-0 w-7 h-7 bg-indigo-500/20 rounded-full blur-md' />
        </div>
        <span className='font-bold text-xl tracking-tight neon-text'>
          CryptoDash
        </span>
      </Link>

      <div className='flex items-center gap-3'>
        <div className='flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10'>
          {wsConnected ? (
            <Wifi className='w-3.5 h-3.5 text-emerald-400' />
          ) : (
            <WifiOff className='w-3.5 h-3.5 text-red-400' />
          )}
          <span
            className={`text-xs font-medium ${wsConnected ? 'text-emerald-400' : 'text-red-400'}`}
          >
            {wsConnected ? 'Live' : 'Offline'}
          </span>
          {wsConnected && (
            <span className='w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse' />
          )}
        </div>
        <button
          onClick={onSearchOpen}
          className='flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-indigo-500/30 transition-all text-sm text-white/50 hover:text-white/80'
        >
          <Search className='w-4 h-4' />
          <span className='hidden sm:inline'>Search...</span>
          <kbd className='hidden sm:inline text-[10px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/30'>
            /
          </kbd>
        </button>
      </div>
    </nav>
  );
}

import {
  Modal,
  ModalHeader,
  ModalBody,
  Input,
  Avatar,
  Button,
  Chip,
  Spinner,
} from '@heroui/react';
import Search from 'lucide-react/dist/esm/icons/search';
import Plus from 'lucide-react/dist/esm/icons/plus';
import Check from 'lucide-react/dist/esm/icons/check';
import { useMemo } from 'react';
import { useSearch } from '~/hooks/useCryptoData';
import { useCryptoStore } from '~/stores/useCryptoStore';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const { query, setQuery, results, loading } = useSearch();
  const watchlist = useCryptoStore((s) => s.watchlist);
  const addToWatchlist = useCryptoStore((s) => s.addToWatchlist);
  const removeFromWatchlist = useCryptoStore((s) => s.removeFromWatchlist);
  const watchlistSet = useMemo(() => new Set(watchlist), [watchlist]);

  return (
    <Modal>
      <ModalHeader className='flex flex-col gap-1'>
        <Input
          autoFocus
          placeholder='Search cryptocurrencies...'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          variant='primary'
        />
      </ModalHeader>
      <ModalBody className='p-0'>
        {results.length === 0 && query.length >= 2 && !loading && (
          <div className='text-center py-8 text-default-500'>
            No results found for &quot;{query}&quot;
          </div>
        )}
        {results.length === 0 && query.length < 2 && (
          <div className='text-center py-8 text-default-500 text-sm'>
            Type at least 2 characters to search
          </div>
        )}
        <div className='divide-y divide-divider'>
          {results.map((coin) => {
            const inWatchlist = watchlistSet.has(coin.id);
            return (
              <div
                key={coin.id}
                className='flex items-center justify-between px-6 py-3 hover:bg-content2 transition-colors'
              >
                <div className='flex items-center gap-3'>
                  <Avatar size='sm'>
                    <Avatar.Image alt={coin.name} src={coin.thumb} />
                    <Avatar.Fallback>{coin.symbol}</Avatar.Fallback>
                  </Avatar>
                  <div>
                    <p className='font-medium text-sm'>{coin.name}</p>
                    <div className='flex items-center gap-2'>
                      <span className='text-xs text-default-500 uppercase'>
                        {coin.symbol}
                      </span>
                      {coin.market_cap_rank && (
                        <Chip size='sm' color='default' variant='primary'>
                          #{coin.market_cap_rank}
                        </Chip>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  size='sm'
                  variant={inWatchlist ? 'primary' : 'danger'}
                  onPress={() =>
                    inWatchlist
                      ? removeFromWatchlist(coin.id)
                      : addToWatchlist(coin.id)
                  }
                >
                  {inWatchlist ? 'Added' : 'Add'}
                </Button>
              </div>
            );
          })}
        </div>
      </ModalBody>
    </Modal>
  );
}

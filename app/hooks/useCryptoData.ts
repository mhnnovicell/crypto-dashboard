import { useState, useEffect } from 'react';
import {
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import {
  getMarketData,
  getPriceHistory,
  searchCoins,
  getTrendingCoins,
} from '~/lib/api';
import type {
  CoinMarketData,
  SearchResult,
  TrendingCoin,
  TimeFrame,
} from '~/types/crypto';

const ALL_TIMEFRAMES: TimeFrame[] = ['1H', '24H', '7D', '30D', '1Y'];

/**
 * Fetch and auto-refresh top coins by market cap.
 */
export function useMarketData(page = 1) {
  const { data, isLoading, error, refetch } = useQuery<CoinMarketData[]>({
    queryKey: ['marketData', page],
    queryFn: () => getMarketData(page, 50, true),
    refetchInterval: 120_000,
    placeholderData: keepPreviousData,
  });

  return {
    data: data ?? [],
    loading: isLoading,
    error: error?.message ?? null,
    refetch,
  };
}

/**
 * Fetch historical price data for a coin with a given timeframe.
 */
export function usePriceHistory(coinId: string, timeframe: TimeFrame) {
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['priceHistory', coinId, timeframe],
    queryFn: () => getPriceHistory(coinId, timeframe),
    placeholderData: keepPreviousData,
    gcTime: 10 * 60_000, // keep prefetched timeframes cached 10min
  });

  // Prefetch remaining timeframes in the background with staggered delays
  useEffect(() => {
    if (!coinId) return;
    const otherTimeframes = ALL_TIMEFRAMES.filter((tf) => tf !== timeframe);
    const timers = otherTimeframes.map(
      (tf, i) =>
        setTimeout(
          () => {
            queryClient.prefetchQuery({
              queryKey: ['priceHistory', coinId, tf],
              queryFn: () => getPriceHistory(coinId, tf),
              staleTime: 120_000,
            });
          },
          (i + 1) * 2000,
        ), // 2s apart to avoid rate limits
    );
    return () => timers.forEach(clearTimeout);
  }, [coinId, queryClient]); // only on mount / coinId change, not on timeframe change

  return {
    data: data ?? [],
    loading: isLoading,
    error: error?.message ?? null,
    refetch,
  };
}

/**
 * Debounced search hook for finding coins.
 */
export function useSearch() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    if (query.length < 2) {
      setDebouncedQuery('');
      return;
    }

    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isLoading } = useQuery<SearchResult[]>({
    queryKey: ['search', debouncedQuery],
    queryFn: () => searchCoins(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    staleTime: 300_000,
    retry: 1,
  });

  return { query, setQuery, results: data ?? [], loading: isLoading };
}

/**
 * Fetch trending coins.
 */
export function useTrendingCoins() {
  const { data, isLoading, error } = useQuery<TrendingCoin[]>({
    queryKey: ['trending'],
    queryFn: () => getTrendingCoins(),
    staleTime: 300_000,
    refetchInterval: 300_000,
  });

  return {
    data: data ?? [],
    loading: isLoading,
    error: error?.message ?? null,
  };
}

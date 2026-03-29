import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LivePrice } from '~/types/crypto';

const DEFAULT_WATCHLIST = [
  'bitcoin',
  'ethereum',
  'solana',
  'cardano',
  'ripple',
];

interface CryptoStore {
  // ── Watchlist (persisted to localStorage) ──────────────────────
  watchlist: string[];
  addToWatchlist: (coinId: string) => void;
  removeFromWatchlist: (coinId: string) => void;
  isInWatchlist: (coinId: string) => boolean;

  // ── Portfolio (persisted to localStorage) ──────────────────────
  portfolio: Record<string, number>; // coinId -> amount held
  setHolding: (coinId: string, amount: number) => void;
  removeHolding: (coinId: string) => void;

  // ── Live prices from WebSocket ─────────────────────────────────
  livePrices: Record<string, LivePrice>;
  updateLivePrice: (symbol: string, price: LivePrice) => void;
  clearLivePrices: () => void;

  // ── Price history buffer for real-time chart sparklines ────────
  priceHistory: Record<string, { timestamp: number; price: number }[]>;
  appendPricePoint: (symbol: string, timestamp: number, price: number) => void;

  // ── WebSocket connection status ────────────────────────────────
  wsConnected: boolean;
  setWsConnected: (connected: boolean) => void;
}

export const useCryptoStore = create<CryptoStore>()(
  persist(
    (set, get) => ({
      // Watchlist
      watchlist: DEFAULT_WATCHLIST,

      addToWatchlist: (coinId) =>
        set((state) => {
          if (state.watchlist.includes(coinId)) return state;
          return { watchlist: [...state.watchlist, coinId] };
        }),

      removeFromWatchlist: (coinId) =>
        set((state) => ({
          watchlist: state.watchlist.filter((id) => id !== coinId),
        })),

      isInWatchlist: (coinId) => get().watchlist.includes(coinId),

      // Portfolio
      portfolio: {},

      setHolding: (coinId, amount) =>
        set((state) => ({
          portfolio: { ...state.portfolio, [coinId]: amount },
        })),

      removeHolding: (coinId) =>
        set((state) => {
          const { [coinId]: _, ...rest } = state.portfolio;
          return { portfolio: rest };
        }),

      // Live prices
      livePrices: {},

      updateLivePrice: (symbol, price) =>
        set((state) => ({
          livePrices: {
            ...state.livePrices,
            [symbol]: price,
          },
        })),

      clearLivePrices: () => set({ livePrices: {} }),

      // Price history buffer — keep last 100 points per symbol
      priceHistory: {},

      appendPricePoint: (symbol, timestamp, price) =>
        set((state) => {
          const existing = state.priceHistory[symbol] || [];
          const updated = [...existing, { timestamp, price }].slice(-100);
          return {
            priceHistory: {
              ...state.priceHistory,
              [symbol]: updated,
            },
          };
        }),

      // Connection status
      wsConnected: false,
      setWsConnected: (connected) => set({ wsConnected: connected }),
    }),
    {
      name: 'crypto-dashboard:v1',
      // Only persist the watchlist and portfolio to localStorage
      partialize: (state) => ({
        watchlist: state.watchlist,
        portfolio: state.portfolio,
      }),
    },
  ),
);

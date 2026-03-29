import { useEffect, useRef, useCallback } from 'react';
import { useCryptoStore } from '~/stores/useCryptoStore';
import type { BinanceTickerMessage } from '~/types/crypto';

const BINANCE_WS_BASE = 'wss://stream.binance.com:9443/stream';
const RECONNECT_DELAY = 3000;
const MAX_RECONNECT_ATTEMPTS = 5;

/**
 * Connects to Binance WebSocket combined streams for real-time price updates.
 * Automatically handles reconnection on failure.
 *
 * @param symbols - Coin symbols to subscribe to (e.g., ["btc", "eth"])
 */
export function useBinanceWebSocket(symbols: string[]) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateLivePrice = useCryptoStore((s) => s.updateLivePrice);
  const appendPricePoint = useCryptoStore((s) => s.appendPricePoint);
  const setWsConnected = useCryptoStore((s) => s.setWsConnected);

  const symbolsKey = symbols.toSorted().join(',');

  const connect = useCallback(() => {
    if (symbols.length === 0) return;

    // Clean up existing connection
    if (wsRef.current) {
      wsRef.current.close();
    }

    const streams = symbols
      .map((s) => `${s.toLowerCase()}usdt@miniTicker`)
      .join('/');

    const ws = new WebSocket(`${BINANCE_WS_BASE}?streams=${streams}`);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('[WS] Connected to Binance streams');
      setWsConnected(true);
      reconnectAttempts.current = 0;
    };

    ws.onmessage = (event) => {
      try {
        const message: BinanceTickerMessage = JSON.parse(event.data);
        const data = message.data;
        const symbol = data.s.replace('USDT', '').toLowerCase();

        const price = parseFloat(data.c);
        const openPrice = parseFloat(data.o);
        const change24h = ((price - openPrice) / openPrice) * 100;

        updateLivePrice(symbol, {
          price,
          change24h,
          high24h: parseFloat(data.h),
          low24h: parseFloat(data.l),
          volume: parseFloat(data.v),
          timestamp: data.E,
        });

        appendPricePoint(symbol, data.E, price);
      } catch (err) {
        console.error('[WS] Parse error:', err);
      }
    };

    ws.onclose = (event) => {
      console.log('[WS] Connection closed:', event.code, event.reason);
      setWsConnected(false);

      // Auto-reconnect unless it was a clean close
      if (
        event.code !== 1000 &&
        reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS
      ) {
        reconnectAttempts.current++;
        console.log(
          `[WS] Reconnecting (attempt ${reconnectAttempts.current}/${MAX_RECONNECT_ATTEMPTS})...`,
        );
        reconnectTimeout.current = setTimeout(connect, RECONNECT_DELAY);
      }
    };

    ws.onerror = (error) => {
      console.error('[WS] Error:', error);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbolsKey, updateLivePrice, appendPricePoint, setWsConnected]);

  useEffect(() => {
    // Only connect on the client
    if (typeof window === 'undefined') return;

    connect();

    return () => {
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
      if (wsRef.current) {
        wsRef.current.close(1000, 'Component unmounting');
      }
    };
  }, [connect]);
}

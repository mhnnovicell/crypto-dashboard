import type {
  CoinMarketData,
  CoinDetail,
  PricePoint,
  SearchResult,
  TrendingCoin,
  TimeFrame,
} from '~/types/crypto';

const BASE_URL = 'https://api.coingecko.com/api/v3';

const serverCache = new Map<string, { data: unknown; expires: number }>();

const CACHE_VERSION = 'v1';

function getCached<T>(key: string): { data: T; stale: boolean } | null {
  if (typeof window !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(`cg:${CACHE_VERSION}:${key}`);
      if (raw) {
        const entry = JSON.parse(raw) as { data: T; expires: number };
        return { data: entry.data, stale: entry.expires <= Date.now() };
      }
    } catch {
      /* quota or parse error */
    }
    return null;
  }
  const entry = serverCache.get(key);
  if (!entry) return null;
  return { data: entry.data as T, stale: entry.expires <= Date.now() };
}

function setCache(key: string, data: unknown, ttl: number) {
  const expires = Date.now() + ttl;
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.setItem(
        `cg:${CACHE_VERSION}:${key}`,
        JSON.stringify({ data, expires }),
      );
    } catch {
      /* quota exceeded — silently skip */
    }
  } else {
    serverCache.set(key, { data, expires });
  }
}

async function fetchJSON<T>(
  url: string,
  ttl = 120_000,
  retries = 3,
): Promise<T> {
  const cached = getCached<T>(url);
  if (cached && !cached.stale) {
    return cached.data;
  }

  for (let attempt = 0; attempt < retries; attempt++) {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    });

    if (response.status === 429) {
      // On rate limit, return stale cache if available
      if (cached) return cached.data;
      const delay = Math.min(2000 * 2 ** attempt, 30_000);
      await new Promise((r) => setTimeout(r, delay));
      continue;
    }

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as T;
    setCache(url, data, ttl);
    return data;
  }

  throw new Error(
    'API rate limited — too many requests. Please try again shortly.',
  );
}

/**
 * Fetch top coins by market cap with sparkline data.
 */
export async function getMarketData(
  page = 1,
  perPage = 50,
  sparkline = true,
): Promise<CoinMarketData[]> {
  const params = new URLSearchParams({
    vs_currency: 'dkk',
    order: 'market_cap_desc',
    per_page: String(perPage),
    page: String(page),
    sparkline: String(sparkline),
    price_change_percentage: '24h',
  });

  return fetchJSON<CoinMarketData[]>(`${BASE_URL}/coins/markets?${params}`);
}

/**
 * Fetch detailed data for a single coin.
 */
export async function getCoinDetail(coinId: string): Promise<CoinDetail> {
  const params = new URLSearchParams({
    localization: 'false',
    tickers: 'false',
    market_data: 'true',
    community_data: 'false',
    developer_data: 'false',
  });

  return fetchJSON<CoinDetail>(`${BASE_URL}/coins/${coinId}?${params}`);
}

const TIMEFRAME_CONFIG: Record<TimeFrame, { days: string; interval?: string }> =
  {
    '1H': { days: '1' },
    '24H': { days: '1' },
    '7D': { days: '7' },
    '30D': { days: '30' },
    '1Y': { days: '365', interval: 'daily' },
  };

/**
 * Fetch historical price data for charting.
 */
export async function getPriceHistory(
  coinId: string,
  timeframe: TimeFrame,
): Promise<PricePoint[]> {
  const config = TIMEFRAME_CONFIG[timeframe];
  const params = new URLSearchParams({
    vs_currency: 'dkk',
    days: config.days,
  });

  if (config.interval) {
    params.set('interval', config.interval);
  }

  const data = await fetchJSON<{ prices: [number, number][] }>(
    `${BASE_URL}/coins/${coinId}/market_chart?${params}`,
  );

  let points = data.prices.map(([timestamp, price]) => ({
    timestamp,
    price,
  }));

  // For 1H, slice to the last hour of data
  if (timeframe === '1H') {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    points = points.filter((p) => p.timestamp >= oneHourAgo);
  }

  return points;
}

/**
 * Search for coins by name or symbol.
 */
export async function searchCoins(query: string): Promise<SearchResult[]> {
  const data = await fetchJSON<{ coins: SearchResult[] }>(
    `${BASE_URL}/search?query=${encodeURIComponent(query)}`,
  );

  return data.coins.slice(0, 20);
}

/**
 * Fetch trending coins from CoinGecko.
 */
export async function getTrendingCoins(): Promise<TrendingCoin[]> {
  const data = await fetchJSON<{ coins: TrendingCoin[] }>(
    `${BASE_URL}/search/trending`,
    300_000, // cache 5 min — trending changes slowly
  );

  return data.coins.slice(0, 7);
}

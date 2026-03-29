# CryptoDash — Real-Time Crypto Dashboard

A real-time cryptocurrency dashboard built with modern React tooling. Streams live prices via **Binance WebSocket**, visualises history with **Chart.js**, and persists a user watchlist to **localStorage** with **Zustand**.

![TanStack Start](https://img.shields.io/badge/TanStack_Start-1.x-blue)
![HeroUI](https://img.shields.io/badge/HeroUI-2.x-purple)
![Chart.js](https://img.shields.io/badge/Chart.js-4.x-orange)
![Zustand](https://img.shields.io/badge/Zustand-5.x-brown)

## Features

- **Live price streaming** — Binance WebSocket `miniTicker` streams update prices in real-time
- **Interactive charts** — Chart.js line charts with 1H / 24H / 7D / 30D / 1Y timeframes
- **Persistent watchlist** — Saved to `localStorage` via Zustand `persist` middleware
- **Search & discover** — Debounced coin search powered by the CoinGecko API
- **Market overview** — Total market cap, volume, top gainer stats at a glance
- **Live ticker bar** — Infinite-scrolling price ticker across the top of the dashboard
- **Coin detail pages** — Deep-dive into any coin with full market stats and description
- **Dark theme** — HeroUI dark mode with custom scrollbar and flash animations
- **Auto-reconnect WebSocket** — Up to 5 reconnection attempts on disconnect
- **Responsive** — Mobile-first layout with Tailwind CSS

## Tech Stack

| Layer      | Technology                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| Framework  | [TanStack Start](https://tanstack.com/start) (file-based routing, SSR)                                    |
| UI         | [HeroUI](https://heroui.com) + [Tailwind CSS](https://tailwindcss.com)                                    |
| Charts     | [Chart.js](https://www.chartjs.org) + [react-chartjs-2](https://react-chartjs-2.js.org)                   |
| State      | [Zustand](https://zustand.docs.pmnd.rs) (with `persist` middleware)                                       |
| Real-time  | [Binance WebSocket Streams](https://developers.binance.com/docs/binance-spot-api-docs/web-socket-streams) |
| REST API   | [CoinGecko API v3](https://docs.coingecko.com/v3)                                                         |
| Icons      | [Lucide React](https://lucide.dev)                                                                        |
| Animations | [Framer Motion](https://www.framer.com/motion)                                                            |

## Getting Started

### Prerequisites

- **Node.js** 18+
- **npm**, **pnpm**, or **yarn**

### Install & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at **http://localhost:3000**.

### Build for Production

```bash
npm run build
npm run start
```

## Project Structure

```
app/
├── routes/
│   ├── __root.tsx          # Root layout (HeroUI provider, navbar, search)
│   ├── index.tsx           # Dashboard home page
│   └── coin.$coinId.tsx    # Coin detail page with full chart
├── components/
│   ├── Navbar.tsx           # Top navigation with live status indicator
│   ├── CryptoCard.tsx       # Coin card with sparkline + watchlist toggle
│   ├── MiniChart.tsx        # Canvas sparkline (lightweight, no Chart.js)
│   ├── PriceChart.tsx       # Full Chart.js line chart with timeframes
│   ├── Watchlist.tsx        # Sidebar watchlist with live prices
│   ├── LiveTicker.tsx       # Scrolling price ticker bar
│   ├── SearchModal.tsx      # Coin search modal
│   └── StatsCard.tsx        # Market overview stat card
├── hooks/
│   ├── useBinanceWebSocket.ts   # WebSocket connection with auto-reconnect
│   └── useCryptoData.ts         # Market data + price history + search hooks
├── stores/
│   └── useCryptoStore.ts   # Zustand store (watchlist, live prices, WS status)
├── lib/
│   ├── api.ts              # CoinGecko REST API client
│   ├── chart-setup.ts      # Chart.js registration & config factory
│   └── utils.ts            # Formatters and helpers
├── types/
│   └── crypto.ts           # TypeScript interfaces
├── client.tsx              # Client entry point
├── ssr.tsx                 # Server entry point
├── router.tsx              # TanStack Router setup
├── routeTree.gen.ts        # Auto-generated route tree
└── global.css              # Tailwind directives + custom styles
```

## Data Flow

```
CoinGecko REST API ──► useMarketData() ──► Dashboard / Coin Detail
                                              │
Binance WebSocket  ──► useBinanceWebSocket() ─┤
                           │                   │
                           ▼                   ▼
                   Zustand Store ◄──── Components read live prices
                       │
                       ▼
                  localStorage  (watchlist only)
```

## API Rate Limits

- **CoinGecko** free tier: ~10-30 calls/minute. The dashboard refreshes market data every 60s.
- **Binance WebSocket**: No authentication required for public streams. The app uses combined `miniTicker` streams.

## License

MIT

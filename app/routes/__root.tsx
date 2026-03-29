import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  ScrollRestoration,
  Scripts,
} from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Navbar } from '~/components/Navbar';
import { SearchModal } from '~/components/SearchModal';
import globalCss from '../global.css?url';

interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'CryptoDash - Real-Time Crypto Dashboard' },
      {
        name: 'description',
        content:
          'Real-time cryptocurrency dashboard with live prices, charts, and watchlist',
      },
    ],
    links: [{ rel: 'stylesheet', href: globalCss }],
  }),
  component: RootComponent,
});

function RootComponent() {
  const [searchOpen, setSearchOpen] = useState(false);
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <html lang='en' className='dark'>
        <head>
          <HeadContent />
        </head>
        <body className='min-h-screen bg-[#060611] text-foreground antialiased'>
          <div className='flex flex-col min-h-screen'>
            <Navbar onSearchOpen={() => setSearchOpen(true)} />
            <main className='flex-1'>
              <Outlet />
            </main>
            <SearchModal
              isOpen={searchOpen}
              onClose={() => setSearchOpen(false)}
            />
          </div>
          <Scripts />
        </body>
      </html>
    </QueryClientProvider>
  );
}

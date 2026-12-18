import type { Metadata } from 'next';
import { Suspense } from 'react';
import Providers from './providers';
import '@/src/index.css';

export const metadata: Metadata = {
  title: 'Add On Properties - Discover, verify, buy, build and manage property',
  description: 'Find a verified home, buy or rent it, build it and look after it. One platform for the whole life of a property, across India.',
  keywords: 'property marketplace, buy property, rent property, sell property, verified property, real estate India, builders, plots',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Suspense>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}

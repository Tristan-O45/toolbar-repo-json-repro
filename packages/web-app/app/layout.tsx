import { VercelToolbar } from '@vercel/toolbar/next';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Toolbar repo.json repro',
  description: 'Reproduces vercel/vercel#15286',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const shouldInjectToolbar = process.env.NODE_ENV === 'development';
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
        {children}
        {shouldInjectToolbar ? <VercelToolbar /> : null}
      </body>
    </html>
  );
}

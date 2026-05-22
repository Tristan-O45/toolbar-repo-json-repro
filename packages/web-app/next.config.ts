import type { NextConfig } from 'next';
import createWithVercelToolbar from '@vercel/toolbar/plugins/next';

const nextConfig: NextConfig = {
  // No special config — matches the customer's minimal setup
};

const withVercelToolbar = createWithVercelToolbar();

export default withVercelToolbar(nextConfig);

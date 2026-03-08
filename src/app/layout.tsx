// src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';
import { Providers } from './providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'ShopHub - Premium E-Commerce Platform',
    template: '%s | ShopHub',
  },
  description: 'Discover thousands of products from trusted sellers. Premium shopping experience with secure payments.',
  keywords: ['ecommerce', 'shopping', 'online store', 'marketplace'],
  authors: [{ name: 'ShopHub' }],
  creator: 'ShopHub',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://shophub.com',
    siteName: 'ShopHub',
    title: 'ShopHub - Premium E-Commerce Platform',
    description: 'Discover thousands of products from trusted sellers.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ShopHub',
    description: 'Premium E-Commerce Platform',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

// src/app/(auth)/layout.tsx
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-foreground text-background flex-col justify-between p-12">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <ShoppingBag className="h-6 w-6" />
          ShopHub
        </Link>
        <div>
          <blockquote className="text-2xl font-light leading-relaxed">
            "The best marketplace for discovering unique products from passionate sellers worldwide."
          </blockquote>
          <p className="mt-4 text-background/60 text-sm">— Trusted by 50,000+ sellers and 2M+ customers</p>
        </div>
        <div className="flex gap-8 text-sm text-background/60">
          <span>🔒 Secure Payments</span>
          <span>📦 Fast Shipping</span>
          <span>⭐ Verified Sellers</span>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link href="/" className="flex lg:hidden items-center gap-2 font-bold text-xl mb-8">
            <ShoppingBag className="h-6 w-6" />
            ShopHub
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}

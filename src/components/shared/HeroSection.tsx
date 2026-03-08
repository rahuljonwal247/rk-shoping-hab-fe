'use client';
// src/components/shared/HeroSection.tsx
import Link from 'next/link';
import { ArrowRight, Star, ShieldCheck, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-foreground text-background">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.08)_0%,_transparent_60%)]" />
      <div className="container-page py-20 lg:py-28 relative">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-background/10 text-background/80 rounded-full px-3 py-1.5 text-sm mb-6">
            <Star className="h-3.5 w-3.5 fill-current" />
            Trusted by 2M+ customers worldwide
          </div>
          <h1 className="text-4xl lg:text-6xl font-semibold tracking-tight leading-tight mb-6">
            Discover premium products from passionate sellers
          </h1>
          <p className="text-lg text-background/70 mb-8 max-w-xl leading-relaxed">
            ShopHub connects you with thousands of verified sellers offering unique, high-quality products — all in one place.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link href="/products" className="gap-2">
                Shop Now <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-background/30 text-background hover:bg-background/10">
              <Link href="/register?role=SELLER">Start Selling</Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-6 mt-10 text-sm text-background/60">
            <div className="flex items-center gap-1.5"><Truck className="h-4 w-4" /> Free shipping over $50</div>
            <div className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Secure payments</div>
            <div className="flex items-center gap-1.5"><Star className="h-4 w-4" /> Verified sellers</div>
          </div>
        </div>
      </div>
    </section>
  );
}

// src/app/(customer)/page.tsx
import Link from 'next/link';
import { HeroSection } from '@/components/shared/HeroSection';
import { FeaturedProducts } from '@/components/product/FeaturedProducts';
import { CategoryGrid } from '@/components/product/CategoryGrid';

export default function HomePage() {
  return (
    <div className="space-y-16 pb-16">
      <HeroSection />
      <div className="container-page">
        <CategoryGrid />
      </div>
      <div className="container-page">
        <FeaturedProducts />
      </div>
    </div>
  );
}

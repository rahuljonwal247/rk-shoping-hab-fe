'use client';
// src/components/product/CategoryGrid.tsx
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import { Skeleton } from '@/components/ui/card';

const CATEGORY_ICONS: Record<string, string> = {
  electronics: '💻', clothing: '👗', laptops: '💻', smartphones: '📱',
  furniture: '🛋️', books: '📚', sports: '⚽', beauty: '💄',
  toys: '🧸', food: '🍎', jewelry: '💍', tools: '🔧',
};

export function CategoryGrid() {
  const { data, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => adminApi.categories().then((r) => r.data.data),
  });

  if (isLoading) {
    return (
      <div>
        <Skeleton className="h-7 w-40 mb-6" />
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const categories = data?.slice(0, 6) || [];

  return (
    <div>
      <h2 className="text-xl font-semibold tracking-tight mb-6">Shop by Category</h2>
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {categories.map((cat: any) => (
          <Link
            key={cat.id}
            href={`/products?categoryId=${cat.id}`}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:border-foreground/40 hover:bg-muted/50 transition-all text-center group"
          >
            <span className="text-2xl">{CATEGORY_ICONS[cat.slug] || '📦'}</span>
            <span className="text-xs font-medium leading-snug">{cat.name}</span>
            {cat._count && <span className="text-[10px] text-muted-foreground">{cat._count.products} items</span>}
          </Link>
        ))}
        <Link
          href="/products"
          className="flex flex-col items-center gap-2 p-4 rounded-xl border border-dashed border-border hover:border-foreground/40 transition-all text-center"
        >
          <span className="text-2xl">🔍</span>
          <span className="text-xs font-medium">All Categories</span>
        </Link>
      </div>
    </div>
  );
}

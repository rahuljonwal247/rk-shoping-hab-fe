'use client';
// src/components/product/ProductFilters.tsx
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import { Label } from '@/components/ui/input';
import { Separator } from '@/components/ui/card';
import { Star } from 'lucide-react';

interface Props {
  filters: any;
  onChange: (f: any) => void;
}

export function ProductFilters({ filters, onChange }: Props) {
  const { data: cats } = useQuery({
    queryKey: ['categories'],
    queryFn: () => adminApi.categories().then((r) => r.data.data),
  });

  const update = (key: string, value: any) => onChange({ ...filters, [key]: value, page: 1 });

  return (
    <div className="space-y-6 sticky top-24">
      <div>
        <h3 className="font-semibold text-sm mb-3">Category</h3>
        <div className="space-y-1.5">
          <button
            onClick={() => update('categoryId', undefined)}
            className={`w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors ${!filters.categoryId ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
          >
            All Categories
          </button>
          {cats?.map((cat: any) => (
            <div key={cat.id}>
              <button
                onClick={() => update('categoryId', cat.id)}
                className={`w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors ${filters.categoryId === cat.id ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
              >
                {cat.name}
                {cat._count && <span className="ml-1 text-xs opacity-60">({cat._count.products})</span>}
              </button>
              {cat.children?.map((child: any) => (
                <button
                  key={child.id}
                  onClick={() => update('categoryId', child.id)}
                  className={`w-full text-left text-sm px-4 py-1.5 rounded-lg transition-colors ${filters.categoryId === child.id ? 'bg-foreground text-background' : 'hover:bg-muted text-muted-foreground'}`}
                >
                  {child.name}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="font-semibold text-sm mb-3">Price Range</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(e) => update('minPrice', e.target.value || undefined)}
            className="w-full h-9 rounded-lg border border-input px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <span className="text-muted-foreground text-sm">–</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(e) => update('maxPrice', e.target.value || undefined)}
            className="w-full h-9 rounded-lg border border-input px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="font-semibold text-sm mb-3">Minimum Rating</h3>
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map((r) => (
            <button
              key={r}
              onClick={() => update('rating', filters.rating === r ? undefined : r)}
              className={`w-full flex items-center gap-2 text-sm px-2 py-1.5 rounded-lg transition-colors ${filters.rating === r ? 'bg-foreground text-background' : 'hover:bg-muted'}`}
            >
              {Array.from({ length: r }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              ))}
              <span className="text-xs">& above</span>
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <button
        onClick={() => onChange({ page: 1, limit: 20, sort: 'newest' })}
        className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-1"
      >
        Clear all filters
      </button>
    </div>
  );
}

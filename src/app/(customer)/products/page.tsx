// src/app/(customer)/products/page.tsx
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductFilters } from '@/components/product/ProductFilters';
import { ProductSortBar } from '@/components/product/ProductSortBar';
import { Skeleton } from '@/components/ui/skeleton';
import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ProductsPage({ searchParams }: { searchParams: any }) {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    sort: 'newest',
    ...searchParams,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productsApi.list(filters).then((r) => r.data),
  });

  return (
    <div className="container-page py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">All Products</h1>
          {data?.pagination && (
            <p className="text-sm text-muted-foreground mt-1">
              {Number(data.pagination.total).toLocaleString()} products found
            </p>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="lg:hidden gap-2"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>
      </div>

      <div className="flex gap-8">
        {/* Filters Sidebar */}
        <aside className={`w-64 shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <ProductFilters filters={filters} onChange={setFilters} />
        </aside>

        {/* Products Grid */}
        <div className="flex-1 min-w-0">
          <ProductSortBar
            sort={filters.sort}
            onSortChange={(sort) => setFilters({ ...filters, sort, page: 1 })}
          />

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-56 w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <ProductGrid
              products={data?.data || []}
              pagination={data?.pagination}
              onPageChange={(page) => setFilters({ ...filters, page })}
            />
          )}
        </div>
      </div>
    </div>
  );
}

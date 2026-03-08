'use client';

// src/components/product/ProductGrid.tsx
import { Product } from '@/types';
import { ProductCard } from './ProductCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface Props {
  products: Product[];
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
}

export function ProductGrid({ products, pagination, onPageChange }: Props) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4">🛍️</div>
        <h3 className="text-lg font-semibold mb-2">No products found</h3>
        <p className="text-muted-foreground text-sm">Try adjusting your filters or search terms</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <Button
            variant="outline"
            size="sm"
            disabled={!pagination.hasPrev}
            onClick={() => onPageChange?.(pagination.page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => onPageChange?.(page)}
                  className={`h-8 w-8 rounded text-sm font-medium transition-colors ${
                    page === pagination.page
                      ? 'bg-foreground text-background'
                      : 'hover:bg-muted text-foreground'
                  }`}
                >
                  {page}
                </button>
              );
            })}
            {pagination.totalPages > 5 && (
              <>
                <span className="px-1 text-muted-foreground">...</span>
                <button
                  onClick={() => onPageChange?.(pagination.totalPages)}
                  className="h-8 w-8 rounded text-sm font-medium hover:bg-muted transition-colors"
                >
                  {pagination.totalPages}
                </button>
              </>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={!pagination.hasNext}
            onClick={() => onPageChange?.(pagination.page + 1)}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

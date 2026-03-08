// src/app/(customer)/products/[slug]/page.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { productsApi, reviewsApi } from '@/lib/api';
import { ProductDetail } from '@/components/product/ProductDetail';
import { ReviewList } from '@/components/product/ReviewList';
import { Skeleton } from '@/components/ui/skeleton';
import { notFound } from 'next/navigation';

interface Props {
  params: { slug: string };
}

export default function ProductDetailPage({ params }: Props) {
  const { data: productData, isLoading, error } = useQuery({
    queryKey: ['product', params.slug],
    queryFn: () => productsApi.getBySlug(params.slug).then((r) => r.data.data),
  });

  if (error) return notFound();

  if (isLoading) {
    return (
      <div className="container-page py-10">
        <div className="grid lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-12 w-full mt-8" />
          </div>
        </div>
      </div>
    );
  }

  if (!productData) return notFound();

  return (
    <div className="container-page py-10 space-y-16">
      <ProductDetail product={productData} />
      <ReviewList productId={productData.id} />
    </div>
  );
}

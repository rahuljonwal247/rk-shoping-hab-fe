'use client';
// src/app/(admin)/admin/products/page.tsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import Link from 'next/link';
import { productsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/card';
import { formatPrice, formatDate } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function AdminProductsPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', filter],
    queryFn: () => productsApi.list({ isApproved: filter === 'pending' ? false : undefined, isPublished: filter === 'pending' ? false : undefined, limit: 50 }).then((r) => r.data),
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) => productsApi.approve(id, approved),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast({ title: vars.approved ? 'Product approved!' : 'Product rejected' });
    },
    onError: () => toast({ title: 'Failed', variant: 'destructive' }),
  });

  const products: any[] = data?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Product Moderation</h1>
        <div className="flex gap-2">
          <Button size="sm" variant={filter === 'pending' ? 'default' : 'outline'} onClick={() => setFilter('pending')}>Pending</Button>
          <Button size="sm" variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>All</Button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl text-muted-foreground">
          {filter === 'pending' ? '✅ No products pending review' : 'No products found'}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {['Product', 'Seller', 'Price', 'Created', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((product: any) => (
                <tr key={product.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium line-clamp-1 max-w-[200px]">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category?.name}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{product.seller?.sellerProfile?.shopName || product.seller?.firstName}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(product.basePrice)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(product.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${product.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {product.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link href={`/products/${product.slug}`} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                        <Eye className="h-4 w-4" />
                      </Link>
                      {!product.isApproved && (
                        <>
                          <Button size="sm" className="gap-1 h-7 text-xs" onClick={() => approveMutation.mutate({ id: product.id, approved: true })}>
                            <CheckCircle className="h-3.5 w-3.5" />Approve
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1 h-7 text-xs text-destructive hover:text-destructive" onClick={() => approveMutation.mutate({ id: product.id, approved: false })}>
                            <XCircle className="h-3.5 w-3.5" />Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

'use client';
// src/app/(seller)/seller/products/page.tsx
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Eye, EyeOff, CheckCircle, Clock } from 'lucide-react';
import { productsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge, Skeleton } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { formatPrice } from '@/lib/utils';

export default function SellerProductsPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['seller-products', page],
    queryFn: () => productsApi.myProducts({ page, limit: 20 }).then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['seller-products'] }); toast({ title: 'Product deleted' }); },
    onError: () => toast({ title: 'Failed to delete', variant: 'destructive' }),
  });

  const products: any[] = data?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{data?.pagination?.total || 0} total products</p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/seller/products/new"><Plus className="h-4 w-4" /> Add Product</Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <p className="text-muted-foreground mb-4">No products yet. Add your first product!</p>
          <Button asChild><Link href="/seller/products/new"><Plus className="h-4 w-4 mr-2" />Add Product</Link></Button>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Product</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Category</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Price</th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Stock</th>
                <th className="text-center px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product: any) => {
                const totalStock = product.variants?.reduce((s: number, v: any) => s + (Number(v.stock) || 0), 0) || 0;
                const primaryImg = product.images?.[0]?.url;
                return (
                  <tr key={product.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 rounded-lg bg-muted overflow-hidden shrink-0">
                          {primaryImg ? <Image src={primaryImg} alt={product.name} fill className="object-cover" /> : <div className="flex items-center justify-center h-full text-xs">📦</div>}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate max-w-[160px]">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{product._count?.reviews || 0} reviews</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{product.category?.name}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatPrice(product.basePrice)}</td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <span className={totalStock <= 5 ? 'text-amber-500 font-medium' : ''}>{totalStock}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {product.isApproved && product.isPublished ? (
                        <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-100 px-2 py-0.5 rounded-full"><CheckCircle className="h-3 w-3" />Live</span>
                      ) : product.isApproved === false && !product.isPublished ? (
                        <span className="inline-flex items-center gap-1 text-xs text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full"><Clock className="h-3 w-3" />Pending</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full"><EyeOff className="h-3 w-3" />Draft</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/products/${product.slug}`} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link href={`/seller/products/${product.id}/edit`} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button onClick={() => { if (confirm('Delete this product?')) deleteMutation.mutate(product.id); }} className="p-1.5 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

'use client';
// src/app/(customer)/orders/page.tsx
import { useEffect } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Package, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { ordersApi } from '@/lib/api';
import { Badge } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/card';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function OrdersPage() {
  const { isAuthenticated } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersApi.myOrders().then((r) => r.data.data),
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="container-page py-10 space-y-4">
        <Skeleton className="h-8 w-40" />
        {[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
    );
  }

  const orders: any[] = data || [];

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-semibold tracking-tight mb-6">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-lg font-medium mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-6 text-sm">Start shopping to place your first order</p>
          <Button asChild><Link href="/products">Shop Now</Link></Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <Link key={order.id} href={`/orders/${order.id}`} className="block bg-card border border-border rounded-xl p-5 hover:border-foreground/40 transition-colors group">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono text-sm font-semibold">#{order.id.slice(-8).toUpperCase()}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{formatDate(order.createdAt)}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {order.items?.slice(0,3).map((item: any) => (
                      <span key={item.id} className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                        {(item.name || '').split(' - ')[0].slice(0,20)}... x{item.quantity}
                      </span>
                    ))}
                    {order.items?.length > 3 && <span className="text-xs text-muted-foreground">+{order.items.length - 3} more</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="font-semibold">{formatPrice(order.totalAmount)}</p>
                    <p className="text-xs text-muted-foreground">{order.items?.length} item(s)</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

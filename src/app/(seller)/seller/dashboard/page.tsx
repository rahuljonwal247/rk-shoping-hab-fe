'use client';
// src/app/(seller)/seller/dashboard/page.tsx
import { useQuery } from '@tanstack/react-query';
import { DollarSign, Package, ShoppingCart, AlertTriangle, TrendingUp } from 'lucide-react';
import { ordersApi, productsApi } from '@/lib/api';
import { sellerApi } from '@/lib/seller-api';
import { StatCard } from '@/components/dashboard/StatCard';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { Skeleton } from '@/components/ui/card';
import { Badge, ORDER_STATUS_COLORS } from '@/lib/utils';
import { formatPrice, formatDate } from '@/lib/utils';
import Link from 'next/link';

export default function SellerDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['seller-dashboard'],
    queryFn: () => sellerApi.dashboard().then((r) => r.data.data),
  });

  const { data: chartData } = useQuery({
    queryKey: ['seller-revenue-chart'],
    queryFn: () => sellerApi.revenueChart(30).then((r) => r.data.data),
  });

  const { data: recentOrders } = useQuery({
    queryKey: ['seller-orders'],
    queryFn: () => ordersApi.sellerOrders({ limit: 5 }).then((r) => r.data.data),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={stats?.revenue?.total || 0} icon={<DollarSign className="h-5 w-5" />} isCurrency change={0} description="All time" />
        <StatCard title="This Month" value={stats?.revenue?.thisMonth || 0} icon={<TrendingUp className="h-5 w-5" />} isCurrency />
        <StatCard title="Total Orders" value={stats?.orders?.total || 0} icon={<ShoppingCart className="h-5 w-5" />} description={`${stats?.orders?.pending || 0} pending`} />
        <StatCard title="Products" value={stats?.products?.total || 0} icon={<Package className="h-5 w-5" />} description={`${stats?.products?.published || 0} published`} />
      </div>

      {stats?.lowStockCount > 0 && (
        <div className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-sm">
          <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0" />
          <p className="text-yellow-800">
            <span className="font-semibold">{stats.lowStockCount} variant(s)</span> are running low on stock.{' '}
            <Link href="/seller/inventory" className="underline">Manage inventory →</Link>
          </p>
        </div>
      )}

      {/* Revenue chart */}
      {chartData && chartData.length > 0 && (
        <RevenueChart data={chartData} title="Revenue — Last 30 Days" />
      )}

      {/* Recent orders */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Recent Orders</h3>
          <Link href="/seller/orders" className="text-sm text-muted-foreground hover:text-foreground">View all →</Link>
        </div>
        {!recentOrders || recentOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No orders yet</p>
        ) : (
          <div className="space-y-3">
            {recentOrders.map((order: any) => (
              <div key={order.id} className="flex items-center justify-between gap-4 py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium">#{order.id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>{order.status}</span>
                  <span className="text-sm font-medium">{formatPrice(order.totalAmount)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';
// src/app/(admin)/admin/dashboard/page.tsx
import { useQuery } from '@tanstack/react-query';
import { DollarSign, Users, ShoppingCart, Store, AlertTriangle, TrendingUp, Package } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { StatCard } from '@/components/dashboard/StatCard';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { Skeleton } from '@/components/ui/card';

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminApi.stats().then((r) => r.data.data),
  });

  const { data: revenueChart } = useQuery({
    queryKey: ['admin-revenue-chart'],
    queryFn: () => adminApi.revenueReport({ from: new Date(Date.now() - 30*24*60*60*1000).toISOString(), to: new Date().toISOString() }).then((r) => r.data.data),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform Overview</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Monitor your platform's performance.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={stats?.revenue?.total || 0} icon={<DollarSign className="h-5 w-5" />} isCurrency change={stats?.revenue?.growth} />
        <StatCard title="Total Orders" value={stats?.orders?.total || 0} icon={<ShoppingCart className="h-5 w-5" />} description={`${stats?.orders?.thisMonth || 0} this month`} />
        <StatCard title="Total Users" value={stats?.users?.total || 0} icon={<Users className="h-5 w-5" />} description={`+${stats?.users?.newThisMonth || 0} this month`} />
        <StatCard title="Active Sellers" value={stats?.sellers?.active || 0} icon={<Store className="h-5 w-5" />} description={`${stats?.sellers?.total || 0} total`} />
      </div>

      {/* Alerts */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
          <Package className="h-5 w-5 text-yellow-600 shrink-0" />
          <div>
            <p className="font-semibold text-yellow-800 text-sm">{stats?.pendingProducts || 0} Products Pending</p>
            <p className="text-xs text-yellow-700">Awaiting approval</p>
          </div>
          <a href="/admin/products" className="ml-auto text-xs text-yellow-700 underline">Review →</a>
        </div>
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <div>
            <p className="font-semibold text-red-800 text-sm">{stats?.openDisputes || 0} Open Disputes</p>
            <p className="text-xs text-red-700">Requires attention</p>
          </div>
          <a href="/admin/disputes" className="ml-auto text-xs text-red-700 underline">Resolve →</a>
        </div>
      </div>

      {revenueChart?.dailyRevenue?.length > 0 && (
        <RevenueChart data={revenueChart.dailyRevenue} title="Platform Revenue — Last 30 Days" />
      )}
    </div>
  );
}

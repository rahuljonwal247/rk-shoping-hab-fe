'use client';
// src/app/(admin)/admin/orders/page.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '@/lib/api';
import { Skeleton } from '@/components/ui/card';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, status],
    queryFn: () => ordersApi.adminOrders({ page, limit: 20, status: status || undefined }).then((r) => r.data),
  });

  const orders: any[] = data?.data || [];
  const pagination = data?.pagination;

  const STATUSES = ['', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">All Orders</h1>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
          {STATUSES.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {['Order', 'Customer', 'Date', 'Items', 'Total', 'Payment', 'Status'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order: any) => (
                <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 font-mono font-medium text-xs">#{order.id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3">{order.customer?.firstName} {order.customer?.lastName}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3">{order.items?.length}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(order.totalAmount)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${order.payment?.status === 'SUCCEEDED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {order.payment?.status || 'PENDING'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>{order.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pagination && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border text-sm text-muted-foreground">
              <span>{pagination.total} orders</span>
              <div className="flex gap-2">
                <button disabled={!pagination.hasPrev} onClick={() => setPage(p => p-1)} className="px-3 py-1.5 rounded border border-border text-xs hover:bg-muted disabled:opacity-40">Prev</button>
                <span className="px-3 py-1.5">{page} / {pagination.totalPages}</span>
                <button disabled={!pagination.hasNext} onClick={() => setPage(p => p+1)} className="px-3 py-1.5 rounded border border-border text-xs hover:bg-muted disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

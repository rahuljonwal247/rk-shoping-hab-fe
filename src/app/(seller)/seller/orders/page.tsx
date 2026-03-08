'use client';
// src/app/(seller)/seller/orders/page.tsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { ordersApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/card';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function SellerOrdersPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [shipDialog, setShipDialog] = useState<string | null>(null);
  const { register, handleSubmit, reset } = useForm<{ trackingNum: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['seller-orders'],
    queryFn: () => ordersApi.sellerOrders({ limit: 50 }).then((r) => r.data),
  });

  const shipMutation = useMutation({
    mutationFn: ({ id, trackingNum }: { id: string; trackingNum: string }) => ordersApi.ship(id, trackingNum),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['seller-orders'] });
      toast({ title: 'Marked as shipped!' });
      setShipDialog(null);
      reset();
    },
    onError: () => toast({ title: 'Failed', variant: 'destructive' }),
  });

  const orders: any[] = data?.data || [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl text-muted-foreground">No orders yet.</div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {['Order', 'Date', 'Customer', 'Items', 'Amount', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order: any) => (
                <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 font-mono font-medium">#{order.id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3">{order.customer?.firstName} {order.customer?.lastName}</td>
                  <td className="px-4 py-3">{order.items?.length} item(s)</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(order.totalAmount)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>{order.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    {order.status === 'CONFIRMED' || order.status === 'PROCESSING' ? (
                      <Button size="sm" variant="outline" onClick={() => setShipDialog(order.id)}>Mark Shipped</Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">{order.trackingNum || '—'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Ship dialog */}
      <Dialog open={!!shipDialog} onOpenChange={() => { setShipDialog(null); reset(); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Mark as Shipped</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit((d) => shipMutation.mutate({ id: shipDialog!, trackingNum: d.trackingNum }))} className="space-y-4">
            <div className="space-y-2">
              <Label>Tracking Number *</Label>
              <Input placeholder="1Z999AA1012345678" {...register('trackingNum', { required: true })} />
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={shipMutation.isPending} className="flex-1">
                {shipMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm Shipment
              </Button>
              <Button type="button" variant="outline" onClick={() => { setShipDialog(null); reset(); }}>Cancel</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

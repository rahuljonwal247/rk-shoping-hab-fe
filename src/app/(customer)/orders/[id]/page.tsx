'use client';
// src/app/(customer)/orders/[id]/page.tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowLeft, Package, MapPin, CreditCard, Truck } from 'lucide-react';
import { ordersApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge, Separator, Skeleton } from '@/components/ui/card';
import { formatPrice, formatDate, ORDER_STATUS_COLORS } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { notFound } from 'next/navigation';

const ORDER_STEPS = ['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED'];

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', params.id],
    queryFn: () => ordersApi.getOne(params.id).then((r) => r.data.data),
  });

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.cancel(params.id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['order', params.id] }); toast({ title: 'Order cancelled' }); },
    onError: (err: any) => toast({ title: err?.response?.data?.error?.message || 'Cannot cancel', variant: 'destructive' }),
  });

  if (isLoading) return (
    <div className="container-page py-10 space-y-4 max-w-3xl mx-auto">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-32 rounded-xl" />
      <Skeleton className="h-48 rounded-xl" />
    </div>
  );

  if (error || !order) return notFound();

  const stepIdx = ORDER_STEPS.indexOf(order.status);

  return (
    <div className="container-page py-10 max-w-3xl mx-auto">
      <Link href="/orders" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Orders
      </Link>

      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-xl font-semibold">Order #{order.id.slice(-8).toUpperCase()}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-sm px-3 py-1 rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>{order.status}</span>
          {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
            <Button size="sm" variant="outline" onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending}>
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {/* Progress tracker */}
      {!['CANCELLED','REFUNDED'].includes(order.status) && (
        <div className="bg-card border border-border rounded-xl p-5 mb-5">
          <div className="flex items-center">
            {ORDER_STEPS.map((s, i) => (
              <div key={s} className="flex-1 flex items-center">
                <div className="flex flex-col items-center flex-1">
                  <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${i <= stepIdx ? 'bg-foreground border-foreground text-background' : 'border-border text-muted-foreground'}`}>
                    {i < stepIdx ? '✓' : i + 1}
                  </div>
                  <span className="text-[10px] mt-1 text-center text-muted-foreground hidden sm:block">{s}</span>
                </div>
                {i < ORDER_STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 transition-colors ${i < stepIdx ? 'bg-foreground' : 'bg-border'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tracking */}
      {order.trackingNum && (
        <div className="flex items-center gap-3 p-4 bg-muted/40 rounded-xl mb-5">
          <Truck className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">Tracking Number</p>
            <p className="font-mono text-sm text-muted-foreground">{order.trackingNum}</p>
          </div>
        </div>
      )}

      {/* Items */}
      <div className="bg-card border border-border rounded-xl p-5 mb-5">
        <h2 className="font-semibold mb-4 flex items-center gap-2"><Package className="h-4 w-4" /> Order Items</h2>
        <div className="space-y-3">
          {order.items?.map((item: any) => (
            <div key={item.id} className="flex justify-between items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <span className="text-sm font-medium shrink-0">{formatPrice(Number(item.price) * Number(item.quantity))}</span>
            </div>
          ))}
        </div>
        <Separator className="my-4" />
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          {Number(order.discount) > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>}
          <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>{Number(order.shippingFee) === 0 ? 'Free' : formatPrice(order.shippingFee)}</span></div>
          <div className="flex justify-between text-muted-foreground"><span>Tax</span><span>{formatPrice(order.tax)}</span></div>
          <Separator />
          <div className="flex justify-between font-bold text-base"><span>Total</span><span>{formatPrice(order.totalAmount)}</span></div>
        </div>
      </div>

      {/* Payment */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h2 className="font-semibold mb-3 flex items-center gap-2"><CreditCard className="h-4 w-4" /> Payment</h2>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Status</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${order.payment?.status === 'SUCCEEDED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
            {order.payment?.status || 'PENDING'}
          </span>
        </div>
      </div>
    </div>
  );
}

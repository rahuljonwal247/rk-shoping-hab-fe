'use client';
// src/app/(customer)/checkout/page.tsx
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { CheckCircle, Loader2, MapPin, CreditCard, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cart.store';
import { useAuthStore } from '@/store/auth.store';
import { ordersApi, usersApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Separator } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { formatPrice } from '@/lib/utils';
import Image from 'next/image';

type Step = 'address' | 'review' | 'done';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, fetchCart, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>('address');
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  const [couponCode, setCouponCode] = useState('');
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    if (!isAuthenticated) { router.push('/login'); return; }
    fetchCart();
  }, [isAuthenticated]);

  const { data: addressData } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => usersApi.addresses().then((r) => r.data.data),
    enabled: isAuthenticated,
  });

  const addresses: any[] = addressData || [];

  useEffect(() => {
    const def = addresses.find((a) => a.isDefault);
    if (def && !selectedAddress) setSelectedAddress(def.id);
  }, [addresses]);

  const numTotal = Number(total) || 0;
  const shipping = numTotal >= 50 ? 0 : 4.99;
  const tax = numTotal * 0.08;
  const orderTotal = numTotal + shipping + tax;

  const orderMutation = useMutation({
    mutationFn: () => ordersApi.place({
      addressId: selectedAddress,
      items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      couponCode: couponCode || undefined,
    }),
    onSuccess: (res) => {
      setOrderId(res.data.data.order.id);
      setStep('done');
      clearCart();
    },
    onError: (err: any) => {
      toast({ title: 'Order failed', description: err?.response?.data?.error?.message, variant: 'destructive' });
    },
  });

  if (step === 'done') {
    return (
      <div className="container-page py-20 text-center max-w-lg mx-auto">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Order Placed!</h1>
        <p className="text-muted-foreground mb-2">
          Your order <span className="font-mono font-semibold text-foreground">#{orderId.slice(-8).toUpperCase()}</span> has been placed.
        </p>
        <p className="text-sm text-muted-foreground mb-8">You'll receive a confirmation email shortly.</p>
        <div className="flex gap-3 justify-center">
          <Button asChild><a href={`/orders/${orderId}`}>Track Order</a></Button>
          <Button variant="outline" asChild><a href="/products">Continue Shopping</a></Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">Your cart is empty</p>
        <Button asChild className="mt-4"><a href="/products">Shop Now</a></Button>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      {/* Steps indicator */}
      <div className="flex items-center gap-3 mb-10">
        {(['address', 'review'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            {i > 0 && <div className="h-px w-8 bg-border" />}
            <div className={`flex items-center gap-2 text-sm font-medium ${step === s ? 'text-foreground' : (s === 'address' && step === 'review') ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
              <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${step === s ? 'border-foreground bg-foreground text-background' : 'border-border'}`}>
                {i + 1}
              </div>
              <span className="capitalize hidden sm:block">{s}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2">
          {step === 'address' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2"><MapPin className="h-5 w-5" /> Delivery Address</h2>
              {addresses.length === 0 ? (
                <div className="p-6 border border-dashed border-border rounded-xl text-center text-muted-foreground">
                  <p className="text-sm mb-3">No saved addresses. Please add one in your account settings.</p>
                  <Button size="sm" variant="outline" asChild><a href="/account/addresses">Add Address</a></Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr: any) => (
                    <button
                      key={addr.id}
                      onClick={() => setSelectedAddress(addr.id)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-colors ${selectedAddress === addr.id ? 'border-foreground bg-foreground/5' : 'border-border hover:border-foreground/40'}`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{addr.firstName} {addr.lastName}</span>
                            <span className="text-xs px-1.5 py-0.5 bg-muted rounded text-muted-foreground">{addr.label}</span>
                            {addr.isDefault && <span className="text-xs px-1.5 py-0.5 bg-foreground text-background rounded">Default</span>}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{addr.line1}{addr.line2 && `, ${addr.line2}`}</p>
                          <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} {addr.postalCode}, {addr.country}</p>
                          <p className="text-sm text-muted-foreground">{addr.phone}</p>
                        </div>
                        <div className={`h-4 w-4 rounded-full border-2 mt-1 ${selectedAddress === addr.id ? 'border-foreground bg-foreground' : 'border-border'}`} />
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div>
                <Label>Coupon Code (optional)</Label>
                <div className="flex gap-2 mt-2">
                  <Input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="WELCOME10" />
                </div>
              </div>

              <Button
                className="w-full"
                disabled={!selectedAddress}
                onClick={() => setStep('review')}
              >
                Continue to Review
              </Button>
            </div>
          )}

          {step === 'review' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2"><ShoppingBag className="h-5 w-5" /> Review Order</h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 p-3 bg-muted/40 rounded-xl">
                    <div className="relative h-14 w-14 rounded-lg bg-muted overflow-hidden shrink-0">
                      {item.product.images?.[0] && <Image src={item.product.images[0].url} alt={item.product.name} fill className="object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm line-clamp-1">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">{item.variant.name} × {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-sm shrink-0">{formatPrice(Number(item.variant.price) * Number(item.quantity))}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('address')} className="flex-1">Back</Button>
                <Button
                  className="flex-1 gap-2"
                  onClick={() => orderMutation.mutate()}
                  disabled={orderMutation.isPending}
                >
                  {orderMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  <CreditCard className="h-4 w-4" />
                  Place Order
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border rounded-xl p-5 sticky top-24">
            <h3 className="font-semibold mb-4">Order Summary</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal ({items.length} items)</span><span>{formatPrice(total)}</span></div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600 font-medium">Free</span> : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground"><span>Tax (8%)</span><span>{formatPrice(tax)}</span></div>
              <Separator />
              <div className="flex justify-between font-bold text-base"><span>Total</span><span>{formatPrice(orderTotal)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

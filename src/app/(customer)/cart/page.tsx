'use client';
// src/app/(customer)/cart/page.tsx
import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cart.store';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { formatPrice } from '@/lib/utils';

export default function CartPage() {
  const { items, total, fetchCart, updateItem, removeItem, isLoading } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const { toast } = useToast();

  useEffect(() => { if (isAuthenticated) fetchCart(); }, [isAuthenticated]);

  const handleQty = async (id: string, qty: number) => {
    if (qty < 1) return;
    try { await updateItem(id, qty); }
    catch { toast({ title: 'Failed to update', variant: 'destructive' }); }
  };

  const handleRemove = async (id: string) => {
    try { await removeItem(id); toast({ title: 'Item removed' }); }
    catch { toast({ title: 'Failed', variant: 'destructive' }); }
  };

  const numTotal = Number(total) || 0;
  const shipping = numTotal >= 50 ? 0 : 4.99;
  const tax = numTotal * 0.08;
  const orderTotal = numTotal + shipping + tax;

  if (!isAuthenticated) {
    return (
      <div className="container-page py-20 text-center">
        <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-xl font-semibold mb-2">Please login to view your cart</h2>
        <Button asChild><Link href="/login">Login</Link></Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-6">Browse our products and add something you love</p>
        <Button asChild><Link href="/products">Start Shopping</Link></Button>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-semibold tracking-tight mb-8">Shopping Cart ({items.length} items)</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 bg-card border border-border rounded-xl">
              <div className="relative h-24 w-24 shrink-0 rounded-lg bg-muted overflow-hidden">
                {item.product.images?.[0] ? (
                  <Image src={item.product.images[0].url} alt={item.product.name} fill className="object-cover" />
                ) : <div className="flex items-center justify-center h-full text-xs text-muted-foreground">No img</div>}
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/products/${item.product.slug}`} className="font-medium hover:underline line-clamp-2">{item.product.name}</Link>
                <p className="text-sm text-muted-foreground mt-0.5">{item.variant.name}</p>
                <p className="text-xs text-muted-foreground">{item.product.seller?.sellerProfile?.shopName}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-border rounded-lg overflow-hidden">
                    <button onClick={() => handleQty(item.id, item.quantity - 1)} className="px-3 py-1.5 hover:bg-muted text-sm">−</button>
                    <span className="px-3 py-1.5 text-sm font-medium">{item.quantity}</span>
                    <button onClick={() => handleQty(item.id, item.quantity + 1)} disabled={item.quantity >= item.variant.stock} className="px-3 py-1.5 hover:bg-muted text-sm disabled:opacity-40">+</button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">{formatPrice(Number(item.variant.price) * Number(item.quantity))}</span>
                    <button onClick={() => handleRemove(item.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border rounded-xl p-5 sticky top-24">
            <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600 font-medium">Free</span> : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground"><span>Tax</span><span>{formatPrice(tax)}</span></div>
              <Separator />
              <div className="flex justify-between font-bold text-base"><span>Total</span><span>{formatPrice(orderTotal)}</span></div>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-center text-muted-foreground mt-3">
                Add {formatPrice(50 - numTotal)} for free shipping
              </p>
            )}
            <Button className="w-full mt-4 gap-2" size="lg" asChild>
              <Link href="/checkout">Checkout <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button variant="outline" className="w-full mt-2" size="sm" asChild>
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

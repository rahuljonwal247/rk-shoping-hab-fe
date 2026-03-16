'use client';
// src/components/cart/CartDrawer.tsx
import Link from 'next/link';
import Image from 'next/image';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cart.store';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { formatPrice } from '@/lib/utils';

export function CartDrawer() {
  const { items, total, itemCount, isOpen, closeCart, updateItem, removeItem } = useCartStore();
  const { toast } = useToast();

  const handleQty = async (id: string, qty: number) => {
    if (qty < 1) return;
    try { await updateItem(id, qty); }
    catch { toast({ title: 'Failed to update', variant: 'destructive' }); }
  };

  const handleRemove = async (id: string) => {
    try {
      await removeItem(id);
      toast({ title: 'Item removed' });
    } catch { toast({ title: 'Failed to remove', variant: 'destructive' }); }
  };

  const numTotal = Number(total) || 0;
  const shipping = numTotal >= 50 ? 0 : 4.99;
  const tax = numTotal * 0.08;
  const orderTotal = numTotal + shipping + tax;

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40" onClick={closeCart} />}
      <div className={`fixed right-0 top-0 h-full w-full max-w-md bg-background border-l border-border z-50 flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            <h2 className="font-semibold">Cart</h2>
            {itemCount > 0 && <span className="text-xs text-muted-foreground">({itemCount})</span>}
          </div>
          <button onClick={closeCart} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <div className="text-5xl">🛒</div>
              <div>
                <p className="font-medium">Your cart is empty</p>
                <p className="text-sm text-muted-foreground mt-1">Add some products to get started</p>
              </div>
              <Button onClick={closeCart} asChild>
                <Link href="/products">Browse Products</Link>
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-3">
                <Link href={`/products/${item.product.slug}`} onClick={closeCart} className="relative h-18 w-18 shrink-0">
                  <div className="relative h-16 w-16 rounded-lg bg-muted overflow-hidden border border-border">
                    {item.product.images?.[0] ? (
                      <Image src={item.product.images[0].url} alt={item.product.name} fill className="object-cover" />
                    ) : (
                      <div className="flex items-center justify-center h-full text-xs text-muted-foreground">No img</div>
                    )}
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.product.slug}`} onClick={closeCart}>
                    <p className="text-sm font-medium leading-snug line-clamp-2 hover:underline">{item.product.name}</p>
                  </Link>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.variant.name}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border border-border rounded-lg overflow-hidden">
                      <button onClick={() => handleQty(item.id, item.quantity - 1)} className="px-2 py-1 hover:bg-muted text-sm">−</button>
                      <span className="px-2.5 py-1 text-sm font-medium min-w-[2rem] text-center">{item.quantity}</span>
                      <button onClick={() => handleQty(item.id, item.quantity + 1)} disabled={item.quantity >= item.variant.stock} className="px-2 py-1 hover:bg-muted text-sm disabled:opacity-40">+</button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{formatPrice(Number(item.variant.price) * Number(item.quantity))}</span>
                      <button onClick={() => handleRemove(item.id)} className="p-1 text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border p-5 space-y-3">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span><span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600 font-medium">Free</span> : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax (8%)</span><span>{formatPrice(tax)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-base">
                <span>Total</span><span>{formatPrice(orderTotal)}</span>
              </div>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-center text-muted-foreground">
                Add {formatPrice(50 - numTotal)} more for free shipping
              </p>
            )}
            <Button className="w-full gap-2" size="lg" asChild onClick={closeCart}>
              <Link href="/checkout">Proceed to Checkout <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button variant="outline" className="w-full" size="sm" asChild onClick={closeCart}>
              <Link href="/cart">View Full Cart</Link>
            </Button>
          </div>
        )}
      </div>
    </>
  );
}

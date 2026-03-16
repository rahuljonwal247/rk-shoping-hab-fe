'use client';

// src/components/product/ProductDetail.tsx
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Star, ShoppingCart, Heart, Truck, Shield, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Product, ProductVariant } from '@/types';
import { useCartStore } from '@/store/cart.store';
import { useAuthStore } from '@/store/auth.store';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface Props {
  product: Product;
}

export function ProductDetail({ product }: Props) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(product.variants?.[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [adding, setAdding] = useState(false);

  const { addItem, openCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const { toast } = useToast();

  const price = Number(selectedVariant?.price ?? product.basePrice);
  const stock = selectedVariant?.stock ?? 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Please login first', variant: 'destructive' });
      return;
    }
    if (!selectedVariant) return;
    setAdding(true);
    try {
      await addItem(selectedVariant.id, quantity);
      openCart();
      toast({ title: 'Added to cart!', description: `${product.name} × ${quantity}` });
    } catch {
      toast({ title: 'Failed to add to cart', variant: 'destructive' });
    } finally {
      setAdding(false);
    }
  };

  // Group variant attributes by key
  const attributeKeys = [...new Set(product.variants.flatMap((v) => Object.keys(v.attributes)))];

  return (
    <div className="grid lg:grid-cols-2 gap-12">
      {/* Images */}
      <div className="space-y-3">
        <div className="relative aspect-square bg-muted rounded-xl overflow-hidden">
          {product.images[activeImage] ? (
            <Image
              src={product.images[activeImage].url}
              alt={product.images[activeImage].altText || product.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No image
            </div>
          )}
          {product.images.length > 1 && (
            <>
              <button
                onClick={() => setActiveImage((prev) => Math.max(0, prev - 1))}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 backdrop-blur-sm shadow-sm disabled:opacity-30"
                disabled={activeImage === 0}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setActiveImage((prev) => Math.min(product.images.length - 1, prev + 1))}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/80 backdrop-blur-sm shadow-sm disabled:opacity-30"
                disabled={activeImage === product.images.length - 1}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
        {/* Thumbnails */}
        {product.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {product.images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setActiveImage(i)}
                className={`relative h-16 w-16 shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${
                  i === activeImage ? 'border-foreground' : 'border-transparent'
                }`}
              >
                <Image src={img.url} alt={img.altText || ''} fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link href={`/products?categoryId=${product.categoryId}`} className="hover:text-foreground transition-colors">
              {product.category?.name}
            </Link>
            {product.seller?.sellerProfile && (
              <>
                <span>/</span>
                <span>{product.seller.sellerProfile.shopName}</span>
              </>
            )}
          </div>

          <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight leading-tight">{product.name}</h1>

          <div className="flex items-center gap-3 mt-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className="h-4 w-4"
                  fill={star <= Math.round(product.avgRating) ? '#f59e0b' : 'transparent'}
                  stroke={star <= Math.round(product.avgRating) ? '#f59e0b' : '#d1d5db'}
                />
              ))}
            </div>
            <span className="text-sm font-medium">{Number(product.avgRating).toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">({product.totalReviews} reviews)</span>
            <span className="text-sm text-muted-foreground">· {product.totalSold} sold</span>
          </div>
        </div>

        <Separator />

        {/* Price */}
        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-bold">${price.toFixed(2)}</span>
          {product.comparePrice && Number(product.comparePrice) > price && (
            <>
              <span className="text-xl text-muted-foreground line-through">${Number(product.comparePrice).toFixed(2)}</span>
              <Badge variant="destructive">
                -{Math.round(((Number(product.comparePrice) - price) / Number(product.comparePrice)) * 100)}% OFF
              </Badge>
            </>
          )}
        </div>

        {/* Variants */}
        {attributeKeys.map((key) => {
          const values = [...new Set(product.variants.map((v) => v.attributes[key]).filter(Boolean))];
          return (
            <div key={key}>
              <div className="text-sm font-medium mb-2 capitalize">
                {key}: <span className="font-normal text-muted-foreground">{selectedVariant?.attributes[key]}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {values.map((val) => {
                  const variant = product.variants.find((v) => v.attributes[key] === val);
                  const isSelected = selectedVariant?.attributes[key] === val;
                  return (
                    <button
                      key={val}
                      onClick={() => variant && setSelectedVariant(variant)}
                      disabled={variant?.stock === 0}
                      className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                        isSelected
                          ? 'border-foreground bg-foreground text-background'
                          : variant?.stock === 0
                          ? 'border-border text-muted-foreground cursor-not-allowed opacity-50'
                          : 'border-border hover:border-foreground'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Quantity */}
        <div>
          <div className="text-sm font-medium mb-2">Quantity</div>
          <div className="flex items-center gap-3">
            <div className="flex items-center border border-border rounded-lg overflow-hidden">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2 hover:bg-muted transition-colors"
              >
                -
              </button>
              <span className="px-4 py-2 font-medium min-w-[3rem] text-center">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                className="px-3 py-2 hover:bg-muted transition-colors"
                disabled={quantity >= stock}
              >
                +
              </button>
            </div>
            <span className={`text-sm ${stock <= 5 && stock > 0 ? 'text-amber-500 font-medium' : 'text-muted-foreground'}`}>
              {stock === 0 ? 'Out of stock' : stock <= 5 ? `Only ${stock} left!` : `${stock} available`}
            </span>
          </div>
        </div>

        {/* CTA */}
        {user?.role !== 'ADMIN' && user?.role !== 'SELLER' && (
          <div className="flex gap-3">
            <Button
              className="flex-1 gap-2 h-12"
              onClick={handleAddToCart}
              disabled={adding || stock === 0}
            >
              <ShoppingCart className="h-5 w-5" />
              {stock === 0 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
            </Button>
            <Button variant="outline" size="icon" className="h-12 w-12">
              <Heart className="h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Trust badges */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          {[
            { icon: Truck, label: 'Free shipping over $50' },
            { icon: Shield, label: 'Secure payment' },
            { icon: RotateCcw, label: '30-day returns' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 p-3 bg-muted/50 rounded-lg text-center">
              <Icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground leading-snug">{label}</span>
            </div>
          ))}
        </div>

        {/* Description */}
        <Separator />
        <div>
          <h3 className="font-semibold mb-2">Description</h3>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{product.description}</p>
        </div>

        {/* Tags */}
        {product.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <Link key={tag} href={`/products?search=${tag}`}>
                <Badge variant="secondary">#{tag}</Badge>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

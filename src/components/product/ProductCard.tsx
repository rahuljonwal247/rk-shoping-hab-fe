'use client';

// src/components/product/ProductCard.tsx
import Link from 'next/link';
import Image from 'next/image';
import { Star, Heart, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Product } from '@/types';
import { useCartStore } from '@/store/cart.store';
import { useAuthStore } from '@/store/auth.store';
import { usersApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Props {
  product: Product;
}

export function ProductCard({ product }: Props) {
  const { addItem, openCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const { toast } = useToast();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const primaryImage = product.images.find((i) => i.isPrimary) || product.images[0];
  const lowestVariant = product.variants?.sort((a, b) => a.price - b.price)[0];
  const price = Number(lowestVariant?.price ?? product.basePrice);
  const isOnSale = product.comparePrice && product.comparePrice > price;
  const discount = isOnSale
    ? Math.round(((product.comparePrice! - price) / product.comparePrice!) * 100)
    : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast({ title: 'Please login', description: 'You need to be logged in to add items to cart', variant: 'destructive' });
      return;
    }
    if (!lowestVariant) return;

    setAddingToCart(true);
    try {
      await addItem(lowestVariant.id);
      openCart();
      toast({ title: 'Added to cart', description: product.name });
    } catch {
      toast({ title: 'Failed to add to cart', variant: 'destructive' });
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    try {
      const { data } = await usersApi.toggleWishlist(product.id);
      setIsWishlisted(data.data?.added || false);
      toast({ title: data.data?.added ? 'Added to wishlist' : 'Removed from wishlist' });
    } catch {}
  };

  const [imgError, setImgError] = useState(false);

  return (
    <Link href={`/products/${product.slug}`} className="product-card group">
      {/* Image */}
      <div className="relative aspect-square bg-muted overflow-hidden">
        {primaryImage && !imgError ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.altText || product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-muted text-muted-foreground text-sm">
            No image
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {isOnSale && (
            <span className="bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 py-0.5 rounded">
              -{discount}%
            </span>
          )}
          {product.isFeatured && (
            <span className="bg-foreground text-background text-[10px] font-bold px-1.5 py-0.5 rounded">
              FEATURED
            </span>
          )}
        </div>

        {/* Actions overlay */}
        <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {user?.role === 'CUSTOMER' && (
            <button
              onClick={handleWishlist}
              className={cn(
                'p-2 rounded-full bg-background/90 backdrop-blur-sm shadow-sm transition-colors',
                isWishlisted ? 'text-red-500' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        {/* Quick add to cart */}
        {user?.role === 'CUSTOMER' && lowestVariant && (
          <div className="absolute bottom-0 left-0 right-0 p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
            <Button
              size="sm"
              className="w-full gap-2"
              onClick={handleAddToCart}
              disabled={addingToCart || lowestVariant.stock === 0}
            >
              <ShoppingCart className="h-4 w-4" />
              {lowestVariant.stock === 0 ? 'Out of Stock' : addingToCart ? 'Adding...' : 'Add to Cart'}
            </Button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="text-xs text-muted-foreground mb-1 truncate">
          {product.seller?.sellerProfile?.shopName || 'ShopHub'}
        </div>
        <h3 className="font-medium text-sm leading-snug mb-2 line-clamp-2">{product.name}</h3>

        <div className="flex items-center gap-1 mb-2">
          <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
          <span className="text-xs font-medium">{Number(product.avgRating).toFixed(1)}</span>
          <span className="text-xs text-muted-foreground">({product.totalReviews})</span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-sm">${price.toFixed(2)}</span>
          {isOnSale && (
            <span className="text-xs text-muted-foreground line-through">
              ${Number(product.comparePrice!).toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

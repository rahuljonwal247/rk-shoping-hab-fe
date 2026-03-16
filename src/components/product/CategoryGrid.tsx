'use client';
// src/components/product/CategoryGrid.tsx
import Link from 'next/link';

const T_SHIRT_CATEGORIES = [
  { name: 'Oversized T-Shirts', icon: '👕', query: 'oversized t-shirt' },
  { name: 'Graphic Tees', icon: '🎨', query: 'graphic t-shirt' },
  { name: 'Polo T-Shirts', icon: '👔', query: 'polo t-shirt' },
  { name: 'Classic T-Shirts', icon: '🏷️', query: 'classic t-shirt' },
  { name: 'Drop Shoulder', icon: '✨', query: 'drop shoulder t-shirt' },
  { name: 'All T-Shirts', icon: '🔍', query: 't-shirt' },
];

export function CategoryGrid() {
  return (
    <div>
      <h2 className="text-xl font-semibold tracking-tight mb-6">Shop by Category</h2>
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {T_SHIRT_CATEGORIES.map((cat) => (
          <Link
            key={cat.name}
            href={`/products?search=${encodeURIComponent(cat.query)}`}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:border-foreground/40 hover:bg-muted/50 transition-all text-center group"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">{cat.icon}</span>
            <span className="text-xs font-medium leading-snug">{cat.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

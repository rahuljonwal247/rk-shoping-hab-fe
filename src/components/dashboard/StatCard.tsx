// src/components/dashboard/StatCard.tsx
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';

interface Props {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: number;
  isCurrency?: boolean;
  description?: string;
}

export function StatCard({ title, value, icon, change, isCurrency, description }: Props) {
  const displayValue = isCurrency ? formatPrice(Number(value)) : Number(value).toLocaleString();

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-2xl font-bold mt-1 tracking-tight">{displayValue}</p>
          {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
        </div>
        <div className="p-2.5 bg-muted rounded-lg text-muted-foreground">{icon}</div>
      </div>
      {change !== undefined && (
        <div className={cn('flex items-center gap-1 mt-3 text-xs font-medium', change > 0 ? 'text-green-600' : change < 0 ? 'text-red-500' : 'text-muted-foreground')}>
          {change > 0 ? <TrendingUp className="h-3.5 w-3.5" /> : change < 0 ? <TrendingDown className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
          <span>{Math.abs(Number(change)).toFixed(1)}% vs last month</span>
        </div>
      )}
    </div>
  );
}

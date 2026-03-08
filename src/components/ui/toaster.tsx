'use client';
import { useToastState } from '@/hooks/use-toast';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Toaster() {
  const toasts = useToastState();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg animate-fade-in',
            toast.variant === 'destructive'
              ? 'bg-destructive text-destructive-foreground border-destructive'
              : 'bg-background text-foreground border-border'
          )}
        >
          {toast.variant === 'destructive' ? (
            <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
          ) : (
            <CheckCircle className="h-5 w-5 mt-0.5 shrink-0 text-green-500" />
          )}
          <div className="flex-1 min-w-0">
            {toast.title && <p className="font-medium text-sm">{toast.title}</p>}
            {toast.description && <p className="text-sm opacity-90 mt-0.5">{toast.description}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

'use client';
// src/components/product/ReviewList.tsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Star, ThumbsUp } from 'lucide-react';
import { reviewsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage, Separator } from '@/components/ui/card';
import { formatDate, getInitials } from '@/lib/utils';

interface Props { productId: string }

export function ReviewList({ productId }: Props) {
  const { isAuthenticated, user } = useAuthStore();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ rating: 5, title: '', body: '' });

  const { data } = useQuery({
    queryKey: ['reviews', productId],
    queryFn: () => reviewsApi.getProductReviews(productId, { limit: 10 }).then((r) => r.data.data),
  });

  const submitMutation = useMutation({
    mutationFn: () => reviewsApi.create({ productId, ...form }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', productId] });
      setShowForm(false);
      setForm({ rating: 5, title: '', body: '' });
      toast({ title: 'Review submitted!' });
    },
    onError: (err: any) => toast({ title: err?.response?.data?.error?.message || 'Failed', variant: 'destructive' }),
  });

  const reviews: any[] = data?.reviews || [];
  const distribution: any[] = data?.distribution || [];

  const avgRating = reviews.length
    ? reviews.reduce((s: number, r: any) => s + Number(r.rating || 0), 0) / reviews.length
    : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Customer Reviews</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{reviews.length} reviews</p>
        </div>
        {isAuthenticated && user?.role === 'CUSTOMER' && !showForm && (
          <Button size="sm" variant="outline" onClick={() => setShowForm(true)}>Write a Review</Button>
        )}
      </div>

      {/* Rating summary */}
      {reviews.length > 0 && (
        <div className="flex gap-8 mb-8 p-6 bg-muted/40 rounded-xl">
          <div className="text-center">
            <div className="text-4xl font-bold">{avgRating.toFixed(1)}</div>
            <div className="flex justify-center mt-1">
              {[1,2,3,4,5].map(s => <Star key={s} className="h-4 w-4" fill={s<=Math.round(avgRating)?'#f59e0b':'none'} stroke={s<=Math.round(avgRating)?'#f59e0b':'#d1d5db'} />)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">{reviews.length} reviews</div>
          </div>
          <div className="flex-1 space-y-1.5">
            {[5,4,3,2,1].map(r => {
              const count = distribution.find((d: any) => d.rating === r)?._count || 0;
              const pct = reviews.length ? (count / reviews.length) * 100 : 0;
              return (
                <div key={r} className="flex items-center gap-2 text-xs">
                  <span className="w-4 text-right">{r}</span>
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-muted-foreground">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Review form */}
      {showForm && (
        <div className="border border-border rounded-xl p-5 mb-6 space-y-4">
          <h3 className="font-semibold">Your Review</h3>
          <div>
            <div className="text-sm text-muted-foreground mb-2">Rating</div>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(s => (
                <button key={s} onClick={() => setForm(f => ({...f, rating: s}))}>
                  <Star className="h-6 w-6" fill={s<=form.rating?'#f59e0b':'none'} stroke={s<=form.rating?'#f59e0b':'#d1d5db'} />
                </button>
              ))}
            </div>
          </div>
          <input
            value={form.title}
            onChange={e => setForm(f => ({...f, title: e.target.value}))}
            placeholder="Review title"
            className="w-full h-10 rounded-lg border border-input px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <textarea
            value={form.body}
            onChange={e => setForm(f => ({...f, body: e.target.value}))}
            placeholder="Share your experience..."
            rows={4}
            className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
          <div className="flex gap-2">
            <Button onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending}>
              {submitMutation.isPending ? 'Submitting...' : 'Submit Review'}
            </Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {/* Reviews list */}
      <div className="space-y-5">
        {reviews.map((review: any, i: number) => (
          <div key={review.id}>
            <div className="flex gap-3">
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarImage src={review.user?.avatar} />
                <AvatarFallback className="text-xs">{getInitials(review.user?.firstName || '?', review.user?.lastName || '?')}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm">{review.user?.firstName} {review.user?.lastName}</span>
                  {review.isVerified && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-medium">Verified</span>}
                  <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                </div>
                <div className="flex mt-0.5 mb-2">
                  {[1,2,3,4,5].map(s => <Star key={s} className="h-3.5 w-3.5" fill={s<=review.rating?'#f59e0b':'none'} stroke={s<=review.rating?'#f59e0b':'#d1d5db'} />)}
                </div>
                {review.title && <p className="font-medium text-sm mb-1">{review.title}</p>}
                {review.body && <p className="text-sm text-muted-foreground leading-relaxed">{review.body}</p>}
                {review.reply && (
                  <div className="mt-3 pl-3 border-l-2 border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Seller response</p>
                    <p className="text-sm">{review.reply}</p>
                  </div>
                )}
              </div>
            </div>
            {i < reviews.length - 1 && <Separator className="mt-5" />}
          </div>
        ))}
      </div>

      {reviews.length === 0 && !showForm && (
        <div className="text-center py-12 text-muted-foreground">
          <Star className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No reviews yet</p>
          <p className="text-sm mt-1">Be the first to share your experience</p>
        </div>
      )}
    </div>
  );
}

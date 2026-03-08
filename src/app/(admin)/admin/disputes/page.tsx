'use client';
// src/app/(admin)/admin/disputes/page.tsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Textarea, Label } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function AdminDisputesPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [selected, setSelected] = useState<any>(null);
  const [resolution, setResolution] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-disputes'],
    queryFn: () => adminApi.disputes({ status: 'OPEN' }).then((r) => r.data.data),
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id }: { id: string }) => adminApi.resolveDispute(id, { resolution, status: 'RESOLVED' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-disputes'] });
      toast({ title: 'Dispute resolved' });
      setSelected(null);
      setResolution('');
    },
    onError: () => toast({ title: 'Failed', variant: 'destructive' }),
  });

  const disputes: any[] = data || [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Disputes</h1>
      {isLoading ? (
        <div className="space-y-3">{[1,2].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : disputes.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl text-muted-foreground">
          ✅ No open disputes
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((dispute: any) => (
            <div key={dispute.id} className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm font-semibold">Order #{dispute.orderId.slice(-8).toUpperCase()}</span>
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">{dispute.status}</span>
                  </div>
                  <p className="font-medium text-sm">{dispute.reason}</p>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{dispute.description}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    By {dispute.customer?.firstName} {dispute.customer?.lastName} · {formatDate(dispute.createdAt)}
                  </p>
                </div>
                <Button size="sm" onClick={() => setSelected(dispute)}>Resolve</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={() => { setSelected(null); setResolution(''); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Resolve Dispute</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="p-3 bg-muted/40 rounded-lg text-sm">
              <p className="font-medium">{selected?.reason}</p>
              <p className="text-muted-foreground mt-1">{selected?.description}</p>
            </div>
            <div className="space-y-2">
              <Label>Resolution *</Label>
              <Textarea value={resolution} onChange={e => setResolution(e.target.value)} placeholder="Describe how you resolved this dispute..." rows={4} />
            </div>
            <div className="flex gap-3">
              <Button onClick={() => resolveMutation.mutate({ id: selected?.id })} disabled={!resolution || resolveMutation.isPending} className="flex-1">
                {resolveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Mark Resolved
              </Button>
              <Button variant="outline" onClick={() => { setSelected(null); setResolution(''); }}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

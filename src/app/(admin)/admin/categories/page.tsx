'use client';
// src/app/(admin)/admin/categories/page.tsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, ChevronRight, Loader2 } from 'lucide-react';
import { adminApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [dialog, setDialog] = useState<{ type: 'create' | 'edit'; cat?: any } | null>(null);
  const [form, setForm] = useState({ name: '', description: '', parentId: '' });

  const { data: cats, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => adminApi.categories().then((r) => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: (d: any) => adminApi.createCategory(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); toast({ title: 'Category created' }); setDialog(null); },
    onError: () => toast({ title: 'Failed', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); toast({ title: 'Category deleted' }); },
    onError: () => toast({ title: 'Cannot delete — may have products', variant: 'destructive' }),
  });

  const openCreate = (parentId?: string) => {
    setForm({ name: '', description: '', parentId: parentId || '' });
    setDialog({ type: 'create' });
  };

  const categories: any[] = cats || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
        <Button className="gap-2" onClick={() => openCreate()}><Plus className="h-4 w-4" />Add Category</Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : (
        <div className="space-y-2">
          {categories.map((cat: any) => (
            <div key={cat.id} className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium">{cat.name}</p>
                  <p className="text-xs text-muted-foreground">{cat._count?.products || 0} products · {cat.children?.length || 0} sub-categories</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" className="gap-1 text-xs" onClick={() => openCreate(cat.id)}>
                    <Plus className="h-3.5 w-3.5" />Sub-category
                  </Button>
                  <button onClick={() => { if (confirm('Delete?')) deleteMutation.mutate(cat.id); }} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {cat.children?.length > 0 && (
                <div className="border-t border-border bg-muted/20">
                  {cat.children.map((child: any) => (
                    <div key={child.id} className="flex items-center justify-between px-6 py-2.5 border-b border-border last:border-0">
                      <div className="flex items-center gap-2">
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-sm">{child.name}</span>
                        <span className="text-xs text-muted-foreground">({child._count?.products || 0})</span>
                      </div>
                      <button onClick={() => { if (confirm('Delete?')) deleteMutation.mutate(child.id); }} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!dialog} onOpenChange={() => setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.parentId ? 'Add Sub-category' : 'Add Category'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Category name" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="Optional description" rows={3} />
            </div>
            <div className="flex gap-3">
              <Button onClick={() => createMutation.mutate({ name: form.name, description: form.description || undefined, parentId: form.parentId || undefined })} disabled={!form.name || createMutation.isPending} className="flex-1">
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create
              </Button>
              <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

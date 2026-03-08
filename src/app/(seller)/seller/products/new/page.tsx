'use client';
// src/app/(seller)/seller/products/new/page.tsx
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, ArrowLeft, Plus, X } from 'lucide-react';
import { productsApi, adminApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea, Select } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

const schema = z.object({
  name: z.string().min(2, 'Min 2 characters'),
  categoryId: z.string().uuid('Select a category'),
  description: z.string().min(10, 'Min 10 characters'),
  basePrice: z.coerce.number().positive('Must be positive'),
  comparePrice: z.coerce.number().positive().optional().or(z.literal('')),
  sku: z.string().optional(),
  tags: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function NewProductPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [variants, setVariants] = useState([{ name: 'Default', sku: '', price: '', stock: '10', attributes: {} }]);

  const { data: cats } = useQuery({
    queryKey: ['categories'],
    queryFn: () => adminApi.categories().then((r) => r.data.data),
  });

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => productsApi.create(data),
    onSuccess: () => {
      toast({ title: 'Product created!', description: 'Pending admin approval.' });
      router.push('/seller/products');
    },
    onError: (err: any) => toast({ title: err?.response?.data?.error?.message || 'Failed', variant: 'destructive' }),
  });

  const onSubmit = (data: FormData) => {
    const tags = data.tags?.split(',').map((t) => t.trim()).filter(Boolean) || [];
    createMutation.mutate({
      ...data,
      tags,
      comparePrice: data.comparePrice || undefined,
    });
  };

  // All categories flattened
  const allCats: any[] = [];
  cats?.forEach((cat: any) => {
    allCats.push(cat);
    cat.children?.forEach((child: any) => allCats.push({ ...child, name: `  └ ${child.name}` }));
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/seller/products" className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-2xl font-semibold">New Product</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="font-semibold">Basic Information</h2>

          <div className="space-y-2">
            <Label>Product Name *</Label>
            <Input placeholder="e.g. Premium Wireless Headphones" {...register('name')} />
            {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Category *</Label>
            <Select {...register('categoryId')}>
              <option value="">Select category...</option>
              {allCats.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </Select>
            {errors.categoryId && <p className="text-destructive text-xs">{errors.categoryId.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Description *</Label>
            <Textarea rows={5} placeholder="Describe your product..." {...register('description')} />
            {errors.description && <p className="text-destructive text-xs">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Base Price ($) *</Label>
              <Input type="number" step="0.01" placeholder="0.00" {...register('basePrice')} />
              {errors.basePrice && <p className="text-destructive text-xs">{errors.basePrice.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Compare Price ($)</Label>
              <Input type="number" step="0.01" placeholder="0.00" {...register('comparePrice')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>SKU</Label>
              <Input placeholder="SKU-001" {...register('sku')} />
            </div>
            <div className="space-y-2">
              <Label>Tags (comma separated)</Label>
              <Input placeholder="wireless, audio, premium" {...register('tags')} />
            </div>
          </div>
        </div>

        <div className="bg-muted/40 border border-border rounded-xl p-5">
          <p className="text-sm text-muted-foreground">
            💡 After creating, go to the product edit page to add images and detailed variants.
          </p>
        </div>

        <div className="flex gap-3">
          <Button type="submit" disabled={isSubmitting || createMutation.isPending} className="flex-1">
            {(isSubmitting || createMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Product
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href="/seller/products">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}

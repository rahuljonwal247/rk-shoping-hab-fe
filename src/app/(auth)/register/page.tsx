'use client';
// src/app/(auth)/register/page.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const schema = z.object({
  firstName: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters').regex(/[A-Z]/, 'Needs uppercase').regex(/[0-9]/, 'Needs number'),
  role: z.enum(['CUSTOMER', 'SELLER']),
  shopName: z.string().optional(),
}).refine((d) => d.role !== 'SELLER' || (d.shopName && d.shopName.length >= 3), {
  message: 'Shop name must be at least 3 characters',
  path: ['shopName'],
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const { toast } = useToast();
  const [showPwd, setShowPwd] = useState(false);
  const [role, setRole] = useState<'CUSTOMER' | 'SELLER'>('CUSTOMER');

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'CUSTOMER' },
  });

  const selectRole = (r: 'CUSTOMER' | 'SELLER') => {
    setRole(r);
    setValue('role', r);
  };

  const onSubmit = async (data: FormData) => {
    try {
      const res = await authApi.register(data);
      const { user, accessToken } = res.data.data;
      if (accessToken && typeof window !== 'undefined') window.__accessToken = accessToken;
      setUser(user);
      toast({ title: 'Account created!', description: 'Please check your email to verify your account.' });
      if (user.role === 'SELLER') router.push('/seller/dashboard');
      else router.push('/');
    } catch (err: any) {
      toast({
        title: 'Registration failed',
        description: err?.response?.data?.error?.message || 'Something went wrong',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create an account</h1>
        <p className="text-muted-foreground text-sm mt-1">Join thousands of buyers and sellers</p>
      </div>

      {/* Role selector */}
      <div className="grid grid-cols-2 gap-3">
        {(['CUSTOMER', 'SELLER'] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => selectRole(r)}
            className={cn(
              'rounded-xl border-2 p-4 text-left transition-colors',
              role === r ? 'border-foreground bg-foreground/5' : 'border-border hover:border-foreground/40'
            )}
          >
            <div className="text-lg mb-1">{r === 'CUSTOMER' ? '🛍️' : '🏪'}</div>
            <div className="font-medium text-sm">{r === 'CUSTOMER' ? 'Customer' : 'Seller'}</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {r === 'CUSTOMER' ? 'Shop & discover products' : 'List & sell your products'}
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" placeholder="John" {...register('firstName')} />
            {errors.firstName && <p className="text-destructive text-xs">{errors.firstName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" placeholder="Doe" {...register('lastName')} />
            {errors.lastName && <p className="text-destructive text-xs">{errors.lastName.message}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
        </div>

        {role === 'SELLER' && (
          <div className="space-y-2">
            <Label htmlFor="shopName">Shop name</Label>
            <Input id="shopName" placeholder="My Awesome Shop" {...register('shopName')} />
            {errors.shopName && <p className="text-destructive text-xs">{errors.shopName.message}</p>}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPwd ? 'text' : 'password'}
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              {...register('password')}
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-destructive text-xs">{errors.password.message}</p>}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create account
        </Button>
      </form>

      <p className="text-sm text-center text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-foreground hover:underline">Sign in</Link>
      </p>
    </div>
  );
}

'use client';
// src/app/(auth)/forgot-password/page.tsx
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
import { authApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const emailSchema = z.object({ email: z.string().email() });
const resetSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  newPassword: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
});

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState<'email' | 'reset' | 'done'>('email');
  const [email, setEmail] = useState('');

  const emailForm = useForm<{ email: string }>({ resolver: zodResolver(emailSchema) });
  const resetForm = useForm<z.infer<typeof resetSchema>>({ resolver: zodResolver(resetSchema) });

  const onSendOtp = async (data: { email: string }) => {
    try {
      await authApi.forgotPassword(data.email);
      setEmail(data.email);
      resetForm.setValue('email', data.email);
      setStep('reset');
      toast({ title: 'OTP sent', description: 'Check your email for the 6-digit code.' });
    } catch {
      toast({ title: 'Failed to send OTP', variant: 'destructive' });
    }
  };

  const onReset = async (data: z.infer<typeof resetSchema>) => {
    try {
      await authApi.resetPassword(data);
      setStep('done');
    } catch (err: any) {
      toast({ title: 'Reset failed', description: err?.response?.data?.error?.message, variant: 'destructive' });
    }
  };

  if (step === 'done') {
    return (
      <div className="text-center space-y-4">
        <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
        <h2 className="text-xl font-semibold">Password reset!</h2>
        <p className="text-muted-foreground text-sm">Your password has been changed successfully.</p>
        <Button asChild className="w-full"><Link href="/login">Back to login</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/login" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4" /> Back to login
        </Link>
        <h1 className="text-2xl font-semibold">Reset password</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {step === 'email' ? 'Enter your email to receive an OTP' : `Enter the OTP sent to ${email}`}
        </p>
      </div>

      {step === 'email' ? (
        <form onSubmit={emailForm.handleSubmit(onSendOtp)} className="space-y-4">
          <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" placeholder="you@example.com" {...emailForm.register('email')} />
            {emailForm.formState.errors.email && <p className="text-destructive text-xs">{emailForm.formState.errors.email.message}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={emailForm.formState.isSubmitting}>
            {emailForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Send OTP
          </Button>
        </form>
      ) : (
        <form onSubmit={resetForm.handleSubmit(onReset)} className="space-y-4">
          <div className="space-y-2">
            <Label>6-digit OTP</Label>
            <Input placeholder="123456" maxLength={6} {...resetForm.register('otp')} />
            {resetForm.formState.errors.otp && <p className="text-destructive text-xs">{resetForm.formState.errors.otp.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>New password</Label>
            <Input type="password" placeholder="Min 8 chars, 1 uppercase, 1 number" {...resetForm.register('newPassword')} />
            {resetForm.formState.errors.newPassword && <p className="text-destructive text-xs">Min 8 chars, uppercase and number required</p>}
          </div>
          <Button type="submit" className="w-full" disabled={resetForm.formState.isSubmitting}>
            {resetForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Reset password
          </Button>
          <button type="button" onClick={() => setStep('email')} className="w-full text-sm text-muted-foreground hover:text-foreground">
            Resend OTP
          </button>
        </form>
      )}
    </div>
  );
}

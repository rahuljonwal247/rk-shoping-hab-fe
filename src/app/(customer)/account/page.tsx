'use client';
// src/app/(customer)/account/page.tsx
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { User, MapPin, Heart, Package, Bell, Lock } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { usersApi } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/card';
import { getInitials, formatDate } from '@/lib/utils';

const MENU = [
  { href: '/account', label: 'Profile', icon: User },
  { href: '/orders', label: 'My Orders', icon: Package },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/account/notifications', label: 'Notifications', icon: Bell },
  { href: '/account/security', label: 'Security', icon: Lock },
];

export default function AccountPage() {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => { if (!isAuthenticated) router.push('/login'); }, [isAuthenticated]);

  const { data: profile } = useQuery({
    queryKey: ['me'],
    queryFn: () => usersApi.me().then((r) => r.data.data),
    enabled: isAuthenticated,
  });

  if (!user) return null;

  return (
    <div className="container-page py-10 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold tracking-tight mb-8">My Account</h1>
      <div className="grid md:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div className="space-y-2">
          {/* Profile summary */}
          <div className="flex items-center gap-3 p-4 bg-card border border-border rounded-xl mb-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.avatar} />
              <AvatarFallback className="bg-foreground text-background font-semibold">{getInitials(user.firstName, user.lastName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
          {MENU.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </div>

        {/* Main */}
        <div className="md:col-span-2">
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="font-semibold mb-5">Profile Information</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              {[
                { label: 'First Name', value: user.firstName },
                { label: 'Last Name', value: user.lastName },
                { label: 'Email', value: user.email },
                { label: 'Phone', value: user.phone || '—' },
                { label: 'Member Since', value: formatDate(profile?.createdAt || new Date().toISOString()) },
                { label: 'Orders', value: profile?._count?.orders ?? 0 },
              ].map(({ label, value }) => (
                <div key={label} className="space-y-1">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="font-medium">{String(value)}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-6 border-t border-border">
              <Link href="/account/edit" className="text-sm font-medium hover:underline">Edit Profile →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

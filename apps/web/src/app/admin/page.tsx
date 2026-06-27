'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, formatPrice, formatDate } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

type Tab = 'overview' | 'users' | 'events';

export default function AdminPage() {
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');

  useEffect(() => {
    if (user === null && accessToken === null) {
      router.replace('/login');
    } else if (user && user.role !== 'ADMIN') {
      router.replace('/');
    }
  }, [user, accessToken, router]);

  if (!accessToken || !user || user.role !== 'ADMIN') return null;

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <h1 className="font-display text-4xl font-black text-mist-100">
        Admin
      </h1>
      <p className="mt-2 text-mist-300">Platform management & moderation.</p>

      {/* Tabs */}
      <div className="mt-8 flex gap-2 border-b border-ink-700">
        {(['overview', 'users', 'events'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm capitalize transition-colors ${
              tab === t
                ? 'border-b-2 border-amber-glow text-mist-100'
                : 'text-mist-500 hover:text-mist-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'overview' && <Overview token={accessToken} />}
        {tab === 'users' && <Users token={accessToken} />}
        {tab === 'events' && <Events token={accessToken} />}
      </div>
    </main>
  );
}

function Overview({ token }: { token: string }) {
  const { data } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.adminStats(token),
  });

  if (!data) return <Skeleton rows={1} />;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Stat label="Users" value={String(data.users)} />
      <Stat label="Events" value={String(data.events)} />
      <Stat label="Orders" value={String(data.orders)} />
      <Stat label="Revenue" value={formatPrice(data.revenueCents, 'USD')} />
    </div>
  );
}

function Users({ token }: { token: string }) {
  const { data } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.adminUsers(token),
  });

  if (!data) return <Skeleton rows={4} />;

  return (
    <div className="overflow-hidden rounded-xl border border-ink-700">
      <table className="w-full text-left text-sm">
        <thead className="bg-ink-800 text-mist-500">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Orders</th>
            <th className="px-4 py-3">Joined</th>
          </tr>
        </thead>
        <tbody>
          {data.map((u) => (
            <tr key={u.id} className="border-t border-ink-700">
              <td className="px-4 py-3 text-mist-100">{u.name}</td>
              <td className="px-4 py-3 text-mist-300">{u.email}</td>
              <td className="px-4 py-3">
                <RoleBadge role={u.role} />
              </td>
              <td className="px-4 py-3 text-mist-300">{u._count.orders}</td>
              <td className="px-4 py-3 text-mist-500">
                {formatDate(u.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Events({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['admin-events'],
    queryFn: () => api.adminEvents(token),
  });

  async function toggle(id: string) {
    await api.adminToggleEvent(token, id);
    queryClient.invalidateQueries({ queryKey: ['admin-events'] });
  }
  async function remove(id: string) {
    if (!confirm('Delete this event permanently?')) return;
    await api.adminDeleteEvent(token, id);
    queryClient.invalidateQueries({ queryKey: ['admin-events'] });
  }

  if (!data) return <Skeleton rows={4} />;

  return (
    <div className="space-y-3">
      {data.map((e) => (
        <div
          key={e.id}
          className="flex items-center justify-between rounded-xl border border-ink-700 bg-ink-800 p-4"
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-mist-100">{e.title}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  e.status === 'PUBLISHED'
                    ? 'bg-green-500/15 text-green-300'
                    : 'bg-mist-500/15 text-mist-300'
                }`}
              >
                {e.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-mist-500">
              {e.organizerName} · {e.categoryName} · {e.sold} sold
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => toggle(e.id)}
              className="rounded-lg border border-ink-600 px-3 py-1.5 text-sm text-mist-100 transition-colors hover:border-amber-glow hover:text-amber-glow"
            >
              {e.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
            </button>
            <button
              onClick={() => remove(e.id)}
              className="text-sm text-mist-500 transition-colors hover:text-red-400"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-ink-700 bg-ink-800 p-5">
      <p className="text-xs uppercase tracking-wide text-mist-500">{label}</p>
      <p className="mt-2 font-display text-3xl text-mist-100">{value}</p>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    ADMIN: 'bg-amber-glow/15 text-amber-soft',
    ORGANIZER: 'bg-blue-500/15 text-blue-300',
    USER: 'bg-mist-500/15 text-mist-300',
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs ${styles[role]}`}>
      {role}
    </span>
  );
}

function Skeleton({ rows }: { rows: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-ink-800" />
      ))}
    </div>
  );
}

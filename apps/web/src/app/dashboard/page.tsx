'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { api, formatPrice, formatDate, OrganizerEvent } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardPage() {
  const router = useRouter();
  const { user, accessToken, updateRole } = useAuth();

  useEffect(() => {
    if (user === null && accessToken === null) router.replace('/login');
  }, [user, accessToken, router]);

  const isOrganizer = user?.role === 'ORGANIZER' || user?.role === 'ADMIN';

  if (!accessToken) return null;

  // Not an organizer yet → show the onboarding card
  if (!isOrganizer) {
    return <BecomeOrganizer onDone={() => updateRole('ORGANIZER')} />;
  }

  return <DashboardContent token={accessToken} />;
}

function DashboardContent({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['organizer-events'],
    queryFn: () => api.getMyEvents(token),
  });

  async function handleDelete(id: string) {
    if (!confirm('Delete this event? This cannot be undone.')) return;
    await api.deleteEvent(token, id);
    queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl font-black text-mist-100">
            Dashboard
          </h1>
          <p className="mt-2 text-mist-300">Manage your events.</p>
        </div>
        <Link
          href="/dashboard/new"
          className="rounded-xl bg-amber-glow px-5 py-3 font-semibold text-ink-900 transition-opacity hover:opacity-90"
        >
          + Create event
        </Link>
      </div>

      {/* Stats */}
      {data && (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <StatCard label="Events" value={String(data.totals.events)} />
          <StatCard label="Tickets sold" value={String(data.totals.sold)} />
          <StatCard
            label="Revenue"
            value={formatPrice(data.totals.revenueCents, 'USD')}
          />
        </div>
      )}

      {/* Events list */}
      <div className="mt-10">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl bg-ink-800"
              />
            ))}
          </div>
        ) : data && data.events.length > 0 ? (
          <div className="space-y-3">
            {data.events.map((e) => (
              <EventRow key={e.id} event={e} onDelete={handleDelete} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-ink-600 py-16 text-center text-mist-300">
            No events yet. Create your first one!
          </div>
        )}
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-ink-700 bg-ink-800 p-5">
      <p className="text-xs uppercase tracking-wide text-mist-500">{label}</p>
      <p className="mt-2 font-display text-3xl text-mist-100">{value}</p>
    </div>
  );
}

function EventRow({
  event,
  onDelete,
}: {
  event: OrganizerEvent;
  onDelete: (id: string) => void;
}) {
  const pct =
    event.capacity > 0 ? Math.round((event.sold / event.capacity) * 100) : 0;
  return (
    <div className="flex items-center gap-4 rounded-xl border border-ink-700 bg-ink-800 p-4">
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <span className="font-medium text-mist-100">{event.title}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              event.status === 'PUBLISHED'
                ? 'bg-green-500/15 text-green-300'
                : 'bg-mist-500/15 text-mist-300'
            }`}
          >
            {event.status}
          </span>
        </div>
        <p className="mt-1 text-sm text-mist-500">
          {formatDate(event.startsAt)} · {event.venueName}
        </p>
        {/* Sales bar */}
        <div className="mt-2 flex items-center gap-3">
          <div className="h-1.5 w-40 overflow-hidden rounded-full bg-ink-600">
            <div
              className="h-full bg-amber-glow"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs text-mist-500">
            {event.sold}/{event.capacity} sold
          </span>
        </div>
      </div>

      <div className="text-right">
        <p className="font-display text-lg text-mist-100">
          {formatPrice(event.revenueCents, event.currency)}
        </p>
        <button
          onClick={() => onDelete(event.id)}
          className="mt-1 text-xs text-mist-500 transition-colors hover:text-red-400"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

// ── Onboarding for non-organizers ──
function BecomeOrganizer({ onDone }: { onDone: () => void }) {
  const { accessToken } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!accessToken) return;
    setError(null);
    setLoading(true);
    try {
      await api.becomeOrganizer(accessToken, { displayName, bio });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto mt-20 max-w-md px-6">
      <div className="rounded-2xl border border-ink-700 bg-ink-800 p-8">
        <h1 className="font-display text-3xl text-mist-100">
          Become an organizer
        </h1>
        <p className="mt-2 text-sm text-mist-300">
          Create and manage your own events on EventHub.
        </p>

        <div className="mt-8 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm text-mist-300">
              Organizer name
            </span>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Sunrise Productions"
              className="w-full rounded-lg bg-ink-900 px-4 py-3 text-mist-100 placeholder:text-mist-500 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm text-mist-300">
              Bio (optional)
            </span>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Tell people about yourself"
              className="w-full rounded-lg bg-ink-900 px-4 py-3 text-mist-100 placeholder:text-mist-500 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow"
            />
          </label>

          {error && (
            <div className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || displayName.length < 2}
            className="w-full rounded-xl bg-amber-glow py-3 font-semibold text-ink-900 transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Please wait…' : 'Become organizer'}
          </button>
        </div>
      </div>
    </main>
  );
}

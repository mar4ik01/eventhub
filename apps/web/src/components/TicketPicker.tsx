'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TicketType, formatPrice, api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

export function TicketPicker({ tickets }: { tickets: TicketType[] }) {
  const router = useRouter();
  const { user, accessToken } = useAuth();

  // Map of ticketTypeId -> quantity selected
  const [qty, setQty] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setCount = (id: string, n: number, max: number) => {
    const clamped = Math.max(0, Math.min(n, Math.min(max, 10)));
    setQty((prev) => ({ ...prev, [id]: clamped }));
  };

  const currency = tickets[0]?.currency ?? 'USD';
  const totalCents = tickets.reduce(
    (sum, t) => sum + (qty[t.id] ?? 0) * t.priceCents,
    0,
  );
  const totalCount = Object.values(qty).reduce((a, b) => a + b, 0);

  async function handleCheckout() {
    // Not logged in → send to login
    if (!user || !accessToken) {
      router.push('/login');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const items = Object.entries(qty)
        .filter(([, n]) => n > 0)
        .map(([ticketTypeId, quantity]) => ({ ticketTypeId, quantity }));
      await api.createOrder(accessToken, items);
      router.push('/my-tickets');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-ink-700 bg-ink-800 p-6">
      <h3 className="font-display text-xl text-mist-100">Tickets</h3>

      <div className="mt-5 space-y-4">
        {tickets.map((t) => {
          const soldOut = t.available <= 0;
          return (
            <div
              key={t.id}
              className="flex items-center justify-between gap-3 border-b border-ink-700 pb-4 last:border-0"
            >
              <div>
                <p className="font-medium text-mist-100">{t.name}</p>
                <p className="text-sm text-amber-glow">
                  {formatPrice(t.priceCents, t.currency)}
                </p>
                {soldOut ? (
                  <p className="text-xs text-mist-500">Sold out</p>
                ) : (
                  <p className="text-xs text-mist-500">
                    {t.available} left
                  </p>
                )}
              </div>

              {!soldOut && (
                <div className="flex items-center gap-3">
                  <Stepper
                    value={qty[t.id] ?? 0}
                    onDec={() =>
                      setCount(t.id, (qty[t.id] ?? 0) - 1, t.available)
                    }
                    onInc={() =>
                      setCount(t.id, (qty[t.id] ?? 0) + 1, t.available)
                    }
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Total + CTA */}
      <div className="mt-6 border-t border-ink-700 pt-5">
        <div className="flex items-center justify-between">
          <span className="text-mist-300">Total</span>
          <span className="font-display text-2xl text-mist-100">
            {formatPrice(totalCents, currency)}
          </span>
        </div>
        {error && (
          <div className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}
        <button
          onClick={handleCheckout}
          disabled={totalCount === 0 || loading}
          className="mt-4 w-full rounded-xl bg-amber-glow py-3 font-semibold text-ink-900 transition-opacity disabled:cursor-not-allowed disabled:opacity-40 hover:opacity-90"
        >
          {loading
            ? 'Processing…'
            : totalCount === 0
              ? 'Select tickets'
              : !user
                ? 'Sign in to book'
                : `Book · ${totalCount} ticket${totalCount > 1 ? 's' : ''}`}
        </button>
        <p className="mt-3 text-center text-xs text-mist-500">
          Free booking for now · payment comes with Stripe
        </p>
      </div>
    </div>
  );
}

function Stepper({
  value,
  onDec,
  onInc,
}: {
  value: number;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onDec}
        className="h-8 w-8 rounded-lg bg-ink-700 text-mist-100 transition-colors hover:bg-ink-600"
        aria-label="Decrease"
      >
        −
      </button>
      <span className="w-6 text-center text-mist-100">{value}</span>
      <button
        onClick={onInc}
        className="h-8 w-8 rounded-lg bg-ink-700 text-mist-100 transition-colors hover:bg-ink-600"
        aria-label="Increase"
      >
        +
      </button>
    </div>
  );
}

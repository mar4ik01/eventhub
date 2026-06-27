'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { api, formatPrice, formatDate, Order } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

export default function MyTicketsPage() {
  const router = useRouter();
  const { user, accessToken } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (user === null && accessToken === null) {
      router.replace('/login');
    }
  }, [user, accessToken, router]);

  const { data: orders, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.getMyOrders(accessToken!),
    enabled: !!accessToken,
  });

  if (!accessToken) return null;

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-12">
      <h1 className="font-display text-4xl font-black text-mist-100">
        My Tickets
      </h1>
      <p className="mt-2 text-mist-300">
        Your bookings and entry QR codes.
      </p>

      {isLoading ? (
        <div className="mt-10 space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl bg-ink-800"
            />
          ))}
        </div>
      ) : !orders || orders.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="mt-10 space-y-6">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </main>
  );
}

function OrderCard({ order }: { order: Order }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-700 bg-ink-800">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-ink-700 px-6 py-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-mist-500">
            Order · {formatDate(order.createdAt)}
          </p>
          <p className="mt-1 font-medium text-mist-100">
            {order.items.map((i) => i.eventTitle).join(', ')}
          </p>
        </div>
        <div className="text-right">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              order.status === 'PAID'
                ? 'bg-green-500/15 text-green-300'
                : 'bg-amber-glow/15 text-amber-soft'
            }`}
          >
            {order.status}
          </span>
          <p className="mt-2 font-display text-lg text-mist-100">
            {formatPrice(order.totalCents, order.currency)}
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="px-6 py-4">
        {order.items.map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between py-1 text-sm"
          >
            <span className="text-mist-300">
              {item.ticketTypeName} × {item.quantity}
            </span>
            <span className="text-mist-500">
              {formatDate(item.eventStartsAt)}
            </span>
          </div>
        ))}
      </div>

      {/* QR tickets */}
      <div className="flex flex-wrap gap-4 border-t border-ink-700 bg-ink-900/40 px-6 py-5">
        {order.tickets.map((ticket, i) => (
          <div
            key={ticket.id}
            className="flex flex-col items-center gap-2 rounded-xl bg-mist-100 p-3"
          >
            <QRCodeSVG value={ticket.qrCode} size={96} level="M" />
            <span className="text-[10px] font-medium text-ink-900">
              Ticket #{i + 1}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-16 rounded-2xl border border-dashed border-ink-600 py-20 text-center">
      <p className="text-mist-300">You don&apos;t have any tickets yet.</p>
      <Link
        href="/"
        className="mt-4 inline-block rounded-lg bg-amber-glow px-5 py-2.5 font-semibold text-ink-900 transition-opacity hover:opacity-90"
      >
        Browse events
      </Link>
    </div>
  );
}

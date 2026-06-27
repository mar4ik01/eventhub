'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { api, formatPrice, formatFullDate } from '@/lib/api';
import { TicketPicker } from '@/components/TicketPicker';

export default function EventPage() {
  const params = useParams();
  const slug = params.slug as string;

  const { data: event, isLoading, isError } = useQuery({
    queryKey: ['event', slug],
    queryFn: () => api.getEvent(slug),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="h-[420px] animate-pulse rounded-3xl bg-ink-800" />
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <h1 className="font-display text-3xl text-mist-100">Event not found</h1>
        <Link
          href="/"
          className="mt-6 inline-block text-amber-glow hover:underline"
        >
          ← Back to all events
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen pb-24">
      {/* Back link */}
      <div className="mx-auto max-w-6xl px-6 pt-8">
        <Link
          href="/"
          className="text-sm text-mist-300 transition-colors hover:text-amber-glow"
        >
          ← All events
        </Link>
      </div>

      {/* Hero cover */}
      <div className="mx-auto mt-6 max-w-6xl px-6">
        <div className="relative aspect-[21/9] overflow-hidden rounded-3xl">
          {event.coverUrl && (
            <Image
              src={event.coverUrl}
              alt={event.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/30 to-transparent" />
          <div className="absolute bottom-0 left-0 p-8 md:p-12">
            <span className="rounded-full bg-amber-glow/90 px-3 py-1 text-xs font-semibold text-ink-900">
              {event.categoryName}
            </span>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-black leading-tight text-mist-100 md:text-6xl">
              {event.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Body: two columns */}
      <div className="mx-auto mt-12 grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_360px]">
        {/* Left: details */}
        <div className="space-y-10">
          <section>
            <h2 className="font-display text-2xl text-mist-100">About</h2>
            <p className="mt-4 leading-relaxed text-mist-300">
              {event.description}
            </p>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <InfoBlock label="When" value={formatFullDate(event.startsAt)} />
            <InfoBlock
              label="Where"
              value={`${event.venue.name}, ${event.city}`}
              sub={event.venue.address}
            />
            <InfoBlock label="Organizer" value={event.organizer.displayName} />
            <InfoBlock
              label="Rating"
              value={
                event.reviewCount > 0
                  ? `★ ${event.averageRating} (${event.reviewCount})`
                  : 'No reviews yet'
              }
            />
          </section>

          {/* Map placeholder (Mapbox comes later) */}
          <section>
            <h2 className="font-display text-2xl text-mist-100">Location</h2>
            <div className="mt-4 flex h-64 items-center justify-center rounded-2xl border border-ink-700 bg-ink-800 text-mist-500">
              <div className="text-center">
                <p className="text-mist-300">{event.venue.name}</p>
                <p className="text-sm">{event.venue.address}</p>
                <p className="mt-2 text-xs">
                  {event.venue.latitude.toFixed(4)},{' '}
                  {event.venue.longitude.toFixed(4)}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right: sticky ticket picker */}
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <TicketPicker tickets={event.ticketTypes} />
        </aside>
      </div>
    </main>
  );
}

function InfoBlock({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-ink-700 bg-ink-800/50 p-5">
      <p className="text-xs uppercase tracking-wide text-mist-500">{label}</p>
      <p className="mt-2 font-medium text-mist-100">{value}</p>
      {sub && <p className="mt-1 text-sm text-mist-300">{sub}</p>}
    </div>
  );
}

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { EventSummary, formatPrice, formatDate } from '@/lib/api';

export function EventCard({
  event,
  index,
}: {
  event: EventSummary;
  index: number;
}) {
  return (
    <Link href={`/events/${event.slug}`} className="block">
    <article
      className="card-hover group relative overflow-hidden rounded-2xl bg-ink-800 opacity-0 animate-fade-up"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {/* Cover */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {event.coverUrl ? (
          <Image
            src={event.coverUrl}
            alt={event.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-ink-700" />
        )}
        {/* Gradient veil so text/labels stay legible */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-ink-900/10 to-transparent" />

        {/* Category tag */}
        <span className="absolute left-4 top-4 rounded-full bg-ink-900/80 px-3 py-1 text-xs font-medium tracking-wide text-amber-soft backdrop-blur">
          {event.categoryName}
        </span>
      </div>

      {/* Body */}
      <div className="space-y-3 p-5">
        <div className="flex items-center gap-2 text-xs text-mist-300">
          <span>{formatDate(event.startsAt)}</span>
          <span className="text-mist-500">·</span>
          <span>{event.city}</span>
        </div>

        <h3 className="font-display text-xl font-semibold leading-snug text-mist-100">
          {event.title}
        </h3>

        <div className="flex items-end justify-between pt-2">
          <div>
            <span className="text-xs text-mist-500">from</span>
            <p className="text-lg font-semibold text-amber-glow">
              {formatPrice(event.minPriceCents, event.currency)}
            </p>
          </div>
          <span className="rounded-lg border border-ink-600 px-4 py-2 text-sm text-mist-100 transition-colors group-hover:border-amber-glow group-hover:text-amber-glow">
            Details
          </span>
        </div>
      </div>
    </article>
    </Link>
  );
}

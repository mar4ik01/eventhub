'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, EventFilters } from '@/lib/api';
import { EventCard } from '@/components/EventCard';
import { CategoryFilter } from '@/components/CategoryFilter';

const SORTS: { value: NonNullable<EventFilters['sort']>; label: string }[] = [
  { value: 'date', label: 'By date' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'popular', label: 'Most popular' },
];

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<EventFilters['sort']>('date');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: api.getCategories,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['events', search, category, sort],
    queryFn: () =>
      api.getEvents({
        search: search || undefined,
        categorySlug: category || undefined,
        sort,
      }),
  });

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <header className="hero-glow relative border-b border-ink-700">
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <p className="mb-4 text-sm uppercase tracking-[0.2em] text-amber-glow">
            EventHub
          </p>
          <h1 className="max-w-3xl font-display text-5xl font-black leading-[1.05] text-mist-100 md:text-7xl">
            The night begins
            <br />
            where the <span className="text-amber-glow">ordinary</span> ends.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-mist-300">
            Concerts, conferences, shows and festivals across the country.
            Find your next experience.
          </p>

          <div className="mt-10 flex max-w-md items-center gap-3 rounded-xl bg-ink-800 p-2 ring-1 ring-ink-600 focus-within:ring-amber-glow">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full bg-transparent px-3 py-2 text-mist-100 placeholder:text-mist-500 focus:outline-none"
            />
          </div>
        </div>
      </header>

      {/* Catalog */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <CategoryFilter
            categories={categories ?? []}
            active={category}
            onChange={setCategory}
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as EventFilters['sort'])}
            className="rounded-lg bg-ink-800 px-4 py-2 text-sm text-mist-100 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <SkeletonGrid />
        ) : data && data.items.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((event, i) => (
              <EventCard key={event.id} event={event} index={i} />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center text-mist-300">
            Nothing found. Try adjusting your filters.
          </div>
        )}
      </section>
    </main>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="aspect-[4/3] animate-pulse rounded-2xl bg-ink-800"
        />
      ))}
    </div>
  );
}

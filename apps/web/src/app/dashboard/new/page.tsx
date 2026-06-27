'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

interface TicketRow {
  name: string;
  price: string;
  quantity: string;
}

export default function NewEventPage() {
  const router = useRouter();
  const { accessToken } = useAuth();

  const { data: formData } = useQuery({
    queryKey: ['event-form-data'],
    queryFn: () => api.getEventFormData(accessToken!),
    enabled: !!accessToken,
  });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [venueId, setVenueId] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('PUBLISHED');
  const [tickets, setTickets] = useState<TicketRow[]>([
    { name: 'General', price: '20', quantity: '100' },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateTicket(i: number, field: keyof TicketRow, value: string) {
    setTickets((prev) =>
      prev.map((t, idx) => (idx === i ? { ...t, [field]: value } : t)),
    );
  }
  function addTicket() {
    setTickets((prev) => [...prev, { name: '', price: '', quantity: '' }]);
  }
  function removeTicket(i: number) {
    setTickets((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit() {
    if (!accessToken) return;
    setError(null);

    // Validate required fields with friendly messages
    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters');
      return;
    }
    if (description.trim().length < 10) {
      setError('Description must be at least 10 characters');
      return;
    }
    if (!categoryId) {
      setError('Please select a category');
      return;
    }
    if (!venueId) {
      setError('Please select a venue');
      return;
    }
    if (!startsAt || !endsAt) {
      setError('Please set both start and end date & time');
      return;
    }
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      setError('Please enter valid dates (include the time too)');
      return;
    }
    if (end <= start) {
      setError('End time must be after the start time');
      return;
    }
    for (const t of tickets) {
      if (!t.name.trim() || !t.price || !t.quantity) {
        setError('Please fill in all ticket fields (name, price, quantity)');
        return;
      }
    }

    setLoading(true);
    try {
      await api.createEvent(accessToken, {
        title,
        description,
        coverUrl: coverUrl || undefined,
        categoryId,
        venueId,
        startsAt: start.toISOString(),
        endsAt: end.toISOString(),
        status,
        ticketTypes: tickets.map((t) => ({
          name: t.name,
          priceCents: Math.round(parseFloat(t.price) * 100),
          quantity: parseInt(t.quantity, 10),
        })),
      });
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create event');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-12">
      <Link
        href="/dashboard"
        className="text-sm text-mist-300 transition-colors hover:text-amber-glow"
      >
        ← Back to dashboard
      </Link>
      <h1 className="mt-4 font-display text-4xl font-black text-mist-100">
        Create event
      </h1>

      <div className="mt-8 space-y-5">
        <Input label="Title" value={title} onChange={setTitle} />
        <Textarea
          label="Description"
          value={description}
          onChange={setDescription}
        />
        <Input
          label="Cover image URL"
          value={coverUrl}
          onChange={setCoverUrl}
          placeholder="https://images.unsplash.com/..."
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label="Category"
            value={categoryId}
            onChange={setCategoryId}
            options={(formData?.categories ?? []).map((c) => ({
              value: c.id,
              label: c.name,
            }))}
          />
          <Select
            label="Venue"
            value={venueId}
            onChange={setVenueId}
            options={(formData?.venues ?? []).map((v) => ({
              value: v.id,
              label: `${v.name} (${v.city})`,
            }))}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Starts at"
            type="datetime-local"
            value={startsAt}
            onChange={setStartsAt}
          />
          <Input
            label="Ends at"
            type="datetime-local"
            value={endsAt}
            onChange={setEndsAt}
          />
        </div>

        <Select
          label="Status"
          value={status}
          onChange={(v) => setStatus(v as 'DRAFT' | 'PUBLISHED')}
          options={[
            { value: 'PUBLISHED', label: 'Published (visible)' },
            { value: 'DRAFT', label: 'Draft (hidden)' },
          ]}
        />

        {/* Ticket types */}
        <div>
          <p className="mb-2 text-sm text-mist-300">Ticket types</p>
          <div className="space-y-3">
            {tickets.map((t, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={t.name}
                  onChange={(e) => updateTicket(i, 'name', e.target.value)}
                  placeholder="Name"
                  className="flex-1 rounded-lg bg-ink-900 px-3 py-2 text-sm text-mist-100 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow"
                />
                <input
                  value={t.price}
                  onChange={(e) => updateTicket(i, 'price', e.target.value)}
                  placeholder="Price $"
                  className="w-24 rounded-lg bg-ink-900 px-3 py-2 text-sm text-mist-100 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow"
                />
                <input
                  value={t.quantity}
                  onChange={(e) =>
                    updateTicket(i, 'quantity', e.target.value)
                  }
                  placeholder="Qty"
                  className="w-20 rounded-lg bg-ink-900 px-3 py-2 text-sm text-mist-100 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow"
                />
                {tickets.length > 1 && (
                  <button
                    onClick={() => removeTicket(i)}
                    className="px-2 text-mist-500 hover:text-red-400"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={addTicket}
            className="mt-3 text-sm text-amber-glow hover:underline"
          >
            + Add ticket type
          </button>
        </div>

        {error && (
          <div className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full rounded-xl bg-amber-glow py-3 font-semibold text-ink-900 transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Creating…' : 'Create event'}
        </button>
      </div>
    </main>
  );
}

function Input({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-mist-300">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg bg-ink-900 px-4 py-3 text-mist-100 placeholder:text-mist-500 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow [color-scheme:dark]"
      />
    </label>
  );
}

function Textarea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-mist-300">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        className="w-full rounded-lg bg-ink-900 px-4 py-3 text-mist-100 placeholder:text-mist-500 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow"
      />
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-mist-300">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg bg-ink-900 px-4 py-3 text-mist-100 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow"
      >
        <option value="">Select…</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

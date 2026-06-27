// Lightweight client-side types (mirror of backend responses)

export interface EventSummary {
  id: string;
  title: string;
  slug: string;
  coverUrl: string | null;
  startsAt: string;
  city: string;
  categoryName: string;
  minPriceCents: number;
  currency: string;
}

export interface TicketType {
  id: string;
  name: string;
  priceCents: number;
  currency: string;
  available: number;
}

export interface EventDetail {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverUrl: string | null;
  gallery: string[];
  startsAt: string;
  endsAt: string;
  city: string;
  categoryName: string;
  organizer: { id: string; displayName: string; logoUrl: string | null };
  venue: {
    id: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  ticketTypes: TicketType[];
  averageRating: number;
  reviewCount: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  _count: { events: number };
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface EventFilters {
  search?: string;
  categorySlug?: string;
  sort?: 'date' | 'price_asc' | 'price_desc' | 'popular';
  page?: number;
}

// Build a query string from filters, skipping empty values
function toQuery(filters: EventFilters): string {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.categorySlug) params.set('categorySlug', filters.categorySlug);
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.page) params.set('page', String(filters.page));
  const s = params.toString();
  return s ? `?${s}` : '';
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

// POST helper that surfaces the backend's error message when present
async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const data = await res.json();
      if (data?.message) {
        message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
      }
    } catch {
      /* ignore parse errors */
    }
    throw new Error(message);
  }
  return res.json();
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role: 'USER' | 'ORGANIZER' | 'ADMIN';
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface OrderItemDto {
  eventTitle: string;
  eventSlug: string;
  eventStartsAt: string;
  ticketTypeName: string;
  quantity: number;
  unitPriceCents: number;
}

export interface TicketDto {
  id: string;
  qrCode: string;
  checkedIn: boolean;
}

export interface Order {
  id: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  totalCents: number;
  currency: string;
  createdAt: string;
  items: OrderItemDto[];
  tickets: TicketDto[];
}

export interface OrganizerEvent {
  id: string;
  title: string;
  slug: string;
  coverUrl: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';
  startsAt: string;
  categoryName: string;
  venueName: string;
  sold: number;
  capacity: number;
  revenueCents: number;
  currency: string;
}

export interface OrganizerDashboard {
  events: OrganizerEvent[];
  totals: { events: number; sold: number; revenueCents: number };
}

export interface EventFormData {
  categories: { id: string; name: string }[];
  venues: { id: string; name: string; city: string }[];
}

export interface UpsertEventInput {
  title: string;
  description: string;
  coverUrl?: string;
  categoryId: string;
  venueId: string;
  startsAt: string;
  endsAt: string;
  status: 'DRAFT' | 'PUBLISHED';
  ticketTypes: { name: string; priceCents: number; quantity: number }[];
}

export interface AdminStats {
  users: number;
  events: number;
  orders: number;
  revenueCents: number;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ORGANIZER' | 'ADMIN';
  createdAt: string;
  _count: { orders: number };
}

export interface AdminEvent {
  id: string;
  title: string;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';
  categoryName: string;
  organizerName: string;
  startsAt: string;
  sold: number;
}

// Authed request helper — attaches the Bearer token
async function authedJson<T>(
  url: string,
  token: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const data = await res.json();
      if (data?.message) {
        message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
      }
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  return res.json();
}

export const api = {
  getEvents: (filters: EventFilters = {}) =>
    getJson<Paginated<EventSummary>>(`/api/events${toQuery(filters)}`),
  getEvent: (slug: string) => getJson<EventDetail>(`/api/events/${slug}`),
  getCategories: () => getJson<Category[]>('/api/categories'),

  // ── Auth ──
  register: (body: { email: string; password: string; name: string }) =>
    postJson<AuthResponse>('/api/auth/register', body),
  login: (body: { email: string; password: string }) =>
    postJson<AuthResponse>('/api/auth/login', body),

  // ── Orders (require auth token) ──
  createOrder: (
    token: string,
    items: { ticketTypeId: string; quantity: number }[],
  ) =>
    authedJson<Order>('/api/orders', token, {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),
  getMyOrders: (token: string) =>
    authedJson<Order[]>('/api/orders/mine', token),

  // ── Organizer (require auth token) ──
  becomeOrganizer: (token: string, body: { displayName: string; bio?: string }) =>
    authedJson<unknown>('/api/organizer/become', token, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  getMyEvents: (token: string) =>
    authedJson<OrganizerDashboard>('/api/organizer/events', token),
  getEventFormData: (token: string) =>
    authedJson<EventFormData>('/api/organizer/form-data', token),
  createEvent: (token: string, body: UpsertEventInput) =>
    authedJson<unknown>('/api/organizer/events', token, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  deleteEvent: (token: string, id: string) =>
    authedJson<unknown>(`/api/organizer/events/${id}`, token, {
      method: 'DELETE',
    }),

  // ── Admin (require ADMIN token) ──
  adminStats: (token: string) =>
    authedJson<AdminStats>('/api/admin/stats', token),
  adminUsers: (token: string) =>
    authedJson<AdminUser[]>('/api/admin/users', token),
  adminEvents: (token: string) =>
    authedJson<AdminEvent[]>('/api/admin/events', token),
  adminToggleEvent: (token: string, id: string) =>
    authedJson<{ id: string; status: string }>(
      `/api/admin/events/${id}/toggle`,
      token,
      { method: 'PATCH' },
    ),
  adminDeleteEvent: (token: string, id: string) =>
    authedJson<unknown>(`/api/admin/events/${id}`, token, {
      method: 'DELETE',
    }),
};

// Format price (cents → "$1,200")
export function formatPrice(cents: number, currency = 'USD'): string {
  const value = cents / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

// Short date ("Jul 10, 18:00")
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Full date ("Friday, July 10, 2026 · 18:00")
export function formatFullDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// @eventhub/types — shared contracts between web & api.
// Import these on both sides so the frontend and backend never drift.

export type Role = "USER" | "ORGANIZER" | "ADMIN";
export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
export type SeatStatus = "AVAILABLE" | "RESERVED" | "SOLD";
export type OrderStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  user: PublicUser;
}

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

export interface EventDetail extends EventSummary {
  description: string;
  gallery: string[];
  endsAt: string;
  organizer: { id: string; displayName: string; logoUrl: string | null };
  venue: { id: string; name: string; address: string; latitude: number; longitude: number };
  ticketTypes: TicketTypeDto[];
  averageRating: number;
  reviewCount: number;
}

export interface TicketTypeDto {
  id: string;
  name: string;
  priceCents: number;
  currency: string;
  available: number;
}

export interface SeatDto {
  id: string;
  section: string;
  row: string;
  number: string;
  status: SeatStatus;
  ticketTypeId: string;
}

// WebSocket events for real-time seat availability
export interface SeatUpdatePayload {
  eventId: string;
  seatId: string;
  status: SeatStatus;
}

export interface CatalogQuery {
  search?: string;
  categorySlug?: string;
  city?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  sort?: "date" | "price_asc" | "price_desc" | "popular";
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { EventQueryDto } from './dto/event-query.dto';

const PAGE_SIZE = 9;

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: EventQueryDto) {
    const page = query.page ?? 1;

    // Build the WHERE clause from filters. Only PUBLISHED events are public.
    const where: Prisma.EventWhereInput = {
      status: 'PUBLISHED',
    };

    if (query.search) {
      where.title = { contains: query.search, mode: 'insensitive' };
    }
    if (query.categorySlug) {
      where.category = { slug: query.categorySlug };
    }
    if (query.city) {
      where.venue = { city: { equals: query.city, mode: 'insensitive' } };
    }

    // Sorting
    let orderBy: Prisma.EventOrderByWithRelationInput = { startsAt: 'asc' };
    if (query.sort === 'popular') orderBy = { favorites: { _count: 'desc' } };
    // price sorting handled after fetch (min ticket price isn't a column)

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.event.findMany({
        where,
        orderBy,
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        include: {
          category: true,
          venue: true,
          ticketTypes: { select: { priceCents: true, currency: true } },
        },
      }),
      this.prisma.event.count({ where }),
    ]);

    let items = rows.map((e) => this.toSummary(e));

    // Apply price sorting in-memory (min price across ticket types)
    if (query.sort === 'price_asc') {
      items = items.sort((a, b) => a.minPriceCents - b.minPriceCents);
    } else if (query.sort === 'price_desc') {
      items = items.sort((a, b) => b.minPriceCents - a.minPriceCents);
    }

    return {
      items,
      total,
      page,
      pageSize: PAGE_SIZE,
    };
  }

  async findBySlug(slug: string) {
    const event = await this.prisma.event.findUnique({
      where: { slug },
      include: {
        category: true,
        venue: true,
        organizer: true,
        ticketTypes: true,
        reviews: {
          where: { status: 'APPROVED' },
          include: { user: { select: { name: true, avatarUrl: true } } },
        },
      },
    });

    if (!event || event.status !== 'PUBLISHED') {
      throw new NotFoundException('Event not found');
    }

    const ratings = event.reviews.map((r) => r.rating);
    const averageRating =
      ratings.length > 0
        ? ratings.reduce((a, b) => a + b, 0) / ratings.length
        : 0;

    return {
      id: event.id,
      title: event.title,
      slug: event.slug,
      description: event.description,
      coverUrl: event.coverUrl,
      gallery: event.gallery,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      city: event.venue.city,
      categoryName: event.category.name,
      organizer: {
        id: event.organizer.id,
        displayName: event.organizer.displayName,
        logoUrl: event.organizer.logoUrl,
      },
      venue: {
        id: event.venue.id,
        name: event.venue.name,
        address: event.venue.address,
        latitude: event.venue.latitude,
        longitude: event.venue.longitude,
      },
      ticketTypes: event.ticketTypes.map((t) => ({
        id: t.id,
        name: t.name,
        priceCents: t.priceCents,
        currency: t.currency,
        available: t.quantity - t.sold,
      })),
      averageRating: Math.round(averageRating * 10) / 10,
      reviewCount: ratings.length,
    };
  }

  // Map a DB row to a lightweight summary for the catalog grid
  private toSummary(e: any) {
    const prices = e.ticketTypes.map((t: any) => t.priceCents);
    const minPriceCents = prices.length ? Math.min(...prices) : 0;
    return {
      id: e.id,
      title: e.title,
      slug: e.slug,
      coverUrl: e.coverUrl,
      startsAt: e.startsAt,
      city: e.venue.city,
      categoryName: e.category.name,
      minPriceCents,
      currency: e.ticketTypes[0]?.currency ?? 'UAH',
    };
  }
}

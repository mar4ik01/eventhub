import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BecomeOrganizerDto } from './dto/become-organizer.dto';
import { UpsertEventDto } from './dto/upsert-event.dto';

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '') +
    '-' +
    Math.random().toString(36).slice(2, 7)
  );
}

@Injectable()
export class OrganizerService {
  constructor(private prisma: PrismaService) {}

  /** Promote the current user to ORGANIZER and create their profile. */
  async become(userId: string, dto: BecomeOrganizerDto) {
    const existing = await this.prisma.organizer.findUnique({
      where: { userId },
    });
    if (existing) {
      throw new ConflictException('You are already an organizer');
    }

    const [, organizer] = await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { role: 'ORGANIZER' },
      }),
      this.prisma.organizer.create({
        data: {
          userId,
          displayName: dto.displayName,
          bio: dto.bio,
        },
      }),
    ]);

    return organizer;
  }

  /** Resolve the organizer row for a user, or throw. */
  private async requireOrganizer(userId: string) {
    const organizer = await this.prisma.organizer.findUnique({
      where: { userId },
    });
    if (!organizer) {
      throw new ForbiddenException('You are not an organizer');
    }
    return organizer;
  }

  /** Organizer dashboard: their events + aggregate stats. */
  async myEvents(userId: string) {
    const organizer = await this.requireOrganizer(userId);

    const events = await this.prisma.event.findMany({
      where: { organizerId: organizer.id },
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        venue: true,
        ticketTypes: true,
        _count: { select: { orderItems: true } },
      },
    });

    const list = events.map((e) => {
      const sold = e.ticketTypes.reduce((s, t) => s + t.sold, 0);
      const capacity = e.ticketTypes.reduce((s, t) => s + t.quantity, 0);
      const revenueCents = e.ticketTypes.reduce(
        (s, t) => s + t.sold * t.priceCents,
        0,
      );
      return {
        id: e.id,
        title: e.title,
        slug: e.slug,
        coverUrl: e.coverUrl,
        status: e.status,
        startsAt: e.startsAt,
        categoryName: e.category.name,
        venueName: e.venue.name,
        sold,
        capacity,
        revenueCents,
        currency: e.ticketTypes[0]?.currency ?? 'USD',
      };
    });

    const totals = list.reduce(
      (acc, e) => ({
        events: acc.events + 1,
        sold: acc.sold + e.sold,
        revenueCents: acc.revenueCents + e.revenueCents,
      }),
      { events: 0, sold: 0, revenueCents: 0 },
    );

    return { events: list, totals };
  }

  /** Data needed by the create/edit form (categories + venues). */
  async formData() {
    const [categories, venues] = await Promise.all([
      this.prisma.category.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.venue.findMany({ orderBy: { name: 'asc' } }),
    ]);
    return { categories, venues };
  }

  async createEvent(userId: string, dto: UpsertEventDto) {
    const organizer = await this.requireOrganizer(userId);

    return this.prisma.event.create({
      data: {
        title: dto.title,
        slug: slugify(dto.title),
        description: dto.description,
        coverUrl: dto.coverUrl,
        status: dto.status,
        startsAt: new Date(dto.startsAt),
        endsAt: new Date(dto.endsAt),
        organizerId: organizer.id,
        categoryId: dto.categoryId,
        venueId: dto.venueId,
        ticketTypes: {
          create: dto.ticketTypes.map((t) => ({
            name: t.name,
            priceCents: t.priceCents,
            quantity: t.quantity,
            currency: 'USD',
          })),
        },
      },
    });
  }

  async updateEvent(userId: string, eventId: string, dto: UpsertEventDto) {
    const organizer = await this.requireOrganizer(userId);
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event || event.organizerId !== organizer.id) {
      throw new NotFoundException('Event not found');
    }

    // Replace ticket types wholesale for simplicity (delete + recreate).
    // Note: in production you'd avoid deleting types that already have sales.
    await this.prisma.$transaction([
      this.prisma.ticketType.deleteMany({ where: { eventId } }),
      this.prisma.event.update({
        where: { id: eventId },
        data: {
          title: dto.title,
          description: dto.description,
          coverUrl: dto.coverUrl,
          status: dto.status,
          startsAt: new Date(dto.startsAt),
          endsAt: new Date(dto.endsAt),
          categoryId: dto.categoryId,
          venueId: dto.venueId,
          ticketTypes: {
            create: dto.ticketTypes.map((t) => ({
              name: t.name,
              priceCents: t.priceCents,
              quantity: t.quantity,
              currency: 'USD',
            })),
          },
        },
      }),
    ]);

    return { success: true };
  }

  async deleteEvent(userId: string, eventId: string) {
    const organizer = await this.requireOrganizer(userId);
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event || event.organizerId !== organizer.id) {
      throw new NotFoundException('Event not found');
    }
    await this.prisma.event.delete({ where: { id: eventId } });
    return { success: true };
  }
}

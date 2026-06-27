import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  /** Platform-wide stats for the admin dashboard. */
  async stats() {
    const [users, events, orders, paidOrders] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.event.count(),
      this.prisma.order.count(),
      this.prisma.order.findMany({
        where: { status: 'PAID' },
        select: { totalCents: true },
      }),
    ]);

    const revenueCents = paidOrders.reduce((s, o) => s + o.totalCents, 0);

    return {
      users,
      events,
      orders,
      revenueCents,
    };
  }

  /** All users (newest first). */
  async users() {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    });
    return users;
  }

  /** All events with organizer + sales info, for moderation. */
  async events() {
    const events = await this.prisma.event.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        organizer: true,
        category: true,
        ticketTypes: true,
      },
    });

    return events.map((e) => ({
      id: e.id,
      title: e.title,
      slug: e.slug,
      status: e.status,
      categoryName: e.category.name,
      organizerName: e.organizer.displayName,
      startsAt: e.startsAt,
      sold: e.ticketTypes.reduce((s, t) => s + t.sold, 0),
    }));
  }

  /** Toggle an event between PUBLISHED and DRAFT (moderation). */
  async toggleEvent(eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event) throw new NotFoundException('Event not found');

    const next = event.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    await this.prisma.event.update({
      where: { id: eventId },
      data: { status: next },
    });
    return { id: eventId, status: next };
  }

  /** Hard-delete an event (admin override). */
  async deleteEvent(eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!event) throw new NotFoundException('Event not found');
    await this.prisma.event.delete({ where: { id: eventId } });
    return { success: true };
  }
}

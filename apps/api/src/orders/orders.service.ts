import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create an order and issue tickets.
   * For now this completes immediately (status PAID) without real payment —
   * when Stripe is added, the order will start as PENDING and only flip to
   * PAID after the webhook confirms payment. The ticket-issuing logic here
   * stays the same.
   */
  async create(userId: string, dto: CreateOrderDto) {
    // Load all requested ticket types in one query
    const ticketTypeIds = dto.items.map((i) => i.ticketTypeId);
    const ticketTypes = await this.prisma.ticketType.findMany({
      where: { id: { in: ticketTypeIds } },
      include: { event: true },
    });

    if (ticketTypes.length !== ticketTypeIds.length) {
      throw new BadRequestException('Some ticket types do not exist');
    }

    // Validate availability and compute total
    let totalCents = 0;
    const currency = ticketTypes[0].currency;
    for (const item of dto.items) {
      const tt = ticketTypes.find((t) => t.id === item.ticketTypeId)!;
      const available = tt.quantity - tt.sold;
      if (item.quantity > available) {
        throw new BadRequestException(
          `Not enough tickets for "${tt.name}" (${available} left)`,
        );
      }
      totalCents += tt.priceCents * item.quantity;
    }

    // Run everything in a transaction so we never half-create an order
    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId,
          status: 'PAID', // immediate for now (no payment yet)
          totalCents,
          currency,
          items: {
            create: dto.items.map((item) => {
              const tt = ticketTypes.find(
                (t) => t.id === item.ticketTypeId,
              )!;
              return {
                eventId: tt.eventId,
                ticketTypeId: tt.id,
                quantity: item.quantity,
                unitPriceCents: tt.priceCents,
              };
            }),
          },
        },
      });

      // Issue one ticket (with a unique QR token) per seat purchased
      for (const item of dto.items) {
        for (let n = 0; n < item.quantity; n++) {
          await tx.ticket.create({
            data: {
              orderId: created.id,
              qrCode: `EVT-${randomUUID()}`,
            },
          });
        }
        // Decrement remaining stock
        await tx.ticketType.update({
          where: { id: item.ticketTypeId },
          data: { sold: { increment: item.quantity } },
        });
      }

      return created;
    });

    return this.findOne(userId, order.id);
  }

  /** All orders for a user, newest first, with event + ticket info. */
  async findMine(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { event: true, ticketType: true } },
        tickets: true,
      },
    });
    return orders.map((o) => this.toDto(o));
  }

  async findOne(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: {
        items: { include: { event: true, ticketType: true } },
        tickets: true,
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return this.toDto(order);
  }

  private toDto(o: any) {
    return {
      id: o.id,
      status: o.status,
      totalCents: o.totalCents,
      currency: o.currency,
      createdAt: o.createdAt,
      items: o.items.map((it: any) => ({
        eventTitle: it.event.title,
        eventSlug: it.event.slug,
        eventStartsAt: it.event.startsAt,
        ticketTypeName: it.ticketType.name,
        quantity: it.quantity,
        unitPriceCents: it.unitPriceCents,
      })),
      tickets: o.tickets.map((t: any) => ({
        id: t.id,
        qrCode: t.qrCode,
        checkedIn: t.checkedIn,
      })),
    };
  }
}

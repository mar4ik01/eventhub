import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CurrentUser,
  AuthUser,
} from '../auth/decorators/current-user.decorator';

@Controller('orders')
@UseGuards(JwtAuthGuard) // every route here requires a logged-in user
export class OrdersController {
  constructor(private orders: OrdersService) {}

  // POST /api/orders — create an order (issue tickets)
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateOrderDto) {
    return this.orders.create(user.id, dto);
  }

  // GET /api/orders/mine — current user's orders + tickets
  @Get('mine')
  findMine(@CurrentUser() user: AuthUser) {
    return this.orders.findMine(user.id);
  }
}

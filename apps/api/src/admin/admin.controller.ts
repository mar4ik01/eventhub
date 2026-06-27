import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard) // must be logged in AND have the role
@Roles('ADMIN') // every route here requires ADMIN
export class AdminController {
  constructor(private admin: AdminService) {}

  @Get('stats')
  stats() {
    return this.admin.stats();
  }

  @Get('users')
  users() {
    return this.admin.users();
  }

  @Get('events')
  events() {
    return this.admin.events();
  }

  // PATCH /api/admin/events/:id/toggle — publish/unpublish
  @Patch('events/:id/toggle')
  toggle(@Param('id') id: string) {
    return this.admin.toggleEvent(id);
  }

  @Delete('events/:id')
  remove(@Param('id') id: string) {
    return this.admin.deleteEvent(id);
  }
}

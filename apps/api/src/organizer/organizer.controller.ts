import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { OrganizerService } from './organizer.service';
import { BecomeOrganizerDto } from './dto/become-organizer.dto';
import { UpsertEventDto } from './dto/upsert-event.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CurrentUser,
  AuthUser,
} from '../auth/decorators/current-user.decorator';

@Controller('organizer')
@UseGuards(JwtAuthGuard) // all routes require login
export class OrganizerController {
  constructor(private organizer: OrganizerService) {}

  // POST /api/organizer/become — promote current user to organizer
  @Post('become')
  become(@CurrentUser() user: AuthUser, @Body() dto: BecomeOrganizerDto) {
    return this.organizer.become(user.id, dto);
  }

  // GET /api/organizer/events — my events + stats
  @Get('events')
  myEvents(@CurrentUser() user: AuthUser) {
    return this.organizer.myEvents(user.id);
  }

  // GET /api/organizer/form-data — categories + venues for the form
  @Get('form-data')
  formData() {
    return this.organizer.formData();
  }

  // POST /api/organizer/events — create event
  @Post('events')
  createEvent(@CurrentUser() user: AuthUser, @Body() dto: UpsertEventDto) {
    return this.organizer.createEvent(user.id, dto);
  }

  // PUT /api/organizer/events/:id — update event
  @Put('events/:id')
  updateEvent(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpsertEventDto,
  ) {
    return this.organizer.updateEvent(user.id, id, dto);
  }

  // DELETE /api/organizer/events/:id — delete event
  @Delete('events/:id')
  deleteEvent(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.organizer.deleteEvent(user.id, id);
  }
}

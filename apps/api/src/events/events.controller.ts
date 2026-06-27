import { Controller, Get, Param, Query } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventQueryDto } from './dto/event-query.dto';

@Controller('events')
export class EventsController {
  constructor(private events: EventsService) {}

  // GET /api/events?search=&categorySlug=&city=&page=&sort=
  @Get()
  findAll(@Query() query: EventQueryDto) {
    return this.events.findAll(query);
  }

  // GET /api/events/:slug
  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.events.findBySlug(slug);
  }
}

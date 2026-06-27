import { Controller, Get } from '@nestjs/common';
import { CategoriesService } from './categories.service';

@Controller('categories')
export class CategoriesController {
  constructor(private categories: CategoriesService) {}

  // GET /api/categories
  @Get()
  findAll() {
    return this.categories.findAll();
  }
}

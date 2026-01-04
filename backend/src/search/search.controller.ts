import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private searchService: SearchService) {}

  @Get()
  async search(
    @Query('q') query: string,
    @Query('limit') limit?: string,
  ) {
    if (!query) {
      return { results: [], message: 'クエリを入力してください' };
    }

    const results = await this.searchService.search(
      query,
      limit ? parseInt(limit, 10) : 10,
    );

    return {
      query,
      results,
      count: results.length,
    };
  }
}

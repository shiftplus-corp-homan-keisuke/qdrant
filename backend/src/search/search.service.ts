import { Injectable } from '@nestjs/common';
import { QdrantService, SearchResult } from '../qdrant/qdrant.service';
import { EmbeddingService } from '../embedding/embedding.service';

@Injectable()
export class SearchService {
  constructor(
    private qdrantService: QdrantService,
    private embeddingService: EmbeddingService,
  ) {}

  async search(query: string, limit: number = 10): Promise<SearchResult[]> {
    // クエリをベクトル化
    const queryVector = await this.embeddingService.generateEmbedding(query);

    // Qdrantで類似検索
    const results = await this.qdrantService.search(queryVector, limit);

    return results;
  }
}

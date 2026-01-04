import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';

export interface DocumentPayload {
  id: string;
  title: string;
  content: string;
  category?: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface SearchResult {
  id: string;
  score: number;
  payload: DocumentPayload;
}

export interface DocumentVectorPoint {
  id: string;
  vector: number[];
  payload: DocumentPayload;
}

@Injectable()
export class QdrantService implements OnModuleInit {
  private client: QdrantClient;
  private collectionName: string;
  private readonly logger = new Logger(QdrantService.name);
  private readonly vectorSize = 768; // Gemini text-embedding-004

  constructor(private configService: ConfigService) {
    const host = this.configService.get<string>('QDRANT_HOST', 'localhost');
    const port = this.configService.get<number>('QDRANT_PORT', 6333);
    this.collectionName = this.configService.get<string>(
      'QDRANT_COLLECTION',
      'faq_documents',
    );

    this.client = new QdrantClient({
      host,
      port,
    });
  }

  async onModuleInit() {
    await this.ensureCollectionExists();
  }

  private async ensureCollectionExists(): Promise<void> {
    try {
      const collections = await this.client.getCollections();
      const exists = collections.collections.some(
        (c) => c.name === this.collectionName,
      );

      if (!exists) {
        await this.createCollection();
      } else {
        // コレクションが存在する場合、設定を確認
        const collectionInfo = await this.client.getCollection(
          this.collectionName,
        );
        const vectorConfig = collectionInfo.config.params.vectors as any;
        const currentSize = vectorConfig?.size || vectorConfig; // qdrant-jsのバージョンによっては構造が違う可能性があるため

        if (currentSize !== this.vectorSize) {
          this.logger.warn(
            `Collection vector size mismatch (current: ${currentSize}, expected: ${this.vectorSize}). Recreating collection...`,
          );
          await this.client.deleteCollection(this.collectionName);
          await this.createCollection();
        } else {
          this.logger.log(`Collection "${this.collectionName}" already exists`);
        }
      }
    } catch (error) {
      this.logger.warn(
        `Could not connect to Qdrant: ${error.message}. Will retry on first request.`,
      );
    }
  }

  private async createCollection(): Promise<void> {
    await this.client.createCollection(this.collectionName, {
      vectors: {
        size: this.vectorSize,
        distance: 'Cosine',
      },
    });
    this.logger.log(`Collection "${this.collectionName}" created`);
  }

  async upsertDocument(
    id: string,
    vector: number[],
    payload: DocumentPayload,
  ): Promise<void> {
    await this.upsertDocuments([{ id, vector, payload }]);
  }

  async upsertDocuments(points: DocumentVectorPoint[]): Promise<void> {
    await this.client.upsert(this.collectionName, {
      wait: true,
      points,
    });
  }

  async search(
    vector: number[],
    limit: number = 10,
  ): Promise<SearchResult[]> {
    const results = await this.client.search(this.collectionName, {
      vector,
      limit,
      with_payload: true,
    });

    return results.map((result) => ({
      id: String(result.id),
      score: result.score,
      payload: result.payload as unknown as DocumentPayload,
    }));
  }

  async getAllDocuments(): Promise<DocumentPayload[]> {
    const result = await this.client.scroll(this.collectionName, {
      with_payload: true,
      limit: 100,
    });

    return result.points.map((point) => point.payload as unknown as DocumentPayload);
  }

  async deleteDocument(id: string): Promise<void> {
    await this.client.delete(this.collectionName, {
      wait: true,
      points: [id],
    });
  }

  async deleteDocumentsByFilter(key: string, value: any): Promise<void> {
    await this.client.delete(this.collectionName, {
      wait: true,
      filter: {
        must: [
          {
            key,
            match: {
              value,
            },
          },
        ],
      },
    });
  }

  async getCollectionInfo() {
    try {
      return await this.client.getCollection(this.collectionName);
    } catch (error) {
      return { error: error.message };
    }
  }
}

import { Injectable } from '@nestjs/common';
import { QdrantService, DocumentPayload } from '../qdrant/qdrant.service';
import { EmbeddingService } from '../embedding/embedding.service';
import { CreateDocumentDto } from './dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class DocumentsService {
  constructor(
    private qdrantService: QdrantService,
    private embeddingService: EmbeddingService,
  ) {}

  async createDocument(dto: CreateDocumentDto): Promise<DocumentPayload> {
    const id = uuidv4();
    const payload: DocumentPayload = {
      id,
      title: dto.title,
      content: dto.content,
      category: dto.category,
      createdAt: new Date().toISOString(),
    };

    // タイトルとコンテンツを結合してベクトル化
    const textToEmbed = `${dto.title}\n\n${dto.content}`;
    const vector = await this.embeddingService.generateEmbedding(textToEmbed);

    // Qdrantに保存
    await this.qdrantService.upsertDocument(id, vector, payload);

    return payload;
  }

  async getAllDocuments(): Promise<DocumentPayload[]> {
    return this.qdrantService.getAllDocuments();
  }

  async deleteDocument(id: string): Promise<void> {
    await this.qdrantService.deleteDocument(id);
  }

  async getCollectionInfo() {
    return this.qdrantService.getCollectionInfo();
  }
}

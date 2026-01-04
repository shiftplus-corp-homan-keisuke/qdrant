import { Injectable, Logger } from '@nestjs/common';
import {
  QdrantService,
  DocumentPayload,
  DocumentVectorPoint,
} from '../qdrant/qdrant.service';
import { EmbeddingService } from '../embedding/embedding.service';
import { CreateDocumentDto } from './dto';
import { v4 as uuidv4 } from 'uuid';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    private qdrantService: QdrantService,
    private embeddingService: EmbeddingService,
  ) {}

  async createDocument(dto: CreateDocumentDto): Promise<DocumentPayload> {
    const parentId = uuidv4();
    const now = new Date().toISOString();

    // タイトルとコンテンツを結合
    const fullText = `${dto.title}\n\n${dto.content}`;

    // チャンク分割
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
      separators: ['\n\n', '\n', '。', ' '],
    });

    const chunks = await splitter.createDocuments([fullText]);
    this.logger.log(
      `Document split into ${chunks.length} chunks (parentId: ${parentId})`,
    );

    // テキスト配列を作成
    const chunkTexts = chunks.map((chunk) => chunk.pageContent);

    // Embeddingを一括生成
    const vectors = await this.embeddingService.generateEmbeddings(chunkTexts);

    // Qdrant保存用のポイントを作成
    const points: DocumentVectorPoint[] = chunks.map((chunk, index) => {
      return {
        id: uuidv4(),
        vector: vectors[index],
        payload: {
          id: parentId, // フロントエンドには親IDをIDとして返すため
          parentId,
          title: dto.title,
          content: chunk.pageContent, // チャンクの内容を保存
          fullContent: index === 0 ? dto.content : undefined, // 最初のチャンクにのみ全文を含める（必要に応じて）
          category: dto.category,
          createdAt: now,
          chunkIndex: index,
          totalChunks: chunks.length,
          originalContent: dto.content, // 必要なら保持
        },
      };
    });

    // Qdrantに一括保存
    await this.qdrantService.upsertDocuments(points);

    // フロントエンドに返すための代表ペイロード（最初のチャンクなど）
    return {
      id: parentId,
      title: dto.title,
      content: dto.content,
      category: dto.category,
      createdAt: now,
      totalChunks: chunks.length,
    };
  }

  async getAllDocuments(): Promise<DocumentPayload[]> {
    // 全件取得時は、chunkIndex: 0 のものだけを取得して「ドキュメント一覧」とするのが効率的
    // ただし、現在はQdrantService.getAllDocuments()が全件スクロールなので、
    // ここでフィルタリングするか、Qdrant側でフィルタリングするか。
    // 今回は簡易的に全件取得後にフィルタリングします（データ量が増えると修正が必要）
    const allPoints = await this.qdrantService.getAllDocuments();
    
    // 重複を除去（同じparentIdを持つ場合は最初の一つだけ返す）
    const uniqueDocs = new Map<string, DocumentPayload>();
    
    for (const point of allPoints) {
      const parentId = (point.parentId as string) || (point.id as string);
      if (!uniqueDocs.has(parentId)) {
        // idは親IDとして扱う
        uniqueDocs.set(parentId, { ...point, id: parentId }); 
      }
    }
    
    return Array.from(uniqueDocs.values());
  }

  async deleteDocument(id: string): Promise<void> {
    // 親IDを指定して関連する全チャンクを削除
    // 古いデータ（parentIdがないもの）はid自体で削除
    await this.qdrantService.deleteDocumentsByFilter('parentId', id);
    // 念のためID直接指定でも削除（古いデータ互換性のため）
    await this.qdrantService.deleteDocument(id);
  }

  async getCollectionInfo() {
    return this.qdrantService.getCollectionInfo();
  }
}

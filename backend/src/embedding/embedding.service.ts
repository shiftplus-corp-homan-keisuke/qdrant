import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class EmbeddingService {
  private genAI: GoogleGenerativeAI;
  private readonly logger = new Logger(EmbeddingService.name);
  private readonly model = 'text-embedding-004';

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY') || '';
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      this.logger.error(`Failed to generate embedding: ${error.message}`);
      throw error;
    }
  }

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      // Gemini APIの制約により、現在のSDKバージョンではバッチ処理用メソッドがない場合があるため、
      // 並列処理で対応します（レートリミットに注意が必要ですが、まずは単純なループで実装）
      // TODO: batchEmbedContentsが利用可能か確認し、最適化する
      const model = this.genAI.getGenerativeModel({ model: this.model });
      
      const promises = texts.map(async (text) => {
        const result = await model.embedContent(text);
        return result.embedding.values;
      });

      return await Promise.all(promises);
    } catch (error) {
      this.logger.error(`Failed to generate embeddings: ${error.message}`);
      throw error;
    }
  }
}

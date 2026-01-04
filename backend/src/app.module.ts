import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { QdrantModule } from './qdrant/qdrant.module';
import { EmbeddingModule } from './embedding/embedding.module';
import { SearchModule } from './search/search.module';
import { DocumentsModule } from './documents/documents.module';
import { FileParserModule } from './file-parser/file-parser.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    QdrantModule,
    EmbeddingModule,
    FileParserModule,
    SearchModule,
    DocumentsModule,
  ],
})
export class AppModule {}

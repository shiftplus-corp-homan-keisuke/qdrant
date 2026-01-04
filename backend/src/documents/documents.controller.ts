import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto';

@Controller('documents')
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Post()
  async create(@Body() dto: CreateDocumentDto) {
    const document = await this.documentsService.createDocument(dto);
    return {
      message: 'ドキュメントを登録しました',
      document,
    };
  }

  @Get()
  async findAll() {
    const documents = await this.documentsService.getAllDocuments();
    return {
      documents,
      count: documents.length,
    };
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    await this.documentsService.deleteDocument(id);
    return {
      message: 'ドキュメントを削除しました',
      id,
    };
  }

  @Get('info')
  async getInfo() {
    return this.documentsService.getCollectionInfo();
  }
}

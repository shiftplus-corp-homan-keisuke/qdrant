import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto';
import { FileParserService } from '../file-parser/file-parser.service';

@Controller('documents')
export class DocumentsController {
  constructor(
    private documentsService: DocumentsService,
    private fileParserService: FileParserService,
  ) {}

  @Post()
  async create(@Body() dto: CreateDocumentDto) {
    const document = await this.documentsService.createDocument(dto);
    return {
      message: 'ドキュメントを登録しました',
      document,
    };
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      return {
        success: false,
        message: 'ファイルが選択されていません',
      };
    }

    // ファイルを解析してテキストを抽出
    const parsed = await this.fileParserService.parseFile(file);

    // ファイル名から拡張子を除去してタイトルにする
    const title = parsed.fileName.replace(/\.[^.]+$/, '');

    // ドキュメントとして登録
    const document = await this.documentsService.createDocument({
      title,
      content: parsed.text,
      category: `ファイルアップロード (${parsed.fileType})`,
    });

    return {
      message: 'ファイルを登録しました',
      document,
      parsedInfo: {
        fileName: parsed.fileName,
        fileType: parsed.fileType,
        textLength: parsed.text.length,
      },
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

  @Get('upload-info')
  async getUploadInfo() {
    return {
      supportedFormats: this.fileParserService.getSupportedExtensions(),
      maxFileSize: this.fileParserService.getMaxFileSize(),
      maxFileSizeMB: this.fileParserService.getMaxFileSize() / 1024 / 1024,
    };
  }
}

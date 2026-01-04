import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import * as mammoth from 'mammoth';

export interface ParsedFile {
  text: string;
  fileName: string;
  fileType: string;
}

@Injectable()
export class FileParserService {
  private readonly logger = new Logger(FileParserService.name);
  private readonly supportedExtensions = ['.pdf', '.txt', '.docx', '.md'];
  private readonly maxFileSize = 10 * 1024 * 1024; // 10MB

  async parseFile(file: Express.Multer.File): Promise<ParsedFile> {
    // ファイルサイズチェック
    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        `ファイルサイズが大きすぎます。最大${this.maxFileSize / 1024 / 1024}MBまでです。`,
      );
    }

    // 拡張子チェック
    const extension = this.getFileExtension(file.originalname);
    if (!this.supportedExtensions.includes(extension)) {
      throw new BadRequestException(
        `サポートされていないファイル形式です。対応形式: ${this.supportedExtensions.join(', ')}`,
      );
    }

    try {
      let text: string;

      switch (extension) {
        case '.pdf':
          text = await this.parsePDF(file.buffer);
          break;
        case '.docx':
          text = await this.parseDOCX(file.buffer);
          break;
        case '.txt':
        case '.md':
          text = this.parseTXT(file.buffer);
          break;
        default:
          throw new BadRequestException('未対応のファイル形式です');
      }

      // テキストが空の場合
      if (!text || text.trim().length === 0) {
        throw new BadRequestException(
          'ファイルからテキストを抽出できませんでした',
        );
      }

      this.logger.log(
        `ファイル解析成功: ${file.originalname} (${text.length}文字)`,
      );

      return {
        text: text.trim(),
        fileName: file.originalname,
        fileType: extension,
      };
    } catch (error) {
      this.logger.error(
        `ファイル解析エラー: ${file.originalname} - ${error.message}`,
      );
      throw new BadRequestException(
        `ファイルの解析に失敗しました: ${error.message}`,
      );
    }
  }

  private async parsePDF(buffer: Buffer): Promise<string> {
    // pdf-parse v2の使用方法
    const { PDFParse } = require('pdf-parse');
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    return result.text;
  }

  private async parseDOCX(buffer: Buffer): Promise<string> {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  private parseTXT(buffer: Buffer): string {
    return buffer.toString('utf-8');
  }

  private getFileExtension(fileName: string): string {
    const match = fileName.match(/\.[^.]+$/);
    return match ? match[0].toLowerCase() : '';
  }

  getSupportedExtensions(): string[] {
    return [...this.supportedExtensions];
  }

  getMaxFileSize(): number {
    return this.maxFileSize;
  }
}

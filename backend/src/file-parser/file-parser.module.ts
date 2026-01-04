import { Module, Global } from '@nestjs/common';
import { FileParserService } from './file-parser.service';

@Global()
@Module({
  providers: [FileParserService],
  exports: [FileParserService],
})
export class FileParserModule {}

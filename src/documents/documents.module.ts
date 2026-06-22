import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Document } from './document.entity';
import { DocumentChunk } from './document-chunk.entity';
import { DocumentsService } from './documents.service';
import { DocumentsController } from './documents.controller';
import { ChatController } from './chat.controller';
import { EmbeddingsService } from './embeddings.service';

@Module({
  imports: [TypeOrmModule.forFeature([Document, DocumentChunk])],
  providers: [DocumentsService, EmbeddingsService],
  controllers: [DocumentsController, ChatController],
})
export class DocumentsModule {}
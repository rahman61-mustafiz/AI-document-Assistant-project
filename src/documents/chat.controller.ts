import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DocumentsService } from './documents.service';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private documentsService: DocumentsService) {}

  @Post('query')
  async queryDocuments(@Request() req, @Body() body: { question: string }) {
    return this.documentsService.queryWithClaude(req.user.id, body.question);
  }
}
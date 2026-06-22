import { Controller, Post, Get, Delete, Param, UseGuards, Request, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DocumentsService } from './documents.service';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(@Request() req, @UploadedFile() file) {
    if (!file) throw new BadRequestException('No file uploaded');
    if (!file.originalname.endsWith('.pdf')) throw new BadRequestException('Only PDF files allowed');
    
    return this.documentsService.uploadDocument(req.user.id, file.originalname, file.buffer);
  }

  @Get()
  async getUserDocuments(@Request() req) {
    return this.documentsService.getUserDocuments(req.user.id);
  }

  @Delete(':id')
  async deleteDocument(@Param('id') id: string) {
    return this.documentsService.deleteDocument(id);
  }
}
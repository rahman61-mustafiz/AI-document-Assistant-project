import { Injectable } from '@nestjs/common';

@Injectable()
export class PdfService {
  chunkText(text: string, chunkSize: number = 500): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += chunkSize) {
      chunks.push(text.slice(i, i + chunkSize));
    }
    return chunks;
  }
}
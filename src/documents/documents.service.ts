import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './document.entity';
import { DocumentChunk } from './document-chunk.entity';
import { EmbeddingsService } from './embeddings.service';
import * as https from 'https';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private documentsRepository: Repository<Document>,
    @InjectRepository(DocumentChunk)
    private chunksRepository: Repository<DocumentChunk>,
    private embeddingsService: EmbeddingsService,
  ) {}

  async uploadDocument(userId: string, filename: string, buffer: Buffer) {
    const filesize = buffer.length;
    const content = `[PDF: ${filename}]`;

    const document = this.documentsRepository.create({
      userId,
      filename,
      content,
      filesize,
    });
    const savedDoc = await this.documentsRepository.save(document);

    const chunks = this.embeddingsService.chunkText(content);
    for (let i = 0; i < chunks.length; i++) {
      const embedding = await this.embeddingsService.generateEmbedding(chunks[i]);
      await this.chunksRepository.save({
        documentId: savedDoc.id,
        chunkIndex: i,
        content: chunks[i],
        embedding,
      });
    }

    return savedDoc;
  }

  async getUserDocuments(userId: string) {
    return this.documentsRepository.find({ where: { userId } });
  }

  async deleteDocument(documentId: string) {
    await this.chunksRepository.delete({ documentId });
    return this.documentsRepository.delete(documentId);
  }

  async queryWithClaude(userId: string, question: string) {
    const userChunks = await this.chunksRepository.find({
      where: { document: { userId } },
      relations: { document: true },
    });

    if (userChunks.length === 0) {
      return { answer: 'No documents found.' };
    }

    const context = userChunks.map((c) => c.content).join('\n\n');
    const answer = await this.callClaudeAPI(question, context);
    return { answer };
  }

  private async callClaudeAPI(question: string, context: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify({
        model: 'claude-opus-4-6',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `Context: ${context}\n\nQuestion: ${question}`,
          },
        ],
      });

      const options = {
        hostname: 'api.anthropic.com',
        path: '/v1/messages',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.CLAUDE_API_KEY,
          'anthropic-version': '2023-06-01',
          'Content-Length': Buffer.byteLength(payload),
        },
      };

      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            resolve(data.content[0].text);
          } catch (e) {
            reject(e);
          }
        });
      });

      req.on('error', reject);
      req.write(payload);
      req.end();
    });
  }
}
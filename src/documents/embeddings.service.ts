import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as https from 'https';

@Injectable()
export class EmbeddingsService {
  private apiKey: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('CLAUDE_API_KEY')!;
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await this.callClaudeAPI(text);
    return response;
  }

  private async callClaudeAPI(text: string): Promise<number[]> {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify({
        model: 'claude-opus-4-6',
        messages: [
          {
            role: 'user',
            content: `Generate a 1536-dimensional embedding vector for this text. Return ONLY a JSON array of numbers: ${text.substring(0, 500)}`
          }
        ]
      });

      const options = {
        hostname: 'api.anthropic.com',
        path: '/v1/messages',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Length': Buffer.byteLength(payload)
        }
      };

      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
          try {
            const data = JSON.parse(body);
            const content = data.content[0].text;
            const embedding = JSON.parse(content);
            resolve(embedding);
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

  chunkText(text: string, chunkSize: number = 500, overlap: number = 50): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += chunkSize - overlap) {
      chunks.push(text.slice(i, i + chunkSize));
    }
    return chunks;
  }
}
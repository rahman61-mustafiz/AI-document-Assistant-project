import { DocumentChunk } from './documents/document-chunk.entity';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/user.entity';
import { Document } from './documents/document.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const dbUrl = configService.get<string>('DATABASE_URL');
        console.log('DATABASE_URL:', dbUrl);
        return {
          type: 'postgres',
          url: dbUrl,
          entities: [User, Document, DocumentChunk],
          synchronize: configService.get<string>('NODE_ENV') !== 'production',
          autoLoadEntities: true,
          ssl: { rejectUnauthorized: false },
        };
      },
    }),
  ],
})
export class DatabaseModule {}
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PesananController } from './pesanan/pesanan.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mariadb',
        host: configService.getOrThrow<string>('PESANAN_DB_HOST'),
        port: Number(configService.getOrThrow<string>('PESANAN_DB_PORT')),
        username: configService.getOrThrow<string>('PESANAN_DB_USERNAME'),
        password: configService.getOrThrow<string>('PESANAN_DB_PASSWORD'),
        database: configService.getOrThrow<string>('PESANAN_DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: false,
        retryAttempts: 5,
        retryDelay: 3000,
      }),
    }),
  ],
  controllers: [PesananController],
  providers: [],
})
export class AppModule { }

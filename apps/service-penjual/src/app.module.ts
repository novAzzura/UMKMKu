import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PenjualController } from './penjual/penjual.controller';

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
        host: configService.getOrThrow<string>('PENJUAL_DB_HOST'),
        port: Number(configService.getOrThrow<string>('PENJUAL_DB_PORT')),
        username: configService.getOrThrow<string>('PENJUAL_DB_USERNAME'),
        password: configService.getOrThrow<string>('PENJUAL_DB_PASSWORD'),
        database: configService.getOrThrow<string>('PENJUAL_DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: false,
        retryAttempts: 5,
        retryDelay: 3000,
      }),
    }),
  ],
  controllers: [PenjualController],
  providers: [],
})
export class AppModule { }

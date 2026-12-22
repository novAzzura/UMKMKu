import { Module } from '@nestjs/common';
import {
  ConfigModule,
  ConfigService,
} from '@nestjs/config';

import { TypeOrmModule } from '@nestjs/typeorm';

import { ProdukController } from './produk/produk.controller';
import { ProdukService } from './produk/produk.service';

import { KategoriController } from './produk/kategori.controller';
import { KategoriService } from './produk/kategori.service';

import { Kategori } from './produk/entities/kategori.entity';
import { Produk } from './produk/entities/produk.entity';
import { Stok } from './produk/entities/stok.entity';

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

        host: configService.getOrThrow<string>('PRODUK_DB_HOST'),

        port: Number(
          configService.getOrThrow<string>('PRODUK_DB_PORT'),
        ),

        username: configService.getOrThrow<string>(
          'PRODUK_DB_USERNAME',
        ),

        password: configService.getOrThrow<string>(
          'PRODUK_DB_PASSWORD',
        ),

        database: configService.getOrThrow<string>(
          'PRODUK_DB_DATABASE',
        ),

        entities: [
          Kategori,
          Produk,
          Stok,
        ],

        autoLoadEntities: true,
        synchronize: false,
        retryAttempts: 5,
        retryDelay: 3000,
      }),
    }),

    TypeOrmModule.forFeature([
      Kategori,
      Produk,
      Stok,
    ]),
  ],

  controllers: [
    ProdukController,
    KategoriController,
  ],

  providers: [
    ProdukService,
    KategoriService,
  ],
})
export class AppModule { }
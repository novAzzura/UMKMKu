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

import { ReservasiStokController } from './produk/reservasi-stok.controller';
import { ReservasiStokService } from './produk/reservasi-stok.service';

import { Kategori } from './produk/entities/kategori.entity';
import { Produk } from './produk/entities/produk.entity';
import { Stok } from './produk/entities/stok.entity';
import { ReservasiStok } from './produk/entities/reservasi-stok.entity';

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

                host: configService.getOrThrow<string>(
                    'PRODUK_DB_HOST',
                ),

                port: Number(
                    configService.getOrThrow<string>(
                        'PRODUK_DB_PORT',
                    ),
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
                    ReservasiStok,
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
            ReservasiStok,
        ]),
    ],

    controllers: [
        ProdukController,
        KategoriController,
        ReservasiStokController,
    ],

    providers: [
        ProdukService,
        KategoriService,
        ReservasiStokService,
    ],
})
export class AppModule {}

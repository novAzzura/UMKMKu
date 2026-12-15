import { Module } from '@nestjs/common';
import {
  ClientsModule,
  Transport,
} from '@nestjs/microservices';

import { ProdukController } from './produk/produk.controller';
import { KategoriController } from './produk/kategori.controller';

import { PenjualController } from './penjual/penjual.controller';
import { PesananController } from './pesanan/pesanan.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'PRODUK_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.PRODUK_SERVICE_HOST || '127.0.0.1',
          port: Number(
            process.env.PRODUK_SERVICE_PORT || 5001,
          ),
        },
      },

      {
        name: 'PENJUAL_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.PENJUAL_SERVICE_HOST || '127.0.0.1',
          port: Number(
            process.env.PENJUAL_SERVICE_PORT || 5002,
          ),
        },
      },

      {
        name: 'PESANAN_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.PESANAN_SERVICE_HOST || '127.0.0.1',
          port: Number(
            process.env.PESANAN_SERVICE_PORT || 5003,
          ),
        },
      },
    ]),
  ],

  controllers: [
    ProdukController,
    KategoriController,
    PenjualController,
    PesananController,
  ],

  providers: [],
})
export class AppModule { }
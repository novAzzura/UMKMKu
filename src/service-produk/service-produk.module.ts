import { Module } from '@nestjs/common';
import { KatalogModule } from './katalog/katalog.module';
import { StokModule } from './stok/stok.module';

@Module({
  imports: [KatalogModule, StokModule],
})
export class ServiceProdukModule {}
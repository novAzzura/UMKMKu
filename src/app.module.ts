import { Module } from '@nestjs/common';

import { ApiGatewayModule } from './api-gateway/api-gateway.module';
import { ServiceProdukModule } from './service-produk/service-produk.module';
import { ServicePenjualModule } from './service-penjual/service-penjual.module';
import { ServicePesananModule } from './service-pesanan/service-pesanan.module';

@Module({
  imports: [
    ApiGatewayModule,
    ServiceProdukModule,
    ServicePenjualModule,
    ServicePesananModule,
  ],
})
export class AppModule {}
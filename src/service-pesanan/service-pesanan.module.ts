import { Module } from '@nestjs/common';
import { StatusPesananModule } from './status-pesanan/status-pesanan.module';

@Module({
  imports: [StatusPesananModule],
})
export class ServicePesananModule {}
import { Module } from '@nestjs/common';
import { StatusPesananController } from './status-pesanan.controller';
import { StatusPesananService } from './status-pesanan.service';

@Module({
  controllers: [StatusPesananController],
  providers: [StatusPesananService]
})
export class StatusPesananModule {}

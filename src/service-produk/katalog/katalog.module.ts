import { Module } from '@nestjs/common';
import { KatalogController } from './katalog.controller';
import { KatalogService } from './katalog.service';

@Module({
  controllers: [KatalogController],
  providers: [KatalogService]
})
export class KatalogModule {}

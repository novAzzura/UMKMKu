import { Module } from '@nestjs/common';
import { ProfilTokoController } from './profil-toko.controller';
import { ProfilTokoService } from './profil-toko.service';

@Module({
  controllers: [ProfilTokoController],
  providers: [ProfilTokoService]
})
export class ProfilTokoModule {}

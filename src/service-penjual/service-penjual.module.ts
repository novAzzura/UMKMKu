import { Module } from '@nestjs/common';
import { ProfilTokoModule } from './profil-toko/profil-toko.module';

@Module({
  imports: [ProfilTokoModule],
})
export class ServicePenjualModule {}
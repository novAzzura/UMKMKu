import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('pesanan')
export class PesananController {
  constructor(
    @Inject('PESANAN_SERVICE')
    private readonly pesananClient: ClientProxy,
  ) {}

  @Get('health')
  async checkHealth() {
    return await firstValueFrom(
      this.pesananClient.send('pesanan.health', {}),
    );
  }
}

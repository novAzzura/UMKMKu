import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

@Controller()
export class PesananController {
  @MessagePattern('pesanan.health')
  checkHealth() {
    return {
      service: 'service-pesanan',
      status: 'aktif',
      message: 'Service Pesanan berhasil menerima komunikasi TCP',
    };
  }
}

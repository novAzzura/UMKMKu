import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

@Controller()
export class PenjualController {
    @MessagePattern('penjual.health')
    checkHealth() {
        return {
            service: 'service-penjual',
            status: 'aktif',
            message: 'Service Penjual berhasil menerima komunikasi TCP',
        };
    }
}

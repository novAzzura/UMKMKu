import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('penjual')
export class PenjualController {
    constructor(
        @Inject('PENJUAL_SERVICE')
        private readonly penjualClient: ClientProxy,
    ) { }

    @Get('health')
    async checkHealth() {
        return await firstValueFrom(
            this.penjualClient.send('penjual.health', {}),
        );
    }
}

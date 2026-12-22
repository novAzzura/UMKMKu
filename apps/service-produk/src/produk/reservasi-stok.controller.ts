import {
    Controller,
    HttpException,
} from '@nestjs/common';

import {
    MessagePattern,
    Payload,
    RpcException,
} from '@nestjs/microservices';

import { ReservasiStokService } from './reservasi-stok.service';

@Controller()
export class ReservasiStokController {
    constructor(
        private readonly reservasiService: ReservasiStokService,
    ) {}

    private async handleRpc<T>(
        operation: () => Promise<T>,
    ): Promise<T> {
        try {
            return await operation();
        } catch (error) {
            if (error instanceof RpcException) {
                throw error;
            }

            if (error instanceof HttpException) {
                const response = error.getResponse();

                const message =
                    typeof response === 'string'
                        ? response
                        : (
                            response as {
                                message?: string | string[];
                            }
                        )?.message ?? error.message;

                throw new RpcException({
                    statusCode: error.getStatus(),
                    message: Array.isArray(message)
                        ? message.join(', ')
                        : message,
                });
            }

            throw new RpcException({
                statusCode: 500,
                message: 'Terjadi kesalahan pada reservasi stok',
            });
        }
    }

    @MessagePattern('produk.stok.reservasi')
    reservasi(
        @Payload()
        data: {
            pesananId: number;
            produkId: number;
            jumlah: number;
        },
    ) {
        return this.handleRpc(
            () => this.reservasiService.reservasi(data),
        );
    }

    @MessagePattern('produk.stok.batalkan')
    batalkan(
        @Payload()
        data: {
            pesananId: number;
            produkId: number;
        },
    ) {
        return this.handleRpc(
            () => this.reservasiService.batalkan(data),
        );
    }

    @MessagePattern('produk.stok.selesaikan')
    selesaikan(
        @Payload()
        data: {
            pesananId: number;
            produkId: number;
        },
    ) {
        return this.handleRpc(
            () => this.reservasiService.selesaikan(data),
        );
    }
}

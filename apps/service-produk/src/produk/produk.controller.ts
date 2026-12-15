
import {
    Controller,
    HttpException,
} from '@nestjs/common';

import {
    MessagePattern,
    Payload,
    RpcException,
} from '@nestjs/microservices';

import { ProdukService } from './produk.service';

import { CreateProdukDto } from './dto/create-produk.dto';
import { UpdateProdukDto } from './dto/update-produk.dto';

@Controller()
export class ProdukController {
    constructor(
        private readonly produkService: ProdukService,
    ) {}

    // Mengubah HTTP exception menjadi RPC exception
    private async handleRpc<T>(
        operation: () => Promise<T>,
    ): Promise<T> {
        try {
            return await operation();
        } catch (error) {
            if (error instanceof HttpException) {
                throw new RpcException({
                    statusCode: error.getStatus(),
                    message: error.getResponse(),
                });
            }

            throw new RpcException({
                statusCode: 500,
                message: 'Internal server error',
            });
        }
    }

    @MessagePattern('produk.health')
    checkHealth() {
        return {
            service: 'service-produk',
            status: 'aktif',
            message: 'Service Produk berhasil menerima komunikasi TCP',
        };
    }

    @MessagePattern('produk.findAll')
    findAll(
        @Payload()
        data: {
            q?: string;
            kategoriId?: number;
        },
    ) {
        return this.handleRpc(() =>
            this.produkService.findAll(data),
        );
    }

    @MessagePattern('produk.findOne')
    findOne(@Payload() data: { id: number }) {
        return this.handleRpc(() =>
            this.produkService.findOne(Number(data.id)),
        );
    }

    @MessagePattern('produk.create')
    create(@Payload() data: CreateProdukDto) {
        return this.handleRpc(() =>
            this.produkService.create(data),
        );
    }

    @MessagePattern('produk.update')
    update(
        @Payload()
        data: {
            id: number;
            dto: UpdateProdukDto;
        },
    ) {
        return this.handleRpc(() =>
            this.produkService.update(
                Number(data.id),
                data.dto,
            ),
        );
    }

    @MessagePattern('produk.remove')
    remove(@Payload() data: { id: number }) {
        return this.handleRpc(() =>
            this.produkService.remove(Number(data.id)),
        );
    }
}

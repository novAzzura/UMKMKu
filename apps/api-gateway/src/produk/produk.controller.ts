
import {
    Controller,
    Get,
    Post,
    Patch,
    Put,
    Delete,
    Param,
    Query,
    Body,
    ParseIntPipe,
    Inject,
    HttpException,
    InternalServerErrorException,
} from '@nestjs/common';

import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, catchError, throwError } from 'rxjs';

@Controller('produk')
export class ProdukController {
    constructor(
        @Inject('PRODUK_SERVICE')
        private readonly produkClient: ClientProxy,
    ) {}

    // Menerjemahkan error dari microservice menjadi HTTP error
    private sendToProduk(pattern: string, data: any) {
        return firstValueFrom(
            this.produkClient.send(pattern, data).pipe(
                catchError((error) => {
                    const response =
                        error?.response ?? error?.error ?? error;

                    const statusCode = Number(
                        response?.statusCode ??
                        error?.statusCode ??
                        response?.status ??
                        error?.status,
                    );

                    const message =
                        response?.message ??
                        error?.message ??
                        'Terjadi kesalahan pada Service Produk';

                    if (
                        Number.isInteger(statusCode) &&
                        statusCode >= 400 &&
                        statusCode <= 599
                    ) {
                        return throwError(
                            () => new HttpException(
                                response?.message ? response : message,
                                statusCode,
                            ),
                        );
                    }

                    return throwError(
                        () => new InternalServerErrorException(message),
                    );
                }),
            ),
        );
    }

    @Get('health')
    health() {
        return this.sendToProduk('produk.health', {});
    }

    @Get()
    findAll(
        @Query('q') q?: string,
        @Query('kategoriId') kategoriId?: string,
    ) {
        return this.sendToProduk('produk.findAll', {
            q,
            kategoriId: kategoriId
                ? Number(kategoriId)
                : undefined,
        });
    }

    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.sendToProduk('produk.findOne', { id });
    }

    @Post()
    create(
        @Body()
        data: {
            nama: string;
            deskripsi?: string | null;
            harga: number;
            foto?: string | null;
            kategoriId: number;
            tersedia?: number;
        },
    ) {
        return this.sendToProduk('produk.create', data);
    }

    @Put(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body()
        data: {
            nama?: string;
            deskripsi?: string | null;
            harga?: number;
            foto?: string | null;
            kategoriId?: number;
            tersedia?: number;
        },
    ) {
        return this.sendToProduk('produk.update', {
            id,
            dto: data,
        });
    }

    @Patch(':id')
    partialUpdate(
        @Param('id', ParseIntPipe) id: number,
        @Body()
        data: {
            nama?: string;
            deskripsi?: string | null;
            harga?: number;
            foto?: string | null;
            kategoriId?: number;
            tersedia?: number;
        },
    ) {
        return this.sendToProduk('produk.update', {
            id,
            dto: data,
        });
    }

    @Delete(':id')
    remove(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.sendToProduk('produk.remove', { id });
    }
}

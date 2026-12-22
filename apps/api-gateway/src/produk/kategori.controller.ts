import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    ParseIntPipe,
    Inject,
} from '@nestjs/common';

import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Controller('kategori')
export class KategoriController {
    constructor(
        @Inject('PRODUK_SERVICE')
        private readonly produkClient: ClientProxy,
    ) { }

    @Get()
    findAll() {
        return firstValueFrom(
            this.produkClient.send('kategori.findAll', {}),
        );
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return firstValueFrom(
            this.produkClient.send('kategori.findOne', { id }),
        );
    }

    @Post()
    create(@Body() data: { nama: string; deskripsi?: string | null }) {
        return firstValueFrom(
            this.produkClient.send('kategori.create', data),
        );
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() data: { nama?: string; deskripsi?: string | null },
    ) {
        return firstValueFrom(
            this.produkClient.send('kategori.update', { id, dto: data }),
        );
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return firstValueFrom(
            this.produkClient.send('kategori.remove', { id }),
        );
    }
}

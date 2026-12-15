import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

import { KategoriService } from './kategori.service';
import { CreateKategoriDto } from './dto/create-kategori.dto';
import { UpdateKategoriDto } from './dto/update-kategori.dto';

@Controller()
export class KategoriController {
    constructor(
        private readonly kategoriService: KategoriService,
    ) { }

    @MessagePattern('kategori.findAll')
    findAll() {
        return this.kategoriService.findAll();
    }

    @MessagePattern('kategori.findOne')
    findOne(@Payload() data: { id: number }) {
        return this.kategoriService.findOne(Number(data.id));
    }

    @MessagePattern('kategori.create')
    create(@Payload() data: CreateKategoriDto) {
        return this.kategoriService.create(data);
    }

    @MessagePattern('kategori.update')
    update(
        @Payload() data: { id: number; dto: UpdateKategoriDto },
    ) {
        return this.kategoriService.update(
            Number(data.id),
            data.dto,
        );
    }

    @MessagePattern('kategori.remove')
    remove(@Payload() data: { id: number }) {
        return this.kategoriService.remove(Number(data.id));
    }
}

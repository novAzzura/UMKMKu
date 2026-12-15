import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Kategori } from './entities/kategori.entity';
import { CreateKategoriDto } from './dto/create-kategori.dto';
import { UpdateKategoriDto } from './dto/update-kategori.dto';

@Injectable()
export class KategoriService {
    constructor(
        @InjectRepository(Kategori)
        private readonly kategoriRepository: Repository<Kategori>,
    ) { }

    async findAll(): Promise<Kategori[]> {
        return this.kategoriRepository.find({
            order: {
                nama: 'ASC',
            },
        });
    }

    async findOne(id: number): Promise<Kategori> {
        const kategori = await this.kategoriRepository.findOne({
            where: { id },
        });

        if (!kategori) {
            throw new NotFoundException(
                `Kategori dengan ID ${id} tidak ditemukan`,
            );
        }

        return kategori;
    }

    async create(dto: CreateKategoriDto): Promise<Kategori> {
        const nama = dto.nama.trim();

        const existing = await this.kategoriRepository.findOne({
            where: { nama },
        });

        if (existing) {
            throw new ConflictException('Nama kategori sudah digunakan');
        }

        const kategori = this.kategoriRepository.create({
            nama,
            deskripsi: dto.deskripsi?.trim() || null,
        });

        return this.kategoriRepository.save(kategori);
    }

    async update(
        id: number,
        dto: UpdateKategoriDto,
    ): Promise<Kategori> {
        const kategori = await this.findOne(id);

        if (dto.nama !== undefined) {
            const nama = dto.nama.trim();

            const existing = await this.kategoriRepository.findOne({
                where: { nama },
            });

            if (existing && existing.id !== id) {
                throw new ConflictException('Nama kategori sudah digunakan');
            }

            kategori.nama = nama;
        }

        if (dto.deskripsi !== undefined) {
            kategori.deskripsi = dto.deskripsi?.trim() || null;
        }

        return this.kategoriRepository.save(kategori);
    }

    async remove(id: number): Promise<{ message: string }> {
        const kategori = await this.findOne(id);

        await this.kategoriRepository.remove(kategori);

        return {
            message: 'Kategori berhasil dihapus',
        };
    }
}

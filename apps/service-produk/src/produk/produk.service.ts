import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Produk } from './entities/produk.entity';
import { Kategori } from './entities/kategori.entity';
import { Stok } from './entities/stok.entity';

import { CreateProdukDto } from './dto/create-produk.dto';
import { UpdateProdukDto } from './dto/update-produk.dto';

@Injectable()
export class ProdukService {
    constructor(
        @InjectRepository(Produk)
        private readonly produkRepository: Repository<Produk>,

        @InjectRepository(Kategori)
        private readonly kategoriRepository: Repository<Kategori>,

        @InjectRepository(Stok)
        private readonly stokRepository: Repository<Stok>,

        private readonly dataSource: DataSource,
    ) { }

    private validasi(dto: CreateProdukDto | UpdateProdukDto) {
        if ('nama' in dto && dto.nama !== undefined) {
            if (typeof dto.nama !== 'string' || !dto.nama.trim()) {
                throw new BadRequestException('Nama produk wajib diisi');
            }

            if (dto.nama.trim().length > 150) {
                throw new BadRequestException(
                    'Nama produk maksimal 150 karakter',
                );
            }
        }

        if ('harga' in dto && dto.harga !== undefined) {
            if (
                typeof dto.harga !== 'number' ||
                !Number.isFinite(dto.harga) ||
                dto.harga <= 0
            ) {
                throw new BadRequestException(
                    'Harga produk harus berupa angka lebih dari 0',
                );
            }
        }

        if ('kategoriId' in dto && dto.kategoriId !== undefined) {
            if (
                !Number.isInteger(dto.kategoriId) ||
                dto.kategoriId <= 0
            ) {
                throw new BadRequestException(
                    'ID kategori harus berupa bilangan bulat positif',
                );
            }
        }

        if ('tersedia' in dto && dto.tersedia !== undefined) {
            if (
                !Number.isInteger(dto.tersedia) ||
                dto.tersedia < 0
            ) {
                throw new BadRequestException(
                    'Stok harus berupa bilangan bulat dan tidak boleh negatif',
                );
            }
        }

        if (
            'deskripsi' in dto &&
            dto.deskripsi !== undefined &&
            dto.deskripsi !== null &&
            typeof dto.deskripsi !== 'string'
        ) {
            throw new BadRequestException('Deskripsi harus berupa teks');
        }

        if (
            'foto' in dto &&
            dto.foto !== undefined &&
            dto.foto !== null &&
            typeof dto.foto !== 'string'
        ) {
            throw new BadRequestException('Foto harus berupa teks atau URL');
        }
    }

    async findAll(data?: {
        q?: string;
        kategoriId?: number;
    }): Promise<Produk[]> {
        const query = this.produkRepository
            .createQueryBuilder('produk')
            .leftJoinAndSelect('produk.kategori', 'kategori')
            .leftJoinAndSelect('produk.stok', 'stok')
            .orderBy('produk.createdAt', 'DESC');

        if (data?.q) {
            query.andWhere('produk.nama LIKE :q', {
                q: `%${data.q}%`,
            });
        }

        if (data?.kategoriId) {
            query.andWhere('produk.kategoriId = :kategoriId', {
                kategoriId: Number(data.kategoriId),
            });
        }

        return query.getMany();
    }

    async findOne(id: number): Promise<Produk> {
        if (!Number.isInteger(id) || id <= 0) {
            throw new BadRequestException('ID produk tidak valid');
        }

        const produk = await this.produkRepository.findOne({
            where: { id },
            relations: {
                kategori: true,
                stok: true,
            },
        });

        if (!produk) {
            throw new NotFoundException(
                `Produk dengan ID ${id} tidak ditemukan`,
            );
        }

        return produk;
    }

    async create(dto: CreateProdukDto): Promise<Produk> {
        this.validasi(dto);

        if (
            !dto.nama ||
            dto.harga === undefined ||
            dto.kategoriId === undefined
        ) {
            throw new BadRequestException(
                'Nama, harga, dan kategori wajib diisi',
            );
        }

        const kategori = await this.kategoriRepository.findOne({
            where: { id: dto.kategoriId },
        });

        if (!kategori) {
            throw new NotFoundException(
                `Kategori dengan ID ${dto.kategoriId} tidak ditemukan`,
            );
        }

        const queryRunner = this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const produk = queryRunner.manager.create(Produk, {
                nama: dto.nama.trim(),
                deskripsi: dto.deskripsi?.trim() || null,
                harga: dto.harga.toFixed(2),
                foto: dto.foto?.trim() || null,
                kategoriId: dto.kategoriId,
                aktif: true,
            });

            const produkTersimpan = await queryRunner.manager.save(produk);

            const stok = queryRunner.manager.create(Stok, {
                produkId: produkTersimpan.id,
                tersedia: dto.tersedia ?? 0,
                dipesan: 0,
            });

            await queryRunner.manager.save(stok);

            await queryRunner.commitTransaction();

            return this.findOne(produkTersimpan.id);
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async update(
        id: number,
        dto: UpdateProdukDto,
    ): Promise<Produk> {
        this.validasi(dto);

        await this.findOne(id);

        if (dto.kategoriId !== undefined) {
            const kategori = await this.kategoriRepository.findOne({
                where: { id: dto.kategoriId },
            });

            if (!kategori) {
                throw new NotFoundException(
                    `Kategori dengan ID ${dto.kategoriId} tidak ditemukan`,
                );
            }
        }

        const queryRunner = this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const produk = await queryRunner.manager.findOne(Produk, {
                where: { id },
            });

            if (!produk) {
                throw new NotFoundException(
                    `Produk dengan ID ${id} tidak ditemukan`,
                );
            }

            if (dto.nama !== undefined) {
                produk.nama = dto.nama.trim();
            }

            if (dto.deskripsi !== undefined) {
                produk.deskripsi = dto.deskripsi?.trim() || null;
            }

            if (dto.harga !== undefined) {
                produk.harga = dto.harga.toFixed(2);
            }

            if (dto.foto !== undefined) {
                produk.foto = dto.foto?.trim() || null;
            }

            if (dto.kategoriId !== undefined) {
                produk.kategoriId = dto.kategoriId;
            }

            await queryRunner.manager.save(produk);

            if (dto.tersedia !== undefined) {
                const stok = await queryRunner.manager.findOne(Stok, {
                    where: { produkId: id },
                });

                if (!stok) {
                    throw new NotFoundException(
                        'Data stok produk tidak ditemukan',
                    );
                }

                stok.tersedia = dto.tersedia;

                await queryRunner.manager.save(stok);
            }

            await queryRunner.commitTransaction();

            return this.findOne(id);
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async remove(id: number): Promise<{ message: string }> {
        await this.findOne(id);

        const queryRunner = this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            await queryRunner.manager.delete(Stok, {
                produkId: id,
            });

            await queryRunner.manager.delete(Produk, {
                id,
            });

            await queryRunner.commitTransaction();

            return {
                message: 'Produk berhasil dihapus',
            };
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
}
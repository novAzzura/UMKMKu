import {
    Injectable,
    BadRequestException,
    ConflictException,
    NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import {
    DataSource,
    Repository,
} from 'typeorm';

import { Produk } from './entities/produk.entity';
import { Stok } from './entities/stok.entity';
import { ReservasiStok } from './entities/reservasi-stok.entity';

interface ReservasiPayload {
    pesananId: number;
    produkId: number;
    jumlah: number;
}

@Injectable()
export class ReservasiStokService {
    constructor(
        @InjectRepository(Produk)
        private readonly produkRepository: Repository<Produk>,

        @InjectRepository(ReservasiStok)
        private readonly reservasiRepository: Repository<ReservasiStok>,

        private readonly dataSource: DataSource,
    ) {}

    private validasiIdentitas(
        pesananId: number,
        produkId: number,
    ): void {
        if (
            !Number.isInteger(pesananId) ||
            pesananId <= 0
        ) {
            throw new BadRequestException(
                'ID pesanan tidak valid',
            );
        }

        if (
            !Number.isInteger(produkId) ||
            produkId <= 0
        ) {
            throw new BadRequestException(
                'ID produk tidak valid',
            );
        }
    }

    private validasiPayload(
        data: ReservasiPayload,
    ): void {
        if (!data || typeof data !== 'object') {
            throw new BadRequestException(
                'Data reservasi tidak valid',
            );
        }

        this.validasiIdentitas(
            data.pesananId,
            data.produkId,
        );

        if (
            !Number.isInteger(data.jumlah) ||
            data.jumlah <= 0
        ) {
            throw new BadRequestException(
                'Jumlah barang harus berupa bilangan bulat positif',
            );
        }
    }

    async reservasi(data: ReservasiPayload) {
        this.validasiPayload(data);

        const queryRunner =
            this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const reservasiLama =
                await queryRunner.manager.findOne(
                    ReservasiStok,
                    {
                        where: {
                            pesananId: data.pesananId,
                            produkId: data.produkId,
                        },
                    },
                );

            if (reservasiLama) {
                if (
                    reservasiLama.jumlah !== data.jumlah ||
                    reservasiLama.status !== 'DIPESAN'
                ) {
                    throw new ConflictException(
                        'Reservasi untuk pesanan dan produk ini sudah pernah diproses',
                    );
                }

                await queryRunner.commitTransaction();

                return {
                    message: 'Reservasi stok sudah tersedia',
                    reservasi: reservasiLama,
                };
            }

            const produk =
                await queryRunner.manager.findOne(
                    Produk,
                    {
                        where: {
                            id: data.produkId,
                            aktif: true,
                        },
                        lock: {
                            mode: 'pessimistic_write',
                        },
                    },
                );

            if (!produk) {
                throw new NotFoundException(
                    'Produk tidak ditemukan atau tidak aktif',
                );
            }

            const hasilUpdate =
                await queryRunner.manager
                    .createQueryBuilder()
                    .update(Stok)
                    .set({
                        tersedia: () => '`tersedia` - :jumlah',
                        dipesan: () => '`dipesan` + :jumlah',
                    })
                    .where('produk_id = :produkId', {
                        produkId: data.produkId,
                    })
                    .andWhere('tersedia >= :jumlah', {
                        jumlah: data.jumlah,
                    })
                    .setParameters({
                        jumlah: data.jumlah,
                    })
                    .execute();

            if (hasilUpdate.affected !== 1) {
                throw new ConflictException(
                    'Stok produk tidak mencukupi',
                );
            }

            const reservasi =
                queryRunner.manager.create(
                    ReservasiStok,
                    {
                        pesananId: data.pesananId,
                        produkId: data.produkId,
                        jumlah: data.jumlah,
                        status: 'DIPESAN',
                    },
                );

            const tersimpan =
                await queryRunner.manager.save(reservasi);

            await queryRunner.commitTransaction();

            return {
                message: 'Stok berhasil direservasi',
                reservasi: tersimpan,
            };
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async batalkan(data: {
        pesananId: number;
        produkId: number;
    }) {
        if (!data || typeof data !== 'object') {
            throw new BadRequestException(
                'Data pembatalan tidak valid',
            );
        }

        this.validasiIdentitas(
            data.pesananId,
            data.produkId,
        );

        const queryRunner =
            this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const reservasi =
                await queryRunner.manager.findOne(
                    ReservasiStok,
                    {
                        where: {
                            pesananId: data.pesananId,
                            produkId: data.produkId,
                        },
                        lock: {
                            mode: 'pessimistic_write',
                        },
                    },
                );

            if (!reservasi) {
                throw new NotFoundException(
                    'Reservasi stok tidak ditemukan',
                );
            }

            if (reservasi.status === 'DIBATALKAN') {
                await queryRunner.commitTransaction();

                return {
                    message: 'Reservasi sudah dibatalkan',
                    reservasi,
                };
            }

            if (reservasi.status !== 'DIPESAN') {
                throw new ConflictException(
                    'Reservasi yang sudah diselesaikan tidak dapat dibatalkan',
                );
            }

            const hasilUpdate =
                await queryRunner.manager
                    .createQueryBuilder()
                    .update(Stok)
                    .set({
                        tersedia: () => '`tersedia` + :jumlah',
                        dipesan: () => '`dipesan` - :jumlah',
                    })
                    .where('produk_id = :produkId', {
                        produkId: data.produkId,
                    })
                    .andWhere('dipesan >= :jumlah', {
                        jumlah: reservasi.jumlah,
                    })
                    .setParameters({
                        jumlah: reservasi.jumlah,
                    })
                    .execute();

            if (hasilUpdate.affected !== 1) {
                throw new ConflictException(
                    'Jumlah stok yang dipesan tidak sesuai',
                );
            }

            reservasi.status = 'DIBATALKAN';

            await queryRunner.manager.save(reservasi);

            await queryRunner.commitTransaction();

            return {
                message: 'Reservasi berhasil dibatalkan dan stok dikembalikan',
                reservasi,
            };
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async selesaikan(data: {
        pesananId: number;
        produkId: number;
    }) {
        if (!data || typeof data !== 'object') {
            throw new BadRequestException(
                'Data penyelesaian tidak valid',
            );
        }

        this.validasiIdentitas(
            data.pesananId,
            data.produkId,
        );

        const queryRunner =
            this.dataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const reservasi =
                await queryRunner.manager.findOne(
                    ReservasiStok,
                    {
                        where: {
                            pesananId: data.pesananId,
                            produkId: data.produkId,
                        },
                        lock: {
                            mode: 'pessimistic_write',
                        },
                    },
                );

            if (!reservasi) {
                throw new NotFoundException(
                    'Reservasi stok tidak ditemukan',
                );
            }

            if (reservasi.status === 'DISELESAIKAN') {
                await queryRunner.commitTransaction();

                return {
                    message: 'Reservasi sudah diselesaikan',
                    reservasi,
                };
            }

            if (reservasi.status !== 'DIPESAN') {
                throw new ConflictException(
                    'Reservasi yang dibatalkan tidak dapat diselesaikan',
                );
            }

            const hasilUpdate =
                await queryRunner.manager
                    .createQueryBuilder()
                    .update(Stok)
                    .set({
                        dipesan: () => '`dipesan` - :jumlah',
                    })
                    .where('produk_id = :produkId', {
                        produkId: data.produkId,
                    })
                    .andWhere('dipesan >= :jumlah', {
                        jumlah: reservasi.jumlah,
                    })
                    .setParameters({
                        jumlah: reservasi.jumlah,
                    })
                    .execute();

            if (hasilUpdate.affected !== 1) {
                throw new ConflictException(
                    'Jumlah stok yang dipesan tidak sesuai',
                );
            }

            reservasi.status = 'DISELESAIKAN';

            await queryRunner.manager.save(reservasi);

            await queryRunner.commitTransaction();

            return {
                message: 'Reservasi berhasil diselesaikan',
                reservasi,
            };
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
}

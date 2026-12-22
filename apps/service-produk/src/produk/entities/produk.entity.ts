import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToOne,
    JoinColumn,
} from 'typeorm';

import { Kategori } from './kategori.entity';
import { Stok } from './stok.entity';

@Entity('produk')
export class Produk {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 150 })
    nama: string;

    @Column({ type: 'text', nullable: true })
    deskripsi: string | null;

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    harga: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    foto: string | null;

    @Column({ name: 'kategori_id' })
    kategoriId: number;

    @Column({ type: 'boolean', default: true })
    aktif: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    @ManyToOne(() => Kategori, (kategori) => kategori.produk)
    @JoinColumn({ name: 'kategori_id' })
    kategori: Kategori;

    @OneToOne(() => Stok, (stok) => stok.produk)
    stok: Stok;
}

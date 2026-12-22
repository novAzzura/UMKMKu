import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';

import { Produk } from './produk.entity';

@Entity('stok')
export class Stok {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'produk_id', unique: true })
    produkId: number;

    @Column({ type: 'int', default: 0 })
    tersedia: number;

    @Column({ type: 'int', default: 0 })
    dipesan: number;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    @OneToOne(() => Produk, (produk) => produk.stok)
    @JoinColumn({ name: 'produk_id' })
    produk: Produk;
}

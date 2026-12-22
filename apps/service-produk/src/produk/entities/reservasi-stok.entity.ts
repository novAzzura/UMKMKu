import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Unique,
    Index,
} from 'typeorm';

@Entity('stok_reservasi')
@Unique('UQ_reservasi_pesanan_produk', ['pesananId', 'produkId'])
@Index('IDX_reservasi_pesanan', ['pesananId'])
export class ReservasiStok {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'pesanan_id', type: 'int' })
    pesananId: number;

    @Column({ name: 'produk_id', type: 'int' })
    produkId: number;

    @Column({ type: 'int' })
    jumlah: number;

    @Column({
        type: 'varchar',
        length: 20,
        default: 'DIPESAN',
    })
    status: 'DIPESAN' | 'DIBATALKAN' | 'DISELESAIKAN';

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}

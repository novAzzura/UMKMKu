import { MigrationInterface, QueryRunner } from "typeorm";

export class InitProduk1797319367327 implements MigrationInterface {
    name = 'InitProduk1797319367327'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`stok\` (\`id\` int NOT NULL AUTO_INCREMENT, \`produk_id\` int NOT NULL, \`tersedia\` int NOT NULL DEFAULT '0', \`dipesan\` int NOT NULL DEFAULT '0', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_cb409fe454a2ea4b09e8119e64\` (\`produk_id\`), UNIQUE INDEX \`REL_cb409fe454a2ea4b09e8119e64\` (\`produk_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`produk\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nama\` varchar(150) NOT NULL, \`deskripsi\` text NULL, \`harga\` decimal(12,2) NOT NULL, \`foto\` varchar(255) NULL, \`kategori_id\` int NOT NULL, \`aktif\` tinyint NOT NULL DEFAULT 1, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`kategori\` (\`id\` int NOT NULL AUTO_INCREMENT, \`nama\` varchar(100) NOT NULL, \`deskripsi\` text NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_6d1c3117906193847ef459e14a\` (\`nama\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`stok\` ADD CONSTRAINT \`FK_cb409fe454a2ea4b09e8119e641\` FOREIGN KEY (\`produk_id\`) REFERENCES \`produk\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`produk\` ADD CONSTRAINT \`FK_60a4d81d23c5fe4a65d6aa1486c\` FOREIGN KEY (\`kategori_id\`) REFERENCES \`kategori\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`produk\` DROP FOREIGN KEY \`FK_60a4d81d23c5fe4a65d6aa1486c\``);
        await queryRunner.query(`ALTER TABLE \`stok\` DROP FOREIGN KEY \`FK_cb409fe454a2ea4b09e8119e641\``);
        await queryRunner.query(`DROP INDEX \`IDX_6d1c3117906193847ef459e14a\` ON \`kategori\``);
        await queryRunner.query(`DROP TABLE \`kategori\``);
        await queryRunner.query(`DROP TABLE \`produk\``);
        await queryRunner.query(`DROP INDEX \`REL_cb409fe454a2ea4b09e8119e64\` ON \`stok\``);
        await queryRunner.query(`DROP INDEX \`IDX_cb409fe454a2ea4b09e8119e64\` ON \`stok\``);
        await queryRunner.query(`DROP TABLE \`stok\``);
    }

}

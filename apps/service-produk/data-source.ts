import 'dotenv/config';

import { DataSource } from 'typeorm';

import { Kategori } from './src/produk/entities/kategori.entity';
import { Produk } from './src/produk/entities/produk.entity';
import { Stok } from './src/produk/entities/stok.entity';

export default new DataSource({
    type: 'mariadb',
    host: process.env.PRODUK_DB_HOST,
    port: Number(process.env.PRODUK_DB_PORT),
    username: process.env.PRODUK_DB_USERNAME,
    password: process.env.PRODUK_DB_PASSWORD,
    database: process.env.PRODUK_DB_DATABASE,

    entities: [Kategori, Produk, Stok],

    migrations: [
        __dirname + '/src/database/migrations/*{.ts,.js}',
    ],

    synchronize: false,
    logging: false,
});

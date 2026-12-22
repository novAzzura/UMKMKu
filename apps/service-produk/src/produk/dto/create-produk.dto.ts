export class CreateProdukDto {
    nama: string;
    deskripsi?: string | null;
    harga: number;
    foto?: string | null;
    kategoriId: number;
    tersedia?: number;
}
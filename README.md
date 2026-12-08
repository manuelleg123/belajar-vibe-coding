# belajar-vibe-coding

REST API sederhana dengan **Bun**, **ElysiaJS**, **Drizzle ORM**, dan **MySQL**.

## Prasyarat

- [Bun](https://bun.sh) v1.3 atau lebih baru
- MySQL 8 / MariaDB 10.4 atau lebih baru yang sedang berjalan

## Setup

1. Install dependency:
   ```bash
   bun install
   ```
2. Salin `.env.example` ke `.env`, lalu sesuaikan isinya:
   ```bash
   cp .env.example .env
   ```
   | Variabel       | Keterangan                                              |
   | -------------- | ------------------------------------------------------- |
   | `DATABASE_URL` | `mysql://USER:PASSWORD@HOST:PORT/DATABASE`              |
   | `PORT`         | Port server (default `3000`)                            |
3. Buat database kosong sesuai nama di `DATABASE_URL`, misalnya:
   ```sql
   CREATE DATABASE belajar_vibe_coding;
   ```
4. Jalankan migrasi:
   ```bash
   bun run db:migrate
   ```

## Menjalankan server

```bash
bun run dev     # development, auto-reload saat file berubah
bun run start   # production
```

Server berjalan di `http://localhost:3000` (atau sesuai `PORT`).

## Scripts

| Script                | Fungsi                                              |
| --------------------- | --------------------------------------------------- |
| `bun run dev`         | Jalankan server dengan hot reload                   |
| `bun run start`       | Jalankan server tanpa hot reload                    |
| `bun run db:generate` | Buat file migrasi baru dari perubahan `schema.ts`   |
| `bun run db:migrate`  | Terapkan migrasi yang belum dijalankan ke database  |
| `bun run typecheck`   | Cek tipe TypeScript                                 |

Alur mengubah struktur tabel: edit `src/db/schema.ts` → `bun run db:generate` → `bun run db:migrate`.

## Endpoint

| Method   | Path         | Keterangan                                   |
| -------- | ------------ | -------------------------------------------- |
| `GET`    | `/health`    | Cek server hidup                             |
| `GET`    | `/users`     | Daftar semua user                            |
| `GET`    | `/users/:id` | Detail user                                  |
| `POST`   | `/users`     | Buat user. Body: `{ "name", "email" }`       |
| `PUT`    | `/users/:id` | Ubah user. Body: `name` dan/atau `email`     |
| `DELETE` | `/users/:id` | Hapus user (respons `204`)                   |

Kode respons error:

- `400`: input tidak valid (body atau `id` salah format)
- `404`: user atau endpoint tidak ditemukan
- `409`: email sudah terdaftar
- `500`: kesalahan server

Contoh:

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Budi","email":"budi@example.com"}'
```

## Struktur folder

```
src/
  index.ts          entry point server Elysia + error handler
  db/index.ts       koneksi MySQL (pool) + instance Drizzle
  db/schema.ts      definisi tabel Drizzle
  routes/users.ts   endpoint CRUD users
drizzle/            file migrasi hasil generate
drizzle.config.ts   konfigurasi Drizzle Kit
```

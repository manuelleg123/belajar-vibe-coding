import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL belum diset. Salin .env.example ke .env lalu sesuaikan.");
}

// Satu pool koneksi dipakai ulang di seluruh aplikasi.
export const pool = mysql.createPool(url);
export const db = drizzle(pool, { schema, mode: "default" });

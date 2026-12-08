import { eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "../db";
import { users } from "../db/schema";

const userBody = t.Object({
  name: t.String({ minLength: 1, maxLength: 100 }),
  email: t.String({ format: "email", maxLength: 255 }),
});

// Catatan: `id` divalidasi manual, bukan lewat schema `params`.
// Di Elysia 1.4.32 + Bun 1.4.5, schema `params` apa pun membuat request gagal (500)
// karena Elysia mencoba menulis ulang object params milik Bun yang tidak bisa diubah.
// Ganti ke `params: t.Object({ id: t.Numeric({ minimum: 1 }) })` jika sudah diperbaiki.
function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const invalidId = {
  error: "Input tidak valid",
  details: [{ path: "/id", message: "id harus bilangan bulat positif" }],
};
const notFound = { error: "User tidak ditemukan" };
const duplicateEmail = { error: "Email sudah terdaftar" };

// Cek error duplicate key MySQL (mis. email sudah dipakai).
// Drizzle membungkus error driver di properti `cause`.
function isDuplicateEntry(error: unknown): boolean {
  const e = error as { code?: string; cause?: { code?: string } };
  return e?.code === "ER_DUP_ENTRY" || e?.cause?.code === "ER_DUP_ENTRY";
}

async function findUser(id: number) {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user;
}

export const userRoutes = new Elysia({ prefix: "/users" })
  .get("/", () => db.select().from(users))

  .get("/:id", async ({ params, status }) => {
    const id = parseId(params.id);
    if (id === null) return status(400, invalidId);
    return (await findUser(id)) ?? status(404, notFound);
  })

  .post(
    "/",
    async ({ body, status }) => {
      try {
        const [created] = await db.insert(users).values(body).$returningId();
        return status(201, await findUser(created!.id));
      } catch (error) {
        if (isDuplicateEntry(error)) return status(409, duplicateEmail);
        throw error;
      }
    },
    { body: userBody },
  )

  .put(
    "/:id",
    async ({ params, body, status }) => {
      const id = parseId(params.id);
      if (id === null) return status(400, invalidId);
      if (!(await findUser(id))) return status(404, notFound);
      try {
        await db.update(users).set(body).where(eq(users.id, id));
        return findUser(id);
      } catch (error) {
        if (isDuplicateEntry(error)) return status(409, duplicateEmail);
        throw error;
      }
    },
    { body: t.Partial(userBody, { minProperties: 1 }) },
  )

  .delete("/:id", async ({ params, status }) => {
    const id = parseId(params.id);
    if (id === null) return status(400, invalidId);
    if (!(await findUser(id))) return status(404, notFound);
    await db.delete(users).where(eq(users.id, id));
    return status(204);
  });

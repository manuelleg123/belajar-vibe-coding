import { Elysia } from "elysia";
import { userRoutes } from "./routes/users";

const port = Number(process.env.PORT ?? 3000);

const app = new Elysia()
  .onError(({ code, error, status }) => {
    if (code === "VALIDATION") {
      return status(400, { error: "Input tidak valid", details: error.all });
    }
    if (code === "NOT_FOUND") {
      return status(404, { error: "Endpoint tidak ditemukan" });
    }
    console.error(error);
    return status(500, { error: "Terjadi kesalahan pada server" });
  })
  .get("/health", () => ({ status: "ok" }))
  .use(userRoutes)
  .listen(port);

console.log(`Server berjalan di http://${app.server?.hostname}:${app.server?.port}`);

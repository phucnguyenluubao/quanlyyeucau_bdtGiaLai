import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { requests } from "../../db/schema.js";
import { eq } from "drizzle-orm";

export default async (req: Request) => {
  const url = new URL(req.url);
  const action = url.searchParams.get("action") || "";
  const rawData = url.searchParams.get("data") || "{}";

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawData);
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON in data param" }, { status: 400 });
  }

  try {
    if (action === "getAll") {
      const rows = await db.select().from(requests);
      const data = rows.map((r) => ({
        id: r.id,
        unit: r.unit,
        content: r.content,
        phanHoi: r.phanHoi,
        status: r.status,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }));
      return Response.json({ ok: true, data });
    }

    if (action === "add") {
      const rec = payload.record as Record<string, string>;
      if (!rec || !rec.id) return Response.json({ ok: false, error: "Thiếu dữ liệu" }, { status: 400 });
      await db.insert(requests).values({
        id: rec.id,
        unit: rec.unit || "",
        content: rec.content || "",
        phanHoi: rec.phanHoi || "",
        status: rec.status || "Chờ xử lý",
        createdAt: rec.createdAt || "",
        updatedAt: rec.updatedAt || "",
      });
      return Response.json({ ok: true });
    }

    if (action === "update") {
      const rec = payload.record as Record<string, string>;
      if (!rec || !rec.id) return Response.json({ ok: false, error: "Thiếu id" }, { status: 400 });
      await db
        .update(requests)
        .set({
          unit: rec.unit,
          content: rec.content,
          phanHoi: rec.phanHoi,
          status: rec.status,
          updatedAt: rec.updatedAt,
        })
        .where(eq(requests.id, rec.id));
      return Response.json({ ok: true });
    }

    if (action === "delete") {
      const id = payload.id as string;
      if (!id) return Response.json({ ok: false, error: "Thiếu id" }, { status: 400 });
      await db.delete(requests).where(eq(requests.id, id));
      return Response.json({ ok: true });
    }

    if (action === "resetAll") {
      await db.delete(requests);
      return Response.json({ ok: true });
    }

    return Response.json({ ok: true, message: "API hoạt động. Truyền ?action=getAll|add|update|delete|resetAll" });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/requests",
};

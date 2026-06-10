import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { accounts } from "../../db/schema.js";
import { eq } from "drizzle-orm";

const DEFAULT_ACCOUNTS = [
  { id: "ptc", displayName: "Phòng Tổ Chức", unit: "Phòng Tổ Chức", role: "admin", pass: "PTC@2025" },
  { id: "pkt", displayName: "Phòng Kế Toán", unit: "Phòng Kế Toán", role: "unit", pass: "PKT@2025" },
  { id: "pbcvt", displayName: "Phòng Bán Hàng & CVTB", unit: "Phòng Bán Hàng & CVTB", role: "unit", pass: "PBCVT@2025" },
  { id: "pkty", displayName: "Phòng Kỹ Thuật", unit: "Phòng Kỹ Thuật", role: "unit", pass: "PKTY@2025" },
  { id: "bctt", displayName: "Bưu cục Trung tâm", unit: "Bưu cục Trung tâm", role: "unit", pass: "BCTT@2025" },
  { id: "bcpk", displayName: "Bưu cục Pleiku", unit: "Bưu cục Pleiku", role: "unit", pass: "BCPK@2025" },
  { id: "bcvh", displayName: "BCVH Quy Nhơn", unit: "BCVH Quy Nhơn", role: "unit", pass: "BCVH@2025" },
];

function nowStr() {
  return new Date().toLocaleString("vi-VN");
}

function rowToAccount(r: typeof accounts.$inferSelect) {
  return {
    id: r.id,
    displayName: r.displayName,
    unit: r.unitName,
    role: r.role,
    pass: r.password,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

async function seedIfEmpty() {
  const rows = await db.select().from(accounts);
  if (rows.length > 0) return;

  const now = nowStr();
  await db.insert(accounts).values(
    DEFAULT_ACCOUNTS.map((a) => ({
      id: a.id,
      displayName: a.displayName,
      unitName: a.unit,
      role: a.role,
      password: a.pass,
      createdAt: now,
      updatedAt: now,
    }))
  );
}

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
      await seedIfEmpty();
      const rows = await db.select().from(accounts);
      const data = rows.map(rowToAccount);
      return Response.json({ ok: true, data });
    }

    if (action === "add") {
      const rec = payload.record as Record<string, string>;
      if (!rec || !rec.id) return Response.json({ ok: false, error: "Thiếu dữ liệu" }, { status: 400 });
      const now = nowStr();
      await db.insert(accounts).values({
        id: rec.id,
        displayName: rec.displayName || "",
        unitName: rec.unit || "",
        role: rec.role || "unit",
        password: rec.pass || "",
        createdAt: rec.createdAt || now,
        updatedAt: rec.updatedAt || now,
      });
      return Response.json({ ok: true });
    }

    if (action === "update") {
      const rec = payload.record as Record<string, string>;
      if (!rec || !rec.id) return Response.json({ ok: false, error: "Thiếu id" }, { status: 400 });

      const existing = await db.select().from(accounts).where(eq(accounts.id, rec.id));
      if (existing.length === 0) {
        return Response.json({ ok: false, error: "Không tìm thấy tài khoản" }, { status: 404 });
      }

      const current = existing[0];
      await db
        .update(accounts)
        .set({
          displayName: rec.displayName ?? current.displayName,
          unitName: rec.unit ?? current.unitName,
          role: rec.role ?? current.role,
          password: rec.pass !== undefined && rec.pass !== "" ? rec.pass : current.password,
          updatedAt: rec.updatedAt || nowStr(),
        })
        .where(eq(accounts.id, rec.id));
      return Response.json({ ok: true });
    }

    if (action === "delete") {
      const id = payload.id as string;
      if (!id) return Response.json({ ok: false, error: "Thiếu id" }, { status: 400 });
      await db.delete(accounts).where(eq(accounts.id, id));
      return Response.json({ ok: true });
    }

    return Response.json({ ok: true, message: "API hoạt động. Truyền ?action=getAll|add|update|delete" });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/accounts",
};

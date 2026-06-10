import { pgTable, text } from "drizzle-orm/pg-core";

export const requests = pgTable("requests", {
  id: text("id").primaryKey(),
  unit: text("unit").notNull(),
  content: text("content").notNull(),
  phanHoi: text("phan_hoi").notNull().default(""),
  status: text("status").notNull().default("Chờ xử lý"),
  createdAt: text("created_at").notNull().default(""),
  updatedAt: text("updated_at").notNull().default(""),
});

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  unitName: text("unit_name").notNull(),
  role: text("role").notNull(),
  password: text("password").notNull(),
  createdAt: text("created_at").notNull().default(""),
  updatedAt: text("updated_at").notNull().default(""),
});

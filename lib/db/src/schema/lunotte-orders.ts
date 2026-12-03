import { pgTable, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const lunotteOrdersTable = pgTable("lunotte_orders", {
  id: text("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  idempotencyKey: text("idempotency_key").notNull().unique(),
  requestHash: text("request_hash").notNull(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  country: text("country").notNull(),
  lines: jsonb("lines").notNull(),
  subtotalFils: integer("subtotal_fils").notNull(),
  deliveryFeeFils: integer("delivery_fee_fils").notNull(),
  totalFils: integer("total_fils").notNull(),
  paymentMethod: text("payment_method").notNull().default("cod"),
  paymentStatus: text("payment_status").notNull().default("awaiting_payment"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export const insertLunotteOrderSchema = createInsertSchema(lunotteOrdersTable).omit({ createdAt: true });
export type InsertLunotteOrder = z.infer<typeof insertLunotteOrderSchema>;
export type LunotteOrder = typeof lunotteOrdersTable.$inferSelect;

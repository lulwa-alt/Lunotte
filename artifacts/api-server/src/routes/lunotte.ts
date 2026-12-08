import { Router, type IRouter, type RequestHandler } from "express";
import { createHash, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, lunotteOrdersTable } from "@workspace/db";
import {
  GetLunotteCatalogResponse, GetLunotteConfigResponse, QuoteLunotteCartBody,
  QuoteLunotteCartResponse, SendLunotteMessageBody, SendLunotteMessageResponse,
  PlaceLunotteOrderBody, PlaceLunotteOrderResponse,
} from "@workspace/api-zod";
import { getSupabaseCatalog } from "../lib/supabase-catalog";
import { isContactEnabled, storeConfig, quoteCart, settings, StoreValidationError } from "../lib/lunotte-store";

const router: IRouter = Router();
const safeErrorCode = (error: unknown): string => {
  if (typeof error !== "object" || error === null || !("code" in error)) return "unknown";
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" ? code : "unknown";
};

// Bounded, short-lived abuse protection; personal input is never used as a log key.
const attempts = new Map<string, { count: number; until: number }>();
const limit: RequestHandler = (req, res, next) => {
  const now = Date.now();
  for (const [key,value] of attempts) if (value.until < now) attempts.delete(key);
  if (attempts.size > 10000) {
    res.status(429).json({ error: "The store is busy. Please try again shortly." }); return;
  }
  const key = `${req.ip || req.socket.remoteAddress}:${req.path}`;
  const value = attempts.get(key) ?? { count: 0, until: now + 60000 };
  value.count += 1;
  attempts.set(key,value);
  if (value.count > 8) {
    res.status(429).json({ error: "Too many attempts. Please wait a minute and try again." }); return;
  }
  next();
};

router.get("/lunotte/catalog", async (req,res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const catalog = await getSupabaseCatalog();
    res.json(GetLunotteCatalogResponse.parse(catalog));
  } catch (error) {
    req.log.error({ code: safeErrorCode(error) }, "LUNOTTE product catalog could not be loaded");
    res.status(503).json({ error: "The product catalog is temporarily unavailable. Please try again." });
  }
});
router.get("/lunotte/config", async (req,res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const catalog = await getSupabaseCatalog();
    res.json(GetLunotteConfigResponse.parse(storeConfig(catalog)));
  } catch (error) {
    req.log.error({ code: safeErrorCode(error) }, "LUNOTTE store configuration could not be loaded");
    res.status(503).json({ error: "The store configuration is temporarily unavailable. Please try again." });
  }
});
router.post("/lunotte/quote", async (req,res): Promise<void> => {
  const parsed = QuoteLunotteCartBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Please review your bag and quantities." }); return; }
  try {
    const catalog = await getSupabaseCatalog();
    res.json(QuoteLunotteCartResponse.parse(quoteCart(parsed.data.lines, catalog)));
  }
  catch(error) {
    if (error instanceof StoreValidationError) { res.status(400).json({ error: error.message }); return; }
    req.log.error({ code: safeErrorCode(error) }, "LUNOTTE cart quote could not load the product catalog");
    res.status(503).json({ error: "The product catalog is temporarily unavailable. Please try again." });
  }
});

router.post("/lunotte/contact", limit, async (req,res): Promise<void> => {
  const parsed = SendLunotteMessageBody.safeParse(req.body);
  if (!parsed.success || !parsed.data.name.trim() || !parsed.data.message.trim()) {
    res.status(400).json({ error: "Enter your name, a valid email address and a message of at least 10 characters." }); return;
  }
  if (parsed.data.website) { res.status(400).json({ error: "This message could not be accepted. Please try again." }); return; }
  if (!isContactEnabled()) {
    res.status(503).json({ error: "Message delivery is not configured yet. Your message has not been sent or stored locally." }); return;
  }
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 15000);
  try {
    const message = parsed.data;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: abort.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
      body: JSON.stringify({
        from: settings.contactFrom, to: settings.contactTo,
        reply_to: message.email,
        subject: "LUNOTTE website enquiry",
        text: `Name: ${message.name}\nEmail: ${message.email}\n\n${message.message}`,
      }),
    });
    if (!response.ok) {
      req.log.warn({ status: response.status }, "LUNOTTE contact provider did not accept delivery");
      res.status(503).json({ error: "Your message could not be sent. Please try again later." }); return;
    }
    const result = await response.json() as { id?: string };
    if (!result.id) throw new Error("Email provider returned no receipt");
    res.status(201).json(SendLunotteMessageResponse.parse({ id: result.id, message: "Your message has been accepted for delivery to LUNOTTE. Thank you for getting in touch." }));
  } catch {
    req.log.warn("LUNOTTE contact delivery failed");
    res.status(503).json({ error: "We could not confirm that your message was sent. Please try again later." });
  } finally { clearTimeout(timer); }
});

router.post("/lunotte/orders", limit, async (req,res): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");
  const parsed = PlaceLunotteOrderBody.safeParse(req.body);
  if (!parsed.success || !parsed.data.name.trim() || !parsed.data.address.trim()) {
    res.status(400).json({ error: "Review the customer details, delivery address, selected products and payment method." }); return;
  }
  const input = parsed.data;
  const requestHash = createHash("sha256").update(JSON.stringify(input)).digest("hex");
  const receipt = (row: { orderNumber: string; totalFils: number }) => PlaceLunotteOrderResponse.parse({
    orderNumber: row.orderNumber, totalFils: row.totalFils, paymentStatus: "awaiting_payment",
    paymentMethod: "cod", currency: "KWD", message: "Your Cash on Delivery order has been received. Payment is awaiting collection on delivery; you have not been charged online.",
  });
  try {
    const [previous] = await db.select().from(lunotteOrdersTable).where(eq(lunotteOrdersTable.idempotencyKey, input.idempotencyKey));
    if (previous) {
      if (previous.requestHash !== requestHash) { res.status(409).json({ error: "This checkout reference was already used for different details. Please review checkout again." }); return; }
      res.status(201).json(receipt(previous)); return;
    }
    let catalog: Awaited<ReturnType<typeof getSupabaseCatalog>>;
    try {
      catalog = await getSupabaseCatalog();
    } catch (error) {
      req.log.error({ code: safeErrorCode(error) }, "LUNOTTE order could not load the product catalog");
      res.status(503).json({ error: "The product catalog is temporarily unavailable. Your bag has been kept; please retry." }); return;
    }
    const quote = quoteCart(input.lines, catalog);
    if (!quote.checkoutEnabled || quote.totalFils === null || quote.deliveryFeeFils === null) {
      res.status(503).json({ error: quote.reasons.join(" ") || "Ordering is not yet enabled." }); return;
    }
    if (input.paymentMethod !== "cod" || !settings.codEnabled) {
      res.status(400).json({ error: "This payment method is not enabled." }); return;
    }
    if (input.country !== settings.deliveryCountry) {
      res.status(400).json({ error: "Delivery to this country is not configured." }); return;
    }
    if (input.expectedTotalFils !== quote.totalFils) {
      res.status(409).json({ error: "Your order total has changed. Please review the latest total before placing the order." }); return;
    }
    const id = randomUUID();
    const [created] = await db.insert(lunotteOrdersTable).values({
      id, orderNumber: `LUN-${id.replaceAll("-","").slice(0,12).toUpperCase()}`,
      idempotencyKey: input.idempotencyKey, requestHash,
      customerName: input.name.trim(), phone: input.phone.trim(), address: input.address.trim(),
      country: input.country, lines: quote.lines, subtotalFils: quote.subtotalFils,
      deliveryFeeFils: quote.deliveryFeeFils, totalFils: quote.totalFils,
      paymentMethod: "cod", paymentStatus: "awaiting_payment",
    }).onConflictDoNothing({ target: lunotteOrdersTable.idempotencyKey }).returning();
    if (!created) {
      const [concurrent] = await db.select().from(lunotteOrdersTable).where(eq(lunotteOrdersTable.idempotencyKey,input.idempotencyKey));
      if (!concurrent || concurrent.requestHash !== requestHash) { res.status(409).json({ error: "Checkout is already being processed with different details." }); return; }
      res.status(201).json(receipt(concurrent)); return;
    }
    res.status(201).json(receipt(created));
  } catch(error) {
    if (error instanceof StoreValidationError) { res.status(400).json({ error: error.message }); return; }
    req.log.error("LUNOTTE order could not be saved");
    res.status(503).json({ error: "Your order could not be confirmed. Your bag has been kept; please retry with the same checkout reference." });
  }
});
export default router;

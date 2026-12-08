import pg from "pg";
import type { Pool as PgPool } from "pg";
import { GetLunotteCatalogResponse } from "@workspace/api-zod";
import { logger } from "./logger";

const { Pool } = pg;

type ProductRow = {
  id: string;
  name: string;
  descriptor: string;
  description: string;
  category: string;
  price_fils: number | null;
  draft_price: boolean;
  concept: boolean;
  new_arrival: boolean;
  care: string;
  materials: string | null;
  dimensions: string | null;
  details: string;
  colours: unknown;
};

type Catalog = ReturnType<typeof GetLunotteCatalogResponse.parse>;

let pool: PgPool | undefined;

function getPool(): PgPool {
  const connectionString = process.env.SUPABASE_DB_URL;
  if (!connectionString) {
    throw new Error("SUPABASE_DB_URL must be configured for the product catalog.");
  }

  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 30_000,
    });
    pool.on("error", (error) => {
      const code =
        "code" in error && typeof error.code === "string"
          ? error.code
          : "unknown";
      logger.error(
        { code },
        "Supabase product catalog database connection failed",
      );
    });
  }

  return pool;
}

export async function getSupabaseCatalog(): Promise<Catalog> {
  const result = await getPool().query<ProductRow>(`
    SELECT
      id,
      name,
      descriptor,
      description,
      category,
      price_fils,
      draft_price,
      concept,
      new_arrival,
      care,
      materials,
      dimensions,
      details,
      colours
    FROM public.products
    ORDER BY sort_order ASC, id ASC
  `);

  if (result.rows.length === 0) {
    throw new Error("Supabase product catalog is empty.");
  }

  return GetLunotteCatalogResponse.parse(
    result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      descriptor: row.descriptor,
      description: row.description,
      category: row.category,
      priceFils: row.price_fils,
      draftPrice: row.draft_price,
      concept: row.concept,
      newArrival: row.new_arrival,
      care: row.care,
      materials: row.materials,
      dimensions: row.dimensions,
      details: row.details,
      colours: row.colours,
    })),
  );
}

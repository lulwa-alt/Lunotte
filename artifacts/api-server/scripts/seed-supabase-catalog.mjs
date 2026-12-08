import { readFile } from "node:fs/promises";
import pg from "pg";

const { Client } = pg;
const catalogUrl = new URL("../src/data/lunotte-catalog.json", import.meta.url);
const catalog = JSON.parse(await readFile(catalogUrl, "utf8"));

function stableJson(value) {
  if (Array.isArray(value)) {
    return `[${value.map(stableJson).join(",")}]`;
  }
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function matchingProduct(row, product) {
  const databaseProduct = {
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
    dimensions: row.dimensions,
    materials: row.materials,
    details: row.details,
    colours: row.colours,
  };

  return stableJson(databaseProduct) === stableJson(product);
}

async function seedCatalog() {
  const databaseUrl = process.env.SUPABASE_DB_URL?.trim();
  const projectUrl = process.env.VITE_SUPABASE_URL?.trim();
  if (!databaseUrl || !projectUrl) {
    throw new Error("Required Supabase connection variables are unavailable.");
  }

  const database = new URL(databaseUrl);
  const projectRef = new URL(projectUrl).hostname.toLowerCase().split(".")[0];
  const databaseHost = database.hostname.toLowerCase();
  const databaseUser = decodeURIComponent(database.username);
  const matchesProject =
    databaseHost === `db.${projectRef}.supabase.co` ||
    (databaseHost.endsWith(".pooler.supabase.com") &&
      databaseUser.endsWith(`.${projectRef}`));

  if (!["postgres:", "postgresql:"].includes(database.protocol) || !matchesProject) {
    throw new Error("The database URI does not match the configured Supabase project.");
  }

  const client = new Client({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 12_000,
  });

  try {
    await client.connect();
    await client.query("BEGIN");
    await client.query("LOCK TABLE public.products IN SHARE ROW EXCLUSIVE MODE");

    const sortOrderColumn = await client.query(
      "SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'products' AND column_name = 'sort_order') AS exists",
    );
    const hasSortOrder = sortOrderColumn.rows[0].exists;

    const existingRows = await client.query(`
      SELECT
        id, name, descriptor, description, category, price_fils,
        draft_price, concept, new_arrival, care, materials, dimensions,
        details, colours${hasSortOrder ? ", sort_order" : ""}
      FROM public.products
    `);
    const sourceById = new Map(catalog.map((product) => [product.id, product]));
    const sourceOrder = new Map(catalog.map((product, index) => [product.id, index]));

    let mismatchedRows = 0;
    let unexpectedRows = 0;
    for (const row of existingRows.rows) {
      const product = sourceById.get(row.id);
      if (!product) {
        unexpectedRows += 1;
        continue;
      }
      if (!matchingProduct(row, product)) mismatchedRows += 1;
      if (
        hasSortOrder &&
        row.sort_order !== null &&
        row.sort_order !== sourceOrder.get(row.id)
      ) {
        mismatchedRows += 1;
      }
    }

    if (mismatchedRows > 0 || unexpectedRows > 0) {
      await client.query("ROLLBACK");
      console.log(
        JSON.stringify({
          seeded: false,
          reason: "Existing Supabase product rows differ from the storefront catalog.",
          mismatchedRows,
          unexpectedRows,
        }),
      );
      process.exitCode = 1;
      return;
    }

    if (!hasSortOrder) {
      await client.query("ALTER TABLE public.products ADD COLUMN sort_order integer");
    }

    let insertedCount = 0;
    for (const [sortOrder, product] of catalog.entries()) {
      const existing = existingRows.rows.find((row) => row.id === product.id);
      if (existing) {
        await client.query(
          "UPDATE public.products SET sort_order = $1 WHERE id = $2 AND sort_order IS NULL",
          [sortOrder, product.id],
        );
        continue;
      }

      const inserted = await client.query(
        `INSERT INTO public.products (
          id, name, descriptor, description, category, price_fils,
          draft_price, concept, new_arrival, care, materials, dimensions,
          details, colours, sort_order
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
          $14::jsonb, $15
        )
        ON CONFLICT (id) DO NOTHING
        RETURNING id`,
        [
          product.id,
          product.name,
          product.descriptor,
          product.description,
          product.category,
          product.priceFils,
          product.draftPrice,
          product.concept,
          product.newArrival,
          product.care,
          product.materials,
          product.dimensions,
          product.details,
          JSON.stringify(product.colours),
          sortOrder,
        ],
      );
      insertedCount += inserted.rowCount ?? 0;
    }

    await client.query("ALTER TABLE public.products ALTER COLUMN sort_order SET NOT NULL");

    const seededRows = await client.query(`
      SELECT
        id, name, descriptor, description, category, price_fils,
        draft_price, concept, new_arrival, care, materials, dimensions,
        details, colours, sort_order
      FROM public.products
      ORDER BY sort_order ASC, id ASC
    `);
    const exactCatalog =
      seededRows.rowCount === catalog.length &&
      seededRows.rows.every((row, index) => {
        const product = catalog[index];
        return (
          row.sort_order === index &&
          matchingProduct(row, product)
        );
      });

    if (!exactCatalog) {
      throw new Error("The seeded Supabase catalog did not match the source catalog.");
    }

    await client.query("COMMIT");
    console.log(
      JSON.stringify({
        seeded: true,
        insertedCount,
        productCount: seededRows.rowCount,
        ordered: true,
      }),
    );
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    const code =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof error.code === "string"
        ? error.code
        : "catalog_seed_failed";
    console.error(JSON.stringify({ seeded: false, errorCode: code }));
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
}

await seedCatalog();

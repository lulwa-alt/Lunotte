import { GetLunotteCatalogResponse, type LunotteCartLine } from "@workspace/api-zod";
import settings from "../data/lunotte-settings.json";

type Catalog = ReturnType<typeof GetLunotteCatalogResponse.parse>;

export { settings };
export class StoreValidationError extends Error {}

export function isContactEnabled() {
  return Boolean(process.env.RESEND_API_KEY && settings.contactTo && settings.contactFrom);
}

export function storeConfig(catalog: Catalog) {
  const missingConfiguration: string[] = [];
  const pricesAreDraft = !settings.pricesApproved || catalog.some(p => p.priceFils !== null && p.draftPrice);
  if (pricesAreDraft) missingConfiguration.push("Review and approve the editable draft bag prices.");
  if (!settings.storeOpen) missingConfiguration.push("The owner must approve the storefront and open ordering.");
  if (settings.deliveryFeeFils === null) missingConfiguration.push("Set the delivery charge and confirm delivery areas.");
  if (!settings.codEnabled) missingConfiguration.push("Enable Cash on Delivery after confirming order fulfilment.");
  const contactEnabled = isContactEnabled();
  if (!contactEnabled) missingConfiguration.push("Connect Resend, a verified sender and the store's contact recipient.");
  if (!settings.instagramUrl) missingConfiguration.push("Add the official Instagram account URL.");
  if (catalog.some(p => p.category === "blankets" && p.priceFils === null))
    missingConfiguration.push("Set the blanket sizes, materials and approved fixed prices before selling them.");
  missingConfiguration.push("KNET and card payments require merchant approval and a configured Tap or MyFatoorah gateway.");
  const checkoutEnabled = settings.storeOpen && !pricesAreDraft && settings.deliveryFeeFils !== null && settings.codEnabled;
  return {
    currency: "KWD" as const,
    slogan: "Where Every Detail Matters.",
    pricesAreDraft,
    checkoutEnabled,
    // Only implemented and explicitly enabled payment methods can be advertised.
    paymentMethods: settings.codEnabled ? [{ id: "cod" as const, label: "Cash on Delivery" }] : [],
    deliveryFeeFils: settings.deliveryFeeFils as number | null,
    shippingText: settings.shippingText,
    returnsText: settings.returnsText,
    contactEnabled,
    instagramUrl: settings.instagramUrl as string | null,
    missingConfiguration,
  };
}

export function quoteCart(inputLines: LunotteCartLine[], catalog: Catalog) {
  const normalized = new Map<string, LunotteCartLine>();
  for (const line of inputLines) {
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) throw new StoreValidationError("Choose a quantity between 1 and 20.");
    const key = `${line.productId}:${line.colour}`;
    const existing = normalized.get(key);
    const quantity = (existing?.quantity ?? 0) + line.quantity;
    if (quantity > 20) throw new StoreValidationError("The maximum quantity per colour is 20.");
    normalized.set(key, { ...line, quantity });
  }
  const reasons: string[] = [];
  const lines = [...normalized.values()].map((line) => {
    const product = catalog.find(p => p.id === line.productId);
    if (!product) throw new StoreValidationError("An item is no longer available. Please review your bag.");
    if (!product.colours.some(c => c.name === line.colour)) throw new StoreValidationError(`Please choose an available colour for ${product.name}.`);
    if (product.priceFils === null) throw new StoreValidationError(`${product.name} is an editorial preview and is not available to order.`);
    if (product.concept) reasons.push(`${product.name} is a design concept; physical availability requires owner approval.`);
    return { ...line, name: product.name, unitPriceFils: product.priceFils, lineTotalFils: product.priceFils * line.quantity };
  });
  const config = storeConfig(catalog);
  if (config.pricesAreDraft) reasons.push("Draft prices need the store owner's approval.");
  if (!settings.storeOpen) reasons.push("Ordering has not opened.");
  if (config.deliveryFeeFils === null) reasons.push("The delivery fee has not been configured.");
  if (!settings.codEnabled) reasons.push("No payment method is enabled.");
  const subtotalFils = lines.reduce((sum,line) => sum + line.lineTotalFils, 0);
  return {
    lines, subtotalFils, deliveryFeeFils: config.deliveryFeeFils,
    totalFils: config.deliveryFeeFils === null ? null : subtotalFils + config.deliveryFeeFils,
    currency: "KWD" as const,
    checkoutEnabled: config.checkoutEnabled && reasons.length === 0,
    reasons: [...new Set(reasons)],
  };
}

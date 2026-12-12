import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent, TouchEvent } from "react";
import {
  ArrowLeft, ArrowRight, ShoppingBag as Bag, Heart, Menu, Minus, Plus, X,
} from "lucide-react";
import {
  useGetLunotteCatalog, useGetLunotteConfig, usePlaceLunotteOrder,
  useQuoteLunotteCart, useSendLunotteMessage,
} from "@workspace/api-client-react";
import type {
  LunotteOrderReceipt, LunotteProduct, LunotteQuote,
} from "@workspace/api-client-react";
import { useBoutiqueHistory } from "@/hooks/useBoutiqueHistory";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";

const AuthPage = lazy(() => import("@/pages/AuthPage"));

type CartLine = { key: string; productId: string; colour: string; quantity: number };
type QuoteState = { signature: string; quote: LunotteQuote };
type FormValues = { name: string; phone: string; address: string; email: string; message: string };
const cartStorageKey = "lunotte-demo-cart";
const wishlistStorageKey = "lunotte-wishlist";
const receiptStorageKey = "lunotte-recent-order";
const stripeTestPaymentUrl = "https://buy.stripe.com/test_14A7sNcvn9sM0XDedh5ZC00";
const asset = (src?: string) => {
  if (!src) return "";
  if (/^(https?:)?\/\//.test(src) || src.startsWith("data:")) return src;
  return `${import.meta.env.BASE_URL}${src.replace(/^\/+/, "")}`;
};
const productColours = (product: LunotteProduct) => product.colours.filter((colour) => colour.name !== "Bright Pink");
const formatKD = (fils: number) => `KD ${(fils / 1000).toFixed(3)}`;
const errorText = (error: unknown, fallback: string) => {
  if (error && typeof error === "object") {
    const candidate = error as { message?: unknown; data?: { error?: unknown }; response?: { data?: { error?: unknown } } };
    if (typeof candidate.data?.error === "string") return candidate.data.error;
    if (typeof candidate.response?.data?.error === "string") return candidate.response.data.error;
    if (typeof candidate.message === "string" && candidate.message) return candidate.message;
  }
  return fallback;
};
const validViews = new Set([
  "home", "shop-all", "crochet-bags", "crochet-blankets", "new-arrivals",
  "about", "discover", "contact", "cart", "checkout", "wishlist", "faq",
  "shipping-returns", "care", "confirmation", "login", "signup", "account",
]);
const readStoredArray = (key: string): unknown[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
};
const uniqueCart = (lines: CartLine[]) => lines.reduce<CartLine[]>((all, line) => {
  const existing = all.find((entry) => entry.key === line.key);
  if (existing) existing.quantity = Math.min(20, existing.quantity + line.quantity);
  else all.push({ ...line, quantity: Math.min(20, line.quantity) });
  return all;
}, []);

export default function Lunotte() {
  const catalogQuery = useGetLunotteCatalog();
  const configQuery = useGetLunotteConfig();
  const quoteMutation = useQuoteLunotteCart();
  const messageMutation = useSendLunotteMessage();
  const orderMutation = usePlaceLunotteOrder();
  const auth = useSupabaseAuth();
  const products = catalogQuery.data ?? [];
  const config = configQuery.data;
  const [activeProductId, setActiveProductId] = useState("");
  const [selectedColour, setSelectedColour] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [wishlistReady, setWishlistReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const [desktopShopOpen, setDesktopShopOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quoteState, setQuoteState] = useState<QuoteState | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [messageFeedback, setMessageFeedback] = useState("");
  const [messageError, setMessageError] = useState("");
  const [formValues, setFormValues] = useState<FormValues>({ name: "", phone: "", address: "", email: "", message: "" });
  const [paymentMethod, setPaymentMethod] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [receipt, setReceipt] = useState<LunotteOrderReceipt | null>(null);
  const [historyPayload, setHistoryPayload] = useState<{ colour?: string; quantity?: number; galleryIndex?: number }>();
  const quoteRequestRef = useRef(0);
  const quoteMutateRef = useRef(quoteMutation.mutateAsync);
  quoteMutateRef.current = quoteMutation.mutateAsync;
  const messageMutateRef = useRef(messageMutation.mutateAsync);
  messageMutateRef.current = messageMutation.mutateAsync;
  const orderMutateRef = useRef(orderMutation.mutateAsync);
  orderMutateRef.current = orderMutation.mutateAsync;
  const idempotencyRef = useRef({ signature: "", key: "" });
  const zoomCloseRef = useRef<HTMLButtonElement>(null);
  const zoomTriggerRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<number | null>(null);
  const hydratedCartRef = useRef(false);
  const restoreHistory = useCallback((payload?: { colour?: string; quantity?: number; galleryIndex?: number }) => {
    setHistoryPayload(payload);
    if (payload?.colour) setSelectedColour(payload.colour);
    if (typeof payload?.quantity === "number") setQuantity(payload.quantity);
    if (typeof payload?.galleryIndex === "number") setGalleryIndex(payload.galleryIndex);
  }, []);
  const isValidView = useCallback((candidate: string) =>
    validViews.has(candidate) || (candidate.startsWith("product:") && candidate.length > 8), []);
  const { view, navigate, back, replaceEntry } = useBoutiqueHistory(isValidView, restoreHistory);
  const activeProduct = products.find((product) => product.id === activeProductId)
    ?? products.find((product) => product.id === view.slice(8))
    ?? products[0];
  const selected = activeProduct ? productColours(activeProduct).find((colour) => colour.name === selectedColour)
    ?? productColours(activeProduct)[0] : undefined;
  const gallery = selected?.gallery ?? [];
  const currentImage = gallery[Math.min(galleryIndex, Math.max(0, gallery.length - 1))];
  const productView = view.startsWith("product:");
  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const basketSignature = useMemo(() => JSON.stringify(cart.map(({ productId, colour, quantity: count }) => ({ productId, colour, quantity: count }))), [cart]);
  const currentQuote = quoteState?.signature === basketSignature ? quoteState.quote : null;
  const quoteLine = useCallback((line: CartLine) =>
    currentQuote?.lines.find((item) => item.productId === line.productId && item.colour === line.colour), [currentQuote]);

  useEffect(() => {
    if (!catalogQuery.isSuccess || hydratedCartRef.current) return;
    hydratedCartRef.current = true;
    const hydrated = readStoredArray(cartStorageKey).flatMap((entry): CartLine[] => {
      if (!entry || typeof entry !== "object") return [];
      const line = entry as Partial<CartLine>;
      const product = products.find((item) => item.id === line.productId);
      if (!product || typeof line.colour !== "string") return [];
      const colour = line.colour === "Bright Pink"
        ? productColours(product).find((item) => item.name === "Dusty Rose")
        : productColours(product).find((item) => item.name === line.colour);
      const count = Number(line.quantity);
      if (!colour || !Number.isSafeInteger(count) || count < 1) return [];
      return [{ key: `${product.id}:${colour.name}`, productId: product.id, colour: colour.name, quantity: Math.min(20, count) }];
    });
    setCart(uniqueCart(hydrated));
    setWishlist(readStoredArray(wishlistStorageKey).filter((id): id is string =>
      typeof id === "string" && products.some((product) => product.id === id)));
    setWishlistReady(true);
    setCartReady(true);
  }, [catalogQuery.isSuccess, products]);

  useEffect(() => {
    if (!cartReady) return;
    try { localStorage.setItem(cartStorageKey, JSON.stringify(cart)); } catch { /* usable in memory when storage is restricted */ }
  }, [cart, cartReady]);
  useEffect(() => {
    if (!wishlistReady) return;
    try { localStorage.setItem(wishlistStorageKey, JSON.stringify(wishlist)); } catch { /* wishlist remains available in memory */ }
  }, [wishlist, wishlistReady]);
  useEffect(() => {
    if (!cartReady || cart.length === 0) {
      setQuoteState(null);
      setQuoteError("");
      return;
    }
    const requestId = ++quoteRequestRef.current;
    const signature = basketSignature;
    setQuoteError("");
    void quoteMutateRef.current({ data: { lines: cart.map(({ productId, colour, quantity: count }) => ({ productId, colour, quantity: count })) } })
      .then((quote) => {
        if (requestId === quoteRequestRef.current) setQuoteState({ signature, quote });
      })
      .catch((error: unknown) => {
        if (requestId === quoteRequestRef.current) setQuoteError(errorText(error, "We could not refresh the basket quote. Please try again."));
      });
  }, [cart, cartReady, basketSignature]);

  useEffect(() => {
    if (productView) {
      const id = view.slice(8);
      const product = products.find((item) => item.id === id);
      if (product) {
        setActiveProductId(id);
        setSelectedColour((colour) => productColours(product).some((item) => item.name === colour) ? colour : productColours(product)[0]?.name ?? "");
        setAdded(false);
      }
    }
  }, [products, productView, view]);
  useEffect(() => {
    if (!productView || !activeProduct) return;
    if (historyPayload) {
      if (historyPayload.colour && productColours(activeProduct).some((item) => item.name === historyPayload.colour)) setSelectedColour(historyPayload.colour);
      if (typeof historyPayload.quantity === "number") setQuantity(historyPayload.quantity);
      if (typeof historyPayload.galleryIndex === "number") setGalleryIndex(historyPayload.galleryIndex);
      setHistoryPayload(undefined);
    }
    replaceEntry({ colour: selectedColour, quantity, galleryIndex });
  }, [activeProduct, galleryIndex, historyPayload, productView, quantity, replaceEntry, selectedColour]);
  useEffect(() => {
    if (!productView || !activeProduct) return;
    productColours(activeProduct).forEach((colour) => colour.gallery.forEach(({ src }) => {
      const image = new Image();
      image.src = asset(src);
    }));
  }, [activeProduct, productView]);

  const meta = useMemo(() => {
    if (productView && activeProduct) return { title: `${activeProduct.name} | LUNOTTE`, description: activeProduct.description };
    const titles: Record<string, { title: string; description: string }> = {
      home: { title: "LUNOTTE | Crochet, considered", description: "A Kuwait crochet boutique for tactile bags and blankets, shaped by a considered eye." },
      "shop-all": { title: "Shop the collection | LUNOTTE", description: "Explore LUNOTTE crochet bags and blankets." },
      "crochet-bags": { title: "Crochet bags | LUNOTTE", description: "Discover the LUNOTTE crochet bag collection." },
      "crochet-blankets": { title: "Crochet blankets | LUNOTTE", description: "Explore tactile crochet blankets from LUNOTTE." },
      "new-arrivals": { title: "New arrivals | LUNOTTE", description: "The latest designs from LUNOTTE." },
      about: { title: "About LUNOTTE", description: "The point of view behind LUNOTTE's tactile crochet pieces." },
      discover: { title: "Discover LUNOTTE", description: "Get to know the collections and details behind LUNOTTE." },
      contact: { title: "Contact LUNOTTE", description: "Get in touch with LUNOTTE." },
      cart: { title: "Shopping bag | LUNOTTE", description: "Review your LUNOTTE shopping bag." },
      checkout: { title: "Checkout | LUNOTTE", description: "Review your LUNOTTE order details." },
      wishlist: { title: "Saved pieces | LUNOTTE", description: "Your saved LUNOTTE pieces." },
      faq: { title: "Frequently asked questions | LUNOTTE", description: "Answers to common questions about LUNOTTE." },
      "shipping-returns": { title: "Shipping & returns | LUNOTTE", description: "Shipping and returns information from LUNOTTE." },
      care: { title: "Care | LUNOTTE", description: "Care information for LUNOTTE crochet pieces." },
      confirmation: { title: "Order confirmation | LUNOTTE", description: "Your LUNOTTE order confirmation." },
      login: { title: "Log in | LUNOTTE", description: "Log in to your LUNOTTE account." },
      signup: { title: "Create an account | LUNOTTE", description: "Create a LUNOTTE account with your email address." },
      account: { title: "Your account | LUNOTTE", description: "Manage your LUNOTTE account session." },
    };
    return titles[view] ?? { title: "LUNOTTE", description: "A considered crochet boutique." };
  }, [activeProduct, productView, view]);
  useEffect(() => {
    document.title = meta.title;
    const description = document.querySelector('meta[name="description"]') ?? document.createElement("meta");
    description.setAttribute("name", "description");
    description.setAttribute("content", meta.description);
    if (!description.parentElement) document.head.appendChild(description);
    const ogTitle = document.querySelector('meta[property="og:title"]') ?? document.createElement("meta");
    ogTitle.setAttribute("property", "og:title");
    ogTitle.setAttribute("content", meta.title);
    if (!ogTitle.parentElement) document.head.appendChild(ogTitle);
    const ogDescription = document.querySelector('meta[property="og:description"]') ?? document.createElement("meta");
    ogDescription.setAttribute("property", "og:description");
    ogDescription.setAttribute("content", meta.description);
    if (!ogDescription.parentElement) document.head.appendChild(ogDescription);
  }, [meta]);

  useEffect(() => {
    if (!zoomOpen) return;
    zoomCloseRef.current?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setZoomOpen(false);
      if (event.key === "ArrowRight") setGalleryIndex((index) => gallery.length ? (index + 1) % gallery.length : index);
      if (event.key === "ArrowLeft") setGalleryIndex((index) => gallery.length ? (index + gallery.length - 1) % gallery.length : index);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (zoomTriggerRef.current) requestAnimationFrame(() => zoomTriggerRef.current?.focus());
    };
  }, [gallery.length, zoomOpen]);
  useEffect(() => {
    if (view !== "confirmation" || receipt) return;
    try {
      const stored: unknown = JSON.parse(sessionStorage.getItem(receiptStorageKey) ?? "null");
      if (stored && typeof stored === "object" && "orderNumber" in stored) setReceipt(stored as LunotteOrderReceipt);
    } catch { /* no persisted receipt */ }
  }, [receipt, view]);

  const go = useCallback((next: string) => {
    navigate(next);
    setMenuOpen(false);
    setDesktopShopOpen(false);
    setAdded(false);
    setZoomOpen(false);
  }, [navigate]);
  const openProduct = useCallback((product: LunotteProduct, selection?: Pick<CartLine, "colour" | "quantity">) => {
    setActiveProductId(product.id);
    setSelectedColour(productColours(product).find((colour) => colour.name === selection?.colour)?.name ?? productColours(product)[0]?.name ?? "");
    setGalleryIndex(0);
    setQuantity(selection?.quantity ?? 1);
    setHistoryPayload(undefined);
    go(`product:${product.id}`);
  }, [go]);
  const setLineQuantity = (line: CartLine, amount: number) => setCart((items) =>
    items.map((item) => item.key === line.key ? { ...item, quantity: Math.max(1, Math.min(20, amount)) } : item));
  const toggleWishlist = (productId: string) => setWishlist((items) =>
    items.includes(productId) ? items.filter((item) => item !== productId) : [...items, productId]);
  const addToCart = () => {
    if (!activeProduct || !selected || activeProduct.priceFils === null) return;
    const key = `${activeProduct.id}:${selected.name}`;
    setCart((current) => {
      const match = current.find((line) => line.key === key);
      return match
        ? current.map((line) => line.key === key ? { ...line, quantity: Math.min(20, line.quantity + quantity) } : line)
        : [...current, { key, productId: activeProduct.id, colour: selected.name, quantity: Math.min(20, quantity) }];
    });
    setAdded(true);
  };
  const productCard = (product: LunotteProduct) => {
    const firstColour = productColours(product)[0];
    const image = firstColour?.gallery[0];
    const isSaved = wishlist.includes(product.id);
    return <article className="product-card fade-up" key={product.id} data-testid={`card-product-${product.id}`}>
      <div className="product-card-image">
        <button className="product-photo-action" type="button" aria-label={`View ${product.name}`} onClick={() => openProduct(product)} data-testid={`open-product-${product.id}`}>
          {image && <img src={asset(image.src)} alt={`${product.name}${firstColour ? ` in ${firstColour.name}` : ""}`} loading="lazy" />}
          {product.newArrival && <span className="new-chip">New arrival</span>}
          {product.concept ? <span className="card-image-note">AI-generated design concept</span>
            : image?.generated && <span className="card-image-note">{image.label || "AI-generated colour preview"}</span>}
        </button>
        <button className="wishlist-heart" type="button" aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isSaved} onClick={() => toggleWishlist(product.id)} data-testid={`wishlist-${product.id}`}>
          <Heart size={16} fill={isSaved ? "currentColor" : "none"} strokeWidth={1.5} />
        </button>
      </div>
      <div className="product-card-meta">
        <div>
          <button className="product-title" type="button" onClick={() => openProduct(product)} data-testid={`product-title-${product.id}`}>{product.name}</button>
          <p className="product-desc">{product.descriptor}</p>
          <p className="color-count">{productColours(product).length} considered colour{productColours(product).length === 1 ? "" : "s"}</p>
        </div>
        <div>
          {product.priceFils !== null && <p className="product-price">{formatKD(product.priceFils)}</p>}
          {product.draftPrice && <span className="price-draft">Owner review</span>}
          {product.priceFils === null && <span className="price-draft">Editorial preview</span>}
        </div>
      </div>
    </article>;
  };
  const catalogPage = view === "shop-all" || view === "crochet-bags" || view === "crochet-blankets" || view === "new-arrivals";
  let visibleProducts = products;
  if (view === "crochet-bags") visibleProducts = products.filter((product) => product.category === "bags");
  if (view === "crochet-blankets") visibleProducts = products.filter((product) => product.category === "blankets");
  if (view === "new-arrivals") visibleProducts = products.filter((product) => product.newArrival);
  const heading: Record<string, { title: string; copy: string }> = {
    "shop-all": { title: "The collection", copy: "A considered collection of tactile pieces, made to bring texture into everyday life." },
    "crochet-bags": { title: "Crochet bags", copy: "Distinctive silhouettes, shaped by touch and made personal in colour." },
    "crochet-blankets": { title: "Crochet blankets", copy: "Quietly tactile layers for unhurried moments at home." },
    "new-arrivals": { title: "Just arrived", copy: "New forms and fresh points of view from the LUNOTTE collection." },
  };

  const submitContact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    setMessageError("");
    setMessageFeedback("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await messageMutateRef.current({ data: {
        name: String(form.get("name") ?? "").trim(),
        email: String(form.get("email") ?? "").trim(),
        message: String(form.get("message") ?? "").trim(),
      } });
      setMessageFeedback(response.message);
      formElement.reset();
    } catch (error) {
      setMessageError(errorText(error, "Your note could not be sent. Please try again."));
    }
  };

  const cartSubtotal = currentQuote?.subtotalFils;
  const quoteReasons = currentQuote?.reasons ?? [];
  const hasDraftCart = cart.some((line) => products.find((product) => product.id === line.productId)?.draftPrice);
  const hasUnpricedCart = cart.some((line) => products.find((product) => product.id === line.productId)?.priceFils === null);
  const checkoutAvailable = Boolean(config?.checkoutEnabled && !config?.pricesAreDraft && currentQuote?.checkoutEnabled
    && currentQuote.totalFils !== null && paymentMethod === "cod" && config.paymentMethods.some((method) => method.id === "cod"));
  const checkoutReasons = [...new Set([
    ...(config?.missingConfiguration ?? []),
    ...quoteReasons,
    ...(config?.pricesAreDraft ? ["Prices are draft and require owner approval before live orders."] : []),
    ...(!config?.checkoutEnabled ? ["Checkout is not enabled yet."] : []),
    ...(hasDraftCart ? ["One or more bag prices are still marked for owner review."] : []),
    ...(hasUnpricedCart ? ["A blanket in this basket is an editorial preview and cannot be purchased yet."] : []),
    ...(config && !config.paymentMethods.some((method) => method.id === "cod") ? ["No supported payment method is configured for order submission."] : []),
  ])];
  const setFormValue = (field: keyof FormValues, value: string) => {
    setFormValues((current) => ({ ...current, [field]: value }));
    setCheckoutError("");
  };
  const placeOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCheckoutError("");
    if (!currentQuote || currentQuote.totalFils === null || paymentMethod !== "cod" || !checkoutAvailable) return;
    if (!formValues.name.trim() || formValues.name.trim().length < 2 || !/^\+?[0-9 ()-]{8,20}$/.test(formValues.phone.trim()) || formValues.address.trim().length < 12) {
      setCheckoutError("Please check your name, phone number and delivery address.");
      return;
    }
    const signature = `${basketSignature}|${formValues.name.trim()}|${formValues.phone.trim()}|${formValues.address.trim()}|${paymentMethod}`;
    if (idempotencyRef.current.signature !== signature) {
      idempotencyRef.current = { signature, key: globalThis.crypto?.randomUUID?.() ?? `lunotte-${Date.now()}-${Math.random().toString(36).slice(2)}` };
    }
    try {
      const order = await orderMutateRef.current({ data: {
        lines: cart.map(({ productId, colour, quantity: count }) => ({ productId, colour, quantity: count })),
        name: formValues.name.trim(),
        phone: formValues.phone.trim(),
        address: formValues.address.trim(),
        country: "KW",
        paymentMethod: "cod",
        idempotencyKey: idempotencyRef.current.key,
        expectedTotalFils: currentQuote.totalFils,
      } });
      setReceipt(order);
      try { sessionStorage.setItem(receiptStorageKey, JSON.stringify(order)); } catch { /* keep the current receipt in memory */ }
      setCart([]);
      idempotencyRef.current = { signature: "", key: "" };
      go("confirmation");
    } catch (error) {
      setCheckoutError(errorText(error, "We could not place the order. Your bag and details are still here; retry when ready."));
    }
  };

  const renderHeader = () => <header className="site-header">
    <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen}
      onClick={() => setMenuOpen((open) => !open)} data-testid="toggle-mobile-menu">
      {menuOpen ? <X size={21} /> : <Menu size={21} />}
    </button>
    <button className="brand" type="button" onClick={() => go("home")} aria-label="LUNOTTE home" data-testid="link-home-logo">
      <img src={asset("images/lunotte/lunotte-script-wordmark.svg")} alt="LUNOTTE" />
    </button>
    <nav className="desktop-nav" aria-label="Main navigation">
      <button className="nav-link" type="button" aria-current={view === "home" ? "page" : undefined} onClick={() => go("home")}>Home</button>
      <div className={`nav-shop ${desktopShopOpen ? "menu-expanded" : ""}`}>
        <button className="shop-trigger" type="button" aria-expanded={desktopShopOpen} aria-haspopup="true"
          onClick={() => setDesktopShopOpen((open) => !open)} onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
            if (event.key === "Escape") setDesktopShopOpen(false);
          }}>Shop</button>
        <div className="shop-menu" role="menu">
          {[["Shop All", "shop-all"], ["Crochet Bags", "crochet-bags"], ["Crochet Blankets", "crochet-blankets"], ["New Arrivals", "new-arrivals"]].map(([label, target]) =>
            <a href={`?page=${target}`} role="menuitem" key={target} onClick={(event) => { event.preventDefault(); go(target); }}>{label}</a>)}
        </div>
      </div>
      <button className="nav-link" type="button" onClick={() => go("about")}>About</button>
      <button className="nav-link" type="button" onClick={() => go("discover")}>Discover</button>
      <button className="nav-link" type="button" onClick={() => go("contact")}>Contact</button>
      <button className="nav-link" type="button" onClick={() => go(auth.user ? "account" : "login")} data-testid="nav-account">
        {auth.user ? "Account" : "Log in"}
      </button>
    </nav>
    <div className="header-actions">
      <button className="icon-action" type="button" onClick={() => go("cart")} aria-label={`Shopping bag, ${cartCount} items`} data-testid="open-shopping-bag">
        <Bag size={17} strokeWidth={1.5} /><span>Bag</span><span className="bag-bubble" aria-live="polite">{cartCount}</span>
      </button>
    </div>
    {menuOpen && <nav className="mobile-menu" aria-label="Mobile navigation">
      <a href="?page=home" onClick={(event) => { event.preventDefault(); go("home"); }}>Home</a>
      <button type="button" aria-expanded={mobileShopOpen} onClick={() => setMobileShopOpen((open) => !open)}>Shop <span aria-hidden="true">{mobileShopOpen ? "−" : "+"}</span></button>
      {mobileShopOpen && <div className="mobile-submenu">
        {[["Shop All", "shop-all"], ["Crochet Bags", "crochet-bags"], ["Crochet Blankets", "crochet-blankets"], ["New Arrivals", "new-arrivals"]].map(([label, target]) =>
          <a href={`?page=${target}`} key={target} onClick={(event) => { event.preventDefault(); go(target); }}>{label}</a>)}
      </div>}
      {[["About", "about"], ["Discover", "discover"], ["Contact", "contact"], ["Wishlist", "wishlist"],
        [auth.user ? "Account" : "Log in", auth.user ? "account" : "login"]].map(([label, target]) =>
        <a href={`?page=${target}`} key={target} onClick={(event) => { event.preventDefault(); go(target); }}>{label}</a>)}
    </nav>}
  </header>;

  const renderFooter = () => <footer className="site-footer">
    <div className="footer-top">
      <div>
        <button className="footer-brand" type="button" onClick={() => go("home")} aria-label="LUNOTTE home"><img src={asset("images/lunotte/lunotte-script-wordmark.svg")} alt="LUNOTTE" /></button>
        <p className="footer-description">A Kuwait crochet boutique for tactile bags and blankets, chosen with a considered eye.</p>
      </div>
      <div className="footer-col"><h3>Collections</h3>
        <button type="button" onClick={() => go("shop-all")}>Shop all</button>
        <button type="button" onClick={() => go("crochet-bags")}>Crochet bags</button>
        <button type="button" onClick={() => go("crochet-blankets")}>Crochet blankets</button>
        <button type="button" onClick={() => go("new-arrivals")}>New arrivals</button>
      </div>
      <div className="footer-col"><h3>The house</h3>
        <button type="button" onClick={() => go("about")}>About LUNOTTE</button>
        <button type="button" onClick={() => go("discover")}>Discover</button>
        <button type="button" onClick={() => go("contact")}>Contact</button>
        <button type="button" onClick={() => go("wishlist")}>Saved pieces</button>
      </div>
      <div className="footer-col"><h3>Information</h3>
        <button type="button" onClick={() => go("faq")}>FAQ</button>
        <button type="button" onClick={() => go("shipping-returns")}>Shipping & returns</button>
        <button type="button" onClick={() => go("care")}>Care</button>
        {config?.instagramUrl
          ? <a href={config.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram <ArrowRight size={12} /></a>
          : <span className="instagram-pending">Instagram account details are not configured yet.</span>}
      </div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} LUNOTTE</span><span>Where Every Detail Matters.</span></div>
  </footer>;

  const loadingState = <main className="page" aria-label="Loading LUNOTTE collection">
    <div className="skeleton skeleton-card" />
    <p className="quote-wait">The collection is coming into view…</p>
  </main>;
  if (catalogQuery.isLoading) return <div className="lunotte">{renderHeader()}{loadingState}{renderFooter()}</div>;
  if (catalogQuery.isError) return <div className="lunotte">{renderHeader()}<main className="page"><div className="error-state">
    <span className="eyebrow">A moment, please</span><h1 className="serif">The collection could not load.</h1>
    <p className="detail-description">{errorText(catalogQuery.error, "Please check your connection and try again.")}</p>
    <button className="button-primary" type="button" onClick={() => void catalogQuery.refetch()}>Retry</button>
  </div></main>{renderFooter()}</div>;

  return <div className="lunotte">
    {view !== "home" && <div className="announcement">Made by hand · Chosen by you · Kuwait</div>}
    {renderHeader()}
    {config?.pricesAreDraft && <div className="draft-banner" role="status">A private preview: prices shown are draft values for LUNOTTE owner review and are not approved for live orders.</div>}
    {configQuery.isError && <div className="draft-banner" role="alert">Store settings could not be loaded. <button className="nav-link" type="button" onClick={() => void configQuery.refetch()}>Retry settings</button></div>}
    {view === "home" && <main className="fade-up">
      <section className="hero-image" aria-label="LUNOTTE campaign">
        <img src={asset("images/lunotte/lunotte-home-hero.png")} alt="LUNOTTE crochet collection campaign photograph" />
      </section>
      <section className="hero-caption">
        <span className="eyebrow">The LUNOTTE collection</span>
        <button className="button-primary" type="button" onClick={() => go("shop-all")}>Shop now <ArrowRight size={14} /></button>
      </section>
      <section className="page" style={{ paddingTop: "14px" }}>
        <div className="editorial-intro"><span className="eyebrow">A tactile point of view</span><h2 className="serif">Two ways to live with texture.</h2>
          <p>Considered silhouettes to carry, and softly textured layers to keep close.</p></div>
        <div className="collection-pair">
          {([
            { title: "Crochet bags", eyebrow: "For everyday, and beyond", target: "crochet-bags", product: products.find((item) => item.category === "bags") },
            { title: "Crochet blankets", eyebrow: "Texture for slower hours", target: "crochet-blankets", product: products.find((item) => item.category === "blankets") },
          ]).map(({ title, eyebrow, target, product }) => {
            const firstGallery = product ? productColours(product)[0]?.gallery : undefined;
            const image = product && product.category === "blankets"
              ? firstGallery?.find((frame) => !frame.generated) ?? firstGallery?.[0]
              : firstGallery?.[0];
            return <a className={`collection-tile${product?.category === "blankets" ? " collection-tile--blankets" : ""}`} key={target} href={`?page=${target}`} onClick={(event) => { event.preventDefault(); go(target); }}>
              {image && <img src={asset(image.src)} alt={`${title} from LUNOTTE`} loading="lazy" />}
              <span className="tile-copy"><span>{eyebrow}</span><h3>{title}</h3></span>
            </a>;
          })}
        </div>
        <div className="home-note"><div><span className="eyebrow">Made to be personal</span><h2 className="serif">A quieter kind of statement.</h2></div>
          <div><p>Discover the stitch, colour and shape that speaks to you. Each design begins with texture and leaves room for your own point of view.</p>
            <button className="button-outline" type="button" onClick={() => go("discover")}>Discover LUNOTTE</button></div></div>
      </section>
    </main>}

    {catalogPage && <main className="page">
      <header className="page-heading"><span className="eyebrow">LUNOTTE · {view.replaceAll("-", " ")}</span>
        <h1 className="serif">{heading[view]?.title}</h1><p>{heading[view]?.copy}</p>
      </header>
      {view === "crochet-blankets" && <div className="blanket-reference">
        <img src={asset("images/lunotte/blanket-reference.png")} alt="Cream crochet blanket reference, with a softly textured surface and refined ribbed border" />
      </div>}
      {visibleProducts.length === 0 ? <div className="empty-state"><h2 className="serif">This collection is taking shape.</h2>
        <p>There are no published pieces in this selection yet. Browse the full collection in the meantime.</p>
        <button className="button-outline" type="button" onClick={() => go("shop-all")}>Explore shop all</button>
      </div> : <div className="product-grid">{visibleProducts.map(productCard)}</div>}
      {view === "crochet-blankets" && <p className="draft-price-inline">Some blanket pieces are editorial previews only. Any item without a configured price cannot be added to your bag.</p>}
    </main>}

    {productView && <main className="page">
      {!activeProduct ? <div className="empty-state"><h1 className="serif">This piece is not available.</h1><p>The selected product is not in the current collection.</p><button type="button" className="button-outline" onClick={() => go("shop-all")}>Back to the collection</button></div>
        : <><section className="product-detail">
          <button className="detail-back" type="button" onClick={back}><ArrowLeft size={14} /> Back to collection</button>
          <div className="detail-gallery">
            {currentImage && <div className="detail-image" role="button" tabIndex={0} aria-label="Zoom product photograph"
              onClick={(event) => { zoomTriggerRef.current = event.currentTarget; setZoomOpen(true); }}
              onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); zoomTriggerRef.current = event.currentTarget; setZoomOpen(true); } }}
              onTouchStart={(event: TouchEvent<HTMLDivElement>) => { touchStartRef.current = event.touches[0]?.clientX ?? null; }}
              onTouchEnd={(event: TouchEvent<HTMLDivElement>) => {
                const start = touchStartRef.current;
                const end = event.changedTouches[0]?.clientX;
                if (start !== null && end !== undefined && Math.abs(start - end) > 45 && gallery.length > 1) {
                  setGalleryIndex((index) => start > end ? (index + 1) % gallery.length : (index + gallery.length - 1) % gallery.length);
                }
                touchStartRef.current = null;
              }}>
              <img src={asset(currentImage.src)} alt={`${activeProduct.name} in ${selected?.name ?? ""}${gallery.length > 1 ? `, image ${galleryIndex + 1} of ${gallery.length}` : ""}`} />
              <span className="sr-only">Open enlarged image</span>
            </div>}
            {gallery.length > 1 && <div className="gallery-tools">
              <button type="button" onClick={() => setGalleryIndex((galleryIndex + gallery.length - 1) % gallery.length)}>Previous image</button>
              <span>{String(galleryIndex + 1).padStart(2, "0")} / {String(gallery.length).padStart(2, "0")}</span>
              <button type="button" onClick={() => setGalleryIndex((galleryIndex + 1) % gallery.length)}>Next image</button>
            </div>}
            {gallery.length > 1 && <div className="gallery-thumbnails" aria-label={`${selected?.name} product images`}>
              {gallery.map((image, index) => <button type="button" className={index === galleryIndex ? "active" : ""} key={`${image.src}-${index}`}
                aria-label={`Show image ${index + 1} of ${gallery.length}`} aria-pressed={index === galleryIndex} onClick={() => setGalleryIndex(index)}>
                <img src={asset(image.src)} alt="" />
              </button>)}
            </div>}
            {activeProduct.concept && <p className="generated-note">AI-generated design concept · preview imagery, not physical inventory.</p>}
            {!activeProduct.concept && currentImage?.generated && <p className="generated-note">{currentImage.label || "AI-generated colour preview"} · illustrative, not a manufactured product photograph.</p>}
          </div>
          <section className="detail-panel">
            {activeProduct.concept && <span className="price-draft">AI-generated design concept · preview only</span>}
            <span className="eyebrow">{activeProduct.category === "bags" ? "Crochet bag" : "Crochet blanket"}</span>
            <h1 className="serif">{activeProduct.name}</h1><p className="descriptor">{activeProduct.descriptor}</p>
            {activeProduct.priceFils !== null
              ? <p className="detail-price">{formatKD(activeProduct.priceFils)}{activeProduct.draftPrice && <span className="price-draft"> · draft for owner review</span>}</p>
              : <p className="price-draft">Editorial preview · not available to purchase</p>}
            <p className="detail-description">{activeProduct.description}</p>
            <span className="label">Choose a colour · {selected?.name}</span>
            <div className="swatches">{productColours(activeProduct).map((colour) => <button type="button" key={colour.name}
              className={`swatch ${selected?.name === colour.name ? "selected" : ""}`} aria-label={`Choose ${colour.name}`}
              aria-pressed={selected?.name === colour.name} onClick={() => { setSelectedColour(colour.name); setGalleryIndex(0); setAdded(false); }}>
              <span className="swatch-dot" style={{ backgroundColor: colour.hex }} />{colour.name}
            </button>)}</div>
            {activeProduct.priceFils !== null && <>
              <span className="label">Quantity</span><div className="quantity-row">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((count) => Math.max(1, count - 1))}><Minus size={14} /></button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((count) => Math.min(20, count + 1))}><Plus size={14} /></button>
              </div>
              <div className="add-actions">
                <button className="button-primary" type="button" onClick={addToCart}>Add to bag <Bag size={15} /></button>
                <button className="favorite-button" type="button" aria-label={wishlist.includes(activeProduct.id) ? "Remove from wishlist" : "Save to wishlist"}
                  aria-pressed={wishlist.includes(activeProduct.id)} onClick={() => toggleWishlist(activeProduct.id)}>
                  <Heart size={18} fill={wishlist.includes(activeProduct.id) ? "currentColor" : "none"} />
                </button>
              </div>
              {added && <p className="added-message" role="status">Added to your bag. <button className="nav-link" type="button" onClick={() => go("cart")}>View bag</button></p>}
            </>}
            <div className="product-accordions">
              {[
                ["Dimensions", activeProduct.dimensions, "Dimensions have not been supplied for this piece. LUNOTTE owner confirmation is needed before publication."],
                ["Materials", activeProduct.materials, "Materials have not been supplied for this piece. LUNOTTE owner confirmation is needed before publication."],
                ["Care", activeProduct.care, "Care instructions have not been supplied for this piece. Please contact LUNOTTE before cleaning."],
                ["Details", activeProduct.details, "Additional product details have not been supplied for this piece."],
              ].map(([label, value, missing]) => <details key={label}><summary>{label}</summary><p>{value || missing}</p></details>)}
            </div>
            <div className="reviews-empty">Customer reviews are not available yet. We do not display ratings until verified customer feedback is collected.</div>
          </section>
        </section>
        <section className="related"><h2 className="serif">You may also like</h2>
          <div className="product-grid">{products.filter((product) => product.id !== activeProduct.id && product.category === activeProduct.category).slice(0, 3).map(productCard)}</div>
        </section></>}
      {zoomOpen && currentImage && <div className="zoom-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setZoomOpen(false); }}>
        <div className="zoom-dialog" role="dialog" aria-modal="true" aria-label={`Enlarged image of ${activeProduct.name}`}>
          <button className="zoom-close" type="button" ref={zoomCloseRef} aria-label="Close enlarged image" onClick={() => setZoomOpen(false)}><X size={20} /></button>
          <img src={asset(currentImage.src)} alt={`${activeProduct.name} in ${selected?.name ?? ""}`} />
        </div>
      </div>}
    </main>}

    {view === "about" && <main className="page editorial-page">
      <span className="eyebrow">About LUNOTTE</span><h1 className="serif">The beauty of a thing made by hand.</h1>
      <p>LUNOTTE is a Kuwait crochet boutique for women drawn to texture, individuality and a quieter kind of luxury. Our collection brings tactile bags and blankets together through a considered eye for shape, colour and detail.</p>
      <div className="editorial-block"><span className="eyebrow">Where Every Detail Matters.</span><h2 className="serif">Made by hand. Chosen by you.</h2>
        <p>Crochet is a language of small decisions: the rhythm of a stitch, the character of a surface, the way a form settles into the hand. We bring those details forward, so each piece feels personal rather than ordinary.</p>
        <p>Our story is told through the pieces themselves. We do not claim a history beyond what we can share; instead, we invite you to explore the silhouettes and details that make the LUNOTTE point of view.</p>
        <button className="button-outline" type="button" onClick={() => go("discover")}>Discover the collections</button>
      </div>
      {products.find((product) => product.category === "bags") && productColours(products.find((product) => product.category === "bags") as LunotteProduct)[0]?.gallery[0] &&
        <figure className="blanket-reference"><img src={asset(productColours(products.find((product) => product.category === "bags") as LunotteProduct)[0]?.gallery[0].src)} alt="A LUNOTTE crochet design, shown in its supplied product photography" /></figure>}
      <div className="editorial-block"><span className="eyebrow">A personal point of view</span><h2 className="serif">Texture belongs in everyday life.</h2>
        <p>From a bag carried beyond the expected to a blanket kept close at home, LUNOTTE is about finding beauty in the detail and choosing what feels like your own.</p>
        <button className="button-primary" type="button" onClick={() => go("shop-all")}>Explore the collection</button>
      </div>
    </main>}

    {view === "discover" && <main className="page editorial-page">
      <span className="eyebrow">Discover LUNOTTE</span><h1 className="serif">A collection shaped by touch.</h1>
      <p>Two different ways to bring crochet into your world: forms to carry, and layers to settle into.</p>
      <div className="editorial-block"><span className="eyebrow">01 · Carry</span><h2 className="serif">Crochet bags</h2><p>Explore silhouettes, stitches and colours that give the familiar a tactile point of view.</p><button className="button-outline" type="button" onClick={() => go("crochet-bags")}>Explore bags</button></div>
      <div className="editorial-block"><span className="eyebrow">02 · Keep close</span><h2 className="serif">Crochet blankets</h2><p>Textural pieces for home. Some are still editorial previews while the collection details are being confirmed.</p><button className="button-outline" type="button" onClick={() => go("crochet-blankets")}>Explore blankets</button></div>
      <button className="button-primary" type="button" onClick={() => go("new-arrivals")}>See new arrivals</button>
    </main>}

    {view === "contact" && <main className="page">
      <div className="page-heading"><span className="eyebrow">Contact</span><h1 className="serif">We’d love to hear from you.</h1><p>For questions about a piece or the collection, send LUNOTTE a note.</p></div>
      <div className="form-layout">
        <form className="contact-form" onSubmit={submitContact}>
          {!config?.contactEnabled && <div className="reason-box"><strong>Contact delivery is not enabled yet.</strong><br />The store owner needs a Resend API connection, a verified sender address, and the store’s recipient address. No message is saved or sent in this state.</div>}
          <label className="field-label">Your name<input name="name" minLength={2} maxLength={100} autoComplete="name" required disabled={!config?.contactEnabled || messageMutation.isPending} /></label>
          <label className="field-label">Email address<input name="email" type="email" maxLength={254} autoComplete="email" required disabled={!config?.contactEnabled || messageMutation.isPending} /></label>
          <label className="field-label">Your note<textarea name="message" minLength={10} maxLength={5000} required disabled={!config?.contactEnabled || messageMutation.isPending} /></label>
          {!config?.contactEnabled && <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" maxLength={120} /></label>}
          {messageError && <p className="form-feedback" role="alert">{messageError}</p>}
          {messageFeedback && <p className="form-feedback" role="status">{messageFeedback}</p>}
          <button className="button-primary" type="submit" disabled={!config?.contactEnabled || messageMutation.isPending}>{messageMutation.isPending ? "Sending…" : "Send your note"}</button>
        </form>
        <aside className="support-aside"><h3 className="serif">A personal note</h3><p>We’re here for questions about the pieces, colours and collection. Use the form to send a message when contact delivery is enabled.</p>
          {config?.instagramUrl ? <a href={config.instagramUrl} target="_blank" rel="noopener noreferrer">Find LUNOTTE on Instagram <ArrowRight size={13} /></a> : <p className="instagram-pending">Instagram account details are not configured yet.</p>}
        </aside>
      </div>
    </main>}

    {(view === "login" || view === "signup" || view === "account") && (
      <Suspense
        fallback={
          <main className="page editorial-page">
            <p className="quote-wait" role="status">Loading your account…</p>
          </main>
        }
      >
        <AuthPage
          mode={view}
          user={auth.user}
          isLoading={auth.isLoading}
          authError={auth.error}
          signUp={auth.signUp}
          signIn={auth.signIn}
          signOut={auth.signOut}
          navigate={go}
        />
      </Suspense>
    )}

    {view === "cart" && <main className="page cart-page">
      <span className="eyebrow">Your selection</span><h1 className="serif">Shopping bag</h1>
      {cart.length === 0 ? <div className="empty-state"><h2 className="serif">Nothing in your bag just yet.</h2><p>Take a look around and find a piece that feels like you.</p><button className="button-primary" type="button" onClick={() => go("shop-all")}>Explore the collection</button></div> : <>
        {cart.map((line) => {
          const product = products.find((item) => item.id === line.productId);
          const colour = product?.colours.find((item) => item.name === line.colour);
          const image = colour?.gallery[0];
          const unitPrice = quoteLine(line)?.unitPriceFils ?? product?.priceFils;
          return <div className="cart-row" key={line.key}>
            <button className="cart-product-link" type="button" onClick={() => product && openProduct(product, line)} aria-label={`View ${product?.name ?? "product"}`}>
              {image && <img className="cart-thumb" src={asset(image.src)} alt="" />}
            </button>
            <div><button className="cart-name" type="button" onClick={() => product && openProduct(product, line)}>{product?.name}</button>
              <p className="cart-detail">Colour: {line.colour}</p><p className="cart-detail">Quantity {line.quantity} · {unitPrice === null || unitPrice === undefined ? "Editorial preview · not purchasable" : `${formatKD(unitPrice)} each`}</p>
              {product?.draftPrice && <span className="price-draft">Draft price · owner review</span>}
              {product?.concept && <p className="generated-note">AI-generated design concept · preview only.</p>}
              {image?.generated && <p className="generated-note">{image.label || "AI-generated preview"} · illustrative image.</p>}
            </div>
            <div className="cart-qty"><button type="button" aria-label={`Decrease ${product?.name} quantity`} onClick={() => line.quantity === 1 ? setCart((items) => items.filter((item) => item.key !== line.key)) : setLineQuantity(line, line.quantity - 1)}>−</button>
              <span aria-live="polite">{line.quantity}</span><button type="button" aria-label={`Increase ${product?.name} quantity`} onClick={() => setLineQuantity(line, line.quantity + 1)}>+</button></div>
            <button className="remove-button" type="button" onClick={() => setCart((items) => items.filter((item) => item.key !== line.key))}>Remove</button>
          </div>;
        })}
        {config?.pricesAreDraft && <p className="draft-price-inline">Displayed bag prices are fixed per product, but remain drafts for owner review before launch.</p>}
        {quoteError && <div className="reason-box" role="alert">{quoteError} <button className="nav-link" type="button" onClick={() => {
          setQuoteError("");
          void quoteMutateRef.current({ data: { lines: cart.map(({ productId, colour, quantity: count }) => ({ productId, colour, quantity: count })) } })
            .then((quote) => setQuoteState({ signature: basketSignature, quote }))
            .catch((error: unknown) => setQuoteError(errorText(error, "The quote could not be refreshed.")));
        }}>Retry quote</button></div>}
        <div className="summary-box">
          {currentQuote ? <>
            <div className="summary-line"><span>Subtotal</span><span>{formatKD(currentQuote.subtotalFils)}</span></div>
            <div className="summary-line"><span>Delivery</span><span>{currentQuote.deliveryFeeFils === null ? "Not configured" : formatKD(currentQuote.deliveryFeeFils)}</span></div>
            <div className="summary-line total"><span>Total</span><span>{currentQuote.totalFils === null ? "Not available" : formatKD(currentQuote.totalFils)}</span></div>
            {quoteReasons.length > 0 && <div className="reason-box">{quoteReasons.map((reason) => <div key={reason}>{reason}</div>)}</div>}
          </> : <p className="quote-wait">Refreshing your server quote…</p>}
          {config?.pricesAreDraft && <p className="draft-price-inline">Prices shown are draft values. Live orders are blocked until approved.</p>}
          <button className="button-primary" type="button" onClick={() => go("checkout")}>Continue to checkout <ArrowRight size={14} /></button>
          <button className="button-outline" type="button" onClick={() => go("shop-all")} style={{ width: "100%", marginTop: 9 }}>Continue browsing</button>
        </div>
      </>}
    </main>}

    {view === "checkout" && <main className="page checkout-page">
      <span className="eyebrow">A considered checkout</span><h1 className="serif">Your details</h1>
      {cart.length === 0 ? <div className="empty-state"><h2 className="serif">Your bag is empty.</h2><p>Add a piece before continuing to checkout.</p><button className="button-primary" type="button" onClick={() => go("shop-all")}>Browse the collection</button></div> : <div className="checkout-layout">
        <form className="checkout-form" onSubmit={placeOrder}>
          <label className="field-label">Full name<input autoComplete="name" value={formValues.name} onChange={(event) => setFormValue("name", event.target.value)} minLength={2} maxLength={100} required /></label>
          <label className="field-label">Phone number<input autoComplete="tel" type="tel" value={formValues.phone} onChange={(event) => setFormValue("phone", event.target.value)} pattern={"^\\+?[0-9 \\(\\)\\-]{8,20}$"} required /></label>
          <label className="field-label">Delivery address<input autoComplete="street-address" value={formValues.address} onChange={(event) => setFormValue("address", event.target.value)} minLength={12} maxLength={1000} required /></label>
          <label className="field-label">Country<select value="KW" disabled aria-label="Country"><option value="KW">Kuwait</option></select></label>
          <fieldset style={{ border: 0, padding: 0, margin: "4px 0" }}><legend className="label">Available payment methods</legend>
            {config?.paymentMethods.length ? <div className="payment-list">{config.paymentMethods.map((method) => <label key={method.id} className="payment-option">
              <input type="radio" name="paymentMethod" value={method.id} checked={paymentMethod === method.id} onChange={() => { setPaymentMethod(method.id); setCheckoutError(""); }} />{method.label}
              {method.id !== "cod" && <span className="quote-wait">Online payment needs its provider integration.</span>}
            </label>)}</div> : <div className="reason-box">No payment method is configured. The store owner must enable a supported payment option before orders can be placed.</div>}
          </fieldset>
          {config?.shippingText && <div className="reason-box">{config.shippingText}</div>}
          {checkoutReasons.length > 0 && <div className="reason-box"><strong>Checkout is in preview.</strong>{checkoutReasons.map((reason) => <div key={reason}>{reason}</div>)}</div>}
          {checkoutError && <p className="form-feedback" role="alert">{checkoutError}</p>}
          <button className="button-primary" type="submit" disabled={!checkoutAvailable || orderMutation.isPending}>
            {orderMutation.isPending ? "Placing order…" : config?.paymentMethods.some((method) => method.id === "cod") ? "Place cash-on-delivery order" : "Ordering is not enabled"}
          </button>
          <a className="button-outline" href={stripeTestPaymentUrl} target="_blank" rel="noopener noreferrer">
            Open Stripe test checkout
          </a>
          <p className="quote-wait">Test mode only; this link is not connected to your bag total or an order record.</p>
          <p className="quote-wait">{config?.paymentMethods.some((method) => method.id === "cod")
            ? "No card information is collected here. Confirmed cash-on-delivery orders remain awaiting payment."
            : "No payment method is active; this button will remain unavailable until the store owner enables one."}</p>
        </form>
        <aside className="checkout-summary"><h2 className="serif">Order summary</h2>
          {cart.map((line) => {
            const product = products.find((item) => item.id === line.productId);
            const price = quoteLine(line)?.unitPriceFils ?? product?.priceFils;
            return <div className="checkout-line" key={line.key}><span>{product?.name} · {line.colour} × {line.quantity}</span><span>{price == null ? "Editorial preview" : formatKD(price * line.quantity)}</span></div>;
          })}
          {currentQuote ? <>
            <div className="summary-line"><span>Subtotal</span><span>{formatKD(currentQuote.subtotalFils)}</span></div>
            <div className="summary-line"><span>Delivery</span><span>{currentQuote.deliveryFeeFils === null ? "Not configured" : formatKD(currentQuote.deliveryFeeFils)}</span></div>
            <div className="summary-line total"><span>Total</span><span>{currentQuote.totalFils === null ? "Not available" : formatKD(currentQuote.totalFils)}</span></div>
          </> : <p className="quote-wait">Waiting for the server quote…</p>}
          {quoteError && <p className="form-feedback" role="alert">{quoteError}</p>}
        </aside>
      </div>}
    </main>}

    {view === "wishlist" && <main className="page wishlist-page"><span className="eyebrow">Kept close</span><h1 className="serif">Saved pieces</h1>
      {wishlist.length === 0 ? <div className="empty-state"><h2 className="serif">Nothing saved just yet.</h2><p>Save a piece as you browse and it will be waiting here when you return.</p><button type="button" className="button-primary" onClick={() => go("shop-all")}>Explore the collection</button></div>
        : <div className="product-grid wishlist-grid">{wishlist.map((id) => products.find((product) => product.id === id)).filter((product): product is LunotteProduct => Boolean(product)).map(productCard)}</div>}
    </main>}

    {view === "faq" && <main className="page editorial-page"><span className="eyebrow">A little clarity</span><h1 className="serif">Frequently asked questions.</h1>
      <div className="faq-list">
        <details><summary>What is LUNOTTE?</summary><p>LUNOTTE is a Kuwait crochet boutique for women choosing tactile bags and blankets. Explore the supplied product details on each piece page.</p></details>
        <details><summary>How do I choose a colour?</summary><p>Each product page shows its available colour options. Selecting a colour changes the product images to that colour’s supplied gallery only.</p></details>
        <details><summary>Are all pieces available to purchase?</summary><p>Some blanket designs may appear as editorial previews. A piece without a configured price cannot be added to your bag. Draft prices are shown for owner review and do not enable live ordering.</p></details>
        <details><summary>How do I care for a piece?</summary><p>Open the Care section on the product page for information specific to that item. If care details are not supplied, contact LUNOTTE before cleaning.</p></details>
        <details><summary>Where can I find delivery or returns information?</summary><p>See Shipping & Returns. Details are shown only when supplied by LUNOTTE; we do not invent delivery timelines or a returns policy.</p><button className="nav-link" type="button" onClick={() => go("shipping-returns")}>Shipping & returns</button></details>
        <details><summary>Can I leave a review?</summary><p>Customer reviews are not available yet. Ratings will not be shown until verified customer feedback is collected.</p></details>
      </div>
      <button className="button-outline" type="button" onClick={() => go("contact")}>Contact LUNOTTE</button>
    </main>}

    {view === "shipping-returns" && <main className="page editorial-page"><span className="eyebrow">The practical details</span><h1 className="serif">Shipping & returns.</h1>
      <div className="editorial-block"><h2 className="serif">Delivery</h2><p>{config?.shippingText || "Delivery details have not yet been supplied by LUNOTTE. Delivery costs and timing will be displayed when confirmed; no delivery estimate is assumed here."}</p></div>
      <div className="editorial-block"><h2 className="serif">Returns</h2><p>{config?.returnsText || "Returns and exchanges information has not yet been supplied by LUNOTTE. Please contact the boutique for guidance before placing an order."}</p></div>
      <button className="button-outline" type="button" onClick={() => go("contact")}>Ask a question</button>
    </main>}

    {view === "care" && <main className="page editorial-page"><span className="eyebrow">Keep it close</span><h1 className="serif">Care, with consideration.</h1>
      <p>Care is specific to the yarn and construction of each piece. Use the Care section on the product page for the supplied instructions. Where those details are not available, please ask LUNOTTE before cleaning or storing the piece.</p>
      <div className="editorial-block"><h2 className="serif">A note on materials</h2><p>Material composition is shown only when supplied for an individual product. We do not infer fibre content or recommend a cleaning method without those details.</p></div>
      <button className="button-outline" type="button" onClick={() => go("shop-all")}>Explore the collection</button>
    </main>}

    {view === "confirmation" && <main className="page">
      {receipt ? <div className="receipt-card"><span className="eyebrow">Order received</span><h1 className="serif">Thank you.</h1>
        <p>Your order <strong className="receipt-number">{receipt.orderNumber}</strong> has been received.</p>
        <p>Payment status: <strong>{receipt.paymentStatus === "awaiting_payment" ? "Awaiting payment" : receipt.paymentStatus}</strong></p>
        <p>{receipt.message}</p><p>Total: {formatKD(receipt.totalFils)}</p>
        <button className="button-primary" type="button" onClick={() => { setReceipt(null); try { sessionStorage.removeItem(receiptStorageKey); } catch { /* ignored */ } go("shop-all"); }}>Continue browsing</button>
      </div> : <div className="empty-state"><h2 className="serif">No recent order to show.</h2><p>When an order is accepted, its confirmation will appear here.</p><button type="button" className="button-outline" onClick={() => go("shop-all")}>Explore the collection</button></div>}
    </main>}

    {renderFooter()}
  </div>;
}

import { useCallback, useEffect, useMemo, useState } from "react";
import "./_group.css";
import "./lunotte-refined.css";
import { useBoutiqueHistory } from "./_useBoutiqueHistory";

type GalleryImage = { src: string; generated?: boolean };
type Colour = { name: string; hex: string; gallery: GalleryImage[] };
type Product = {
  id: string;
  name: string;
  descriptor: string;
  description: string;
  colours: Colour[];
  concept?: boolean;
};
type CartLine = { key: string; productId: string; colour: string; quantity: number };

const baseUrl = import.meta.env.BASE_URL.endsWith("/")
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;
const img = (name: string) => `${baseUrl}images/lunotte/${name}`;
const generated = (name: string): GalleryImage => ({
  src: img(`generated/${name}.jpg`),
  generated: true,
});
const original = (name: string): GalleryImage => ({ src: img(name) });
const conceptColour = (id: string, name: string, hex: string): Colour => ({
  name,
  hex,
  gallery: [{ src: img(`new-designs/${id}/${name.toLowerCase().replaceAll(" ", "-")}.jpg`), generated: true }],
});

const products: Product[] = [
  {
    id: "structured",
    name: "Colette",
    descriptor: "A considered silhouette",
    description:
      "A sculptural crochet bag with a defined body and distinctive rounded handles. Each piece brings a tactile finish to everyday dressing.",
    colours: [
      { name: "Chocolate", hex: "#50352f", gallery: [original("structured-chocolate.png")] },
      {
        name: "Burgundy",
        hex: "#642d3d",
        gallery: [original("structured-burgundy.png"), original("lifestyle-burgundy.jpeg")],
      },
      { name: "Cream", hex: "#efe5d5", gallery: [original("structured-cream.png")] },
      { name: "Navy", hex: "#20283a", gallery: [original("structured-navy.png")] },
      { name: "Black", hex: "#252321", gallery: [generated("structured/black")] },
      { name: "Dusty Rose", hex: "#b98482", gallery: [generated("structured/dusty-rose")] },
    ],
  },
  {
    id: "granny",
    name: "Daisy",
    descriptor: "A modern heirloom",
    description:
      "A generous shoulder silhouette made distinctive by the timeless geometry of granny squares. A softly expressive piece with a hand-worked feel.",
    colours: [
      { name: "Cream", hex: "#e8ddcb", gallery: [original("granny-cream.png")] },
      { name: "Black", hex: "#252321", gallery: [generated("granny/black")] },
      { name: "Chocolate", hex: "#50352f", gallery: [generated("granny/chocolate")] },
      { name: "Burgundy", hex: "#642d3d", gallery: [generated("granny/burgundy")] },
      { name: "Sage", hex: "#89917b", gallery: [generated("granny/sage")] },
      { name: "Dusty Blue", hex: "#8b9fac", gallery: [generated("granny/dusty-blue")] },
    ],
  },
  {
    id: "drawstring",
    name: "The Bloom",
    descriptor: "Soft shape, defined detail",
    description:
      "A relaxed drawstring shape with a gathered opening and easy, tactile character. Designed to move naturally from day plans to evening.",
    colours: [
      { name: "Burgundy", hex: "#642d3d", gallery: [original("drawstring-burgundy.png")] },
      { name: "Dusty Blue", hex: "#879daa", gallery: [original("drawstring-blue.png")] },
      { name: "Chocolate", hex: "#50352f", gallery: [original("drawstring-chocolate.png")] },
      { name: "Black", hex: "#252321", gallery: [generated("drawstring/black")] },
      { name: "Cream", hex: "#efe5d5", gallery: [generated("drawstring/cream")] },
      { name: "Olive", hex: "#77785f", gallery: [generated("drawstring/olive")] },
    ],
  },
  {
    id: "tote",
    name: "The Beach Bag",
    descriptor: "Room for the everyday",
    description:
      "A generously proportioned crochet tote with a bright, joyful presence. The hand-worked texture makes a familiar shape feel entirely personal.",
    colours: [
      { name: "Bright Pink", hex: "#e84d96", gallery: [original("tote-pink.png")] },
      { name: "Black", hex: "#252321", gallery: [generated("tote/black")] },
      { name: "Chocolate", hex: "#50352f", gallery: [generated("tote/chocolate")] },
      { name: "Cream", hex: "#efe5d5", gallery: [generated("tote/cream")] },
      { name: "Burgundy", hex: "#642d3d", gallery: [generated("tote/burgundy")] },
      { name: "Lilac", hex: "#a69ab1", gallery: [generated("tote/lilac")] },
    ],
  },
  {
    id: "celeste",
    name: "Céleste",
    descriptor: "A crescent, softly sculpted",
    description: "A sculptural crescent shoulder bag worked in dense herringbone crochet, finished with a short, softly plump tubular strap.",
    concept: true,
    colours: [
      conceptColour("celeste", "Burgundy", "#642d3d"),
      conceptColour("celeste", "Black", "#252321"),
      conceptColour("celeste", "Chocolate", "#50352f"),
      conceptColour("celeste", "Cream", "#efe5d5"),
      conceptColour("celeste", "Sage", "#89917b"),
    ],
  },
  {
    id: "bijou",
    name: "Bijou",
    descriptor: "A little occasion, beautifully made",
    description: "A petite trapezoid evening bag shaped in scalloped shell crochet, with polished dark walnut oval ring handles.",
    concept: true,
    colours: [
      conceptColour("bijou", "Cream", "#efe5d5"),
      conceptColour("bijou", "Black", "#252321"),
      conceptColour("bijou", "Chocolate", "#50352f"),
      conceptColour("bijou", "Burgundy", "#642d3d"),
      conceptColour("bijou", "Dusty Rose", "#b98482"),
    ],
  },
  {
    id: "margot",
    name: "Margot",
    descriptor: "An architectural everyday",
    description: "An upright cylindrical bucket silhouette in raised waffle-grid crochet, carried by a long, flat crossbody strap.",
    concept: true,
    colours: [
      conceptColour("margot", "Chocolate", "#50352f"),
      conceptColour("margot", "Black", "#252321"),
      conceptColour("margot", "Cream", "#efe5d5"),
      conceptColour("margot", "Burgundy", "#642d3d"),
      conceptColour("margot", "Navy", "#20283a"),
    ],
  },
];
const navItems = ["Home", "Shop All", "Crochet Bags", "Crochet Blankets", "About", "Contact"];
const viewFor = (label: string) => label === "About" ? "about" : label === "Contact" ? "contact" : label.toLowerCase().replaceAll(" ", "-");
const cartStorageKey = "lunotte-demo-cart";

function readCart(): CartLine[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(cartStorageKey) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.flatMap((item): CartLine[] => {
      if (!item || typeof item !== "object") return [];
      const line = item as Partial<CartLine>;
      const product = products.find((entry) => entry.id === line.productId);
      const validColour = product?.colours.some((colour) => colour.name === line.colour);
      const quantity = Number(line.quantity);
      if (!product || !validColour || !Number.isSafeInteger(quantity) || quantity < 1) return [];
      const key = `${product.id}:${line.colour}`;
      return [{ key, productId: product.id, colour: line.colour!, quantity }];
    });
  } catch {
    return [];
  }
}

export function Boutique() {
  const requestedPage = new URLSearchParams(window.location.search).get("page") ?? "";
  const requestedProduct = requestedPage.startsWith("product:")
    ? products.find((product) => product.id === requestedPage.slice(8))
    : undefined;
  const [activeProductId, setActiveProductId] = useState(requestedProduct?.id ?? "structured");
  const [selectedColour, setSelectedColour] = useState(requestedProduct?.colours[0].name ?? "Chocolate");
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [added, setAdded] = useState(false);
  const [contactMsg, setContactMsg] = useState("");
  const restoreHistory = useCallback((payload?: { colour?: string; quantity?: number; galleryIndex?: number }) => {
    if (payload?.colour) setSelectedColour(payload.colour);
    if (typeof payload?.quantity === "number") setQuantity(payload.quantity);
    if (typeof payload?.galleryIndex === "number") setGalleryIndex(payload.galleryIndex);
  }, []);
  const isValidView = useCallback((candidate: string) =>
    ["home", "shop-all", "crochet-bags", "crochet-blankets", "about", "contact", "cart"].includes(candidate) ||
    (candidate.startsWith("product:") && products.some((product) => product.id === candidate.slice(8))),
  []);
  const { view, navigate, back, replaceEntry } = useBoutiqueHistory(isValidView, restoreHistory);
  const activeProduct = products.find((product) => product.id === activeProductId) ?? products[0];
  const selected = activeProduct.colours.find((colour) => colour.name === selectedColour) ?? activeProduct.colours[0];
  const gallery = selected.gallery;
  const currentImage = gallery[Math.min(galleryIndex, gallery.length - 1)];

  useEffect(() => {
    setCart(readCart());
    setCartReady(true);
  }, []);
  useEffect(() => {
    if (!cartReady) return;
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch {
      // The bag remains usable if browser storage is unavailable.
    }
  }, [cart, cartReady]);
  useEffect(() => {
    if (!view.startsWith("product:")) return;
    const productId = view.slice(8);
    const product = products.find((entry) => entry.id === productId);
    if (!product) return;
    setActiveProductId(productId);
    setSelectedColour((colour) => product.colours.some((entry) => entry.name === colour) ? colour : product.colours[0].name);
    setAdded(false);
  }, [view]);
  useEffect(() => {
    replaceEntry(view.startsWith("product:") ? { colour: selectedColour, quantity, galleryIndex } : undefined);
  }, [view, selectedColour, quantity, galleryIndex, replaceEntry]);
  useEffect(() => {
    if (!view.startsWith("product:")) return;
    // Warm each colour gallery when opening a product so swatches feel immediate.
    activeProduct.colours.forEach((colour) => {
      colour.gallery.forEach(({ src }) => {
        const preload = new Image();
        preload.src = src;
      });
    });
  }, [activeProduct, view]);

  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const go = (next: string) => {
    navigate(next);
    setMenuOpen(false);
    setAdded(false);
  };
  const openProduct = (product: Product, selection?: Pick<CartLine, "colour" | "quantity">) => {
    setActiveProductId(product.id);
    setSelectedColour(
      product.colours.find((colour) => colour.name === selection?.colour)?.name ??
      product.colours.find((colour) => colour.gallery.length)?.name ??
      product.colours[0].name,
    );
    setGalleryIndex(0);
    setQuantity(selection?.quantity ?? 1);
    go(`product:${product.id}`);
  };
  const addToCart = () => {
    const key = `${activeProduct.id}:${selectedColour}`;
    setCart((current) => {
      const match = current.find((line) => line.key === key);
      return match
        ? current.map((line) => line.key === key ? { ...line, quantity: line.quantity + quantity } : line)
        : [...current, { key, productId: activeProduct.id, colour: selectedColour, quantity }];
    });
    setAdded(true);
  };
  const updateLine = (key: string, amount: number) =>
    setCart((current) => current.map((line) => line.key === key ? { ...line, quantity: Math.max(1, amount) } : line));

  const productCard = (product: Product) => {
    const defaultColour = product.colours.find((colour) => colour.gallery.length > 0)!;
    const photo = defaultColour.gallery[0];
    return (
      <article
        className="product-card"
        key={product.id}
        onClick={() => openProduct(product)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openProduct(product);
          }
        }}
        role="link"
        aria-label={`View ${product.name}`}
        tabIndex={0}
      >
        <div className="product-photo">
          <img src={photo.src} alt={`${product.name} in ${defaultColour.name}`} />
          <span className="card-tag">Handmade crochet</span>
        </div>
        <div className="product-meta"><h3>{product.name}</h3><p>Price to be confirmed</p>{product.concept && <span className="concept-label">AI-generated design concept</span>}</div>
      </article>
    );
  };
  const nav = (
    <nav className={`nav ${menuOpen ? "open" : ""}`} aria-label="Main navigation">
      {navItems.map((item) => <button key={item} onClick={() => go(viewFor(item))}>{item}</button>)}
    </nav>
  );

  return <div className={`lunotte lunotte-refined ${view === "home" ? "is-home" : ""}`}>
    {view !== "home" && <div className="announcement">Small-batch crochet · Made by hand, chosen by you</div>}
    <header className="header">
      <button className="mobile-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "×" : "☰"}</button>
      <button className="wordmark" aria-label="LUNOTTE home" onClick={() => go("home")}><img src={img("lunotte-script-wordmark.svg")} alt="LUNOTTE" /></button>
      {nav}
      <div className="header-tools">
        <button className="header-action" onClick={() => go("shop-all")}>Discover</button>
        <button className="header-action" onClick={() => go("cart")}>Bag <span className="bag-count" aria-label={`${cartCount} items in bag`}>({cartCount})</span></button>
      </div>
    </header>

    {view === "home" && <main className="page home-page">
      <section className="hero">
        <div className="hero-image">
          <img src={img("lunotte-boutique-campaign.png")} alt="LUNOTTE handmade crochet bags in burgundy, dusty blue, ivory, chocolate and navy, arranged in the uploaded campaign photograph" />
        </div>
        <div className="hero-copy">
          <span className="eyebrow">LUNOTTE · Handmade crochet</span>
          <h1 className="serif">Handmade,<br />Made Yours.</h1>
          <p>Distinctive crochet, shaped slowly by hand and chosen to feel entirely your own.</p>
          <button className="button-primary" onClick={() => go("shop-all")}>Shop now</button>
        </div>
      </section>
    </main>}

    {(view === "shop-all" || view === "crochet-bags") && <main className="page">
      <section className="catalog-head"><span className="eyebrow">The collection</span><h1 className="page-title serif">{view === "shop-all" ? "Shop all" : "Crochet bags"}</h1><p>{products.length} distinct silhouettes. One considered approach to handwork.</p></section>
      <section className="catalog-body"><div className="product-grid">{products.map(productCard)}</div></section>
    </main>}

    {view === "crochet-blankets" && <main className="page editorial"><span className="eyebrow">Coming soon</span><h1 className="serif">A new kind of comfort.</h1><p>Our crochet blanket collection is in the making. We’ll share more when the pieces are ready. For now, explore the bags that are available to preview.</p><button className="button-primary" onClick={() => go("crochet-bags")}>Discover the bags</button></main>}

    {view.startsWith("product:") && <main className="page product-detail">
      <button className="detail-back" onClick={back} aria-label="Go back to the previous page"><span aria-hidden="true">←</span> Back</button>
      <div className="detail-gallery">
        <div className="detail-image">
          <img key={currentImage.src} src={currentImage.src} alt={`${activeProduct.name} in ${selectedColour}${gallery.length > 1 ? `, photograph ${galleryIndex + 1} of ${gallery.length}` : ""}`} />
        </div>
        {gallery.length > 1 && <div className="gallery-tools">
          <button aria-label="Previous photograph" onClick={() => setGalleryIndex((galleryIndex + gallery.length - 1) % gallery.length)}>Previous</button>
          <span>{String(galleryIndex + 1).padStart(2, "0")} / {String(gallery.length).padStart(2, "0")}</span>
          <button aria-label="Next photograph" onClick={() => setGalleryIndex((galleryIndex + 1) % gallery.length)}>Next</button>
        </div>}
        {gallery.length > 1 && <div className="gallery-thumbnails" aria-label={`${selectedColour} photographs`}>
          {gallery.map((image, index) => <button key={image.src} className={index === galleryIndex ? "active" : ""} aria-label={`Show photograph ${index + 1} of ${gallery.length}`} aria-pressed={index === galleryIndex} onClick={() => setGalleryIndex(index)}>
            <img src={image.src} alt="" />
          </button>)}
        </div>}
        {activeProduct.concept && <p className="generated-note">AI-generated design concept · preview imagery, not physical inventory</p>}
        {!activeProduct.concept && currentImage.generated && <p className="generated-note">AI-generated colour preview — actual yarn colour may vary</p>}
      </div>
      <section className="detail-panel">{activeProduct.concept && <p className="concept-label detail-concept-label">AI-generated design concept · not physical inventory</p>}<span className="eyebrow">{activeProduct.descriptor}</span><h1 className="serif">{activeProduct.name}</h1><p className="price-note">Price to be confirmed</p>
        <p className="detail-description">{activeProduct.description}</p>
        <span className="label">Choose a colour · {selectedColour}</span>
        <div className="swatches">{activeProduct.colours.map((colour) => <button className={`swatch ${selectedColour === colour.name ? "selected" : ""}`} key={colour.name}
          onClick={() => { setSelectedColour(colour.name); setGalleryIndex(0); setAdded(false); }} aria-label={`Choose ${colour.name}`} aria-pressed={selectedColour === colour.name} title={colour.name}>
          <span className="swatch-dot" style={{ backgroundColor: colour.hex }} />{colour.name}
        </button>)}</div>
        <span className="label">Quantity</span><div className="quantity-row"><button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><span aria-live="polite">{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}>+</button></div>
        <button className="button-primary add-button" onClick={addToCart}>Add to bag</button>{added && <p className="added-msg" role="status">Added to your local preview bag.</p>}
      </section>
    </main>}

    {view === "cart" && <main className="page cart-page"><span className="eyebrow">Your selection</span><h1 className="serif">Shopping bag</h1>
      {cart.length === 0 ? <div className="empty-cart"><h2 className="serif">Nothing in your bag just yet.</h2><p>Take a look around and find a piece that feels like you.</p><button className="button-primary" onClick={() => go("shop-all")}>Explore the collection</button></div> : <>
        {cart.map((line) => {
          const product = products.find((item) => item.id === line.productId)!;
          const colour = product.colours.find((item) => item.name === line.colour)!;
          const thumbnail = colour.gallery[0];
          return <div className="cart-row" key={line.key}>
            <button className="cart-product-link" onClick={() => openProduct(product, line)} aria-label={`View ${product.name} details`}><img className="cart-thumb" src={thumbnail.src} alt="" /></button>
            <div><button className="cart-name-link" onClick={() => openProduct(product, line)}>{product.name}</button><p>Colour: {line.colour}</p><p>Price to be confirmed</p>{product.concept && <p className="generated-cart-note">AI-generated design concept — not physical inventory</p>}{!product.concept && thumbnail.generated && <p className="generated-cart-note">AI-generated colour preview — actual yarn colour may vary</p>}</div>
            <div className="cart-quantity"><button aria-label={`Decrease ${product.name} ${line.colour} quantity`} onClick={() => line.quantity === 1 ? setCart((items) => items.filter((item) => item.key !== line.key)) : updateLine(line.key, line.quantity - 1)}>−</button><span aria-live="polite">{line.quantity}</span><button aria-label={`Increase ${product.name} ${line.colour} quantity`} onClick={() => updateLine(line.key, line.quantity + 1)}>+</button></div>
            <button className="remove-button" aria-label={`Remove ${product.name} in ${line.colour}`} onClick={() => setCart((items) => items.filter((item) => item.key !== line.key))}>Remove</button>
          </div>;
        })}
        <div className="cart-checkout"><p>Pricing and checkout are unavailable in this design preview.<br />Your bag is saved on this device only.</p><button className="button-primary" onClick={() => go("shop-all")}>Continue browsing</button></div>
      </>}
    </main>}

    {view === "about" && <main className="page editorial"><span className="eyebrow">About LUNOTTE</span><h1 className="serif">The beauty of a thing made by hand.</h1><p>LUNOTTE is a crochet bag and blanket label for those drawn to texture, individuality and a quieter kind of luxury. Our pieces begin with the patient rhythm of handwork and take shape as objects to live with, carry and make your own.</p>
      <div className="editorial-panel"><span className="eyebrow">Made by hand. Chosen by you.</span><h2 className="serif">A personal way to wear craft.</h2><p>Distinctive silhouettes meet the natural character of crochet. Select a colour that feels like yours and discover a piece with its own tactile point of view.</p><button className="button-outline" onClick={() => go("shop-all")}>Explore the collection</button></div>
    </main>}

    {view === "contact" && <main className="page editorial"><span className="eyebrow">Contact</span><h1 className="serif">We’d love to hear from you.</h1><p>Send a note using this preview form. Your message will be saved only in this browser demo; it will not be sent to LUNOTTE.</p>
      <form className="contact-form" onSubmit={(event) => { event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); const entry = { name: data.get("name"), email: data.get("email"), message: data.get("message") }; try { const saved: unknown = JSON.parse(localStorage.getItem("lunotte-demo-messages") ?? "[]"); const entries = Array.isArray(saved) ? saved : []; localStorage.setItem("lunotte-demo-messages", JSON.stringify([...entries, entry])); setContactMsg("Your message was saved in this browser demo only. It has not been sent."); form.reset(); } catch { setContactMsg("Browser storage is unavailable. Your message was not saved or sent."); } }}>
        <label>Your name<input name="name" required /></label><label>Email address<input type="email" name="email" required /></label><label>Your note<textarea name="message" required /></label><button className="button-primary" type="submit">Save message locally</button>
        {contactMsg && <p className="form-feedback" role="status">{contactMsg}</p>}
      </form>
    </main>}

    <footer className="footer"><div className="footer-top"><div><div className="footer-brand" role="img" aria-label="LUNOTTE"><span className="footer-wordmark" /></div><p>Handmade crochet bags and blankets, with a distinctively personal touch.</p></div>
      <div className="footer-links">{navItems.slice(1).map((item) => <button key={item} onClick={() => go(viewFor(item))}>{item}</button>)}<button onClick={() => go("cart")}>Shopping bag</button></div></div>
      <div className="copyright">© LUNOTTE · Design preview</div>
    </footer>
  </div>;
}

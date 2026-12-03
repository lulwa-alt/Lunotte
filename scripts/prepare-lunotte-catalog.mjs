import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";

// One-time migration of the existing approved catalogue, not a replacement seed.
const source = fs.readFileSync("artifacts/mockup-sandbox/src/components/mockups/lunotte/Boutique.tsx", "utf8");
const preamble = source.slice(source.indexOf("type GalleryImage"), source.indexOf("const navItems"));
const js = ts.transpileModule(preamble + "\nthis.existingProducts = products;", { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
const context = vm.createContext({});
vm.runInContext(js, context);
const prices = { structured: 24000, granny: 28000, drawstring: 25000, tote: 28000, celeste: 26000, bijou: 22000, margot: 29000 };
const care = "Handle gently and avoid overloading or prolonged moisture. Exact cleaning instructions depend on the yarn and construction; contact LUNOTTE before washing.";
const gallery = (src, generated = true) => [{ src, generated, label: generated ? "AI-generated front view" : "Original product photograph" }];
const refinement = (id, colours) => colours.map(([name, hex]) => ({ name, hex, gallery: gallery(`images/lunotte/refinement/${id}/${name.toLowerCase().replaceAll(" ", "-")}.jpg`) }));
const catalog = JSON.parse(JSON.stringify(context.existingProducts)).map((p) => ({
  ...p,
  category: "bags",
  priceFils: prices[p.id],
  draftPrice: true,
  concept: !!p.concept,
  newArrival: ["celeste", "bijou", "margot"].includes(p.id),
  care, dimensions: null, materials: null,
  details: p.concept ? "Design concept visualisations. Final production specifications and availability require owner approval." : "Original LUNOTTE design. Additional generated views are illustrative and must be verified against a physical sample before launch.",
  colours: p.colours.map((c) => ({
    ...c,
    gallery: c.gallery.map((g) => ({ src: g.src.replace("/__mockup/", ""), generated: !!g.generated, label: g.generated ? "AI-generated colour preview" : "Original product photograph" })),
  })),
}));
const beach = catalog.find((p) => p.id === "tote");
beach.description = "A generously proportioned crochet tote with an open, tactile character. A spacious silhouette for everyday essentials.";
// Keep the pink source photograph on disk; replace only its storefront colour option.
beach.colours[0] = { name: "Dusty Rose", hex: "#b98482", gallery: gallery("images/lunotte/refinement/tote/dusty-rose.jpg") };
// A calmer initial Beach Bag photograph; all other established choices stay available.
beach.colours.sort((a,b) => (a.name === "Cream" ? -1 : b.name === "Cream" ? 1 : 0));
catalog.push(
  {
    id: "solene", name: "Solène", descriptor: "A small gesture, beautifully considered",
    description: "An envelope-shaped evening clutch with a diagonal foldover flap, fine ribbed crochet and a slender braided wrist loop.",
    category: "bags", priceFils: 22000, draftPrice: true, concept: true, newArrival: true,
    colours: refinement("solene", [["Burgundy","#642d3d"],["Chocolate","#50352f"],["Cream","#efe5d5"]]),
    care, dimensions: null, materials: null, details: "New envelope wristlet design concept. Sample construction, dimensions and availability require owner confirmation.",
  },
  {
    id: "aveline", name: "Aveline", descriptor: "An east–west silhouette, softly structured",
    description: "A cylindrical barrel bag defined by basketweave crochet, rounded ends and a pair of short braided handles.",
    category: "bags", priceFils: 30000, draftPrice: true, concept: true, newArrival: true,
    colours: refinement("aveline", [["Taupe","#b9a38d"],["Navy","#20283a"],["Chocolate","#50352f"]]),
    care, dimensions: null, materials: null, details: "New barrel-bag design concept. Sample construction, dimensions and availability require owner confirmation.",
  },
  {
    id: "alma", name: "Alma", descriptor: "The comfort of a considered detail",
    description: "A softly textured blanket with a quiet, uniform stitch and a refined ribbed border, based on the uploaded cream reference.",
    category: "blankets", priceFils: null, draftPrice: false, concept: true, newArrival: true,
    colours: [
      {name:"Cream", hex:"#efe5d5", gallery:gallery("images/lunotte/blanket-reference.png",false)},
      ...refinement("alma", [["Dusty Rose","#b98482"]]),
    ],
    care, dimensions: null, materials: null, details: "Reference-led blanket design. Size, yarn, availability and a fixed price must be confirmed before it can be ordered.",
  },
  {
    id: "noelle", name: "Noëlle", descriptor: "A familiar square, reimagined",
    description: "A composed arrangement of floral granny squares with subtle raised centres and a softly scalloped border.",
    category: "blankets", priceFils: null, draftPrice: false, concept: true, newArrival: true,
    colours: refinement("noelle", [["Ivory","#f5f0e6"],["Taupe","#b9a38d"]]),
    care, dimensions: null, materials: null, details: "New granny-square blanket concept. Size, yarn, availability and a fixed price must be confirmed before it can be ordered.",
  },
  {
    id: "serein", name: "Serein", descriptor: "Texture, in quiet rhythm",
    description: "A geometric blanket with raised diamond lattice panels and a straight, wide textured border.",
    category: "blankets", priceFils: null, draftPrice: false, concept: true, newArrival: true,
    colours: refinement("serein", [["Cream","#efe5d5"],["Dusty Blue","#8b9fac"]]),
    care, dimensions: null, materials: null, details: "New geometric blanket concept. Size, yarn, availability and a fixed price must be confirmed before it can be ordered.",
  },
);
const destination = "artifacts/api-server/src/data/lunotte-catalog.json";
if (fs.existsSync(destination)) throw new Error("Catalogue already exists; edit its product data rather than overwriting owner settings.");
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, JSON.stringify(catalog, null, 2)+"\n");
console.log(`Migrated ${catalog.length} products, preserving stable original product IDs.`);

"""Split explicitly generated four-view sheets into honest colour-scoped galleries."""
import json
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
catalog_path = ROOT / "artifacts/api-server/src/data/lunotte-catalog.json"
public = ROOT / "artifacts/lunotte-store/public"
sheets = ROOT / "generated-artifacts/lunotte-contact-sheets"
catalog = json.loads(catalog_path.read_text())
count = 0
review = []
for product in catalog:
    for colour in product["colours"]:
        slug = colour["name"].lower().replace(" ", "-")
        sheet_path = sheets / f'{product["id"]}-{slug}.jpg'
        if not sheet_path.exists():
            raise RuntimeError(f"Missing generated sheet: {sheet_path}")
        sheet = Image.open(sheet_path).convert("RGB")
        w, h = sheet.size
        rectangles = [(0,0,w//2,h//2),(w//2,0,w,h//2),(0,h//2,w//2,h),(w//2,h//2,w,h)]
        labels = (["Full layout", "Folded view", "Stitch detail", "Interior lifestyle"]
                  if product["category"] == "blankets"
                  else ["Side view", "Back view", "Stitch detail", "Model lifestyle"])
        additions = []
        for index, (box, label) in enumerate(zip(rectangles, labels)):
            relative = f'images/lunotte/galleries/{product["id"]}/{slug}/{index+1}.jpg'
            dest = public / relative
            dest.parent.mkdir(parents=True, exist_ok=True)
            sheet.crop(box).save(dest, quality=94)
            additions.append({"src":relative,"generated":True,"label":f"AI-generated {label.lower()}"})
        # Start with a consistently-lit complete-product view in the collection grid.
        # Retain every original uploaded photograph, untouched, immediately after it.
        originals = [g for g in colour["gallery"] if "/galleries/" not in g["src"]]
        colour["gallery"] = [additions[0], *originals, *additions[1:]]
        count += 1
    first = product["colours"][0]
    review.append((f'{product["name"]} · {first["name"]}', sheets / f'{product["id"]}-{first["name"].lower().replace(" ","-")}.jpg'))
catalog_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2)+"\n")
for batch in range(2):
    selected = review[batch*6:(batch+1)*6]
    canvas = Image.new("RGB",(1440,1008),"#f5efe5")
    draw = ImageDraw.Draw(canvas)
    for i,(name,file) in enumerate(selected):
        tile = Image.open(file).convert("RGB")
        tile.thumbnail((470,470))
        x,y = (i%3)*480,(i//3)*504
        canvas.paste(tile,(x+(480-tile.width)//2,y+27))
        draw.text((x+10,y+7),name,fill="#642d3d")
    canvas.save(f"/tmp/lunotte-gallery-review-{batch+1}.jpg",quality=90)
print(f"Prepared five or more views for {count} colour variants across {len(catalog)} products.")

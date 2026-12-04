"""Split explicitly generated four-view sheets into honest colour-scoped galleries."""
import json
from pathlib import Path
import shutil
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
catalog_path = ROOT / "artifacts/api-server/src/data/lunotte-catalog.json"
public = ROOT / "artifacts/lunotte-store/public"
sheets = ROOT / "generated-artifacts/lunotte-contact-sheets"
campaigns = ROOT / "generated-artifacts/lunotte-photography/generated"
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
        # Bag colorways with an approved campaign set use the six-shot product order.
        main_source = campaigns / product["id"] / f"{slug}-main.jpg"
        detail_source = campaigns / product["id"] / f"{slug}-detail.jpg"
        originals = [g for g in colour["gallery"] if "/galleries/" not in g["src"]]
        if product["category"] == "bags" and main_source.is_file() and detail_source.is_file():
            if not originals:
                raise RuntimeError(f"Missing product-facing photo: {product['id']} {colour['name']}")
            main_relative = f'images/lunotte/galleries/{product["id"]}/{slug}/campaign-main.jpg'
            detail_relative = f'images/lunotte/galleries/{product["id"]}/{slug}/campaign-detail.jpg'
            main_destination, detail_destination = public / main_relative, public / detail_relative
            shutil.copyfile(main_source, main_destination)
            shutil.copyfile(detail_source, detail_destination)
            # Remove only the superseded generated model photo; original uploads live elsewhere.
            (public / f'images/lunotte/galleries/{product["id"]}/{slug}/4.jpg').unlink(missing_ok=True)
            colour["gallery"] = [
                {"src":main_relative,"generated":True,"label":"AI-generated model-led main photograph"},
                originals[0],
                *additions[:3],
                {"src":detail_relative,"generated":True,"label":"AI-generated model-led lifestyle detail"},
            ]
        else:
            # Keep the prior preview behaviour until a full bag photo set exists.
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
bag_colours = sum(len(product["colours"]) for product in catalog if product["category"] == "bags")
blanket_colours = sum(len(product["colours"]) for product in catalog if product["category"] == "blankets")
print(f"Prepared six-photo campaign galleries for {bag_colours} bag colours and kept {blanket_colours} blanket colour galleries.")

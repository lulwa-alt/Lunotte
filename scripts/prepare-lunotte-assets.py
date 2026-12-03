"""Build web-sized copies while preserving approved source photos and hero pixels."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import shutil

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "artifacts/mockup-sandbox/public/images/lunotte"
TARGET = ROOT / "artifacts/lunotte-store/public/images/lunotte"
TARGET.mkdir(parents=True, exist_ok=True)
for original in SOURCE.rglob("*"):
    if original.is_file():
        relative = original.relative_to(SOURCE)
        destination = TARGET / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(original, destination)

hero_source = ROOT / "attached_assets/652ABEEA-1FAF-4CFE-8E17-E9D412AE9D66_1796339438140.png"
hero = Image.open(hero_source).convert("RGB")
# Only the original slogan strip is changed. Logo, bags and other pixels stay identical.
sx, sy = hero.width / 1024, hero.height / 512
left, top, right, bottom = (round(389*sx), round(113*sy), round(639*sx), round(134*sy))
pixels = hero.load()
for x in range(left, right):
    a, b = pixels[x, top-1], pixels[x, bottom]
    for y in range(top, bottom):
        mix = (y-top+1)/(bottom-top+1)
        pixels[x, y] = tuple(round(v*(1-mix)+w*mix) for v,w in zip(a,b))
slogan = "Where Every Detail Matters."
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", round(12.5*sx))
draw = ImageDraw.Draw(hero)
spacing = 1.6*sx
width = sum(draw.textlength(c, font=font) for c in slogan) + (len(slogan)-1)*spacing
x = hero.width/2 - width/2
box = draw.textbbox((0,0), slogan, font=font)
y = (top+bottom)/2 - (box[3]+box[1])/2
for character in slogan:
    draw.text((x,y), character, font=font, fill="#711c24")
    x += draw.textlength(character, font=font)+spacing
hero.save(TARGET / "lunotte-home-hero.png")
shutil.copyfile(
    ROOT / "attached_assets/85B9072E-4604-4B9E-A4AC-7114A2E9346E_1796339438141.png",
    TARGET / "blanket-reference.png",
)
print("Prepared source-preserving assets; corrected only the hero slogan strip.")

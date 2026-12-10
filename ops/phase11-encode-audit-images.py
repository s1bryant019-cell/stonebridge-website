"""One-time, deterministic responsive derivatives of approved photographs.
Run from repository root. No generative editing, external sources, crops, or runtime dependencies.
"""
from pathlib import Path
from PIL import Image, ImageOps
import re, csv, hashlib

spec = [
    ("founder-environmental.png", "founder-environmental", [480,720,960,1440]),
    ("jasmine-wilson-headshot.png", "jasmine-wilson-headshot", [320,480,720,960,1122]),
    ("BCBS Illinois landing page hero.jpg", "bcbs-acquisition-hero", [480,768,960,1280,1664]),
    ("Adolescent Therapy landing page hero.jpg", "adolescent-acquisition-hero", [480,768,960,1280,1664]),
    ("Trauma Therapy landing page hero.jpg", "trauma-acquisition-hero", [480,768,960,1280,1664]),
]
assets = {}
report = []
for original, prefix, widths in spec:
    path = Path(original)
    original_digest = hashlib.sha256(path.read_bytes()).hexdigest()
    with Image.open(path) as source:
        img = ImageOps.exif_transpose(source).convert("RGB")
        icc = source.info.get("icc_profile")
        outputs = []
        for width in widths:
            if width > img.width:
                raise ValueError(f"{original}: requested width {width} exceeds source {img.width}")
            height = round(img.height * width / img.width)
            out = Path(f"{prefix}-{width}.webp")
            options = {"quality":85, "method":6}
            if icc:
                options["icc_profile"] = icc
            img.resize((width,height), Image.Resampling.LANCZOS).save(out,"WEBP",**options)
            with Image.open(out) as check:
                assert check.size == (width,height)
            assert out.stat().st_size < path.stat().st_size
            outputs.append((out.name,width,height))
            report.append([original,path.stat().st_size,original_digest,out.name,width,height,out.stat().st_size])
        assets[original] = outputs
    assert hashlib.sha256(path.read_bytes()).hexdigest()==original_digest

def picture(tag, original, sizes, lazy=False):
    # Keep exact original fallback and intrinsic dimensions; preserve all current attributes.
    candidates = ", ".join(f"/{name} {width}w" for name,width,height in assets[original])
    if lazy and not re.search(r'\bloading=',tag):
        tag = tag[:-1]+' loading="lazy">'
    return f'<picture class="sb-responsive-image" style="display:contents"><source type="image/webp" srcset="{candidates}" sizes="{sizes}">{tag}</picture>'

def update_one(path, original, sizes, lazy=False):
    s = path.read_text()
    rx = re.compile(r'<img\b[^>]*\bsrc="/?'+re.escape(original)+r'"[^>]*>')
    found = rx.findall(s)
    if len(found)!=1:
        raise ValueError(f"{path}: expected one img for {original}, got {len(found)}")
    path.write_text(rx.sub(lambda m: picture(m.group(),original,sizes,lazy),s,count=1))

for route in ["index.html","home-current.html","team.html"]:
    path = Path(route)
    update_one(path,"founder-environmental.png","(max-width:700px) 100vw, (min-width:1600px) 880px, 55vw",True)
    update_one(path,"jasmine-wilson-headshot.png","(max-width:700px) min(320px, calc(100vw - 40px)), 350px",True)
update_one(Path("team-founder.html"),"founder-environmental.png","(max-width:700px) calc(100vw - 40px), (max-width:1000px) calc(100vw - 64px), min(1180px, calc(100vw - 100px))",True)
update_one(Path("team-jasmine-wilson.html"),"jasmine-wilson-headshot.png","(max-width:700px) min(300px, calc(100vw - 40px)), 425px")
for route, original in [
    ("bcbs-therapy-illinois.html","BCBS Illinois landing page hero.jpg"),
    ("adolescent-therapy-illinois.html","Adolescent Therapy landing page hero.jpg"),
    ("trauma-therapy-illinois.html","Trauma Therapy landing page hero.jpg"),
]:
    update_one(Path(route),original,"(max-width:700px) 100vw, 50vw")

# Owner-authorized differentiation: use the already approved landscape acquisition
# photography for each age-specific detail page. Leave the Individual Therapy overview unchanged.
for route, original, alt in [
    ("adult-therapy.html","BCBS Illinois landing page hero.jpg","Person seated at home with a laptop prepared for a telehealth appointment"),
    ("adolescent-therapy.html","Adolescent Therapy landing page hero.jpg","Adolescent seated at a desk by a window with notebooks and headphones"),
]:
    path = Path(route)
    s = path.read_text()
    rx = re.compile(r'<picture class="sb-responsive-image" style="display:contents"><source[^>]*srcset="hero-psychotherapy-room-960\.webp[^"]*"[^>]*><img[^>]*src="hero-psychotherapy-room\.jpg"[^>]*></picture>')
    if len(rx.findall(s))!=1:
        raise ValueError(f"{route}: expected original approved shared sofa picture")
    tag = f'<img src="{original}" alt="{alt}" width="1664" height="928" fetchpriority="high" decoding="async">'
    path.write_text(rx.sub(lambda _: picture(tag,original,"(max-width:700px) 100vw, 51vw"),s,count=1))
assert Path("index.html").read_bytes()==Path("home-current.html").read_bytes()
with Path("ops/phase11-image-encoding-evidence.csv").open("w",newline="") as f:
    w = csv.writer(f)
    w.writerow(["source","original_bytes","source_sha256","derivative","width","height","encoded_bytes"])
    w.writerows(report)
print(f"Generated {len(report)} derivatives from {len(spec)} original photographs.")

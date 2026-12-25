from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen
from PIL import Image, ImageOps

ASSETS = [
    ("https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/Untitled%20folder/fandoghi%20pistachio.jpg", "fandoghi.webp", 1200),
    ("https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/akbari/akbari-pistachio.webp", "akbari-pistachio.webp", 1200),
    ("https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp", "in-shell-pistachio-01.webp", 1000),
    ("https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-02.webp", "in-shell-pistachio-02.webp", 1000),
    ("https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-kernels/kernel-bowl-01.webp", "kernel-bowl-01.webp", 1000),
    ("https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-kernels/kernel-bowl-02.webp", "kernel-bowl-02.webp", 1000),
    ("https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/02-quality/laboratory.webp", "laboratory.webp", 1000),
    ("https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/01-founder/saeed-pourali.webp", "saeed-pourali.webp", 900),
]

output = Path("public/images/optimized")
output.mkdir(parents=True, exist_ok=True)
for url, filename, max_width in ASSETS:
    target = output / filename
    request = Request(url, headers={"User-Agent": "PesteOnline-AssetOptimizer/1.0"})
    with urlopen(request, timeout=45) as response:
        original = response.read()
    image = ImageOps.exif_transpose(Image.open(BytesIO(original)))
    if image.mode not in ("RGB", "RGBA"):
        image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
    if image.width > max_width:
        height = round(image.height * max_width / image.width)
        image = image.resize((max_width, height), Image.Resampling.LANCZOS)
    image.save(target, "WEBP", quality=82, method=6)
    print(f"{filename}: {len(original):,} -> {target.stat().st_size:,} bytes ({image.width}x{image.height})")

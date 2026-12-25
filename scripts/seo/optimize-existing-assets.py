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
    ("https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/01-founder/saeed-pourali.webp", "saeed-pourali.webp", 512),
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
    actual_max = min(max_width, image.width)
    widths = sorted({width for width in (480, 800, actual_max) if width <= actual_max})
    for width in widths:
        height = round(image.height * width / image.width)
        resized = image.resize((width, height), Image.Resampling.LANCZOS) if width != image.width else image.copy()
        variant_name = f"{target.stem}-{width}.webp"
        variant_path = output / variant_name
        resized.save(variant_path, "WEBP", quality=82, method=6)
        if width == actual_max:
            resized.save(target, "WEBP", quality=82, method=6)
        print(f"{variant_name}: {variant_path.stat().st_size:,} bytes ({width}x{height})")
    print(f"{filename}: source {len(original):,} bytes")

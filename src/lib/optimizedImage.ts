type OptimizedAsset = {
  filename: string;
  path: string;
  widths: number[];
};

const optimizedAssets: OptimizedAsset[] = [
  { filename: "fandoghi pistachio.jpg", path: "/images/optimized/fandoghi.webp", widths: [480, 800, 1200] },
  { filename: "fandoghi.webp", path: "/images/optimized/fandoghi.webp", widths: [480, 800, 1200] },
  { filename: "akbari-pistachio.webp", path: "/images/optimized/akbari-pistachio.webp", widths: [480, 800, 1200] },
  { filename: "in-shell-pistachio-01.webp", path: "/images/optimized/in-shell-pistachio-01.webp", widths: [480, 800, 1000] },
  { filename: "in-shell-pistachio-02.webp", path: "/images/optimized/in-shell-pistachio-02.webp", widths: [480, 800, 1000] },
  { filename: "kernel-bowl-01.webp", path: "/images/optimized/kernel-bowl-01.webp", widths: [480, 800, 1000] },
  { filename: "kernel-bowl-02.webp", path: "/images/optimized/kernel-bowl-02.webp", widths: [480, 800, 1000] },
  { filename: "laboratory.webp", path: "/images/optimized/laboratory.webp", widths: [480, 800, 1000] },
  { filename: "saeed-pourali.webp", path: "/images/optimized/saeed-pourali.webp", widths: [480, 512] },
];

function findOptimizedAsset(source: string | null | undefined): OptimizedAsset | undefined {
  if (!source) return undefined;
  let decoded = source;
  try { decoded = decodeURIComponent(source); } catch { /* keep the original URL */ }
  return optimizedAssets.find((asset) => decoded.toLowerCase().includes(asset.filename.toLowerCase()));
}

export function optimizedImageUrl(source: string | null | undefined): string {
  if (!source) return "";
  return findOptimizedAsset(source)?.path ?? source;
}

export function optimizedImageSrcSet(source: string | null | undefined): string | undefined {
  const asset = findOptimizedAsset(source);
  if (!asset) return undefined;
  const stem = asset.path.replace(/\.webp$/u, "");
  return asset.widths.map((width) => `${stem}-${width}.webp ${width}w`).join(", ");
}

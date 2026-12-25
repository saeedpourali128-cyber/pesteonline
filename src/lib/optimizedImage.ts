const optimizedAssets: Array<[string, string]> = [
  ["fandoghi pistachio.jpg", "/images/optimized/fandoghi.webp"],
  ["akbari-pistachio.webp", "/images/optimized/akbari-pistachio.webp"],
  ["in-shell-pistachio-01.webp", "/images/optimized/in-shell-pistachio-01.webp"],
  ["in-shell-pistachio-02.webp", "/images/optimized/in-shell-pistachio-02.webp"],
  ["kernel-bowl-01.webp", "/images/optimized/kernel-bowl-01.webp"],
  ["kernel-bowl-02.webp", "/images/optimized/kernel-bowl-02.webp"],
  ["laboratory.webp", "/images/optimized/laboratory.webp"],
  ["saeed-pourali.webp", "/images/optimized/saeed-pourali.webp"],
];

export function optimizedImageUrl(source: string | null | undefined): string {
  if (!source) return "";
  if (source.startsWith("/")) return source;
  let decoded = source;
  try { decoded = decodeURIComponent(source); } catch { /* keep the original URL */ }
  const match = optimizedAssets.find(([filename]) => decoded.toLowerCase().includes(filename.toLowerCase()));
  return match?.[1] ?? source;
}

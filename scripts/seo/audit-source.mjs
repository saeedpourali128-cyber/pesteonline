import fs from "node:fs/promises";
import { issue, lineNumberAt, relative, walkFiles, writeJson } from "./utils.mjs";

const extensions = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".html",
  ".css",
  ".json",
]);

const roots = ["src", "public", "index.html", "vite.config.ts"];
const files = [];

for (const root of roots) {
  try {
    const stat = await fs.stat(root);
    if (stat.isFile()) files.push(root);
    else files.push(...(await walkFiles(root, extensions)));
  } catch {
    // Optional path.
  }
}

const findings = [];

function addMatches(text, regex, createFinding) {
  for (const match of text.matchAll(regex)) {
    const finding = createFinding(match, lineNumberAt(text, match.index ?? 0));
    if (finding) findings.push(finding);
  }
}

function getDuplicateJsxAttributes(tag) {
  const attributes = [];
  let cursor = tag.indexOf("<img") + 4;

  while (cursor < tag.length) {
    while (/\s/u.test(tag[cursor] ?? "")) cursor += 1;
    if (!tag[cursor] || tag[cursor] === ">" || tag[cursor] === "/") break;

    const match = tag.slice(cursor).match(/^[A-Za-z_:][\w:.-]*/u);
    if (!match) { cursor += 1; continue; }

    attributes.push(match[0].toLowerCase());
    cursor += match[0].length;
    while (/\s/u.test(tag[cursor] ?? "")) cursor += 1;
    if (tag[cursor] !== "=") continue;

    cursor += 1;
    while (/\s/u.test(tag[cursor] ?? "")) cursor += 1;
    const quote = tag[cursor];

    if (quote === '"' || quote === "'") {
      cursor += 1;
      while (cursor < tag.length && tag[cursor] !== quote) {
        if (tag[cursor] === "\\") cursor += 1;
        cursor += 1;
      }
      cursor += 1;
      continue;
    }

    if (tag[cursor] === "{") {
      let depth = 0;
      let expressionQuote = "";
      for (; cursor < tag.length; cursor += 1) {
        const character = tag[cursor];
        if (expressionQuote) {
          if (character === "\\") { cursor += 1; continue; }
          if (character === expressionQuote) expressionQuote = "";
          continue;
        }
        if (character === '"' || character === "'" || character.charCodeAt(0) === 96) {
          expressionQuote = character;
        } else if (character === "{") {
          depth += 1;
        } else if (character === "}") {
          depth -= 1;
          if (depth === 0) { cursor += 1; break; }
        }
      }
      continue;
    }

    while (cursor < tag.length && !/[\s>]/u.test(tag[cursor])) cursor += 1;
  }

  return [...new Set(
    attributes.filter((attribute, index) => attributes.indexOf(attribute) !== index),
  )];
}

for (const file of files) {
  const text = await fs.readFile(file, "utf8");
  const name = relative(file);

  addMatches(text, /readdy\.ai/giu, (_match, line) =>
    issue(
      "warning",
      "third-party-readdy",
      "وابستگی به readdy.ai می‌تواند سرعت و پایداری تصویر را کاهش دهد.",
      name,
      line,
    ),
  );

  addMatches(
    text,
    /http:\/\/(?!localhost|127\.0\.0\.1|www\.w3\.org\/)[^\s"'`)<>]+/giu,
    (match, line) =>
      issue(
        "warning",
        "insecure-http",
        `آدرس ناامن HTTP پیدا شد: ${match[0].slice(0, 120)}`,
        name,
        line,
      ),
  );

  addMatches(text, /data:image\/[a-z0-9.+-]+;base64,/giu, (_match, line) =>
    issue(
      "warning",
      "inline-base64-image",
      "تصویر Base64 داخل کد پیدا شد؛ برای Cache و حجم Bundle مناسب نیست.",
      name,
      line,
    ),
  );

  addMatches(
    text,
    /(?:SUPABASE_SERVICE_ROLE|service[_-]?role[_-]?key|BEGIN PRIVATE KEY)/giu,
    (_match, line) =>
      issue(
        "error",
        "possible-secret",
        "عبارت حساس احتمالی در فایل قابل Commit پیدا شد. مقدار و محل را فوراً بررسی کنید.",
        name,
        line,
      ),
  );

  addMatches(text, /dangerouslySetInnerHTML\s*=/gu, (match, line) => {
    const context = text.slice(Math.max(0, (match.index ?? 0) - 180), (match.index ?? 0) + 260);
    if (/structuredDataScript\s*\(/u.test(context)) return null;
    return issue(
      "warning",
      "dangerous-html",
      "استفاده از dangerouslySetInnerHTML نیازمند پاک‌سازی ورودی و بررسی XSS است.",
      name,
      line,
    );
  });

  if (/\.(?:tsx|jsx)$/iu.test(name)) {
    addMatches(text, /<img\b[\s\S]*?>/giu, (match, line) => {
      const tag = match[0];
      if (!/\balt\s*=/iu.test(tag)) {
        return issue(
          "warning",
          "image-missing-alt",
          "تگ img بدون alt پیدا شد.",
          name,
          line,
        );
      }
      return null;
    });

    addMatches(text, /<img\b[\s\S]*?>/giu, (match, line) => {
      const tag = match[0];
      if (!/\bwidth\s*=/iu.test(tag) || !/\bheight\s*=/iu.test(tag)) {
        return issue(
          "info",
          "image-missing-dimensions",
          "تصویر فاقد width یا height صریح است و ممکن است CLS ایجاد کند.",
          name,
          line,
        );
      }
      return null;
    });

    addMatches(
      text,
      /<a\b[\s\S]*?target\s*=\s*["']_blank["'][\s\S]*?>/giu,
      (match, line) => {
        if (!/\brel\s*=/iu.test(match[0])) {
          return issue(
            "warning",
            "blank-target-missing-rel",
            "لینک target=_blank فاقد rel امن است.",
            name,
            line,
          );
        }
        return null;
      },
    );

    addMatches(text, /<img\b[\s\S]*?>/giu, (match, line) => {
      const duplicates = getDuplicateJsxAttributes(match[0]);
      if (duplicates.length > 0) {
        return issue(
          "error",
          "duplicate-jsx-attribute",
          "ویژگی JSX تکراری در img: " + duplicates.join(", "),
          name,
          line,
        );
      }
      return null;
    });
  }
}

const counts = findings.reduce(
  (acc, item) => {
    acc[item.severity] = (acc[item.severity] ?? 0) + 1;
    return acc;
  },
  { error: 0, warning: 0, info: 0 },
);

await writeJson("source-audit.json", {
  generatedAt: new Date().toISOString(),
  scannedFiles: files.length,
  counts,
  findings,
});

console.log(
  `Source audit: ${files.length} files, ${counts.error} errors, ${counts.warning} warnings, ${counts.info} info.`,
);

if (counts.error > 0) {
  process.exitCode = 1;
}

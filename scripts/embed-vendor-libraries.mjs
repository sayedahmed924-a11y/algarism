import fs from "node:fs";
import path from "node:path";

const htmlPath = "ai_studio_code - 2026-12-06T190847.400.html";
let html = fs.readFileSync(htmlPath, "utf8");

const libraries = [
  {
    name: "Mammoth 1.6.0",
    src: "https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js",
    file: "node_modules/mammoth/mammoth.browser.min.js",
    globalCheck: "window.mammoth && typeof window.mammoth.extractRawText === 'function'"
  },
  {
    name: "docx 8.5.0",
    src: "https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.min.js",
    file: "node_modules/docx/build/index.umd.min.js",
    globalCheck: "window.docx && window.docx.Packer"
  },
  {
    name: "JSZip 3.10.1",
    src: "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js",
    file: "node_modules/jszip/dist/jszip.min.js",
    globalCheck: "window.JSZip && typeof window.JSZip.loadAsync === 'function'"
  }
];

for (const lib of libraries) {
  const marker = `<script src="${lib.src}"></script>`;
  if (!html.includes(marker)) {
    throw new Error(`Expected dependency tag not found for ${lib.name}`);
  }
  const source = fs.readFileSync(lib.file, "utf8").trim();
  if (!source || source.includes("</script")) {
    throw new Error(`Invalid or unsafe script payload for ${lib.name}`);
  }
  const embedded = `<!-- Embedded vendor library: ${lib.name} -->\\n<script>\\n${source}\\n</script>`;
  html = html.replace(marker, embedded);
}

const remaining = html.match(/<script\\b[^>]*\\bsrc=["'][^"']+["'][^>]*>/gi) || [];
if (remaining.length) {
  throw new Error(`External script references remain: ${remaining.join(", ")}`);
}
for (const lib of libraries) {
  if (!html.includes(`Embedded vendor library: ${lib.name}`)) {
    throw new Error(`Embedding verification failed for ${lib.name}`);
  }
}
fs.writeFileSync(htmlPath, html, "utf8");
console.log(`Embedded ${libraries.length} vendor libraries into ${htmlPath} (${html.length} characters).`);

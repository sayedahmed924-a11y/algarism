import fs from "node:fs";

const htmlPath = "ai_studio_code - 2026-12-06T190847.400.html";
let html = fs.readFileSync(htmlPath, "utf8");

const libraries = [
  { name: "Mammoth 1.6.0", src: "https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js", file: "node_modules/mammoth/mammoth.browser.min.js" },
  { name: "docx 8.5.0", src: "https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.min.js", file: "node_modules/docx/build/index.umd.js" },
  { name: "JSZip 3.10.1", src: "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js", file: "node_modules/jszip/dist/jszip.min.js" }
];

for (const lib of libraries) {
  const label = "<!-- Embedded vendor library: " + lib.name + " -->";
  if (html.includes(label)) continue;

  const marker = '<script src="' + lib.src + '"></script>';
  if (!html.includes(marker)) throw new Error("Missing original dependency tag: " + lib.name);

  const source = fs.readFileSync(lib.file, "utf8").trim();
  if (!source) throw new Error("Empty vendor bundle: " + lib.name);
  const safeSource = source.split("</script").join("<" + String.fromCharCode(92) + "/script");
  const embedded = label + "\n<script>\n" + safeSource + "\n</script>";
  html = html.replace(marker, embedded);
}

// Strip inline script blocks before checking markup, so text inside vendor code is not mistaken for HTML.
const markupOnly = html.replace(/<script\b(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/gi, "");
const externalScripts = markupOnly.match(/<script\b[^>]*\bsrc=["'][^"']+["'][^>]*>/gi) || [];
if (externalScripts.length) throw new Error("External script tags remain: " + externalScripts.join(" | "));

for (const lib of libraries) {
  if (!html.includes("Embedded vendor library: " + lib.name)) {
    throw new Error("Embedding verification failed: " + lib.name);
  }
}

fs.writeFileSync(htmlPath, html, "utf8");
console.log("Verified standalone HTML: all three vendor libraries are embedded and no external script tags remain. Size: " + html.length + " characters.");

#!/usr/bin/env node
/**
 * Servidor local: a cada visita em / gera de novo 1 post por estilo (1, 2 e 3),
 * sorteados do banco, e mostra PNG + legenda.
 *
 * Uso: node preview-server.js
 * Abra: http://localhost:3848/ (ou http://127.0.0.1:3848/) — atualize para novos sorteios.
 * Galeria 400: `npm run galeria` → http://localhost:3848/galeria
 * Porta ocupada? set PORT=3849 && npm run preview
 */

"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const PORT = Number(process.env.PORT) || 3848;
const ROOT = __dirname;
const OUTPUT_DIR = path.join(ROOT, "output");
const GALERIA_DIR = path.join(OUTPUT_DIR, "galeria");
const PREVIEW_ESTILOS = [1, 2, 3];
const GALERIA_PNG_RE = /^galeria_(\d+)_estilo([123])\.png$/i;
/** Posts por página na galeria (400 ÷ 20 = 20 páginas). */
const GALERIA_PAGE_SIZE = 20;

/** Roda gerar-posts; retorna false em erro (não encerra o processo). */
function runGeracao() {
  const r = spawnSync(
    process.execPath,
    [path.join(ROOT, "gerar-posts.js"), "--estilo", "all", "-o", "output"],
    { cwd: ROOT, encoding: "utf8", stdio: "pipe" },
  );
  if (r.status !== 0) {
    console.error(r.stderr || r.stdout || "Falha ao gerar posts.");
    return false;
  }
  return true;
}

function findLatestPngByEstilo() {
  if (!fs.existsSync(OUTPUT_DIR)) return {};
  const files = fs.readdirSync(OUTPUT_DIR).filter((f) => f.endsWith(".png"));
  const best = { 1: null, 2: null, 3: null };

  for (const file of files) {
    const m = file.match(/_estilo([123])_/);
    if (!m) continue;
    const estilo = parseInt(m[1], 10);
    const full = path.join(OUTPUT_DIR, file);
    const mtime = fs.statSync(full).mtimeMs;
    if (!best[estilo] || mtime > best[estilo].mtime) {
      best[estilo] = { file, mtime };
    }
  }
  return best;
}

function readLegendaSemCabecalho(pngFile) {
  const base = pngFile.replace(/\.png$/i, "");
  const txtPath = path.join(OUTPUT_DIR, `${base}.txt`);
  if (!fs.existsSync(txtPath)) return "(legenda não encontrada)";
  const raw = fs.readFileSync(txtPath, "utf8");
  const lines = raw.split(/\r?\n/);
  const body = lines.filter((l) => !l.startsWith("#")).join("\n").trim();
  return body || raw.trim();
}

function listGalleryPngs() {
  if (!fs.existsSync(GALERIA_DIR)) return [];
  return fs
    .readdirSync(GALERIA_DIR)
    .filter((f) => GALERIA_PNG_RE.test(f))
    .sort((a, b) => {
      const na = parseInt(a.match(GALERIA_PNG_RE)[1], 10);
      const nb = parseInt(b.match(GALERIA_PNG_RE)[1], 10);
      return na - nb;
    });
}

function galleryCountsByEstilo(files) {
  const c = { 1: 0, 2: 0, 3: 0 };
  for (const f of files) {
    const m = f.match(GALERIA_PNG_RE);
    if (m) c[Number(m[2])] += 1;
  }
  return c;
}

function pngMtimeMs(pngFile) {
  try {
    return fs.statSync(path.join(GALERIA_DIR, pngFile)).mtimeMs;
  } catch {
    return 0;
  }
}

function readLegendaGaleria(pngFile) {
  const base = pngFile.replace(/\.png$/i, "");
  const txtPath = path.join(GALERIA_DIR, `${base}.txt`);
  if (!fs.existsSync(txtPath)) return "(legenda não encontrada)";
  const raw = fs.readFileSync(txtPath, "utf8");
  const lines = raw.split(/\r?\n/);
  const body = lines.filter((l) => !l.startsWith("#")).join("\n").trim();
  return body || raw.trim();
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildPage(entries) {
  const cards = PREVIEW_ESTILOS.map((estilo) => {
      const e = entries[estilo];
      if (!e) {
        return `<section class="card"><h2>Estilo ${estilo}</h2><p class="err">Nenhum PNG encontrado em <code>output/</code>.</p></section>`;
      }
      const legenda = escapeHtml(readLegendaSemCabecalho(e.file));
      const imgUrl = `/output/${encodeURIComponent(e.file)}`;
      return `
<section class="card" data-estilo="${estilo}">
  <div class="card-head">
    <span class="estilo-badge">Estilo ${estilo}</span>
    <h2>1080 × 1080</h2>
    <span class="file" title="Arquivo gerado">${escapeHtml(e.file)}</span>
  </div>
  <div class="row">
    <div class="img-wrap">
      <div class="img-frame">
        <img src="${imgUrl}" width="540" height="540" alt="Post estilo ${estilo}" loading="lazy" />
      </div>
    </div>
    <div class="legenda-wrap">
      <p class="legenda-label">Legenda</p>
      <div class="legenda-panel">
        <p class="legenda">${legenda.replace(/\n/g, "<br>")}</p>
      </div>
    </div>
  </div>
</section>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Preview Zappelin · 3 estilos</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,500&display=swap" rel="stylesheet" />
  <style>
    :root {
      color-scheme: light;
      --bg0: #e8f3eb;
      --bg1: #d4ebe0;
      --surface: rgba(255, 255, 255, 0.92);
      --surface-solid: #ffffff;
      --stroke: rgba(11, 46, 24, 0.09);
      --stroke-strong: rgba(11, 46, 24, 0.14);
      --text: #0b2e18;
      --text-soft: #3d5c47;
      --accent: #147a42;
      --accent-dim: rgba(20, 122, 66, 0.14);
      --shadow: 0 4px 32px rgba(11, 46, 24, 0.07), 0 1px 3px rgba(11, 46, 24, 0.04);
      --shadow-hover: 0 12px 40px rgba(11, 46, 24, 0.1);
      --radius: 20px;
      --radius-sm: 14px;
      --font-sans: "DM Sans", system-ui, "Segoe UI", sans-serif;
      --font-display: "Fraunces", Georgia, "Times New Roman", serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--font-sans);
      font-size: 1.0625rem;
      font-optical-sizing: auto;
      background:
        radial-gradient(1200px 600px at 10% -10%, rgba(207, 238, 221, 0.85), transparent 55%),
        radial-gradient(900px 500px at 100% 20%, rgba(212, 235, 224, 0.65), transparent 50%),
        linear-gradient(165deg, var(--bg0), var(--bg1));
      color: var(--text);
      line-height: 1.55;
      min-height: 100vh;
    }
    header {
      padding: 2.25rem 1.5rem 2rem;
      border-bottom: 1px solid var(--stroke);
      background: var(--surface);
      backdrop-filter: blur(12px);
    }
    .header-inner {
      max-width: 1120px;
      margin: 0 auto;
    }
    header h1 {
      margin: 0 0 0.5rem;
      font-family: var(--font-display);
      font-size: clamp(1.85rem, 4vw, 2.45rem);
      font-weight: 700;
      letter-spacing: -0.03em;
      line-height: 1.15;
      color: var(--text);
    }
    header .lede {
      margin: 0;
      max-width: 42rem;
      font-size: 1.125rem;
      color: var(--text-soft);
      font-weight: 500;
    }
    header .hint {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      margin-top: 1rem;
      padding: 0.4rem 0.85rem;
      font-size: 0.8125rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      color: var(--accent);
      background: var(--accent-dim);
      border-radius: 999px;
      border: 1px solid rgba(20, 122, 66, 0.2);
    }
    main {
      max-width: 1120px;
      margin: 0 auto;
      padding: 1.75rem 1.25rem 3rem;
    }
    .card {
      background: var(--surface-solid);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      margin-bottom: 2rem;
      overflow: hidden;
      border: 1px solid var(--stroke);
      transition: box-shadow 0.25s ease, transform 0.25s ease;
    }
    .card:hover {
      box-shadow: var(--shadow-hover);
    }
    .card-head {
      display: grid;
      grid-template-columns: auto 1fr;
      grid-template-rows: auto auto;
      gap: 0.35rem 1rem;
      padding: 1.15rem 1.35rem 1.25rem;
      background: linear-gradient(180deg, rgba(207, 238, 221, 0.35), rgba(255, 255, 255, 0.5));
      border-bottom: 1px solid var(--stroke);
      align-items: center;
    }
    .estilo-badge {
      grid-row: 1 / 2;
      padding: 0.28rem 0.75rem;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #fff;
      background: linear-gradient(135deg, #147a42, #0f5d32);
      border-radius: 999px;
      box-shadow: 0 2px 8px rgba(20, 122, 66, 0.25);
    }
    .card[data-estilo="2"] .estilo-badge {
      background: linear-gradient(135deg, #1a8f4f, #126b3a);
    }
    .card[data-estilo="3"] .estilo-badge {
      background: linear-gradient(135deg, #25D366, #128C7E);
    }
    .card-head h2 {
      margin: 0;
      grid-column: 2;
      grid-row: 1;
      justify-self: end;
      font-size: 0.8125rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--text-soft);
    }
    .card-head .file {
      grid-column: 1 / -1;
      font-size: 0.8125rem;
      color: var(--text-soft);
      word-break: break-all;
      font-family: ui-monospace, "Cascadia Code", monospace;
      opacity: 0.9;
    }
    .row {
      display: grid;
      grid-template-columns: minmax(260px, 480px) 1fr;
      gap: 1.75rem;
      padding: 1.5rem 1.35rem 1.75rem;
      align-items: start;
    }
    @media (max-width: 860px) {
      .row { grid-template-columns: 1fr; }
      .card-head h2 { justify-self: start; grid-column: 1; grid-row: 2; }
      .estilo-badge { grid-row: 1; }
    }
    .img-wrap { margin: 0; }
    .img-frame {
      border-radius: var(--radius-sm);
      overflow: hidden;
      background: linear-gradient(145deg, #f0faf3, #e2f0e6);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.75),
        0 8px 28px rgba(11, 46, 24, 0.08);
      border: 1px solid var(--stroke-strong);
    }
    .img-frame img {
      display: block;
      width: 100%;
      height: auto;
      vertical-align: middle;
    }
    .legenda-label {
      margin: 0 0 0.65rem;
      font-size: 0.6875rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--accent);
    }
    .legenda-panel {
      padding: 1.25rem 1.35rem;
      background: linear-gradient(165deg, rgba(207, 238, 221, 0.45), rgba(255, 255, 255, 0.97));
      border-radius: var(--radius-sm);
      border: 1px solid var(--stroke);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
    }
    .legenda {
      margin: 0;
      font-size: clamp(1.25rem, 2.2vw, 1.55rem);
      line-height: 1.5;
      font-weight: 500;
      letter-spacing: -0.02em;
      color: var(--text);
      white-space: pre-wrap;
    }
    img.emoji {
      height: 1.15em;
      width: 1.15em;
      margin: 0 0.05em;
      vertical-align: -0.2em;
    }
    .legenda img.emoji {
      height: 1.35em;
      width: 1.35em;
      vertical-align: -0.28em;
    }
    header img.emoji {
      height: 1.05em;
      width: 1.05em;
      vertical-align: -0.18em;
    }
    .err { color: #b42318; font-weight: 600; }
    code {
      font-size: 0.88em;
      background: rgba(20, 122, 66, 0.1);
      padding: 0.15em 0.45em;
      border-radius: 6px;
      font-weight: 500;
      border: 1px solid rgba(20, 122, 66, 0.15);
    }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <h1>Preview Zappelin</h1>
      <p class="lede">Três formatos (1, 2 e chat), legenda ao lado. Cada atualização sorteia um exemplo novo de cada.</p>
      <p class="hint">Atualize a página · novos sorteios</p>
    </div>
  </header>
  <main>
${cards}
  </main>
  <script src="https://cdn.jsdelivr.net/npm/twemoji@14.0.2/dist/twemoji.min.js" crossorigin="anonymous"></script>
  <script>
  document.addEventListener("DOMContentLoaded", function () {
    if (typeof twemoji === "undefined") return;
    twemoji.parse(document.body, {
      base: "https://cdn.jsdelivr.net/gh/twitter/twemoji@v14.0.2/assets/",
      folder: "svg",
      ext: ".svg",
      className: "emoji",
    });
  });
  </script>
</body>
</html>`;
}

function buildGalleryCardHtml(file) {
  const m = file.match(GALERIA_PNG_RE);
  const n = m ? m[1] : "?";
  const estilo = m ? m[2] : "?";
  const legenda = escapeHtml(readLegendaGaleria(file));
  const v = pngMtimeMs(file);
  const imgUrl = `/galeria-output/${encodeURIComponent(file)}?v=${v}`;
  const fileEsc = escapeHtml(file);
  return `
<article class="galeria-card" data-galeria-card data-png="${fileEsc}">
  <div class="galeria-card-head">
    <span class="galeria-idx">#${n}</span>
    <span class="galeria-badge estilo-${estilo}">Estilo ${estilo}</span>
  </div>
  <div class="galeria-img-wrap">
    <img src="${imgUrl}" width="360" height="360" alt="Galeria #${n} estilo ${estilo}" loading="lazy" />
  </div>
  <p class="galeria-legenda">${legenda.replace(/\n/g, "<br>")}</p>
  <button type="button" class="btn-feito" data-dismiss-galeria>Já fiz esse caraio</button>
</article>`;
}

function buildGalleryPage(files, pageRaw) {
  const total = files.length;
  const counts = galleryCountsByEstilo(files);
  const totalPages = total > 0 ? Math.ceil(total / GALERIA_PAGE_SIZE) : 1;
  let page = parseInt(String(pageRaw || "1"), 10);
  if (!Number.isFinite(page) || page < 1) page = 1;
  if (page > totalPages) page = totalPages;

  const start = (page - 1) * GALERIA_PAGE_SIZE;
  const slice = total > 0 ? files.slice(start, start + GALERIA_PAGE_SIZE) : [];
  const endShow = total === 0 ? 0 : Math.min(start + slice.length, total);

  const sampleNames = [
    "galeria_0001_estilo1.png",
    "galeria_0002_estilo2.png",
    "galeria_0003_estilo3.png",
  ];
  const sampleSet = new Set(files);
  const sampleStrip =
    page === 1 && counts[3] > 0
      ? `
  <section class="galeria-amostra" aria-label="Amostra dos três estilos">
    <h2 class="galeria-amostra-title">Os 3 estilos (#1, #2 e #3)</h2>
    <div class="galeria-amostra-grid">
${sampleNames
  .filter((f) => sampleSet.has(f))
  .map((f) => buildGalleryCardHtml(f))
  .join("\n")}
    </div>
  </section>`
      : counts[3] === 0 && total > 0
        ? `<p class="err">Estilo 3 não aparece na listagem (${total} PNGs). Reinicie o servidor: pare o <code>npm run preview</code> e rode de novo. Depois confira <code>npm run galeria</code>.</p>`
        : "";

  const pager =
    total === 0
      ? ""
      : (() => {
          const links = [];
          for (let p = 1; p <= totalPages; p++) {
            if (p === page) {
              links.push(`<span class="galeria-page-current" aria-current="page">${p}</span>`);
            } else {
              links.push(
                `<a class="galeria-page-link" href="/galeria?page=${p}">${p}</a>`,
              );
            }
          }
          const prev =
            page > 1
              ? `<a class="galeria-pager-nav" href="/galeria?page=${page - 1}">« Anterior</a>`
              : `<span class="galeria-pager-nav is-disabled">« Anterior</span>`;
          const next =
            page < totalPages
              ? `<a class="galeria-pager-nav" href="/galeria?page=${page + 1}">Próxima »</a>`
              : `<span class="galeria-pager-nav is-disabled">Próxima »</span>`;
          return `
  <nav class="galeria-pager" aria-label="Paginação da galeria">
    <div class="galeria-pager-row">
      ${prev}
      <span class="galeria-pager-info">Itens <strong>${start + 1}–${endShow}</strong> de <strong>${total}</strong> · Página <strong>${page}</strong> de <strong>${totalPages}</strong></span>
      ${next}
    </div>
    <div class="galeria-pager-pages">${links.join("")}</div>
  </nav>`;
        })();

  const cards =
    total === 0
      ? `<p class="err">Nenhum PNG em <code>output/galeria/</code>. Rode: <code>npm run galeria</code> (ou <code>node gerar-posts.js --galeria 400</code>).</p>`
      : slice.map((file) => buildGalleryCardHtml(file)).join("\n");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Galeria Zappelin</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,600;0,9..40,700&display=swap" rel="stylesheet" />
  <style>
    :root {
      color-scheme: light;
      --green: #127a42;
      --card: #fff;
      --border: rgba(18, 122, 66, 0.18);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "DM Sans", system-ui, sans-serif;
      background: linear-gradient(165deg, #e8f3eb 0%, #d4ebe0 45%, #c5e4d4 100%);
      color: #1a2f22;
      min-height: 100vh;
    }
    header {
      padding: 1.25rem 1.5rem 0.5rem;
      max-width: 1400px;
      margin: 0 auto;
    }
    header h1 { font-size: 1.35rem; margin: 0 0 0.35rem; }
    header p { margin: 0; opacity: 0.85; font-size: 0.95rem; }
    header a { color: var(--green); font-weight: 600; }
    .galeria-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.25rem;
      padding: 1rem 1.5rem 2.5rem;
      max-width: 1400px;
      margin: 0 auto;
    }
    .galeria-card {
      background: var(--card);
      border-radius: 14px;
      border: 1px solid var(--border);
      box-shadow: 0 8px 28px rgba(18, 60, 40, 0.08);
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .galeria-card[hidden] { display: none !important; }
    .galeria-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }
    .galeria-idx { font-weight: 700; font-size: 0.9rem; color: #364136; }
    .galeria-badge {
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 0.25rem 0.55rem;
      border-radius: 999px;
    }
    .galeria-badge.estilo-1 { background: rgba(18, 122, 66, 0.14); color: var(--green); }
    .galeria-badge.estilo-2 { background: rgba(54, 65, 54, 0.12); color: #364136; }
    .galeria-badge.estilo-3 { background: rgba(18, 122, 66, 0.1); color: #0d5c32; }
    .galeria-amostra {
      margin-bottom: 1.75rem;
      padding: 1.25rem;
      background: rgba(255, 255, 255, 0.92);
      border: 2px solid var(--green);
      border-radius: 16px;
    }
    .galeria-amostra-title {
      margin: 0 0 1rem;
      font-size: 1.05rem;
      color: var(--green);
    }
    .galeria-amostra-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
    }
    @media (max-width: 900px) {
      .galeria-amostra-grid { grid-template-columns: 1fr; }
    }
    .galeria-stats { font-size: 0.92rem; color: #364136; margin-top: 0.35rem; }
    .btn-limpar-feitos {
      margin-top: 0.5rem;
      font-size: 0.85rem;
      padding: 0.35rem 0.75rem;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: #fff;
      cursor: pointer;
      color: #364136;
    }
    .btn-limpar-feitos:hover { border-color: var(--green); color: var(--green); }
    .galeria-img-wrap {
      border-radius: 10px;
      overflow: hidden;
      background: #eef6f0;
      line-height: 0;
    }
    .galeria-img-wrap img {
      width: 100%;
      height: auto;
      display: block;
      vertical-align: middle;
    }
    .galeria-legenda {
      margin: 0;
      font-size: 0.88rem;
      line-height: 1.45;
      color: #2d3d33;
      flex: 1;
    }
    .btn-feito {
      font-family: inherit;
      font-size: 0.88rem;
      font-weight: 700;
      padding: 0.55rem 0.85rem;
      border-radius: 10px;
      border: 1px solid rgba(180, 35, 24, 0.35);
      background: #fff5f4;
      color: #b42318;
      cursor: pointer;
      width: 100%;
    }
    .btn-feito:hover { background: #ffe8e6; }
    .btn-feito:active { transform: scale(0.98); }
    .galeria-pager {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 1.5rem 1rem;
    }
    .galeria-pager-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.75rem 1.25rem;
      margin-bottom: 0.75rem;
    }
    .galeria-pager-info { font-size: 0.9rem; text-align: center; }
    .galeria-pager-nav {
      font-weight: 700;
      color: var(--green);
      text-decoration: none;
      font-size: 0.9rem;
    }
    .galeria-pager-nav:hover { text-decoration: underline; }
    .galeria-pager-nav.is-disabled {
      color: #8a9a90;
      cursor: not-allowed;
      font-weight: 600;
    }
    .galeria-pager-pages {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.35rem;
    }
    .galeria-page-link, .galeria-page-current {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 2.1rem;
      height: 2.1rem;
      padding: 0 0.4rem;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
    }
    .galeria-page-link {
      background: rgba(255,255,255,0.85);
      color: var(--green);
      text-decoration: none;
      border: 1px solid var(--border);
    }
    .galeria-page-link:hover { background: #fff; }
    .galeria-page-current {
      background: var(--green);
      color: #fff;
    }
    .err { color: #b42318; font-weight: 600; }
    code { font-size: 0.85em; background: rgba(18, 122, 66, 0.1); padding: 0.12em 0.35em; border-radius: 6px; }
  </style>
</head>
<body>
  <header>
    <h1>Galeria · ${total} exemplo(s)</h1>
    <p>Ordem: estilo 1 → 2 → 3 → 1… · ${GALERIA_PAGE_SIZE} por página · <a href="/">Preview rápido (3 cards)</a></p>
    <p class="galeria-stats">No disco: <strong>${counts[1]}</strong>× estilo 1 · <strong>${counts[2]}</strong>× estilo 2 · <strong>${counts[3]}</strong>× estilo 3</p>
    <button type="button" class="btn-limpar-feitos" id="limpar-feitos">Mostrar cards ocultos de novo</button>
  </header>
${sampleStrip}
${pager}
  <div class="galeria-grid" id="galeria-root">
${cards}
  </div>
${pager}
  <script src="https://cdn.jsdelivr.net/npm/twemoji@14.0.2/dist/twemoji.min.js" crossorigin="anonymous"></script>
  <script>
  (function () {
    var STORAGE_KEY = "zappelin-galeria-feitos";
    function getFeitos() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        var arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    }
    function saveFeitos(arr) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); } catch (e) {}
    }
    function applyFeitos() {
      var set = new Set(getFeitos());
      document.querySelectorAll("[data-galeria-card]").forEach(function (card) {
        var f = card.getAttribute("data-png");
        if (f && set.has(f)) card.hidden = true;
      });
    }
    var root = document.getElementById("galeria-root");
    if (root) {
      root.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-dismiss-galeria]");
        if (!btn) return;
        var card = btn.closest("[data-galeria-card]");
        if (!card) return;
        var file = card.getAttribute("data-png");
        if (file) {
          var arr = getFeitos();
          if (arr.indexOf(file) === -1) {
            arr.push(file);
            saveFeitos(arr);
          }
        }
        card.hidden = true;
      });
    }
    var btnLimpar = document.getElementById("limpar-feitos");
    if (btnLimpar) {
      btnLimpar.addEventListener("click", function () {
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        document.querySelectorAll("[data-galeria-card][hidden]").forEach(function (c) {
          c.hidden = false;
        });
      });
    }
    document.addEventListener("DOMContentLoaded", function () {
      applyFeitos();
      if (typeof twemoji === "undefined") return;
      twemoji.parse(document.body, {
        base: "https://cdn.jsdelivr.net/gh/twitter/twemoji@v14.0.2/assets/",
        folder: "svg",
        ext: ".svg",
        className: "emoji",
      });
    });
  })();
  </script>
</body>
</html>`;
}

function contentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".txt") return "text/plain; charset=utf-8";
  if (ext === ".svg") return "image/svg+xml";
  return "application/octet-stream";
}

function main() {
  const server = http.createServer((req, res) => {
    try {
      const url = new URL(req.url || "/", `http://${req.headers.host}`);
      let pathname = decodeURIComponent(url.pathname);

      if (pathname === "/galeria" || pathname === "/galeria/") {
        const files = listGalleryPngs();
        const page = url.searchParams.get("page");
        const html = buildGalleryPage(files, page);
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        });
        res.end(html);
        return;
      }

      if (pathname.startsWith("/galeria-output/")) {
        const rel = pathname.slice("/galeria-output/".length);
        const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
        const filePath = path.resolve(GALERIA_DIR, safe);
        const baseResolved = path.resolve(GALERIA_DIR);
        const ok =
          filePath === baseResolved ||
          filePath.startsWith(baseResolved + path.sep);
        if (!ok || !fs.existsSync(filePath)) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        res.writeHead(200, {
          "Content-Type": contentType(filePath),
          "Cache-Control": "no-store",
        });
        fs.createReadStream(filePath).pipe(res);
        return;
      }

      if (pathname === "/" || pathname === "/index.html") {
        console.log("Gerando 3 exemplos novos (estilos 1, 2 e 3)…");
        if (!runGeracao()) {
          res.writeHead(500, {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
          });
          res.end("Falha ao gerar posts. Veja a mensagem no terminal.");
          return;
        }
        const fresh = findLatestPngByEstilo();
        const missing = PREVIEW_ESTILOS.filter((e) => !fresh[e]);
        if (missing.length) {
          res.writeHead(500, {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
          });
          res.end(`Faltam PNGs para estilos: ${missing.join(", ")}`);
          return;
        }
        const html = buildPage(fresh);
        res.writeHead(200, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        });
        res.end(html);
        return;
      }

      if (pathname.startsWith("/output/")) {
        const rel = pathname.slice("/output/".length);
        const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
        const filePath = path.resolve(OUTPUT_DIR, safe);
        const baseResolved = path.resolve(OUTPUT_DIR);
        const ok =
          filePath === baseResolved ||
          filePath.startsWith(baseResolved + path.sep);
        if (!ok || !fs.existsSync(filePath)) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        res.writeHead(200, {
          "Content-Type": contentType(filePath),
          "Cache-Control": "no-store",
        });
        fs.createReadStream(filePath).pipe(res);
        return;
      }

      res.writeHead(404);
      res.end("Not found");
    } catch (err) {
      res.writeHead(500);
      res.end(String(err.message || err));
    }
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `\nPorta ${PORT} já está em uso (outro preview ou app).\n` +
          `Opções:\n` +
          `  • Feche o outro terminal / encerre o Node que usa essa porta\n` +
          `  • PowerShell: netstat -ano | findstr :${PORT}  →  taskkill /PID <número> /F\n` +
          `  • Ou use outra porta: $env:PORT=3848; npm run preview\n`,
      );
    } else {
      console.error(err);
    }
    process.exit(1);
  });

  // Sem host fixo: aceita localhost tanto por IPv4 quanto IPv6 (evita falha só com ::1).
  server.listen(PORT, () => {
    const gal = listGalleryPngs();
    const gc = galleryCountsByEstilo(gal);
    console.log(`\nAbra no navegador: http://localhost:${PORT}/\n`);
    console.log(`Galeria: http://localhost:${PORT}/galeria`);
    console.log(
      `  ${gal.length} PNG(s) — estilo 1: ${gc[1]}, 2: ${gc[2]}, 3: ${gc[3]}` +
        (gc[3] === 0 && gal.length > 0
          ? " (⚠ estilo 3 ausente: reinicie este servidor após atualizar o código)"
          : ""),
    );
    console.log(`(ou http://127.0.0.1:${PORT}/)\n`);
    console.log("Ctrl+C para encerrar o servidor.\n");
  });
}

main();

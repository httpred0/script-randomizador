#!/usr/bin/env node
/**
 * Script de randomização de posts 1080x1080 para o Zappelin.
 *
 * Pega um post aleatório (ou filtrado por estilo / tom) do banco em
 * posts.js, compõe texto + emoji como caractere (Canvas) sobre PNGs em
 * assets/backgrounds/ e salva a legenda em .txt ao lado do PNG.
 *
 * Uso:
 *   node gerar-posts.js                       # 1 post aleatório
 *   node gerar-posts.js -n 10                 # 10 posts aleatórios
 *   node gerar-posts.js --estilo 2            # só posts do estilo 2
 *   node gerar-posts.js --tom engraçado       # só posts engraçados
 *   node gerar-posts.js --tom emocional -n 5  # 5 posts emocionais
 *   node gerar-posts.js --estilo all          # 1 de cada estilo (1, 2 e 3)
 *   node gerar-posts.js --estilo 3            # mockup chat (você embaixo / Zappelin em cima)
 *   node gerar-posts.js --galeria 400         # 400 imagens alternando 1, 2 e 3 → output/galeria (só gera se faltar; --force-galeria refaz)
 */

"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const sharp = require("sharp");

const POSTS = require("./posts");
const voz = require("./voz-zappelin");
const { lineToPlainText, ESTILO3_FONT_PX } = require("./text-wrap");
const { renderTextOverlayPng } = require("./canvas-text");

const SIZE = 1080;

const BACKGROUNDS_DIR = path.join(__dirname, "assets", "backgrounds");
/** Fundos: estilo 1 = bg 1; estilo 2 = bg 2. */
const BG_FILES = {
  1: "bg-estilo-1.png",
  2: "bg-estilo-2.png",
  3: "bg-estilo-3.png",
};

function caminhoBackground(estilo) {
  if (estilo === 3) {
    return path.join(__dirname, "outro tipo.png");
  }
  return path.join(BACKGROUNDS_DIR, BG_FILES[estilo]);
}
/** Primeira baseline a partir da margem superior do bloco (aprox. altura de maiúsculas). */
function primeiraBaselineDesdeTopo(marginTopPx, fontSizePx) {
  return marginTopPx + fontSizePx * 0.72;
}

const TONS_VALIDOS = [
  "engraçado",
  "emocional",
  "minimalista",
  "futurista",
  "identificável",
  "produtividade",
];

const ESTILOS_POST_VALIDOS = new Set([1, 2, 3]);

function validarEstilosNoBanco() {
  POSTS.forEach((p, i) => {
    if (!ESTILOS_POST_VALIDOS.has(p.estilo)) {
      throw new Error(
        `posts.js: entrada ${i} tem estilo ${p.estilo}; só são suportados 1, 2 e 3.`,
      );
    }
    if (p.estilo === 3) {
      if (!p.chat?.usuario || !p.chat?.zappelin) {
        throw new Error(
          `posts.js: entrada ${i} (estilo 3) precisa de chat.usuario e chat.zappelin.`,
        );
      }
    } else if (!Array.isArray(p.imagem) || p.imagem.length === 0) {
      throw new Error(`posts.js: entrada ${i} precisa de imagem[].`);
    }
  });
}

function chatLineToPlain(line) {
  if (line == null) return "";
  return lineToPlainText(line).trim();
}

/** PNGs nomeados como na galeria (para decidir se pula geração). */
const GALERIA_PNG_NO_DIR_RE = /^galeria_\d+_estilo[123]\.png$/i;

function countGaleriaPngsInDir(dir) {
  if (!fs.existsSync(dir)) return 0;
  return fs
    .readdirSync(dir)
    .filter((f) => GALERIA_PNG_NO_DIR_RE.test(f)).length;
}

/**
 * Layout por estilo (fundo 1 = post estilo 1, fundo 2 = post estilo 2).
 * Tipografia/quadro trocados em relação ao rótulo antigo: estilo 1 usa o bloco grande (70px…);
 * estilo 2 usa o bloco 60,773 / 764×520 (clip alto; texto alinhado ao topo-esquerda).
 */
const LAYOUTS = {
  1: {
    align: "left",
    x: 80,
    fontSize: 70,
    fontWeight: 600,
    lineHeight: 1.4,
    paragraphGap: 1.05,
    letterSpacing: 0,
    verticalAlign: "top",
    clip: { x: 80, y: 80, w: 920, h: 700 },
  },
  2: {
    align: "left",
    x: 77,
    fontSize: 60.773,
    fontWeight: 500,
    lineHeight: 1.3,
    paragraphGap: 1.25,
    letterSpacing: 0,
    verticalAlign: "top",
    padTop: 4,
    textShiftY: 72,
    clip: { x: 77, y: 125, w: 764, h: 580 },
  },
};

/**
 * Estilo 3 — mockup de conversa (outro tipo.png), caixas 642×132.
 * Ordem visual: bolha superior = resposta do Zappelin (branca);
 * bolha inferior = mensagem do usuário (verde).
 * posts.js: chat.usuario = pedido/pergunta; chat.zappelin = resposta do assistente.
 */
const CHAT_BOX_W = 642;
const CHAT_BOX_H = 132;
const CHAT_BOX_PAD_X = 24;

function chatClipFromBottomLeft(leftPx, bottomPx) {
  return {
    x: leftPx,
    y: SIZE - bottomPx - CHAT_BOX_H,
    w: CHAT_BOX_W,
    h: CHAT_BOX_H,
  };
}

/** Bolha superior (branca / Zappelin). */
const CHAT_LEFT_SUPERIOR = 145;
const CHAT_BOTTOM_SUPERIOR = 295;

/** Bolha inferior (verde / usuário). */
const CHAT_LEFT_INFERIOR = 200;
const CHAT_BOTTOM_INFERIOR = 94;

const CHAT_BUBBLES = {
  bolhaSuperior: {
    align: "left",
    x: CHAT_LEFT_SUPERIOR + CHAT_BOX_PAD_X,
    fontSize: ESTILO3_FONT_PX,
    fontWeight: 500,
    lineHeight: 1.28,
    letterSpacing: 0,
    textColor: "#111B21",
    clip: chatClipFromBottomLeft(CHAT_LEFT_SUPERIOR, CHAT_BOTTOM_SUPERIOR),
    maxLines: 2,
    exactLines: 2,
  },
  bolhaInferior: {
    align: "left",
    x: CHAT_LEFT_INFERIOR + CHAT_BOX_PAD_X,
    fontSize: ESTILO3_FONT_PX,
    fontWeight: 500,
    lineHeight: 1.28,
    letterSpacing: 0,
    textColor: "#111B21",
    clip: chatClipFromBottomLeft(CHAT_LEFT_INFERIOR, CHAT_BOTTOM_INFERIOR),
    maxLines: 2,
    exactLines: 2,
  },
};

function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * @param {{ baseName?: string }} [opts] — se `baseName` for passado, usa esse nome (sem extensão) em vez do padrão com timestamp.
 */
async function gerarPost(post, outputDir, indice, opts = {}) {
  const bgPath = caminhoBackground(post.estilo);
  if (!fs.existsSync(bgPath)) {
    throw new Error(
      `Background não encontrado para estilo ${post.estilo}: ${bgPath}\n` +
        "Coloque bg-estilo-1.png e bg-estilo-2.png em assets/backgrounds/ e outro tipo.png na raiz do projeto.",
    );
  }
  const overlayBuf = await renderTextOverlayPng(post, {
    size: SIZE,
    layouts: LAYOUTS,
    chatBubbles: CHAT_BUBBLES,
  });

  let base;
  if (opts.baseName != null && String(opts.baseName).trim() !== "") {
    base = String(opts.baseName).trim();
  } else {
    const timestamp = new Date()
      .toISOString()
      .replace(/[-:T]/g, "")
      .slice(0, 14);
    const shortId = crypto.randomBytes(3).toString("hex");
    const tomSlug = slugify(post.tom);
    base = `post_${tomSlug}_estilo${post.estilo}_${timestamp}_${shortId}`;
  }
  const pngPath = path.join(outputDir, `${base}.png`);
  const txtPath = path.join(outputDir, `${base}.txt`);

  await sharp(bgPath)
    .resize(SIZE, SIZE, { fit: "cover" })
    .composite([{ input: overlayBuf, top: 0, left: 0 }])
    .png({ compressionLevel: 9 })
    .toFile(pngPath);

  const cabeçalho =
    `# Post ${indice ?? ""}\n` +
    `# Tom: ${post.tom}\n` +
    `# Estilo: ${post.estilo}\n` +
    `# Imagem: ${path.basename(pngPath)}\n\n`;
  fs.writeFileSync(txtPath, cabeçalho + post.legenda + "\n", "utf8");

  return { pngPath, txtPath, post };
}

function parseArgs(argv) {
  const args = {
    quantidade: 1,
    estilo: "random",
    tom: null,
    output: "output",
    outputExplicit: false,
    seed: null,
    galeria: null,
    galeriaForce: false,
  };

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    switch (arg) {
      case "-n":
      case "--quantidade":
        args.quantidade = parseInt(next, 10);
        i++;
        break;
      case "-e":
      case "--estilo":
        args.estilo = next;
        i++;
        break;
      case "-t":
      case "--tom":
        args.tom = next;
        i++;
        break;
      case "-o":
      case "--output":
        args.output = next;
        args.outputExplicit = true;
        i++;
        break;
      case "--galeria":
        args.galeria = parseInt(next, 10);
        i++;
        break;
      case "--force-galeria":
        args.galeriaForce = true;
        break;
      case "--seed":
        args.seed = parseInt(next, 10);
        i++;
        break;
      case "--diretriz":
        console.log(voz.DIRETRIZ_RESUMO);
        process.exit(0);
      case "-h":
      case "--help":
        console.log(getHelpText());
        process.exit(0);
      default:
        console.error(`Argumento desconhecido: ${arg}`);
        console.error(getHelpText());
        process.exit(1);
    }
  }

  if (args.galeria != null && !args.outputExplicit) {
    args.output = path.join("output", "galeria");
  }

  if (!["1", "2", "3", "random", "all"].includes(args.estilo)) {
    console.error(
      `Estilo inválido: ${args.estilo}. Use 1, 2, 3, random ou all.`,
    );
    process.exit(1);
  }

  if (args.tom && !TONS_VALIDOS.includes(args.tom)) {
    console.error(
      `Tom inválido: ${args.tom}. Tons disponíveis: ${TONS_VALIDOS.join(", ")}.`,
    );
    process.exit(1);
  }

  if (
    args.galeria == null &&
    (!Number.isInteger(args.quantidade) || args.quantidade < 1)
  ) {
    console.error("Quantidade deve ser um inteiro >= 1.");
    process.exit(1);
  }

  if (
    args.galeria != null &&
    (!Number.isInteger(args.galeria) || args.galeria < 1)
  ) {
    console.error("--galeria deve ser um inteiro >= 1.");
    process.exit(1);
  }

  return args;
}

function getHelpText() {
  return `Uso: node gerar-posts.js [opções]

Opções:
  -n, --quantidade <num>   Quantidade de posts a gerar (padrão: 1)
  -e, --estilo <tipo>      1 | 2 | 3 | random | all (padrão: random)
  -t, --tom <tom>          Filtra posts por tom de voz.
                           Tons: ${TONS_VALIDOS.join(", ")}
  -o, --output <pasta>     Pasta de saída (padrão: output; com --galeria: output/galeria)
      --galeria <n>       Gera n imagens alternando estilo 1, 2 e 3 (pula se já houver n PNGs da galeria)
      --force-galeria      Com --galeria: gera de novo mesmo já existindo arquivos
      --seed <inteiro>     Semente determinística para reproduzir resultados
      --diretriz           Imprime a diretriz editorial Zappelin (voz)
  -h, --help               Exibe esta ajuda

Exemplos:
  node gerar-posts.js
  node gerar-posts.js -n 10
  node gerar-posts.js --estilo all
  node gerar-posts.js --galeria 400
  node gerar-posts.js --galeria 400 --force-galeria
  node gerar-posts.js --tom engraçado -n 5
  node gerar-posts.js -e 2 --tom emocional
`;
}

function criarRandom(seed) {
  if (seed === null || seed === undefined) return () => Math.random();
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function selecionarPosts(args, rand) {
  const tomFiltro = args.tom;
  const filtroBase = (p) => (tomFiltro ? p.tom === tomFiltro : true);

  if (args.estilo === "all") {
    const out = [];
    for (const e of [1, 2, 3]) {
      const candidatos = POSTS.filter((p) => p.estilo === e && filtroBase(p));
      if (candidatos.length === 0) {
        console.warn(
          `Aviso: nenhum post para estilo ${e}` +
            (tomFiltro ? ` com tom '${tomFiltro}'` : "") +
            ".",
        );
        continue;
      }
      out.push(candidatos[Math.floor(rand() * candidatos.length)]);
    }
    return out;
  }

  const candidatos = POSTS.filter((p) => {
    if (args.estilo !== "random" && p.estilo !== parseInt(args.estilo, 10))
      return false;
    return filtroBase(p);
  });

  if (candidatos.length === 0) {
    console.error(
      "Nenhum post encontrado para os filtros aplicados (estilo / tom).",
    );
    process.exit(1);
  }

  return Array.from(
    { length: args.quantidade },
    () => candidatos[Math.floor(rand() * candidatos.length)],
  );
}

async function main() {
  validarEstilosNoBanco();
  const args = parseArgs(process.argv);
  const rand = criarRandom(args.seed);

  fs.mkdirSync(args.output, { recursive: true });

  if (args.galeria != null) {
    const total = args.galeria;
    const tomFiltro = args.tom;
    const filtroBase = (p) => (tomFiltro ? p.tom === tomFiltro : true);

    const jaTem = countGaleriaPngsInDir(args.output);
    if (jaTem >= total && !args.galeriaForce) {
      console.log(
        `Galeria: já existem ${jaTem} PNG(s) em '${args.output}' (meta ${total}). Pulando geração.\n` +
          `Para refazer tudo: node gerar-posts.js --galeria ${total} --force-galeria\n`,
      );
      console.log("Preview: http://localhost:3848/galeria");
      return;
    }

    console.log(
      `Galeria: gerando ${total} imagem(ns) alternando estilos 1, 2 e 3 em '${args.output}'…\n`,
    );

    for (let i = 0; i < total; i++) {
      const estilo = (i % 3) + 1;
      const candidatos = POSTS.filter(
        (p) => p.estilo === estilo && filtroBase(p),
      );
      if (candidatos.length === 0) {
        console.error(
          `Sem posts no banco para estilo ${estilo}` +
            (tomFiltro ? ` com tom '${tomFiltro}'` : "") +
            ".",
        );
        process.exit(1);
      }
      const postBruto = candidatos[Math.floor(rand() * candidatos.length)];
      const post = voz.expandPost(postBruto, rand);
      const { warnings } = voz.validarPost(post);
      for (const w of warnings) console.warn(`   [voz] ${w}`);

      const pad = String(i + 1).padStart(4, "0");
      const baseName = `galeria_${pad}_estilo${estilo}`;
      const { pngPath, txtPath } = await gerarPost(post, args.output, i + 1, {
        baseName,
      });

      if (i === 0 || (i + 1) % 25 === 0 || i + 1 === total) {
        console.log(
          `[${i + 1}/${total}] ${baseName} | tom: ${post.tom} | "${post.legenda.slice(0, 60)}${post.legenda.length > 60 ? "…" : ""}"`,
        );
        console.log(`   imagem:  ${pngPath}`);
        console.log(`   legenda: ${txtPath}\n`);
      }
    }

    console.log("Pronto! Abra no preview: http://localhost:3848/galeria");
    return;
  }

  const posts = selecionarPosts(args, rand);
  const total = posts.length;

  console.log(`Gerando ${total} post(s) em '${args.output}'...\n`);
  for (let i = 0; i < total; i++) {
    const postBruto = posts[i];
    const post = voz.expandPost(postBruto, rand);
    const { warnings } = voz.validarPost(post);
    for (const w of warnings) console.warn(`   [voz] ${w}`);

    const { pngPath, txtPath } = await gerarPost(post, args.output, i + 1);

    console.log(`[${i + 1}/${total}] estilo ${post.estilo} | tom: ${post.tom}`);
    console.log(`   imagem:  ${pngPath}`);
    console.log(`   legenda: ${txtPath}`);
    console.log(`   "${post.legenda}"\n`);
  }

  console.log("Pronto!");
}

main().catch((err) => {
  console.error("Erro:", err);
  process.exit(1);
});

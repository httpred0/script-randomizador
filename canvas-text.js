"use strict";

const fs = require("fs");
const path = require("path");
const { createCanvas, GlobalFonts } = require("@napi-rs/canvas");
const {
  lineToPlainText,
  CLIP_PAD_X_TOTAL,
  wrapChatBubbleLines,
  wrapWordsToLines,
  ESTILO3_BUBBLE_INNER_W,
} = require("./text-wrap");

const FONTS_DIR = path.join(__dirname, "assets", "fonts");
const EMOJI_FONT_STACK =
  '"Segoe UI Emoji", "Noto Color Emoji", "Apple Color Emoji"';

const FONT_FILES = {
  500: {
    url: "https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_m07NSg.ttf",
    file: "PlusJakartaSans-500.ttf",
  },
  600: {
    url: "https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_d0nNSg.ttf",
    file: "PlusJakartaSans-600.ttf",
  },
  700: {
    url: "https://fonts.gstatic.com/s/plusjakartasans/v12/LDIbaomQNQcsA88c7O9yZ4KMCoOg4IA6-91aHEjcWuA_TknNSg.ttf",
    file: "PlusJakartaSans-700.ttf",
  },
};

let fontsReady = false;

async function ensureFonts() {
  if (fontsReady) return;
  fs.mkdirSync(FONTS_DIR, { recursive: true });
  for (const [weight, meta] of Object.entries(FONT_FILES)) {
    const dest = path.join(FONTS_DIR, meta.file);
    if (!fs.existsSync(dest)) {
      const res = await fetch(meta.url, { signal: AbortSignal.timeout(60000) });
      if (!res.ok) {
        throw new Error(`Falha ao baixar fonte Plus Jakarta (${weight}): ${res.status}`);
      }
      fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
    }
    GlobalFonts.registerFromPath(dest, "Plus Jakarta Sans");
  }
  fontsReady = true;
}

function canvasFontCss(weight, fontSize) {
  return `${weight} ${fontSize}px "Plus Jakarta Sans", ${EMOJI_FONT_STACK}, sans-serif`;
}

function wrapCanvasLines(ctx, text, maxWidthPx) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(trial).width <= maxWidthPx || !cur) {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Primeira baseline com topo dos ascendentes ~padTop abaixo de clip.y. */
function yStartTopInClip(clip, fontSize, padTopPx = 0) {
  const ascent = fontSize * 0.76;
  return clip.y + padTopPx + ascent;
}

function yStartCenteredInClip(clip, fontSize, lineHeight, lineCount) {
  const lineSpace = fontSize * lineHeight;
  const capToBaseline = fontSize * 0.72;
  const belowLastBaseline = fontSize * 0.32;
  const blockH = capToBaseline + (lineCount - 1) * lineSpace + belowLastBaseline;
  const surplus = clip.h - blockH;
  const padTop =
    surplus > 0 ? surplus / 2 : Math.min(fontSize * 0.1, clip.h * 0.03);
  return clip.y + padTop + capToBaseline;
}

function drawLine(ctx, line, layout, baselineY) {
  const {
    x,
    fontSize,
    fontWeight = 500,
    align = "left",
    textColor = "#364136",
  } = layout;
  ctx.font = canvasFontCss(fontWeight, fontSize);
  ctx.fillStyle = textColor;
  ctx.textBaseline = "alphabetic";

  const w = ctx.measureText(line).width;
  let drawX = x;
  if (align === "right") drawX = x - w;
  else if (align === "center") drawX = x - w / 2;

  ctx.shadowColor = "rgba(247, 255, 250, 0.85)";
  ctx.shadowBlur = 1.8;
  ctx.shadowOffsetY = 1;
  ctx.fillText(line, drawX, baselineY);
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

function renderTextBlock(ctx, plainText, layout) {
  const { fontSize, lineHeight, clip, maxLines, exactLines } = layout;
  if (!plainText) return;

  ctx.font = canvasFontCss(layout.fontWeight || 500, fontSize);
  const maxW = clip
    ? Math.max(80, clip.w - CLIP_PAD_X_TOTAL)
    : ctx.canvas.width - 160;

  let lines;
  if (exactLines === 2) {
    lines = wrapChatBubbleLines(
      plainText,
      clip ? clip.w - CLIP_PAD_X_TOTAL : ESTILO3_BUBBLE_INNER_W,
      fontSize,
    );
  } else if (layout.verticalAlign === "top") {
    // Mesma quebra que validação (text-wrap); evita mais linhas no canvas que no limite editorial.
    lines = wrapWordsToLines(plainText, maxW, fontSize);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
    }
  } else {
    lines = wrapCanvasLines(ctx, plainText, maxW);
    if (maxLines && lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
    }
  }
  if (!lines.length || !lines.some((ln) => ln.length > 0)) return;

  const lineSpace = fontSize * lineHeight;
  const shiftY = layout.textShiftY || 0;
  let yStart;
  if (clip) {
    if (layout.verticalAlign === "top") {
      yStart = yStartTopInClip(clip, fontSize, layout.padTop || 0) + shiftY;
    } else {
      yStart =
        yStartCenteredInClip(clip, fontSize, lineHeight, lines.length) + shiftY;
    }
  } else {
    yStart = (layout.yTop ?? 80 + fontSize * 0.72) + shiftY;
  }

  if (clip) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(clip.x, clip.y, clip.w, clip.h);
    ctx.clip();
  }

  let y = yStart;
  for (const line of lines) {
    drawLine(ctx, line, layout, y);
    y += lineSpace;
  }

  if (clip) ctx.restore();
}

/**
 * Camada de texto+emoji (emoji = caractere Unicode, fonte colorida do sistema/Noto).
 * @param {object} post
 * @param {{ size: number, layouts: object, chatBubbles: object }} opts
 * @returns {Promise<Buffer>} PNG RGBA 1080×1080
 */
async function renderTextOverlayPng(post, opts) {
  await ensureFonts();
  const size = opts.size;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);

  if (post.estilo === 3 && post.chat) {
    const { chatBubbles } = opts;
    // Superior = Zappelin responde; inferior = usuário pergunta/pede
    renderTextBlock(
      ctx,
      lineToPlainText(post.chat.zappelin),
      chatBubbles.bolhaSuperior,
    );
    renderTextBlock(
      ctx,
      lineToPlainText(post.chat.usuario),
      chatBubbles.bolhaInferior,
    );
  } else {
    const layout = opts.layouts[post.estilo];
    const chunks = [];
    for (const para of post.imagem) {
      for (const line of para) {
        const t = lineToPlainText(line);
        if (t) chunks.push(t.trim());
      }
    }
    renderTextBlock(ctx, chunks.join(" "), layout);
  }

  return canvas.toBuffer("image/png");
}

module.exports = { renderTextOverlayPng, ensureFonts };

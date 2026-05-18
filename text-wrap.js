"use strict";

const { EMOJI_CHAR } = require("./emoji-char");

/** Margem horizontal útil: texto não encosta no clip (equilíbrio visual). */
const CLIP_PAD_X_TOTAL = 48;

function lineToPlainText(line) {
  if (typeof line === "string") return line;
  const ch = line.emoji ? EMOJI_CHAR[line.emoji] || "" : "";
  const text = line.text || "";
  if (!ch) return text;
  if (/\s$/u.test(text)) return text + ch;
  return `${text} ${ch}`;
}

function isEmojiGrapheme(segment) {
  return /\p{Extended_Pictographic}/u.test(segment);
}

/** Divide a linha em trechos de texto e emoji (clusters Unicode). */
function segmentLine(s) {
  if (!s) return [];
  const out = [];
  let buf = "";
  const seg = new Intl.Segmenter("pt", { granularity: "grapheme" });
  for (const { segment } of seg.segment(s)) {
    if (isEmojiGrapheme(segment)) {
      if (buf) {
        out.push({ type: "text", v: buf });
        buf = "";
      }
      out.push({ type: "emoji", v: segment });
    } else {
      buf += segment;
    }
  }
  if (buf) out.push({ type: "text", v: buf });
  return out;
}

function mergeAdjacentTextSegments(segments) {
  if (!segments.length) return segments;
  const out = [{ ...segments[0] }];
  for (let i = 1; i < segments.length; i++) {
    const s = segments[i];
    const last = out[out.length - 1];
    if (s.type === "text" && last.type === "text") {
      const joiner =
        last.v.endsWith(" ") || s.v.startsWith(" ") ? "" : " ";
      last.v = last.v + joiner + s.v;
    } else {
      out.push({ ...s });
    }
  }
  return out;
}

/** Tamanho vertical do Noto inline (~altura-x), espelha gerar-posts.js. */
const EMOJI_INLINE_SIZE_RATIO = 0.88;

function emojiAdvancePx(fontSize) {
  return fontSize * EMOJI_INLINE_SIZE_RATIO;
}

/** Posição Y do <image> para o emoji sentar na mesma linha que o texto. */
function emojiImageY(baselineY, fontSize) {
  const size = emojiAdvancePx(fontSize);
  return baselineY - fontSize * 0.38 - size / 2;
}

/**
 * Largura da linha: texto (inclui espaço antes do emoji) + avanço do emoji.
 */
function measureLineWidthMerged(merged, fontSize) {
  const charW = fontSize * 0.5;
  const emojiW = emojiAdvancePx(fontSize);
  let w = 0;
  for (let i = 0; i < merged.length; i++) {
    const s = merged[i];
    if (s.type === "text") {
      w += s.v.length * charW;
    } else {
      w += emojiW;
    }
  }
  return w;
}

function measureStringDisplayWidth(str, fontSize) {
  const merged = mergeAdjacentTextSegments(segmentLine(str));
  return measureLineWidthMerged(merged, fontSize);
}

/**
 * Quebra por palavras respeitando largura “real” (emoji conta mais que 1 letra).
 */
function wrapWordsToLines(text, maxWidthPx, fontSize) {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? `${cur} ${w}` : w;
    const tw = measureStringDisplayWidth(trial, fontSize);
    if (tw <= maxWidthPx || !cur) {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function imagemToFullPlainText(imagem) {
  const chunks = [];
  for (const para of imagem) {
    for (const line of para) {
      const t = lineToPlainText(line);
      if (t) chunks.push(t.trim());
    }
  }
  return chunks.join(" ");
}

/** Espelha LAYOUTS[1] em gerar-posts.js */
const ESTILO1_CLIP_W = 920;
const ESTILO1_FONT_PX = 70;

function countWrappedLinesEstilo1(imagem) {
  const fullText = imagemToFullPlainText(imagem);
  if (!fullText) return 0;
  const maxW = Math.max(120, ESTILO1_CLIP_W - CLIP_PAD_X_TOTAL);
  return wrapWordsToLines(fullText, maxW, ESTILO1_FONT_PX).length;
}

/** Espelha LAYOUTS[2] em gerar-posts.js */
const ESTILO2_CLIP_W = 764;
const ESTILO2_FONT_PX = 60.773;

function countWrappedLinesEstilo2(imagem) {
  const fullText = imagemToFullPlainText(imagem);
  if (!fullText) return 0;
  const maxW = Math.max(120, ESTILO2_CLIP_W - CLIP_PAD_X_TOTAL);
  return wrapWordsToLines(fullText, maxW, ESTILO2_FONT_PX).length;
}

/** Estilo 3 — caixa 642px com padding (gerar-posts.js CHAT_BOX_*). */
const ESTILO3_BUBBLE_INNER_W = 642 - 48;
const ESTILO3_FONT_PX = 45;
const ESTILO3_CHAT_LINES = 2;

/** Texto contínuo para quebra só por largura (ignora \\n forçado). */
function chatPlainForWrap(plainText) {
  return String(plainText || "")
    .trim()
    .replace(/\s*\n+\s*/g, " ");
}

/**
 * Quebra natural da bolha (estilo 3). Só 2 linhas se o texto for longo o bastante.
 */
function wrapChatBubbleLines(
  plainText,
  maxInnerW = ESTILO3_BUBBLE_INNER_W,
  fontSize = ESTILO3_FONT_PX,
) {
  const t = chatPlainForWrap(plainText);
  if (!t) return [];
  const maxW = Math.max(80, maxInnerW);
  const lines = wrapWordsToLines(t, maxW, fontSize);
  if (lines.length > ESTILO3_CHAT_LINES) {
    return lines.slice(0, ESTILO3_CHAT_LINES);
  }
  return lines;
}

function countChatBubbleLines(plainText, maxInnerW = ESTILO3_BUBBLE_INNER_W) {
  return wrapChatBubbleLines(plainText, maxInnerW, ESTILO3_FONT_PX).length;
}

/** Todas as combinações de spintax `{a|b}` numa string (para validar o pior caso). */
function allSpintaxVariants(str) {
  if (!str || typeof str !== "string") return [""];
  let variants = [str];
  for (;;) {
    const sample = variants.find((v) => /\{[^{}]+\}/.test(v));
    if (!sample) break;
    const m = sample.match(/\{([^{}]*)\}/);
    const opts = m[1].split("|").map((s) => s.trim()).filter(Boolean);
    const next = [];
    for (const v of variants) {
      const mm = v.match(/\{([^{}]*)\}/);
      if (!mm) {
        next.push(v);
        continue;
      }
      const oo = mm[1].split("|").map((s) => s.trim()).filter(Boolean);
      for (const o of oo) {
        next.push(v.slice(0, mm.index) + o + v.slice(mm.index + mm[0].length));
      }
    }
    variants = next;
  }
  return variants;
}

function minChatBubbleLinesAcrossSpintax(text, maxInnerW = ESTILO3_BUBBLE_INNER_W) {
  const variants = allSpintaxVariants(text);
  let min = Infinity;
  for (const v of variants) {
    min = Math.min(min, countChatBubbleLines(v, maxInnerW));
  }
  return min === Infinity ? 0 : min;
}

function maxChatBubbleLinesAcrossSpintax(text, maxInnerW = ESTILO3_BUBBLE_INNER_W) {
  const variants = allSpintaxVariants(text);
  let max = 0;
  for (const v of variants) {
    max = Math.max(max, countChatBubbleLines(v, maxInnerW));
  }
  return max;
}

module.exports = {
  lineToPlainText,
  CLIP_PAD_X_TOTAL,
  wrapWordsToLines,
  imagemToFullPlainText,
  countWrappedLinesEstilo1,
  countWrappedLinesEstilo2,
  ESTILO1_CLIP_W,
  ESTILO1_FONT_PX,
  ESTILO2_CLIP_W,
  ESTILO2_FONT_PX,
  isEmojiGrapheme,
  segmentLine,
  mergeAdjacentTextSegments,
  measureLineWidthMerged,
  measureStringDisplayWidth,
  EMOJI_INLINE_SIZE_RATIO,
  emojiAdvancePx,
  emojiImageY,
  ESTILO3_BUBBLE_INNER_W,
  ESTILO3_FONT_PX,
  ESTILO3_CHAT_LINES,
  chatPlainForWrap,
  wrapChatBubbleLines,
  countChatBubbleLines,
  allSpintaxVariants,
  minChatBubbleLinesAcrossSpintax,
  maxChatBubbleLinesAcrossSpintax,
};

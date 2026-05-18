/**
 * Diretriz editorial Zappelin — fonte única para voz, variação (spintax) e checagens.
 * Ver também: .cursor/rules/zappelin-voz.mdc
 */

"use strict";

const {
  lineToPlainText,
  countWrappedLinesEstilo1,
  countWrappedLinesEstilo2,
  countChatBubbleLines,
  minChatBubbleLinesAcrossSpintax,
  maxChatBubbleLinesAcrossSpintax,
} = require("./text-wrap");
const { alignEmojiOnLine, linePlain } = require("./emoji-match");

const MIN_LINHAS_IMAGEM_ESTILO1 = 4;
const MAX_LINHAS_IMAGEM_ESTILO1 = 7;
const MIN_LINHAS_IMAGEM_ESTILO2 = 3;
const MAX_LINHAS_IMAGEM_ESTILO2 = 5;
const MIN_LINHAS_CHAT_BOLHA = 2;
const MAX_LINHAS_CHAT_BOLHA = 2;

/** Heurística leve: usuário pergunta/pede; Zappelin responde (evita campos trocados). */
const CHAT_VOZ_USUARIO = [
  /\?/,
  /\blembr/i,
  /\besqueci\b/i,
  /\blista:/i,
  /\bpreciso\b/i,
  /\bideia:/i,
  /\bt[oô]\s+com\b/i,
  /\bn[aã]o aguento\b/i,
  /\bdepois eu anoto\b/i,
  /\bqual era\b/i,
  /\breuni[aã]o\b/i,
];

const CHAT_VOZ_ZAPPELIN = [
  /\banotad/i,
  /\bte aviso\b/i,
  /\beu organizo\b/i,
  /\bsalvei\b/i,
  /\btudo num lugar\b/i,
  /\bpassa pra mim\b/i,
  /\bcl[aá]ssico\b/i,
  /\bj[aá] sou ela\b/i,
  /\bsem drama\b/i,
  /\bseguro pra voc[eê]\b/i,
];

function textoPareceUsuario(s) {
  const t = String(s || "");
  return CHAT_VOZ_USUARIO.some((re) => re.test(t));
}

function textoPareceZappelin(s) {
  const t = String(s || "");
  return CHAT_VOZ_ZAPPELIN.some((re) => re.test(t));
}

/** Texto curto para quem edita posts ou prompts. */
const DIRETRIZ_RESUMO = `
Zappelin (voz)
- Tu/você natural, contrato de confiança, zero corporativês.
- Frases curtas; uma ideia forte por post; CTA leve (manda, fala comigo).
- Imagem (PNG): sempre pelo menos 1 emoji no texto — no fim ou no meio se fizer sentido ({ text, emoji } em posts.js).
- Estilo 1: após quebra (~70px, área 920px), entre 4 e 7 linhas; estilo 2 (~60,773px, área 764px), entre 3 e 5 linhas; estilo 3 = conversa: chat.usuario (verde, embaixo) pergunta/pede; chat.zappelin (branca, em cima) responde; 2 linhas naturais por bolha (~45px).
- Variedade de emoji na imagem é bem-vinda (catálogo em emoji-char.js); acima de 4 entre imagem + legenda gera aviso.
- Produto = memória no WhatsApp/chat, sem prometer milagre nem jargão de startup.
`.trim();

/** Padrões de tom “slide de consultoria” a evitar na copy. */
const PADROES_EVITAR = [
  /\bsinergia\b/i,
  /\bparadigma\b/i,
  /\bdisruptiv[oa]\b/i,
  /\bhacks?\s+de\s+produtividade\b/i,
  /\bleverage\b/i,
  /\bbest\s+practices\b/i,
  /\bsolu[cç][aã]o\s+completa\b/i,
  /\btransforme\s+(sua|seu)\b/i,
  /\bescale\s+seu\b/i,
  /\b100%\s+(garantido|certeza)\b/i,
];

/** Aviso se o total de emojis (imagem + legenda) for maior que isto. Ideal na prática: 1. */
const MAX_EMOJI_ALVO = 4;
const MAX_LEGENDA_CHARS = 300;

function countEmojiGraphemes(s) {
  if (!s) return 0;
  let n = 0;
  const seg = new Intl.Segmenter("pt", { granularity: "grapheme" });
  for (const { segment } of seg.segment(s)) {
    if (/\p{Extended_Pictographic}/u.test(segment)) n += 1;
  }
  return n;
}

function emojiInLine(line) {
  if (typeof line === "string") return countEmojiGraphemes(line);
  let n = countEmojiGraphemes(line.text || "");
  if (line.emoji) n += 1;
  return n;
}

function emojiSlotsNaImagem(imagem) {
  let n = 0;
  for (const para of imagem) {
    for (const line of para) {
      n += emojiInLine(line);
    }
  }
  return n;
}

function emojiSlotsNoChat(chat) {
  if (!chat) return 0;
  return emojiInLine(chat.usuario) + emojiInLine(chat.zappelin);
}

function textoCompletoDoPost(post) {
  const partes = [post.legenda || ""];
  if (post.estilo === 3 && post.chat) {
    partes.push(
      typeof post.chat.usuario === "string"
        ? post.chat.usuario
        : post.chat.usuario?.text || "",
      typeof post.chat.zappelin === "string"
        ? post.chat.zappelin
        : post.chat.zappelin?.text || "",
    );
  } else {
    for (const para of post.imagem) {
      for (const line of para) {
        partes.push(typeof line === "string" ? line : line.text || "");
      }
    }
  }
  return partes.join(" ");
}

/**
 * Expande `{a|b|c}` escolhendo uma opção (não aninha `{` dentro de opções).
 */
function expandSpintax(str, rand) {
  if (!str || typeof str !== "string") return str;
  let out = str;
  for (;;) {
    const m = out.match(/\{([^{}]*)\}/);
    if (!m) break;
    const opts = m[1].split("|").map((s) => s.trim()).filter(Boolean);
    if (opts.length === 0) break;
    const pick = opts[Math.floor(rand() * opts.length)];
    out = out.slice(0, m.index) + pick + out.slice(m.index + m[0].length);
  }
  return out;
}

function expandChatLine(line, rand) {
  if (typeof line === "string") return expandSpintax(line, rand);
  return {
    ...line,
    text: expandSpintax(line.text || "", rand),
  };
}

function expandPost(post, rand) {
  const legenda = expandSpintax(post.legenda, rand);

  if (post.estilo === 3 && post.chat) {
    const usuario = expandChatLine(post.chat.usuario, rand);
    const usuarioText = linePlain(usuario);
    const zappelinRaw = expandChatLine(post.chat.zappelin, rand);
    const chatCtx = `${usuarioText} ${linePlain(zappelinRaw)} ${legenda}`.trim();
    const zappelin =
      typeof zappelinRaw === "string"
        ? zappelinRaw
        : alignEmojiOnLine(zappelinRaw, chatCtx, rand);

    return {
      ...post,
      chat: { usuario, zappelin },
      legenda,
    };
  }

  const imagem = post.imagem.map((para) => {
    const paraText = para
      .map((line) =>
        typeof line === "string"
          ? expandSpintax(line, rand)
          : expandSpintax(line.text || "", rand),
      )
      .join(" ");
    const ctx = `${paraText} ${legenda}`.trim();

    return para.map((line) => {
      if (typeof line === "string") return expandSpintax(line, rand);
      const expanded = {
        ...line,
        text: expandSpintax(line.text || "", rand),
      };
      return expanded.emoji
        ? alignEmojiOnLine(expanded, ctx, rand)
        : expanded;
    });
  });

  return { ...post, imagem, legenda };
}

function validarPost(post, opts = {}) {
  const maxEmoji = opts.maxEmoji ?? MAX_EMOJI_ALVO;
  const warnings = [];

  const ei =
    post.estilo === 3 && post.chat
      ? emojiSlotsNoChat(post.chat)
      : emojiSlotsNaImagem(post.imagem);
  const el = countEmojiGraphemes(post.legenda || "");
  const total = ei + el;
  if (ei === 0) {
    warnings.push(
      "Imagem: falta emoji no texto da arte (regra: pelo menos 1; use { text, emoji } ou Unicode na linha / chat).",
    );
  }

  if (post.estilo === 1) {
    const linhas = countWrappedLinesEstilo1(post.imagem);
    if (linhas < MIN_LINHAS_IMAGEM_ESTILO1) {
      warnings.push(
        `Imagem (estilo 1): ${linhas} linha(s) após quebra (~70px / área 920px); mínimo ${MIN_LINHAS_IMAGEM_ESTILO1}. Enriqueça o texto ou quebre em mais frases curtas.`,
      );
    }
    if (linhas > MAX_LINHAS_IMAGEM_ESTILO1) {
      warnings.push(
        `Imagem (estilo 1): ${linhas} linha(s) após quebra; máximo ${MAX_LINHAS_IMAGEM_ESTILO1}. Encurte ou remova trechos.`,
      );
    }
  }

  if (post.estilo === 2) {
    const linhas = countWrappedLinesEstilo2(post.imagem);
    if (linhas < MIN_LINHAS_IMAGEM_ESTILO2) {
      warnings.push(
        `Imagem (estilo 2): ${linhas} linha(s) após quebra (~60,773px / área 764px); mínimo ${MIN_LINHAS_IMAGEM_ESTILO2}. Enriqueça um pouco o texto.`,
      );
    }
    if (linhas > MAX_LINHAS_IMAGEM_ESTILO2) {
      warnings.push(
        `Imagem (estilo 2): ${linhas} linha(s) após quebra; máximo ${MAX_LINHAS_IMAGEM_ESTILO2}. Encurte frases ou remova um trecho.`,
      );
    }
  }

  if (post.estilo === 3 && post.chat) {
    const chatSrc = (line) =>
      typeof line === "string" ? line : line?.text || "";

    const usuarioPlain = lineToPlainText(post.chat.usuario);
    const zappelinPlain = lineToPlainText(post.chat.zappelin);
    if (textoPareceZappelin(usuarioPlain) && !textoPareceUsuario(usuarioPlain)) {
      warnings.push(
        "Chat: chat.usuario parece resposta do assistente; use chat.zappelin para o Zappelin (bolha branca, em cima).",
      );
    }
    if (textoPareceUsuario(zappelinPlain) && !textoPareceZappelin(zappelinPlain)) {
      warnings.push(
        "Chat: chat.zappelin parece fala do usuário; pedidos/perguntas vão em chat.usuario (bolha verde, embaixo).",
      );
    }

    for (const [nome, src] of [
      ["usuário (bolha inferior / verde)", post.chat.usuario],
      ["Zappelin (bolha superior / branca)", post.chat.zappelin],
    ]) {
      const plain = lineToPlainText(src);
      const n = countChatBubbleLines(plain);
      const minSp = minChatBubbleLinesAcrossSpintax(chatSrc(src));
      const maxSp = maxChatBubbleLinesAcrossSpintax(chatSrc(src));

      if (n < MIN_LINHAS_CHAT_BOLHA) {
        warnings.push(
          `Chat (bolha ${nome}): ${n} linha(s) na quebra natural; precisa de mais texto para ${MIN_LINHAS_CHAT_BOLHA} linhas (evite \\n forçado).`,
        );
      }
      if (n > MAX_LINHAS_CHAT_BOLHA) {
        warnings.push(
          `Chat (bolha ${nome}): ${n} linha(s); máximo ${MAX_LINHAS_CHAT_BOLHA}. Encurte a frase.`,
        );
      }
      if (minSp < MIN_LINHAS_CHAT_BOLHA) {
        warnings.push(
          `Chat (bolha ${nome}): alguma variante do spintax gera só ${minSp} linha(s); enriqueça o texto (mín. ${MIN_LINHAS_CHAT_BOLHA} na quebra natural).`,
        );
      }
      if (maxSp > MAX_LINHAS_CHAT_BOLHA) {
        warnings.push(
          `Chat (bolha ${nome}): alguma variante do spintax gera ${maxSp} linhas; encurte (máx. ${MAX_LINHAS_CHAT_BOLHA}).`,
        );
      }
    }
  }

  if (total > maxEmoji) {
    warnings.push(
      `Emoji: ${total} no post (diretriz: ideal 1; aviso acima de ${maxEmoji} entre imagem + legenda).`,
    );
  }

  const leg = post.legenda || "";
  if (leg.length > MAX_LEGENDA_CHARS) {
    warnings.push(
      `Legenda: ${leg.length} caracteres (sugestão: até ~${MAX_LEGENDA_CHARS} para leitura rápida).`,
    );
  }

  const blob = textoCompletoDoPost(post);
  for (const re of PADROES_EVITAR) {
    if (re.test(blob)) {
      warnings.push(`Tom: evite jargão corporativo (padrão: /${re.source}/).`);
      break;
    }
  }

  return { ok: warnings.length === 0, warnings };
}

module.exports = {
  DIRETRIZ_RESUMO,
  PADROES_EVITAR,
  MIN_LINHAS_IMAGEM_ESTILO1,
  MAX_LINHAS_IMAGEM_ESTILO1,
  MIN_LINHAS_IMAGEM_ESTILO2,
  MAX_LINHAS_IMAGEM_ESTILO2,
  MAX_EMOJI_ALVO,
  MAX_LEGENDA_CHARS,
  countEmojiGraphemes,
  emojiSlotsNaImagem,
  expandSpintax,
  expandPost,
  validarPost,
};

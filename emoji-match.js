"use strict";

const { EMOJI_CHAR } = require("./emoji-char");

/**
 * Palavras/trechos em PT (sem acento) → emoji candidato.
 * Usado após expandir spintax para alinhar emoji ao texto gerado.
 */
const EMOJI_KEYWORDS = {
  heart_hands: ["obrigado", "carinho", "por voce", "nao esqueco", "seguro", "acolh"],
  folded_hands: ["por favor", "grato", "valeu"],
  saluting: ["respondo", "presente", "servico", "contigo"],
  thumbs_up: ["feito", "show", "perfeito", "isso ai"],
  wave: ["oi", "ola", "chegou"],
  writing_hand: ["anot", "escrev", "linha", "registr"],
  raised_hands: ["vamos", "consegui", "ufa"],
  muscle: ["forca", "firme", "aguento"],
  melting_face: ["esqueci", "classico", "panico", "sumiu", "evapor"],
  diagonal_mouth: ["do que mesmo", "serio", "tipo assim"],
  thinking: ["pensar", "duvida", "lembrar qual"],
  relieved: ["alivio", "tranquilo", "calma"],
  sleeping: ["dormir", "sono", "cansad"],
  party_face: ["festa", "comemor", "animad"],
  shushing: ["segredo", "quieto"],
  growing_heart: ["leve", "peso", "organizo", "alivio", "respira", "passa pra mim", "emocional"],
  two_hearts: ["amor", "carinho"],
  dove: ["respira", "paz", "alma", "descanso"],
  bandage: ["cuidado", "leve ferida"],
  brain: ["memoria", "mente", "neuron", "ideia genial", "cerebro"],
  light_bulb: ["ideia", "insight", "genial", "brilhou"],
  puzzle_piece: ["encaixa", "peca", "monta", "so manda"],
  magnet: ["atrai", "fixa"],
  crystal_ball: ["prevejo", "futuro", "resposta na hora", "previs"],
  gear: ["24/7", "funciona", "automatico", "maquina", "sistema"],
  abacus: ["conta", "numero"],
  alarm_clock: ["hora", "horario", "reuniao", "15h", "17h", "antes", "aviso", "lembrete", "certa"],
  stopwatch: ["rapido", "pressa", "correria", "so mandar"],
  hourglass: ["tempo", "espera", "daqui a pouco"],
  calendar: ["data", "dia", "amanha", "hoje", "agenda"],
  spiral_calendar: ["agenda", "planej"],
  check: ["anotado", "feito", "pronto", "confirm", "ok", "resolv"],
  clipboard: ["lista", "tudo num lugar", "organiz", "tarefas"],
  memo: ["salvei", "nota", "post sobre", "ideia:"],
  receipt: ["compra", "conta", "sem esforco", "pagar"],
  bullseye: ["foco", "meta", "motivo", "objetivo"],
  bar_chart: ["organizado", "grafico", "metrica", "ordem"],
  knot: ["amarr", "ponta", "importa", "priorid"],
  speech_balloon: ["falar", "conversa", "chat", "mensagem", "manda", "fala comigo"],
  thought_balloon: ["pensando", "duvida"],
  robot: ["ia", "bot", "segunda memoria", "automatico", "zappelin"],
  mobile_phone: ["whatsapp", "celular", "app", "telefone"],
  satellite: ["conversa", "conexao", "do outro lado", "remoto"],
  electric_plug: ["chat so", "conect", "plug", "integra"],
  inbox_tray: ["manda pra mim", "recebo", "caixa de entrada"],
  outbox_tray: ["enviei", "mandei"],
  e_mail: ["email", "e-mail"],
  package_box: ["entrega", "pacote"],
  paperclip: ["lugar logico", "anex", "organiz"],
  key: ["senha", "wifi", "acesso", "chave", "sem drama"],
  locked: ["bloqueado", "privado", "seguro"],
  broom: ["limpo", "bagunca", "faxina"],
  shopping_cart: ["compras", "mercado", "leite", "carrinho"],
  bellhop_bell: ["sou eu", "aviso", "campainha", "5 minutos"],
  window: ["aberto", "janela", "tela"],
  rock: ["fixo", "firme", "estavel", "sou o fixo"],
  mirror_ball: ["resolvido", "festa", "brilho"],
  magic_wand: ["pronto", "simples", "facil", "sem tutorial"],
  sparkles: ["novo", "especial", "brilho"],
  fireworks: ["celebr", "comemor"],
  lightning: ["rapido", "instant", "flash"],
  fire: ["urgente", "quente", "fogo"],
  comet: ["do outro lado", "longe", "rapido"],
  sunflower: ["viver", "resto", "leveza", "flor"],
  lungs: ["respira", "ar", "oxigen"],
  crescent_moon: ["noite", "durmo", "seguro", "eu seguro"],
  wind_face: ["pensar", "vento", "cabeça", "cabeca"],
  hedgehog: ["cabeça", "cabeca cheia", "espinh"],
  feather: ["escrever", "leve", "delicad"],
  teddy_bear: ["bolso seguro", "confort", "fofo"],
  airplane: ["relaxa", "viagem", "longe"],
  military_medal: ["de nada", "honra", "servico"],
  gem_stone: ["simples assim", "precioso", "valor"],
  coffee: ["cafe", "manha"],
  globe: ["mundo", "global"],
  seedling: ["comeco", "cresce", "novo habito"],
  potted_plant: ["cuidar", "planta"],
  thread: ["fio", "continua"],
  infinity: ["sempre", "infinit"],
  battery: ["energia", "carga"],
  flashlight: ["clareza", "luz"],
  microscope: ["detalhe", "precisao"],
  telescope: ["longe", "visao"],
  duck: ["pato", "agua"],
  sloth: ["devagar", "preguica"],
  otter: ["fofo", "agua"],
  raccoon: ["madrugada", "bagunca"],
  nerd: ["tecnico", "geek"],
  exploding_head: ["cabeça explod", "muita coisa"],
  face_exhaling: ["ufa", "suspiro"],
  holding_back_tears: ["emocion", "choro"],
  woozy: ["tonto", "confus"],
  cold_face: ["frio", "gelado"],
  hot_face: ["calor", "quente"],
  yawning: ["bocejo", "cansaco"],
  upside_down: ["invertido", "contrario"],
  star_struck: ["uau", "incrivel"],
  monocle: ["analisa", "detalhe"],
  disguised_face: ["disfarce", "segredo"],
  zipper_mouth: ["silencio", "nao conta"],
  green_heart: ["zappelin", "verde", "natureza"],
  orange_heart: ["carinho", "amizade"],
  purple_heart: ["apoio", "carinho"],
  point_down: ["abaixo", "aqui embaixo"],
  index_pointing: ["atenção", "olha"],
  palms_up: ["entrega", "toma"],
  pointing: ["ali", "aponta"],
  call_me_hand: ["me chama", "liga"],
  pinching_hand: ["pouco", "minimo"],
  handshake: ["combinado", "fechado"],
  ballot_box_check: ["votado", "marcado"],
  pushpin: ["fixar", "grudar"],
  round_pushpin: ["local", "mapa"],
  label: ["etiqueta", "nome"],
  wood: ["madeira", "rustico"],
  ladder: ["subir", "passo"],
  playground: ["brincar", "leve"],
  leaf_flutter: ["folha", "vento"],
  cloud_lightning: ["tempestade", "imprevisto"],
  ringed_planet: ["espaco", "futuro"],
  bubble_tea: ["cha", "bebida"],
  bento: ["comida", "almoco"],
  sponge: ["limpar", "esponja"],
  soap: ["higiene", "lavar"],
  worm: ["rasteira", "devagar"],
  beetle: ["inseto"],
  jellyfish: ["mar", "flutua"],
  deer: ["natureza", "calmo"],
  plunger: ["desentupir", "problema"],
  linked_paperclips: ["conectado", "varios"],
  package_box: ["caixa", "entrega"],
  dizzy_star: ["tonto", "estrelas"],
  shooting_star: ["desejo", "sorte"],
};

const DEFAULT_EMOJI = "speech_balloon";
const HINT_BOOST = 2;

function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function scoreEmojiForText(normText, key) {
  const kws = EMOJI_KEYWORDS[key];
  if (!kws || !normText) return 0;
  let score = 0;
  for (const kw of kws) {
    if (normText.includes(kw)) {
      score += kw.length >= 8 ? 3 : kw.length >= 5 ? 2 : 1;
    }
  }
  return score;
}

/**
 * Escolhe a chave de emoji mais coerente com o texto (já expandido).
 * @param {string} text
 * @param {{ hint?: string, rand?: () => number }} [opts] — `hint` = sugestão do posts.js
 */
function pickEmojiForText(text, opts = {}) {
  const rand = opts.rand || Math.random;
  const norm = normalize(text);
  const hint =
    opts.hint && Object.prototype.hasOwnProperty.call(EMOJI_CHAR, opts.hint)
      ? opts.hint
      : null;

  const ranked = Object.keys(EMOJI_CHAR)
    .map((key) => ({
      key,
      score:
        scoreEmojiForText(norm, key) +
        (key === hint ? HINT_BOOST : 0),
    }))
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  const second = ranked[1];
  const hintEntry = hint ? ranked.find((r) => r.key === hint) : null;

  if (!best || best.score <= 0) {
    return hint || DEFAULT_EMOJI;
  }

  if (
    hint &&
    hintEntry &&
    hintEntry.score > 0 &&
    best.key !== hint &&
    best.score - hintEntry.score < 2
  ) {
    return hint;
  }

  if (second && best.score === second.score) {
    const top = ranked.filter((r) => r.score === best.score);
    return top[Math.floor(rand() * top.length)].key;
  }

  return best.key;
}

function linePlain(line) {
  if (line == null) return "";
  return typeof line === "string" ? line : line.text || "";
}

function alignEmojiOnLine(line, contextText, rand) {
  if (line == null || typeof line === "string") return line;
  const text = line.text ?? "";
  if (!line.emoji) return { ...line, text };
  const emoji = pickEmojiForText(`${contextText} ${text}`.trim(), {
    hint: line.emoji,
    rand,
  });
  return { ...line, text, emoji };
}

module.exports = {
  EMOJI_KEYWORDS,
  pickEmojiForText,
  scoreEmojiForText,
  alignEmojiOnLine,
  linePlain,
};

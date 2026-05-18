/**
 * Banco de posts do Zappelin.
 *
 * Cada post tem:
 *   - tom:     engraçado | emocional | minimalista | futurista | identificável | produtividade
 *   - estilo:  1 | 2 | 3 (fundo + tipografia; 3 = mockup chat WhatsApp)
 *   - imagem:  array de parágrafos. Cada parágrafo é um array de linhas.
 *              Cada linha pode ser uma string OU { text, emoji } onde 'emoji'
 *              é uma chave em emoji-char.js (catálogo grande: gestos, rostos novos, bichos, objetos raros, ZWJ onde o Twemoji suporta).
 *              Estilo 3: conversa no mockup — `chat.usuario` = mensagem do usuário (bolha verde, embaixo);
 *              `chat.zappelin` = resposta do assistente (bolha branca, em cima). Texto longo o bastante para 2 linhas (~45px).
 *              Estilos 1–2: pelo menos um emoji na imagem; estilo 1 → 4–7 linhas; estilo 2 → 3–5 linhas.
 *   - legenda: texto que vai como caption junto da postagem (não no PNG).
 *
 * Variação: use spintax `{a|b|c}` nas strings; gerar-posts.js expande na hora do sorteio.
 * O emoji em `{ text, emoji }` é sugestão editorial; após o spintax, emoji-match.js
 * escolhe o ícone mais coerente com o texto gerado (frase + legenda / chat).
 * Diretriz editorial completa: voz-zappelin.js e `node gerar-posts.js --diretriz`
 */

module.exports = [
  // ---------------------- ESTILO 1 (fundo 1 — tipografia 70px / área 920×700) ----------------------
  {
    tom: "engraçado",
    estilo: 1,
    imagem: [
      [
        "Você esqueceu a senha.",
        "De novo.",
        "Eu sei: vida cheia, muita aba aberta, zero culpa.",
        { text: "Eu não esqueço por você. ", emoji: "heart_hands" },
      ],
    ],
    legenda:
      "A cabeça tá cheia, a gente entende. Manda no {WhatsApp|chat} que o Zappelin guarda pra você.",
  },
  {
    tom: "emocional",
    estilo: 1,
    imagem: [
      [
        "Sua cabeça merece descansar",
        "sem carregar lista infinita o dia todo.",
        "Eu cuido do que você me mandar",
        { text: "e te devolvo leve. ", emoji: "growing_heart" },
      ],
    ],
    legenda:
      "Você não precisa lembrar de tudo o tempo todo. Manda {pra mim|aqui|no chat} e respira.",
  },
  {
    tom: "futurista",
    estilo: 1,
    imagem: [
      [
        "Sua segunda memória não mora num app novo.",
        "Ela vive no chat que você já usa sem pensar.",
        { text: "É só falar comigo. ", emoji: "speech_balloon" },
      ],
    ],
    legenda:
      "Sem app pra baixar, sem cadastro infinito. É só conversa, no {app|aplicativo} que você já abre {o dia todo|sem parar}.",
  },
  {
    tom: "identificável",
    estilo: 1,
    imagem: [
      [
        "Aquela ideia genial do banho some se não anotar.",
        "Aqui ela fica guardada com contexto e tudo.",
        { text: "Só manda. ", emoji: "puzzle_piece" },
      ],
    ],
    legenda:
      "Manda na hora que vier. Quando você precisar de novo, ela tá lá, esperando.",
  },
  {
    tom: "produtividade",
    estilo: 1,
    imagem: [
      [
        "Tarefas.",
        "Lembretes.",
        "Compras.",
        "Reunião.",
        "Aniversário chato.",
        "Tudo isso cabe",
        { text: "num chat só. ", emoji: "electric_plug" },
      ],
    ],
    legenda:
      "Menos apps abertos, mais coisas resolvidas. Tudo na conversa que você já tem {na mão|aí}.",
  },
  {
    tom: "minimalista",
    estilo: 1,
    imagem: [
      [
        "{Manda.|Fala.|Manda aí.}",
        "Eu lembro.",
        "Sem planilha.",
        "Sem senha nova.",
        "Sem tutorial de quinze minutos.",
        { text: "Pronto. ", emoji: "magic_wand" },
      ],
    ],
    legenda:
      "É só isso mesmo. Sem cadastro, sem app, sem {complicação|enrolação}.",
  },
  {
    tom: "engraçado",
    estilo: 1,
    imagem: [
      [
        "A ideia genial do banho evaporou no lençol?",
        "Normal.",
        "A minha função é virar lembrete vivo",
        { text: "na hora certa. ", emoji: "alarm_clock" },
      ],
    ],
    legenda:
      "Manda na hora que vier que eu guardo até quando você esquecer que esqueceu.",
  },
  {
    tom: "emocional",
    estilo: 1,
    imagem: [
      [
        "Você merece uma mente mais leve,",
        "sem culpa por esquecer detalhe pequeno.",
        "Eu seguro a parte chata",
        { text: "e você respira. ", emoji: "lungs" },
      ],
    ],
    legenda:
      "Soltar o que não precisa estar na cabeça é o primeiro passo de uma rotina mais leve.",
  },
  {
    tom: "minimalista",
    estilo: 1,
    imagem: [
      [
        "Lembrar.",
        "Listar.",
        "Combinar com alguém.",
        "Tudo num fluxo simples: mensagem, resposta, feito.",
        { text: "Viver o resto. ", emoji: "sunflower" },
      ],
    ],
    legenda: "Tudo num chat. Nada novo pra aprender.",
  },
  {
    tom: "futurista",
    estilo: 1,
    imagem: [
      [
        "O futuro não pede download nem fila de atualização.",
        "Pediu: manda aqui que eu organizo",
        { text: "do outro lado. ", emoji: "comet" },
      ],
    ],
    legenda:
      "Interface virou conversa. Você fala, o Zappelin organiza.",
  },
  {
    tom: "identificável",
    estilo: 1,
    imagem: [
      [
        "“Depois eu anoto.”",
        "Você disse isso semana passada.",
        "Nunca anotou.",
        "Hoje a conversa vira registro",
        { text: "sem esforço. ", emoji: "receipt" },
      ],
    ],
    legenda:
      "No embalo da mensagem, sem culpa de app que você nunca abre.",
  },
  {
    tom: "emocional",
    estilo: 1,
    imagem: [
      [
        "Peso na cabeça vira peso no peito no meio da noite.",
        "Larga um pouco aqui: lembrete, lista, ideia solta.",
        { text: "Eu seguro. ", emoji: "crescent_moon" },
      ],
    ],
    legenda:
      "Delegar lembrete não é preguiça — é espaço pra você respirar melhor.",
  },

  // ---------------------- ESTILO 2 (fundo 2 — tipografia 60,773px / quadro 764×520) ----------------------
  {
    tom: "engraçado",
    estilo: 2,
    imagem: [
      [
        "Cabeça lotada, WhatsApp aberto,",
        "eu no mesmo lugar de sempre.",
        "Pergunta, lembrete ou lista:",
        { text: "eu respondo. ", emoji: "saluting" },
      ],
    ],
    legenda:
      "Quando teu cérebro pede pra abandonar o chat, a gente assume. 🫠",
  },
  {
    tom: "emocional",
    estilo: 2,
    imagem: [
      [
        "Você não é",
        "desorganizado.",
        "Você só tem",
        "muita coisa",
        { text: "na cabeça. ", emoji: "hedgehog" },
      ],
    ],
    legenda:
      "E tá tudo bem. Existe um jeito mais leve de viver com isso. 💚",
  },
  {
    tom: "futurista",
    estilo: 2,
    imagem: [
      [
        "O assistente",
        "do futuro",
        "não é um app.",
        { text: "É uma conversa. ", emoji: "satellite" },
      ],
    ],
    legenda:
      "Memória, agenda e listas — tudo onde você já passa o dia. 🌐",
  },
  {
    tom: "identificável",
    estilo: 2,
    imagem: [
      [
        "Você abre",
        "o WhatsApp",
        "26 vezes ao dia.",
        "Que tal",
        { text: "um motivo a mais? ", emoji: "bullseye" },
      ],
    ],
    legenda:
      "Uma conversa pra lembrar, listar e organizar a vida toda. ✨",
  },
  {
    tom: "produtividade",
    estilo: 2,
    imagem: [
      [
        "Sua agenda inteira cabe",
        "numa conversa que você já sabe usar.",
        "Sem pânico de app novo.",
        { text: "Só mandar. ", emoji: "stopwatch" },
      ],
    ],
    legenda: "Uma mensagem resolve. Sem abrir 5 apps. ⚡",
  },
  {
    tom: "minimalista",
    estilo: 2,
    imagem: [
      [
        "Pensou. Mandou.",
        "Eu organizei.",
        "Você voltou à vida.",
        { text: "Resolvido. ", emoji: "mirror_ball" },
      ],
    ],
    legenda: "Simples assim. ✨",
  },
  {
    tom: "engraçado",
    estilo: 2,
    imagem: [
      [
        "Lista de compras",
        "sem o leite",
        "é um clássico.",
        "Aqui o clássico",
        { text: "não rola. ", emoji: "shopping_cart" },
      ],
    ],
    legenda: "Manda os itens conforme lembra. Eu junto tudo numa lista só. 📝",
  },
  {
    tom: "identificável",
    estilo: 2,
    imagem: [
      [
        "São 22h.",
        "Você lembra de algo",
        "pra fazer amanhã.",
        { text: "Manda pra mim. ", emoji: "inbox_tray" },
      ],
    ],
    legenda:
      "Acorda sem aquela sensação de “tinha algo importante…”. ✅",
  },
  {
    tom: "futurista",
    estilo: 2,
    imagem: [
      [
        "A IA mais útil",
        "do seu dia",
        "tá no app",
        { text: "que você já usa. ", emoji: "robot" },
      ],
    ],
    legenda: "Bem-vindo ao Zappelin. 🌐",
  },
  {
    tom: "produtividade",
    estilo: 2,
    imagem: [
      [
        "Não precisa",
        "lembrar",
        "de tudo.",
        "Eu lembro",
        { text: "do que importa. ", emoji: "knot" },
      ],
    ],
    legenda:
      "Você foca no que importa; eu cuido do resto nos bastidores. 🧠",
  },
  {
    tom: "minimalista",
    estilo: 2,
    imagem: [
      [
        "Um chat.",
        "Mil utilidades.",
        "Zero ruído visual, zero cadastro novo.",
        { text: "Só escrever. ", emoji: "feather" },
      ],
    ],
    legenda: "Sem tutorial. Só escrever. ✨",
  },
  {
    tom: "emocional",
    estilo: 2,
    imagem: [
      [
        "O mundo pede",
        "organização.",
        "Você pede",
        "ar e tempo",
        { text: "pra pensar. ", emoji: "wind_face" },
      ],
    ],
    legenda: "Eu seguro as pontas soltas enquanto você respira. 💚",
  },
  {
    tom: "engraçado",
    estilo: 2,
    imagem: [
      ["Você:", "“já já", "eu lembro.”"],
      ["Também você:", { text: "“do que mesmo?” ", emoji: "diagonal_mouth" }],
    ],
    legenda: "Manda no Zappelin na hora do pânico. Eu devolvo com contexto. 🫠",
  },

  // ---------------------- Mais cópias para estilo 1 (mesmo fundo / layout 1) ----------------------
  {
    tom: "engraçado",
    estilo: 1,
    imagem: [
      [
        "Sua memória às quintas: 404.",
        "Sem Wi-Fi interno.",
        "Sem backup.",
        "A minha aqui",
        { text: "funciona 24/7. ", emoji: "gear" },
      ],
    ],
    legenda:
      "Quinta é o novo segunda. Mas o Zappelin lembra mesmo assim.",
  },
  {
    tom: "emocional",
    estilo: 1,
    imagem: [
      [
        "Tá tudo bem esquecer às vezes.",
        "A vida pede muito de você ao mesmo tempo.",
        "Pra isso eu existo:",
        { text: "pra ser seu bolso seguro. ", emoji: "teddy_bear" },
      ],
    ],
    legenda:
      "Você carrega muita coisa por dia. Soltar um pouco também é cuidado.",
  },
  {
    tom: "futurista",
    estilo: 1,
    imagem: [
      [
        "Inteligência artificial na sua vida real",
        "não precisa de tela nova.",
        "Ela chega direto",
        { text: "no seu WhatsApp. ", emoji: "mobile_phone" },
      ],
    ],
    legenda:
      "Eu entendo lembretes, listas, ideias e compromissos do jeito que você fala.",
  },
  {
    tom: "identificável",
    estilo: 1,
    imagem: [
      [
        "Aniversário da sogra: segunda-feira.",
        "Presente: mensagem no domingo.",
        "Você: zero estresse.",
        { text: "De nada. ", emoji: "military_medal" },
      ],
    ],
    legenda:
      "Eu lembro das datas chatas pra você só lembrar das coisas boas.",
  },
  {
    tom: "produtividade",
    estilo: 1,
    imagem: [
      [
        "Lembretes, tarefas, listas.",
        "Tudo num chat.",
        "Menos ruído, mais clareza.",
        "Você fala solto",
        { text: "eu devolvo organizado. ", emoji: "bar_chart" },
      ],
    ],
    legenda:
      "Você fala, eu organizo. Tipo um sócio digital que nunca esquece nada.",
  },
  {
    tom: "minimalista",
    estilo: 1,
    imagem: [
      [
        "Sem app novo.",
        "Sem cadastro.",
        "Sem depender de mais uma senha.",
        "Só conversa",
        { text: "no que já tá aberto. ", emoji: "window" },
      ],
    ],
    legenda: "No WhatsApp que você já tem aberto agora.",
  },
  {
    tom: "engraçado",
    estilo: 1,
    imagem: [
      [
        "Sua memória saiu do chat.",
        "Voltou.",
        "Saiu de novo.",
        "Sou tipo estagiário?",
        "Não.",
        { text: "Sou o fixo. ", emoji: "rock" },
      ],
    ],
    legenda:
      "A minha tá aqui, firme. Quando você quiser delegar, é só mandar.",
  },
  {
    tom: "produtividade",
    estilo: 1,
    imagem: [
      [
        "Menos abas abertas.",
        "Menos esquecimentos bobos.",
        "Mais espaço pra viver.",
        "Você manda natural",
        { text: "eu limpo a bagunça. ", emoji: "broom" },
      ],
    ],
    legenda:
      "Você manda mensagem natural, eu organizo nos bastidores.",
  },
  {
    tom: "identificável",
    estilo: 1,
    imagem: [
      [
        "4 listas em 4 cadernos.",
        "Nenhuma encontrável.",
        "Chega.",
        "Junta tudo aqui",
        { text: "num só lugar lógico. ", emoji: "paperclip" },
      ],
    ],
    legenda: "Uma conversa, todas as listas. Você só fala e eu salvo.",
  },
  {
    tom: "futurista",
    estilo: 1,
    imagem: [
      [
        "Lembrete inteligente, sem painel confuso.",
        "Sem curva de aprendizado.",
        "Só texto, voz",
        { text: "e resposta na hora. ", emoji: "crystal_ball" },
      ],
    ],
    legenda:
      "Tecnologia que some na conversa e aparece quando você precisa.",
  },
  {
    tom: "minimalista",
    estilo: 1,
    imagem: [
      [
        "Ideia veio?",
        "Manda.",
        "Eu arquivei.",
        "Você volta quando quiser sem caçar no caderno.",
        { text: "Simples assim. ", emoji: "gem_stone" },
      ],
    ],
    legenda:
      "Do neurônio pro chat — sem atrito, sem formatação obrigatória.",
  },
  {
    tom: "engraçado",
    estilo: 1,
    imagem: [
      [
        "Seu cérebro: modo avião.",
        "Eu: modo torre de controle.",
        "Pousamos com segurança.",
        "Combustível: café e lembrete no lugar.",
        { text: "Pode relaxar. ", emoji: "airplane" },
      ],
    ],
    legenda:
      "Quando a mente desliga, alguém tem que lembrar do leite. Spoiler: sou eu.",
  },
  {
    tom: "produtividade",
    estilo: 1,
    imagem: [
      [
        "Reunião às 15h.",
        "Link no grupo.",
        "Só falta alguém gritar cinco minutos antes.",
        { text: "Sou eu. ", emoji: "bellhop_bell" },
      ],
    ],
    legenda:
      "Menos “perdi o horário” e mais “já tô na call”.",
  },

  // ---------------------- ESTILO 3 (chat: usuário embaixo → Zappelin em cima) ----------------------
  {
    tom: "identificável",
    estilo: 3,
    chat: {
      usuario: "Lembra de buscar leite no mercado {hoje|amanhã|na sexta}?",
      zappelin: {
        text: "Anotado aqui. Te mando lembrete na hora certa. ",
        emoji: "check",
      },
    },
    legenda:
      "Você manda no chat; eu seguro o lembrete sem app novo. Manda aí.",
  },
  {
    tom: "engraçado",
    estilo: 3,
    chat: {
      usuario: "Qual era mesmo a senha da rede Wi‑Fi de casa?",
      zappelin: {
        text: "Tá aqui, sem drama. Salvei no Zappelin pra você. ",
        emoji: "key",
      },
    },
    legenda:
      "Aquela informação que some da cabeça fica guardada no Zappelin.",
  },
  {
    tom: "produtividade",
    estilo: 3,
    chat: {
      usuario: "Reunião às 15h com o time de produto {hoje|amanhã}.",
      zappelin: {
        text: "Te aviso uns quinze minutos antes da hora. ",
        emoji: "alarm_clock",
      },
    },
    legenda:
      "Menos “perdi o horário” e mais “já tô na call”.",
  },
  {
    tom: "emocional",
    estilo: 3,
    chat: {
      usuario: "Tô com a cabeça cheia de coisa pra lembrar hoje.",
      zappelin: {
        text: "Manda o que pesa; eu organizo tudo por você. ",
        emoji: "growing_heart",
      },
    },
    legenda:
      "Delegar lembrete não é preguiça — é espaço pra respirar.",
  },
  {
    tom: "minimalista",
    estilo: 3,
    chat: {
      usuario: "Ideia: fazer um post sobre memória direto no chat.",
      zappelin: {
        text: "Salvei no Zappelin. Manda a próxima quando quiser. ",
        emoji: "memo",
      },
    },
    legenda: "Do neurônio pro chat — sem atrito.",
  },
  {
    tom: "futurista",
    estilo: 3,
    chat: {
      usuario: "Preciso de uma segunda memória só pro dia a dia.",
      zappelin: {
        text: "Já sou ela. É só você conversar comigo aqui. ",
        emoji: "robot",
      },
    },
    legenda:
      "Interface virou conversa. Você fala, o Zappelin organiza.",
  },
  {
    tom: "identificável",
    estilo: 3,
    chat: {
      usuario: "“Depois eu anoto.” (Spoiler: quase nunca anota.)",
      zappelin: {
        text: "Anota agora em uma linha que eu seguro pra você. ",
        emoji: "writing_hand",
      },
    },
    legenda:
      "No embalo da mensagem, sem culpa de app que você nunca abre.",
  },
  {
    tom: "engraçado",
    estilo: 3,
    chat: {
      usuario: "Esqueci o que eu tinha prometido esquecer.",
      zappelin: {
        text: "Clássico. Me conta de novo que eu guardo certinho. ",
        emoji: "melting_face",
      },
    },
    legenda:
      "Manda no Zappelin na hora do pânico. Eu devolvo com contexto.",
  },
  {
    tom: "produtividade",
    estilo: 3,
    chat: {
      usuario: "Lista: dentista sexta, presente da mãe, call às 17h.",
      zappelin: {
        text: "Tudo num lugar só. Te aviso na hora de cada um. ",
        emoji: "clipboard",
      },
    },
    legenda:
      "Você foca no que importa; eu cuido do resto nos bastidores.",
  },
  {
    tom: "emocional",
    estilo: 3,
    chat: {
      usuario: "Não aguento mais ficar lembrando de tudo sozinho.",
      zappelin: {
        text: "Passa pra mim. Você respira; eu seguro o resto. ",
        emoji: "dove",
      },
    },
    legenda:
      "Eu seguro as pontas soltas enquanto você respira.",
  },
];

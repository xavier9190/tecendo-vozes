export interface SelfDefenseVideo {
  id: string;
  youtubeId: string;
  title: string;
  situation: string;
  duration: string;
  description: string;
  steps: readonly string[];
}

export const SELF_DEFENSE_VIDEOS: readonly SelfDefenseVideo[] = [
  {
    id: "intro-defesa-pessoal",
    youtubeId: "w6bRfH8A2ms",
    title: "Introdução: Técnica e controle emocional",
    situation: "Fundamentos",
    duration: "1:39",
    description:
      "Apresentação da oficina de defesa pessoal voltada para mulheres. O instrutor explica que a autodefesa não depende de força física, mas de técnica, jeito e controle emocional para reagir com calma em situações reais do dia a dia.",
    steps: [
      "Entenda que defesa pessoal é técnica e alavanca, não força bruta.",
      "Mantenha o controle emocional para evitar o desespero e agir com clareza.",
      "Pratique movimentos simples e aplicáveis ao cotidiano para ganhar confiança.",
    ],
  },
  {
    id: "toque-indesejado-cintura",
    youtubeId: "VaF8voxHz8Q",
    title: "Afastando toque indesejado na cintura",
    situation: "Movimento 1",
    duration: "0:28",
    description:
      "Demonstração de como reagir em ambientes como festas ou espaços públicos quando alguém segura sua cintura sem consentimento e você deseja interromper o contato imediatamente.",
    steps: [
      "Passe o braço por baixo da axila do agressor.",
      "Faça um movimento firme e brusco para cima para quebrar o contato.",
      "Afaste-se imediatamente, deixando claro que o toque não é bem-vindo.",
    ],
  },
  {
    id: "soltura-pegada-mao",
    youtubeId: "Bqs9Npg5oEQ",
    title: "Soltura de pegada na mão ou pulso",
    situation: "Movimento 2",
    duration: "0:31",
    description:
      "Técnica de alavanca para se livrar quando o agressor segura sua mão ou pulso à força. O movimento usa a abertura natural dos dedos do agressor como ponto fraco.",
    steps: [
      "Identifique o lado onde estão os dedos (especialmente o polegar) do agressor.",
      "Segure o próprio punho com a sua outra mão para gerar alavanca.",
      "Puxe de uma vez na direção dos dedos dele para romper a pegada e se afastar.",
    ],
  },
  {
    id: "defesa-puxao-cabelo",
    youtubeId: "gmVJMValc0U",
    title: "Defesa contra puxão de cabelo",
    situation: "Movimento 3",
    duration: "0:35",
    description:
      "Como reagir quando você tenta sair de uma situação indesejada e o agressor segura seu cabelo para impedir sua saída.",
    steps: [
      "Gire o corpo na direção do pulso do agressor, aproximando-se para aliviar a tração.",
      "Controle as costas da mão e dobre o pulso dele com firmeza.",
      "A pressão no pulso força a abertura da mão, permitindo que você se afaste e fuja.",
    ],
  },
  {
    id: "escape-abraco-por-tras",
    youtubeId: "gwPoJCXoBG4",
    title: "Escape de imobilização por trás",
    situation: "Movimento 4",
    duration: "0:22",
    description:
      "Saída para situações em que o agressor tenta imobilizar ou carregar você à força abraçando-a por trás.",
    steps: [
      "Desloque o quadril para o lado e posicione um pé atrás do agressor para criar base.",
      "Evite ser tirada do chão mantendo o centro de gravidade baixo.",
      "Projete o peso para trás contra ele para quebrar o equilíbrio e escapar do controle.",
    ],
  },
  {
    id: "defesa-pegada-pescoco",
    youtubeId: "35g6doduCaA",
    title: "Defesa contra pegada no pescoço",
    situation: "Movimento 5",
    duration: "0:23",
    description:
      "Movimento rápido para interromper uma tentativa de estrangulamento frontal durante uma agressão ou discussão.",
    steps: [
      "Passe os dois braços por dentro dos braços do agressor.",
      "Abra e empurre os braços dele para fora, quebrando a postura e a pressão no pescoço.",
      "Recupere seu espaço de segurança e afaste-se para buscar ajuda.",
    ],
  },
  {
    id: "plano-b-pegada-pescoco",
    youtubeId: "rAvU04_hr4w",
    title: "Plano B: Saída alternativa de pegada no pescoço",
    situation: "Movimento 6",
    duration: "0:32",
    description:
      "Alternativa para quando a saída por dentro não funciona diante de uma pegada firme no pescoço.",
    steps: [
      "Se não conseguir entrar por dentro, atue por fora na articulação do braço do agressor.",
      "Quebre a postura dele aplicando pressão firme na articulação.",
      "Use um chute nas partes íntimas para fazê-lo recuar e abrir espaço para fuga.",
    ],
  },
  {
    id: "escape-imobilizacao-chao",
    youtubeId: "iTbyEc_Ke9c",
    title: "Escape de imobilização no chão",
    situation: "Movimento 7",
    duration: "0:28",
    description:
      "Técnica para situações mais graves em que o agressor está por cima no chão segurando seus dois braços contra o solo.",
    steps: [
      "Coloque um pé no quadril do agressor para criar espaço e afastar o corpo.",
      "Em seguida, posicione o outro pé no peito dele.",
      "Empurre e chute para longe com firmeza para conseguir levantar e sair.",
    ],
  },
  {
    id: "triangulo-no-chao",
    youtubeId: "wU0dpA0Izkc",
    title: "Neutralização no chão com triângulo",
    situation: "Movimento 8",
    duration: "0:27",
    description:
      "Variação no solo quando o agressor está por cima segurando seus braços: utiliza as pernas para controlar o pescoço e um dos braços do agressor.",
    steps: [
      "Coloque um pé no quadril do agressor para criar distância e puxe um dos braços para dentro.",
      "Passe a outra perna por cima buscando o pescoço do agressor.",
      "Feche o triângulo cruzando as pernas e puxando o braço para neutralizá-lo até soltar.",
    ],
  },
  {
    id: "apresentacao-tecendo-vozes",
    youtubeId: "ChThsrCZYK4",
    title: "Apresentação: Tecendo Vozes Belo Jardim por Elas",
    situation: "Projeto",
    duration: "2:05",
    description:
      "Vídeo de apresentação do projeto integrador, mostrando o mapa interativo com histórias de mulheres belo-jardinenses, pontos de apoio, canais de denúncia e o guia de autodefesa.",
    steps: [
      "Conheça o processo de entrevistas, visitas aos pontos de apoio e oficinas.",
      "Explore como o mapa reúne histórias de vida e equipamentos da rede de proteção.",
      "Veja como o espaço colaborativo permite que outras mulheres compartilhem suas vozes.",
    ],
  },
];

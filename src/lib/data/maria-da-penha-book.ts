export interface MariaDaPenhaPage {
  readonly pageNumber: number;
  readonly src: string;
  readonly alt: string;
  readonly audioSrc?: string;
}

export const MARIA_DA_PENHA_PAGES: readonly MariaDaPenhaPage[] = [
  {
    pageNumber: 1,
    src: "/maria-da-penha-fotos/pagina_01.webp",
    alt: "Página 1 da cartilha Lei Maria da Penha: direitos assegurados à vida, segurança, saúde, educação e proteção pelo poder público.",
    audioSrc: "/audio/maria-da-penha/pagina_01.m4a",
  },
  {
    pageNumber: 2,
    src: "/maria-da-penha-fotos/pagina_02.webp",
    alt: "Página 2 da cartilha Lei Maria da Penha: definição de violência doméstica e familiar como violação dos direitos humanos e seus tipos.",
    audioSrc: "/audio/maria-da-penha/pagina_02.m4a",
  },
  {
    pageNumber: 3,
    src: "/maria-da-penha-fotos/pagina_03.webp",
    alt: "Página 3 da cartilha Lei Maria da Penha: exemplos de violência física e violência psicológica.",
    audioSrc: "/audio/maria-da-penha/pagina_03.m4a",
  },
  {
    pageNumber: 4,
    src: "/maria-da-penha-fotos/pagina_04.webp",
    alt: "Página 4 da cartilha Lei Maria da Penha: exemplos de violência moral e violência vicária.",
    audioSrc: "/audio/maria-da-penha/pagina_04.m4a",
  },
  {
    pageNumber: 5,
    src: "/maria-da-penha-fotos/pagina_05.webp",
    alt: "Página 5 da cartilha Lei Maria da Penha: medidas protetivas de urgência e serviços de atendimento à mulher.",
    audioSrc: "/audio/maria-da-penha/pagina_05.m4a",
  },
  {
    pageNumber: 6,
    src: "/maria-da-penha-fotos/pagina_06.webp",
    alt: "Página 6 da cartilha Lei Maria da Penha: artigos 24, 25 e 26 sobre descumprimento de medidas protetivas e atuação do Ministério Público.",
    audioSrc: "/audio/maria-da-penha/pagina_06.m4a",
  },
  {
    pageNumber: 7,
    src: "/maria-da-penha-fotos/pagina_07.webp",
    alt: "Página 7 da cartilha Lei Maria da Penha: garantia de acompanhamento por advogado e acesso à Defensoria Pública.",
    audioSrc: "/audio/maria-da-penha/pagina_07.m4a",
  },
  {
    pageNumber: 8,
    src: "/maria-da-penha-fotos/pagina_08.webp",
    alt: "Página 8 da cartilha Lei Maria da Penha: artigos 33 ao 46 sobre direito de preferência e Juizados de Violência Doméstica e Familiar.",
    audioSrc: "/audio/maria-da-penha/pagina_08.m4a",
  },
  {
    pageNumber: 9,
    src: "/maria-da-penha-fotos/pagina_09.webp",
    alt: "Página 9 da cartilha Lei Maria da Penha: disposições penais sobre lesão praticada no âmbito doméstico e familiar.",
    audioSrc: "/audio/maria-da-penha/pagina_09.m4a",
  },
  {
    pageNumber: 10,
    src: "/maria-da-penha-fotos/pagina_10.webp",
    alt: "Página 10 da cartilha Lei Maria da Penha: arte final com o texto do 15º Batalhão.",
  },
] as const;

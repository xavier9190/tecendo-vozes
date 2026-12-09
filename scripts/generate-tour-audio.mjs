import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID ?? "RGymW84CSmfVugnA5tvA";
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID ?? "eleven_multilingual_v2";
const OUTPUT_DIR = path.resolve(process.cwd(), "public/audio/tour");

if (!API_KEY) {
  console.error("Missing ELEVENLABS_API_KEY environment variable.");
  process.exit(1);
}

const TOUR_PHRASES = [
  {
    id: "01-territory",
    text: "Bem-vinda ao Tecendo Vozes! Aqui no mini-mapa você acompanha sua posição em Belo Jardim — da Sede aos distritos — reunindo histórias, iniciativas e espaços de cuidado das mulheres.",
  },
  {
    id: "02-markers",
    text: "Dei um zoom no mapa para destacar os ícones coloridos: cada um representa um espaço real (saúde, cultura, artesanato, apoio e proteção). Clique em um ícone no mapa para ver como funciona!",
  },
  {
    id: "03-preview",
    text: "Ao clicar em um local, abre este painel com resumo, endereço e horário. Clique em “Conhecer mais” para abrir os detalhes completos do espaço!",
  },
  {
    id: "04-details-route",
    text: "Aqui dentro você encontra vídeo, galeria de fotos, história e contatos. E tocando em “Como chegar”, o mapa abre a rota direta no Google Maps até o local.",
  },
  {
    id: "05-search-filters",
    text: "Lá em cima você pode digitar o nome de um espaço — os resultados aparecem logo abaixo da barra para ir direto ao local — ou filtrar por categoria. E fique tranquila: nenhuma busca fica salva no seu aparelho.",
  },
  {
    id: "06-self-defense",
    text: "No canto superior direito fica o botão de Defesa Pessoal: clicando nele, você acessa uma oficina com vídeos práticos de autoproteção e técnicas de defesa para o dia a dia.",
  },
  {
    id: "07-maria-da-penha",
    text: "Ao lado fica o botão Maria da Penha: clicando nele, você abre uma cartilha ilustrada em formato de livro para ler página por página sobre direitos e medidas protetivas.",
  },
  {
    id: "08-maria-da-penha-audio",
    text: "Dentro do livro, cada página tem um player de áudio logo abaixo da imagem. É só apertar o play para ouvir a narração enquanto acompanha a leitura!",
  },
  {
    id: "09-three-dots-trigger",
    text: "No canto inferior direito fica o botão dos três pontinhos. Clique nele para abrir o menu com mais informações e canais de apoio!",
  },
  {
    id: "10-three-dots",
    text: "Nos três pontinhos você encontra a aba “Sobre nós” com a história do projeto, o espaço “Faça depoimento”, os canais de emergência em “Denuncie” (180, 190, 192) e “Rever tour” caso queira ver este guia novamente.",
  },
  {
    id: "11-farewell",
    text: "Prontinho! Você já conhece tudo por aqui. Explore os pontos, compartilhe com quem precisa e ajude a tecer essas vozes em Belo Jardim.",
  },
];

async function synthesize(text, outputPath) {
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": API_KEY,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        language_code: "pt",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.15,
          use_speaker_boost: true,
        },
      }),
    },
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`ElevenLabs API error (${response.status}): ${errorBody}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  await writeFile(outputPath, Buffer.from(arrayBuffer));
  return arrayBuffer.byteLength;
}

async function main() {
  const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
  const onlyId = onlyArg ? onlyArg.slice("--only=".length) : null;
  const targets = onlyId
    ? TOUR_PHRASES.filter((item) => item.id === onlyId)
    : TOUR_PHRASES;

  if (targets.length === 0) {
    console.error(`No tour phrase found matching "${onlyId}".`);
    process.exit(1);
  }

  await mkdir(OUTPUT_DIR, { recursive: true });
  for (const item of targets) {
    const filePath = path.join(OUTPUT_DIR, `${item.id}.mp3`);
    const bytes = await synthesize(item.text, filePath);
    console.log(`Generated ${item.id}.mp3 (${bytes} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

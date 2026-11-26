interface Projeto {
  slug: string;
  nome: string;
  marca: string;
  tecnologias: string;
  descricao: string;
  imagem: string;
  alt: string;
  github?: string;
  cor: string;
}

const pastaImagens = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/imagens`;

export const projetos: Projeto[] = [
  {
    slug: 'timeratak',
    nome: 'TimerAtak',
    marca: 'TimerAtak',
    tecnologias: 'C# / WPF · Aplicação interna',
    descricao: 'Aplicativo desktop usado pela equipe de suporte para registrar o tempo que cada técnico dedica aos tickets. O técnico seleciona o atendimento, acompanha o cronômetro e envia o apontamento. A captura usa um ticket de demonstração.',
    imagem: `${pastaImagens}/TimerAtak.png`,
    alt: 'Tela de apontamento do TimerAtak com o cronômetro em 00:18:42 e a descrição de um ticket de demonstração.',
    cor: '#884565',
  },
  {
    slug: 'penas-em-fuga',
    nome: 'Penas em Fuga',
    marca: 'Penas em Fuga',
    tecnologias: 'JavaScript · Jogo',
    descricao: 'Jogo para navegador em que você explora mapas, conversa com personagens e cumpre missões. O inventário, a loja e o sistema de plantio e colheita fazem parte da aventura.',
    imagem: `${pastaImagens}/Penas-em-Fuga.png`,
    alt: 'Cena em pixel art de Penas em Fuga, com o personagem, dois moradores e os espaços do inventário.',
    github: 'https://github.com/gmiashiro/Jogo-PenasEmFuga',
    cor: '#657c55',
  },
  {
    slug: 'xadrez-penas-em-fuga',
    nome: 'Xadrez Penas em Fuga',
    marca: 'Penas em Fuga',
    tecnologias: 'Xadrez · Jogo',
    descricao: 'Jogo de xadrez para navegador com peças inspiradas em Penas em Fuga. Um servidor local em Node.js sincroniza os movimentos entre dois jogadores conectados em sessões diferentes.',
    imagem: `${pastaImagens}/Xadrez-Penas-em-Fuga.png`,
    alt: 'Tabuleiro de xadrez ilustrado com peças de Penas em Fuga depois do primeiro movimento.',
    github: 'https://github.com/gmiashiro/Xadrez-PenasEmFuga',
    cor: '#586e95',
  },
];

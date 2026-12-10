const cartasTema = [
  { id: "carro", imagem: "Supercarro.png", nome: "Supercarro" },
  { id: "palmeira", imagem: "Praia VC.png", nome: "Praia VC" },
  { id: "porsol", imagem: "Pôr do sol.png", nome: "Pôr do sol" },
  { id: "dinheiro", imagem: "Maleta de dinheiro.png", nome: "Maleta de dinheiro" },
  { id: "radio", imagem: "Rádio VC.png", nome: "Rádio VC" },
  { id: "estrela", imagem: "Estrela de procurado.png", nome: "Estrela de procurado" }
];

const tabuleiro = document.getElementById("tabuleiro");
const movimentosEl = document.getElementById("movimentos");
const paresTextoEl = document.getElementById("pares-texto");
const tempoEl = document.getElementById("tempo");
const btnReiniciar = document.getElementById("btn-reiniciar");
const modalVitoria = document.getElementById("modal-vitoria");
const resumoVitoria = document.getElementById("resumo-vitoria");
const btnJogarNovamente = document.getElementById("btn-jogar-novamente");

let cartasViradas = [];
let bloqueioClique = false;
let movimentos = 0;
let paresEncontrados = 0;
let segundos = 0;
let intervaloTempo = null;
let jogoIniciado = false;

function atualizarPares() {
  if (paresTextoEl) {
    paresTextoEl.textContent = `${paresEncontrados} / ${cartasTema.length}`;
  }
}

function formatarTempo(totalSegundos) {
  const min = String(Math.floor(totalSegundos / 60)).padStart(2, "0");
  const seg = String(totalSegundos % 60).padStart(2, "0");
  return `${min}:${seg}`;
}

function iniciarCronometro() {
  if (jogoIniciado) return;
  jogoIniciado = true;
  intervaloTempo = setInterval(() => {
    segundos++;
    tempoEl.textContent = formatarTempo(segundos);
  }, 1000);
}

function pararCronometro() {
  clearInterval(intervaloTempo);
  intervaloTempo = null;
}

function embaralhar(array) {
  const copia = [...array];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function criarTabuleiro() {
  pararCronometro();
  tabuleiro.innerHTML = "";
  modalVitoria.classList.add("oculto");

  cartasViradas = [];
  bloqueioClique = false;
  movimentos = 0;
  paresEncontrados = 0;
  segundos = 0;
  jogoIniciado = false;

  movimentosEl.textContent = movimentos;
  atualizarPares();
  tempoEl.textContent = "00:00";

  const baralho = embaralhar([...cartasTema, ...cartasTema]);

  baralho.forEach((item, index) => {
    const carta = document.createElement("div");
    carta.className = "carta embaralhando";
    carta.dataset.id = item.id;

    // Grid 4 colunas x 3 linhas
    const coluna = index % 4;
    const linha = Math.floor(index / 4);

    // Offset final da carta até o centro do tabuleiro
    const dxCentro = (1.5 - coluna) * 145;
    const dyCentro = (1 - linha) * 155;

    // Raio do círculo ao redor do centro e ângulo inicial de cada carta no grupo
    const raioCirculo = 65;
    const anguloBase = (index / baralho.length) * Math.PI * 2;

    // 5 pontos ao longo do círculo (0% -> 20% -> 40% -> 60% -> 78%) antes de expandir para (0, 0)
    const passos = [0, 1.25, 2.5, 3.75, 5.0].map((volta) => {
      const ang = anguloBase + volta;
      const x = dxCentro + Math.cos(ang) * raioCirculo;
      const y = dyCentro + Math.sin(ang) * raioCirculo;
      return { x: `${x.toFixed(1)}px`, y: `${y.toFixed(1)}px` };
    });

    carta.style.setProperty("--x0", passos[0].x);
    carta.style.setProperty("--y0", passos[0].y);
    carta.style.setProperty("--x1", passos[1].x);
    carta.style.setProperty("--y1", passos[1].y);
    carta.style.setProperty("--x2", passos[2].x);
    carta.style.setProperty("--y2", passos[2].y);
    carta.style.setProperty("--x3", passos[3].x);
    carta.style.setProperty("--y3", passos[3].y);
    carta.style.setProperty("--x4", passos[4].x);
    carta.style.setProperty("--y4", passos[4].y);
    carta.style.animationDelay = "0s";

    carta.innerHTML = `
      <div class="face frente">
        <img src="cartas/Verso da carta.png" alt="Verso da Carta" class="img-carta-verso">
      </div>
      <div class="face verso">
        <img src="cartas/${item.imagem}" alt="${item.nome}" class="img-carta-figura">
      </div>
    `;

    setTimeout(() => {
      carta.classList.remove("embaralhando");
      ["--x0","--y0","--x1","--y1","--x2","--y2","--x3","--y3","--x4","--y4"]
        .forEach((prop) => carta.style.removeProperty(prop));
    }, 980);

    carta.addEventListener("click", () => virarCarta(carta));
    tabuleiro.appendChild(carta);
  });
}

function virarCarta(carta) {
  if (
    bloqueioClique ||
    carta.classList.contains("virada") ||
    carta.classList.contains("encontrada")
  ) {
    return;
  }

  // Garante que qualquer delay da entrada inicial não atrase a interação
  carta.classList.remove("embaralhando");
  carta.style.animationDelay = "0s";

  iniciarCronometro();
  carta.classList.add("virada");
  cartasViradas.push(carta);

  if (cartasViradas.length === 2) {
    movimentos++;
    movimentosEl.textContent = movimentos;
    checarPar();
  }
}

function checarPar() {
  const [carta1, carta2] = cartasViradas;
  const ehPar = carta1.dataset.id === carta2.dataset.id;

  bloqueioClique = true;
  cartasViradas = [];

  // Pequena pausa para a segunda carta terminar o giro antes do feedback visual
  setTimeout(() => {
    carta1.classList.remove("embaralhando", "errada", "encontrada");
    carta2.classList.remove("embaralhando", "errada", "encontrada");
    carta1.style.animationDelay = "0s";
    carta2.style.animationDelay = "0s";

    // Força reflow para as duas cartas iniciarem a animação no exato mesmo frame
    void carta1.offsetWidth;
    void carta2.offsetWidth;

    if (ehPar) {
      carta1.classList.add("encontrada");
      carta2.classList.add("encontrada");
      paresEncontrados++;
      atualizarPares();
      bloqueioClique = false;

      if (paresEncontrados === cartasTema.length) {
        pararCronometro();
        setTimeout(() => {
          resumoVitoria.textContent = `Você encontrou todos os pares em ${movimentos} movimentos e ${formatarTempo(segundos)}!`;
          modalVitoria.classList.remove("oculto");
        }, 450);
      }
    } else {
      carta1.classList.add("errada");
      carta2.classList.add("errada");

      setTimeout(() => {
        carta1.classList.remove("virada", "errada");
        carta2.classList.remove("virada", "errada");
        bloqueioClique = false;
      }, 850);
    }
  }, 350);
}

btnReiniciar.addEventListener("click", criarTabuleiro);
btnJogarNovamente.addEventListener("click", criarTabuleiro);

criarTabuleiro();
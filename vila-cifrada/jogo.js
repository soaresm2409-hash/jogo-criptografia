/* ============================================================
   CONFIGURAÇÃO (troque aqui o nome do grupo quando decidir)
   ============================================================ */
const NOME_GRUPO = "Grupo Névoa";
const BILHETE = "EDQFR";
const SOLUCAO = "BANCO";

const ANIMAIS = {
  capivara: { nome: "Capivara", hab: "Calma",
    desc: "Ataques que funcionam tiram só 25.", cor: "#b5773a", clara: "#d9a066" },
  lobo: { nome: "Lobo-guará", hab: "Faro",
    desc: "Letras certas ficam verdes na bancada.", cor: "#d9602a", clara: "#f0a070" },
  boto: { nome: "Boto-cor-de-rosa", hab: "Disfarce",
    desc: "Uma dica por fase na bancada.", cor: "#e88cb0", clara: "#f8c8dc" },
  onca: { nome: "Onça-pintada", hab: "Emboscada",
    desc: "Vê como o ataque vem antes de defender.", cor: "#e0a030", clara: "#f4d080" },
  tamandua: { nome: "Tamanduá-bandeira", hab: "Resistência",
    desc: "O 1º ataque que funcionar não tira nada.", cor: "#8a8a8a", clara: "#bdbdbd" }
};

let animal = null;
let chave = 0;
let confianca = 100;
let escudoUsado = false;
let dicaUsada = false;
let timer = null;

/* ============================================================
   TELAS
   ============================================================ */
function irPara(id) {
  document.querySelectorAll(".tela").forEach(t => t.classList.remove("ativa"));
  document.getElementById(id).classList.add("ativa");
}

function telaAtiva(id) {
  return document.getElementById(id).classList.contains("ativa");
}

/* ============================================================
   DESENHO DO ANIMAL (g = escala inteira)
   ============================================================ */
function desenharBicho(c, a, x, y, g) {
  x = Math.round(x);
  y = Math.round(y);
  const r = (dx, dy, w, h, cor) => {
    c.fillStyle = cor;
    c.fillRect(x + dx * g, y + dy * g, w * g, h * g);
  };
  r(0, 4, 10, 6, a.cor);          // corpo
  r(6, 1, 4, 5, a.clara);         // cabeça
  r(7, 0, 1, 1, a.cor);           // orelhas
  r(9, 0, 1, 1, a.cor);
  r(9, 2, 1, 1, "#1a1a1a");       // olho
  r(1, 9, 2, 1, "#3b2a14");       // patas
  r(7, 9, 2, 1, "#3b2a14");
}

/* ============================================================
   ESCOLHA DO AGENTE
   ============================================================ */
function montarCartas() {
  const div = document.getElementById("cartas");
  div.innerHTML = "";
  for (const id in ANIMAIS) {
    const a = ANIMAIS[id];
    const b = document.createElement("button");
    b.className = "carta";
    b.innerHTML = '<canvas width="30" height="30"></canvas><br><b>' + a.nome +
      '</b><br><span class="hab">' + a.hab + '</span><br>' + a.desc;
    const cv = b.querySelector("canvas");
    const cc = cv.getContext("2d");
    cc.imageSmoothingEnabled = false;
    desenharBicho(cc, a, 0, 0, 3);
    b.onclick = () => escolherAnimal(id);
    div.appendChild(b);
  }
}

function escolherAnimal(id) {
  animal = id;
  atualizarHud();
  cena = "esplanada";
  jogador.x = 155;
  jogador.y = 200;
  mostrarVila();
  if (!introFeita) {
    introFeita = true;
    setMissao("Entre no Congresso e fale com o funcionário.");
    falar([
      [ANIMAIS[animal].nome, "Brasília. O " + NOME_GRUPO + " quer atacar as comunicações do país."],
      [ANIMAIS[animal].nome, "Setas ou WASD andam, E interage. Vou até o Protocolo do Congresso."]
    ]);
  }
}

function atualizarHud() {
  document.getElementById("hud-nome").textContent = ANIMAIS[animal].nome;
  document.getElementById("barra-conf").style.width = confianca + "%";
}

/* ============================================================
   BANCADA DE CIFRAS
   ============================================================ */
function decifrar(texto, k) {
  return [...texto].map(c => {
    const pos = c.charCodeAt(0) - 65;
    return String.fromCharCode(((pos - k) % 26 + 26) % 26 + 65);
  }).join("");
}

function mudar(d) {
  chave = (chave + d + 26) % 26;
  atualizarBancada();
}

function atualizarBancada() {
  document.getElementById("chave").textContent = chave;
  const res = decifrar(BILHETE, chave);
  const el = document.getElementById("resultado");
  el.innerHTML = "";
  [...res].forEach((letra, i) => {
    const s = document.createElement("span");
    s.textContent = letra;
    if (animal === "lobo" && letra === SOLUCAO[i]) s.className = "certa";
    el.appendChild(s);
  });
  const ok = res === SOLUCAO;
  document.getElementById("msg-ok").style.display = ok ? "block" : "none";
  document.getElementById("btn-defesa").disabled = !ok;
}

function abrirBancada() {
  irPara("tela-bancada");
  document.getElementById("bilhete").textContent = BILHETE;
  document.getElementById("btn-dica").style.display =
    (animal === "boto" && !dicaUsada) ? "inline-block" : "none";
  atualizarBancada();
}

function usarDica() {
  dicaUsada = true;
  document.getElementById("btn-dica").style.display = "none";
  document.getElementById("dica-texto").textContent =
    "Dica: a mensagem começa com a letra " + SOLUCAO[0] + ".";
}

/* ============================================================
   DEFESA E ATAQUE
   ============================================================ */
function irParaDefesa() {
  irPara("tela-defesa");
  document.getElementById("aviso-onca").style.display =
    animal === "onca" ? "block" : "none";
}

function escolher(tipo) {
  irPara("tela-ataque");
  rodarAtaque(tipo);
}

function perderConfianca() {
  let perda = 50;
  if (animal === "capivara") perda = 25;
  if (animal === "tamandua" && !escudoUsado) {
    escudoUsado = true;
    perda = 0;
  }
  confianca = Math.max(0, confianca - perda);
  return perda;
}

function mostrarFim(texto, rotulo, acao) {
  document.getElementById("fim-texto").textContent = texto;
  const b = document.getElementById("btn-fim");
  b.textContent = rotulo;
  b.onclick = acao;
  document.getElementById("fim").style.display = "block";
}

function ataqueFuncionou() {
  const perda = perderConfianca();
  atualizarHud();
  let texto = "O ataque funcionou! A César só tem 25 chaves, e o espião testou todas em segundos. ";
  texto += perda > 0 ? "Confiança -" + perda + "." : "Resistência: sua confiança não caiu desta vez.";
  if (confianca <= 0) mostrarFim(texto, "Ver o final", mostrarDerrota);
  else mostrarFim(texto, "Tentar outra defesa", irParaDefesa);
}

function ataqueFalhou() {
  mostrarFim(
    "O ataque falhou! Existem cerca de 403 septilhões de alfabetos possíveis, e testar um por um não funciona. Mas será que não existe outro jeito de quebrar?",
    "Continuar", iniciarDanca);
}

function rodarAtaque(tipo) {
  clearInterval(timer);
  const log = document.getElementById("log");
  log.innerHTML = "";
  document.getElementById("fim").style.display = "none";

  const add = (texto, classe) => {
    const linha = document.createElement("div");
    linha.textContent = texto;
    if (classe) linha.className = classe;
    log.appendChild(linha);
    log.scrollTop = log.scrollHeight;
  };

  if (tipo === "cesar") {
    let k = 1;
    timer = setInterval(() => {
      const tent = decifrar(BILHETE, k);
      if (tent === SOLUCAO) {
        add("Chave " + k + ": " + tent + "  <- ACHOU!", "achou");
        clearInterval(timer);
        ataqueFuncionou();
      } else {
        add("Chave " + k + ": " + tent);
      }
      k++;
    }, 300);
  } else {
    const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let n = 0;
    timer = setInterval(() => {
      const emb = [...letras].sort(() => Math.random() - 0.5).join("");
      const palpite = [...BILHETE].map(c => emb[c.charCodeAt(0) - 65]).join("");
      n++;
      add("Tentativa " + n + ": " + palpite);
      if (n >= 40) {
        clearInterval(timer);
        ataqueFalhou();
      }
    }, 150);
  }
}

/* ============================================================
   FINAIS
   ============================================================ */
function mostrarDerrota() {
  document.getElementById("derrota-texto").textContent =
    "O " + NOME_GRUPO + " leu as cartas do Congresso. Uma defesa fraca deixou o país exposto: a cifra de César caiu em segundos.";
  irPara("tela-derrota");
}

function reiniciar() {
  confianca = 100;
  escudoUsado = false;
  atualizarHud();
  irParaDefesa();
}

let danca = null;

function iniciarDanca() {
  irPara("tela-vitoria");
  const c = document.getElementById("danca").getContext("2d");
  c.imageSmoothingEnabled = false;
  const cores = ["#e8c030", "#d85a30", "#4f9fd4", "#6fbf4a", "#e88cb0"];
  const confete = [];
  for (let i = 0; i < 40; i++) {
    confete.push({ x: Math.random() * 320, y: Math.random() * 240,
                   v: 0.5 + Math.random(), cor: cores[i % 5] });
  }
  let t = 0;
  cancelAnimationFrame(danca);

  function quadroDanca() {
    if (!telaAtiva("tela-vitoria")) return;
    t++;
    c.fillStyle = "#f08a50"; c.fillRect(0, 0, 320, 240);
    c.fillStyle = "#f4b860"; c.fillRect(0, 120, 320, 60);
    c.fillStyle = "#6fa04a"; c.fillRect(0, 180, 320, 60);

    c.fillStyle = "#5a3a4a";                      // silhueta do Congresso
    c.fillRect(100, 140, 120, 20);
    c.fillRect(150, 110, 8, 30);
    c.fillRect(164, 110, 8, 30);
    c.beginPath(); c.arc(120, 140, 12, Math.PI, 0); c.fill();
    c.beginPath(); c.arc(200, 140, 12, 0, Math.PI); c.fill();

    confete.forEach(p => {
      p.y += p.v;
      if (p.y > 240) { p.y = -4; p.x = Math.random() * 320; }
      c.fillStyle = p.cor;
      c.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
    });

    const pulo = Math.round(Math.abs(Math.sin(t / 8)) * 12);
    const lado = Math.round(Math.sin(t / 16) * 10);
    desenharBicho(c, ANIMAIS[animal], 140 + lado, 148 - pulo, 4);

    danca = requestAnimationFrame(quadroDanca);
  }
  quadroDanca();
}

/* ============================================================
   MUNDO: esplanada e Protocolo do Congresso
   ============================================================ */
const canvas = document.getElementById("mapa");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const teclas = {};
const jogador = { x: 155, y: 200, w: 10, h: 10, vel: 1.5 };

let cena = "esplanada";
let rodando = false;
let introFeita = false;
let bilheteRecebido = false;
let conversando = false;
let fila = [];
let aoFinalDialogo = null;

function bate(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

function expandir(o, m) {
  return { x: o.x - m, y: o.y - m, w: o.w + m * 2, h: o.h + m * 2 };
}

function setMissao(t) {
  document.getElementById("missao-texto").textContent = t;
}

/* ---------- diálogo ---------- */
function falar(lista, aoFinal) {
  fila = lista.slice();
  aoFinalDialogo = aoFinal || null;
  proximaFala();
}

function proximaFala() {
  const caixa = document.getElementById("caixa-dialogo");
  if (fila.length === 0) {
    caixa.style.display = "none";
    conversando = false;
    if (aoFinalDialogo) {
      const f = aoFinalDialogo;
      aoFinalDialogo = null;
      f();
    }
    return;
  }
  const fala = fila.shift();
  conversando = true;
  caixa.style.display = "block";
  document.getElementById("dialogo-nome").textContent = fala[0];
  document.getElementById("dialogo-texto").textContent = fala[1];
}

/* ---------- objetos ---------- */
function falarComFuncionario() {
  const nomeAnimal = ANIMAIS[animal].nome;
  if (!bilheteRecebido) {
    falar([
      ["Funcionário", "Que bom que você chegou, agente! Alguém anda lendo as cartas do Protocolo."],
      ["Funcionário", "Achei este bilhete estranho: " + BILHETE + ". Não faço ideia do que significa."],
      [nomeAnimal, "Parece um código. Vou tentar decifrar na bancada de cifras."]
    ], () => {
      bilheteRecebido = true;
      setMissao("Decifre o bilhete na bancada de cifras, no canto direito.");
    });
  } else {
    falar([["Funcionário", "Use a bancada de cifras. Ela fica ali no canto."]]);
  }
}

function usarBancada() {
  if (!bilheteRecebido) {
    falar([[ANIMAIS[animal].nome, "Preciso falar com o funcionário antes."]]);
    return;
  }
  abrirBancada();
}

function entrar(nome, x, y) {
  cena = nome;
  jogador.x = x;
  jogador.y = y;
}

/* ---------- mapas (coordenadas em pixels de jogo, 320x240) ---------- */
const cenas = {
  esplanada: {
    obstaculos: [
      { x: 80,  y: 52,  w: 160, h: 32 },   // laje do Congresso
      { x: 138, y: 16,  w: 14,  h: 36 },   // torre
      { x: 168, y: 16,  w: 14,  h: 36 },   // torre
      { x: 16,  y: 96,  w: 48,  h: 40 },   // ministério
      { x: 256, y: 96,  w: 48,  h: 40 },   // ministério
      { x: 24,  y: 190, w: 12,  h: 14 },   // árvores
      { x: 280, y: 196, w: 12,  h: 14 },
      { x: 100, y: 204, w: 12,  h: 14 }
    ],
    portas: [
      { x: 152, y: 84, w: 16, h: 6, usar: () => entrar("protocolo", 155, 190) }
    ],
    objetos: []
  },
  protocolo: {
    obstaculos: [
      { x: 0,   y: 0,   w: 320, h: 32 },
      { x: 0,   y: 0,   w: 16,  h: 240 },
      { x: 304, y: 0,   w: 16,  h: 240 },
      { x: 0,   y: 224, w: 144, h: 16 },
      { x: 176, y: 224, w: 144, h: 16 },
      { x: 80,  y: 60,  w: 160, h: 20 },   // balcão
      { x: 256, y: 120, w: 32,  h: 24 }    // bancada de cifras
    ],
    portas: [
      { x: 144, y: 226, w: 32, h: 14, usar: () => entrar("esplanada", 155, 96) }
    ],
    objetos: [
      { x: 155, y: 44,  w: 10, h: 14, usar: falarComFuncionario },
      { x: 256, y: 120, w: 32, h: 24, usar: usarBancada }
    ]
  }
};

/* ---------- movimento ---------- */
function mover(dx, dy) {
  const nx = jogador.x + dx;
  const ny = jogador.y + dy;
  if (nx < 0 || ny < 0 || nx + jogador.w > 320 || ny + jogador.h > 240) return;
  const novo = { x: nx, y: ny, w: jogador.w, h: jogador.h };
  for (const o of cenas[cena].obstaculos) {
    if (bate(novo, o)) return;
  }
  jogador.x = nx;
  jogador.y = ny;
}

function atualizar() {
  if (conversando) return;
  let dx = 0, dy = 0;
  if (teclas["arrowleft"]  || teclas["a"]) dx -= 1;
  if (teclas["arrowright"] || teclas["d"]) dx += 1;
  if (teclas["arrowup"]    || teclas["w"]) dy -= 1;
  if (teclas["arrowdown"]  || teclas["s"]) dy += 1;
  mover(dx * jogador.vel, 0);
  mover(0, dy * jogador.vel);

  for (const p of cenas[cena].portas) {
    if (bate(jogador, p)) {
      p.usar();
      return;
    }
  }
}

function interagir() {
  if (conversando) {
    proximaFala();
    return;
  }
  for (const o of cenas[cena].objetos) {
    if (bate(jogador, expandir(o, 28))) {
      o.usar();
      return;
    }
  }
}

function pertoDeAlgo() {
  return cenas[cena].objetos.some(o => bate(jogador, expandir(o, 28)));
}

/* ---------- desenho do mundo (formas simples: trocar por sprites depois) ---------- */
function ret(x, y, w, h, cor) {
  ctx.fillStyle = cor;
  ctx.fillRect(x, y, w, h);
}

function borda(x, y, w, h, cor, contorno) {
  ret(x, y, w, h, contorno);
  ret(x + 1, y + 1, w - 2, h - 2, cor);
}

function arvore(x, y) {
  ret(x + 4, y + 8, 4, 6, "#6b4a2b");
  ret(x, y, 12, 10, "#2f6b32");
  ret(x + 2, y - 2, 8, 2, "#2f6b32");
}

function desenharEsplanada() {
  ret(0, 0, 320, 240, "#6fa04a");
  ret(0, 150, 320, 30, "#7d7d7d");
  ret(0, 164, 320, 2, "#e8e8e0");
  ret(144, 84, 32, 66, "#d9b77e");

  borda(16, 96, 48, 40, "#e8e0cc", "#4a4a4a");
  borda(256, 96, 48, 40, "#e8e0cc", "#4a4a4a");
  for (let i = 0; i < 3; i++) {
    ret(22 + i * 14, 104, 8, 8, "#7fb4d4");
    ret(262 + i * 14, 104, 8, 8, "#7fb4d4");
  }

  borda(80, 52, 160, 32, "#e8e8e0", "#4a4a4a");
  borda(138, 16, 14, 36, "#d0d0c8", "#4a4a4a");
  borda(168, 16, 14, 36, "#d0d0c8", "#4a4a4a");
  ctx.fillStyle = "#f4f4ee";
  ctx.beginPath(); ctx.arc(108, 52, 16, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(212, 52, 16, 0, Math.PI); ctx.fill();
  ret(152, 76, 16, 8, "#4a3a2a");

  arvore(24, 190);
  arvore(280, 196);
  arvore(100, 204);
}

function desenharProtocolo() {
  ret(0, 0, 320, 240, "#e3c88e");
  ret(0, 0, 320, 32, "#8b6b43");
  ret(0, 0, 16, 240, "#8b6b43");
  ret(304, 0, 16, 240, "#8b6b43");
  ret(0, 224, 144, 16, "#8b6b43");
  ret(176, 224, 144, 16, "#8b6b43");
  ret(144, 224, 32, 16, "#b5533c");

  ret(140, 8, 40, 16, "#2e8b3a");      // bandeira estilizada
  ret(152, 12, 16, 8, "#f4d030");

  borda(80, 60, 160, 20, "#7a5a3a", "#3b2a14");   // balcão
  ret(155, 50, 10, 8, "#4f6fa8");                 // funcionário
  ret(156, 44, 8, 6, "#f2c9a0");

  borda(256, 120, 32, 24, "#a67c4a", "#3b2a14");  // bancada de cifras
  ret(262, 124, 20, 10, "#fff8e7");
}

function desenhar() {
  if (cena === "esplanada") desenharEsplanada();
  else desenharProtocolo();
  desenharBicho(ctx, ANIMAIS[animal], jogador.x, jogador.y, 1);
  document.getElementById("dica-e").style.display =
    (!conversando && pertoDeAlgo()) ? "block" : "none";
}

/* ---------- laço do jogo ---------- */
function quadro() {
  if (!telaAtiva("tela-vila")) {
    rodando = false;
    return;
  }
  atualizar();
  desenhar();
  requestAnimationFrame(quadro);
}

function mostrarVila() {
  irPara("tela-vila");
  if (!rodando) {
    rodando = true;
    requestAnimationFrame(quadro);
  }
}

/* ---------- teclado ---------- */
document.addEventListener("keydown", e => {
  if (!telaAtiva("tela-vila")) return;
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
    e.preventDefault();
  }
  if (k === "e" || k === " " || k === "enter") {
    if (!e.repeat) interagir();
    return;
  }
  teclas[k] = true;
});

document.addEventListener("keyup", e => {
  teclas[e.key.toLowerCase()] = false;
});

/* ============================================================
   INÍCIO
   ============================================================ */
document.querySelectorAll(".grupo").forEach(el => el.textContent = NOME_GRUPO);
montarCartas();
console.log("jogo carregado");
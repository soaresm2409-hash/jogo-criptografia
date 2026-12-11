# Vila Cifrada: Guardiões da Muralha

Jogo educativo de criptografia em que você defende a vila contra ninjas invasores. Os ataques usam a **cifra de César** e a defesa da muralha usa o **RSA**. Antes de cada cifra, um tutorial explica a ideia com um exemplo resolvido passo a passo.

## Sobre o jogo

Ninjas invadiram a Vila Cifrada e roubaram as chaves do Pergaminho Mestre. Você precisa:

- **Atacar** os ninjas decifrando as palavras cifradas com César. É um ataque rápido, mas causa pouco dano.
- **Defender** a muralha resolvendo os cadeados do RSA antes que a catapulta dispare. Cada cadeado aberto repara e reforça a muralha.

O jogo tem 3 fases, cada uma com 2 ondas de ataque e 1 de defesa.

## Funcionalidades

- **Três telas:** início (com "Como jogar"), jogando e fim (vitória ou derrota, com estatísticas).
- **Ataque com cifra de César:** deslocamentos de 3, 5 e 7 posições, com palavras e velocidade crescentes.
- **Defesa com RSA:** três cadeados por fase, com primos maiores a cada fase e tempo limite. A catapulta atinge a muralha se o tempo acabar.
- **Tutoriais com exemplo resolvido** antes da primeira vez que cada cifra aparece.
- **Dica, pergaminho e calculadora** disponíveis durante a defesa (calculadora de potência modular).
- **Falas dos personagens** entre as ondas e as fases.
- **Teclado na tela** para celular e teclado físico para computador.
- **Arte desenhada em código** (guerreiros, castelo e muralha), sem depender de imagens externas.

## Como jogar

### Ataque (cifra de César)

1. Leia a instrução na tela, que indica o deslocamento (por exemplo, 3 posições).
2. Use a tabela "Cifrado / Original" para descobrir cada letra.
3. Digite a palavra decifrada e pressione **↵** ou Enter.
4. Cada acerto derruba um ninja. Se um ninja atravessar a muralha, ela perde 1 de vida.

### Defesa (RSA)

1. Os cadeados são etapas de uma receita:
   - **Cadeado 1:** encontre os primos p e q tais que p × q = N.
   - **Cadeado 2:** calcule φ = (p − 1) × (q − 1).
   - **Cadeado 3:** encontre d tal que e × d, dividido por φ, deixe resto 1.
   - **Cadeado 4:** calcule M = C elevado a d, mod N, para abrir a mensagem.
2. Use a **Calculadora do Escriba** para as contas com números grandes.
3. Se o tempo acabar antes de você abrir todos os cadeados, a catapulta atinge a muralha.

### Fases

| Fase | Ataque (César) | Defesa (RSA) |
|------|----------------|--------------|
| 1. Portão Norte | deslocamento 3 | p = 3, q = 11 |
| 2. Ponte do Rio | deslocamento 5 | p = 5, q = 7 |
| 3. Fortaleza do Escriba | deslocamento 7 | p = 7, q = 11 |

Em cada fase, a ordem é: ataque, defesa, ataque. Ao vencer a fase 3, você recupera as chaves e vence o jogo.

## Aprendizado

O jogo ensina criptografia de forma progressiva:

- **Cifra de César:** substituição de letras por deslocamento no alfabeto. O tutorial mostra um exemplo com deslocamento 5.
- **RSA:** chave pública (N e e) para trancar e chave privada (d) para abrir. O tutorial mostra um exemplo com p = 2 e q = 5, passo a passo.

Os números do RSA são pequenos para fins didáticos. Eles **não são seguros** para uso real. Na prática, o RSA usa números com centenas de dígitos.

## Controles

| Ação | Teclado | Toque |
|------|---------|-------|
| Digitar letra | A–Z | Teclado na tela |
| Apagar | Backspace | ⌫ |
| Confirmar | Enter | ↵ |
| Avançar falas | Espaço ou clique na caixa de fala | Toque na caixa de fala |
| Abrir dica | botão 💡 Dica | botão 💡 Dica |

## Estrutura do projeto

```bash
jogo-criptografia/
└── vila-cifrada/
    ├── index.html      # estrutura das telas (início, jogo e fim)
    ├── estilo.css      # visual, painéis e responsividade
    ├── jogo.js         # lógica do jogo, fases, cifras e tutoriais
    ├── CREDITOS.txt    # créditos das artes usadas
    └── img/            # imagens antigas (opcional nesta versão)
```

## Como executar

### Pré-requisitos

- [Git](https://git-scm.com/)
- [VS Code](https://code.visualstudio.com/)
- Um navegador moderno (Chrome, Edge, Firefox)

Não há instalação de dependências. O jogo é feito só com HTML, CSS e JavaScript.

### Passo 1: clonar o repositório

No terminal do VS Code (**Terminal → Novo Terminal**) ou em qualquer terminal:

```bash
git clone https://github.com/soaresm2409-hash/jogo-criptografia.git
cd jogo-criptografia
```

### Passo 2: abrir no VS Code

```bash
code .
```

### Passo 3: jogar

Opção A: abra `vila-cifrada/index.html` com um duplo clique no arquivo ou arrastando-o para o navegador.

Opção B: use um servidor local. No terminal do VS Code:

```bash
cd vila-cifrada
python -m http.server 8000
```

Depois acesse `http://localhost:8000` no navegador.

Opção C: instale a extensão **Live Server** no VS Code, clique com o botão direito em `index.html` e escolha **Open with Live Server**.

## Tecnologias

- HTML5 (canvas e elementos de tela)
- CSS3 (variáveis, grid e responsividade)
- JavaScript puro (sem frameworks)
- `BigInt` para a potência modular do RSA

## Créditos

Consulte o arquivo [CREDITOS.txt](vila-cifrada/CREDITOS.txt) para os créditos das artes usadas nas versões anteriores do jogo.

## Licença

Defina a licença do projeto antes de publicar (por exemplo, MIT). Enquanto isso, o código é de uso da autora.

## Autoras

Anne Gracie, Emanuelly Soares e Nicole Simões 

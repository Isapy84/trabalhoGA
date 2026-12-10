# Guia Completo de Apresentação — Geometria Analítica & Cálculo Vetorial

Este documento é o roteiro passo a passo para apresentar o projeto para a professora: **o que falar**, **onde clicar**, **quais valores colocar** e **como responder a possíveis perguntas**.

---

## 1. Visão Geral do Projeto (Abertura — 30 segundos)

### O que falar:
> *"Nosso projeto mostra na prática como os conceitos de Geometria Analítica e Cálculo Vetorial funcionam tanto na visualização matemática quanto na Ciência da Computação. A aplicação foi desenvolvida em React, TypeScript e Tailwind CSS, e possui uma arquitetura compartilhada: criamos um único módulo matemático puro chamado `vectorMath.ts`, e esse mesmo motor alimenta tanto a Calculadora Vetorial (aba 1) quanto a física e a inteligência artificial do jogo estilo Arcade Galaga (aba 2)."*

### Estrutura dos Arquivos (caso a professora pergunte como foi organizado):
- **Motor Matemático Compartilhado (`src/utils/vectorMath.ts`):** Contém todas as funções puras de cálculo vetorial em $\mathbb{R}^2$ e $\mathbb{R}^3$ (`somarVetores`, `subtrairVetores`, `multiplicarPorEscalar`, `norma`, `normalizar`, `produtoEscalar`, `anguloEntreVetores`, `produtoVetorial`, `produtoMisto`).
- **Aba 1 — Calculadora Vetorial (`VectorCalculator.tsx` + `VectorPlot.tsx`):** Interface de entrada de vetores, passo a passo das operações e gráfico interativo 2D/3D com `react-plotly.js`.
- **Aba 2 — Jogo Arcade Galaga (`SpaceVectorGame.tsx` + `sprites.ts`):** Jogo em HTML5 Canvas onde movimento, disparos, mergulho de ataque, curva de perseguição e mira usam as funções de `vectorMath.ts` em tempo real, com **Modo Raio-X Vetorial** e painel de telemetria.

---

## 2. Demonstração da Aba 1: Calculadora Vetorial (`R²` e `R³`)

Siga esta sequência na tela. Ela usa **1 exemplo digitado manualmente** (para provar que os campos são dinâmicos) e os **4 botões de Exemplos rápidos** (para agilizar sem risco de errar conta).

### Passo 1 — Dimensão `R² (2D)` e `Adição (u + v)`
- **Onde clicar:**
  1. No seletor **Espaço Vetorial**, clique em **`R² (2D)`**.
  2. Em **Operação**, clique em **`Adição`**.
- **O que mostrar primeiro:** Aponte que a coordenada `z` desaparece dos campos e que **Prod. Vetorial** e **Prod. Misto** ficam bloqueados com o aviso *"Produto Vetorial e Misto requerem espaço R³"*.
- **Valores para digitar:**
  - Vetor **`u`**: `x = 3`, `y = 0`
  - Vetor **`v`**: `x = 0`, `y = 4`
- **O que falar:**
  > *"Em R², o sistema oculta a coordenada Z e bloqueia o Produto Vetorial e o Produto Misto, pois eles são definidos no espaço tridimensional. Na Adição, somamos componente a componente: `(3, 0) + (0, 4) = (3, 4)`. No gráfico, as linhas tracejadas fecham a regra do paralelogramo, e o card de resultado valida automaticamente a propriedade comutativa (`u + v = v + u`)."*

---

### Passo 2 — Multiplicação por Escalar (`α · u`)
- **Onde clicar:** Em **Operação**, clique em **`Escalar`**.
- **O que mexer:** Arraste o slider de `α` para **`2`** e depois para **`-2`**.
- **O que falar:**
  > *"Na multiplicação por escalar, multiplicamos cada coordenada por α. Quando α é positivo (`α = 2`), o vetor mantém direção e sentido e dobra de módulo (`‖2u‖ = 6`). Quando α fica negativo (`α = -2`), o vetor mantém a mesma direção, mas inverte o sentido, como mostra o aviso 'Sentido invertido' e a seta verde apontando para o lado oposto."*

---

### Passo 3 — Produto Escalar (`u · v`) e Ortogonalidade
- **Onde clicar:**
  1. Em **Operação**, clique em **`Prod. Escalar`**.
  2. Em **Exemplos rápidos**, clique em **`Ortogonais`** (preenche `u = (3, 0)` e `v = (0, 4)`).
- **O que falar:**
  > *"O Produto Escalar multiplica as coordenadas correspondentes e soma: `3·0 + 0·4 = 0`. A partir dele e das normas, calculamos o ângulo `θ` pela fórmula do cosseno. Como `u · v = 0`, o sistema destaca automaticamente que os vetores são ortogonais, formando exatamente `90°`."*
- **Teste rápido ao vivo (opcional):** Mude o `x` do vetor `v` de `0` para `2` (`v = (2, 4)`). Mostre que o badge **Ortogonais** some, o produto escalar vira `6` e o ângulo `θ` muda para `63.43°`.

---

### Passo 4 — Mudar para `R³ (3D)` e Produto Vetorial (`u × v`)
- **Onde clicar:**
  1. No seletor **Espaço Vetorial**, clique em **`R³ (3D)`**.
  2. Em **Exemplos rápidos**, clique em **`Base Canônica`** (`u = (1, 0, 0)`, `v = (0, 1, 0)`, `w = (0, 0, 1)`).
  3. Em **Operação**, clique em **`Prod. Vetorial`**.
- **O que mexer:** Clique e arraste o gráfico 3D com o mouse para rotacionar a câmera.
- **O que falar:**
  > *"Em R³, os botões de Produto Vetorial e Misto são habilitados. Usando a base canônica `i = (1, 0, 0)` e `j = (0, 1, 0)`, o determinante 3×3 resulta no vetor verde `k = (0, 0, 1)` apontando para cima no eixo Z, perpendicular ao plano de `u` e `v` pela regra da mão direita. A superfície azul translúcida representa a área do paralelogramo `‖u × v‖ = 1`, e validamos a propriedade anticomutativa (`u × v = -(v × u)`)."*
- **Teste rápido com números maiores (opcional):** Coloque `u = (2, 0, 0)` e `v = (0, 3, 0)` $\rightarrow$ o resultado passa a ser `(0, 0, 6)` e a área vira `6 u.a.`.

---

### Passo 5 — Produto Misto (`[u, v, w]`) e Coplanaridade
- **Onde clicar:**
  1. Clique novamente em **`Base Canônica`** e selecione **`Prod. Misto`**.
  2. Depois de mostrar o cubo, clique em **`Coplanares`** (`u = (2, 1, 0)`, `v = (1, 3, 0)`, `w = (3, 4, 0)`).
- **O que falar:**
  > *"O Produto Misto calcula `(u × v) · w`, cujo valor absoluto é o volume do paralelepípedo formado pelos três vetores. Na Base Canônica, vemos o cubo unitário de volume `1`. Quando clicamos em Coplanares, os três vetores ficam no mesmo plano (`z = 0`), o volume vai a `0` e o sistema exibe o alerta de 'Coplanares'."*

---

## 3. Demonstração da Aba 2: Jogo "Space Vector / Galaga"

### Passo 1 — Tela Inicial e Controles
- **Onde clicar:** Clique na aba **`Jogo`** no cabeçalho superior.
- **O que mostrar antes de iniciar:**
  - Mostre a moldura de console retrô com o **D-Pad** (esquerda/direita) e os botões **RAIO-X** e **TIRO** funcionais (funcionam no mouse, toque e teclado `← → / A D`, `Espaço`, `V`).
  - Clique em **`[ CLICK TO GO ]`** (ou pressione `Enter` / `Espaço`) para mostrar a transição de *warp* das estrelas e entrar no jogo.

### Passo 2 — Explicando a Matemática por trás do Jogo (enquanto joga)
Deixe o **Modo Raio-X Vetorial** ligado (`ON`) e aponte para as setas desenhadas sobre o Canvas e para os números no painel lateral **Telemetria vectorMath.ts**:

1. **Movimento e Tiros — Adição + Escalar:**
   - *Ação:* Mova a nave para os lados e atire com `Espaço` (ou botão **TIRO**).
   - *O que falar:* *"A posição da nave, dos lasers e das partículas é atualizada a 60 FPS usando `somarVetores(pos, multiplicarPorEscalar(velocidade * dt, direcao))`. No Raio-X, a seta azul é `v_nave` e a seta amarela é `v_tiro`."*

2. **Mergulho de Ataque — Subtração + Normalização:**
   - *Ação:* Espere um alienígena sair da formação para mergulhar.
   - *O que falar:* *"Quando um inimigo inicia o mergulho, calculamos `subtrairVetores(nave, alien)` para achar o vetor até o jogador e aplicamos `normalizar` para obter um versor unitário (seta verde `v (alvo)`). Normalizar garante que a velocidade do mergulho seja constante, independentemente da distância."*

3. **Curva de Perseguição — Produto Vetorial em 2D (componente Z):**
   - *Ação:* Mova a nave para o lado enquanto o alienígena mergulha e aponte para `Prod. Vetorial (u × v)_z` no painel lateral.
   - *O que falar:* *"A seta rosa `u (dir)` é a direção atual do inimigo. Calculamos o produto vetorial entre `u` e `v`: como ambos estão no plano da tela (`z = 0`), o resultado tem apenas componente `Z`. Se `Z > 0`, ele curva para a esquerda `(Esq)`; se `Z < 0`, curva para a direita `(Dir)`, criando uma perseguição suave."*

4. **Mira Travada — Produto Escalar e Ângulo `θ`:**
   - *Ação:* Fique na linha de ataque do alienígena até acender o alerta **`Mira travada!`** no painel e sobre a tela.
   - *O que falar:* *"Usamos o Produto Escalar `u · v` para calcular o ângulo `θ` entre a direção do inimigo e a posição da nave. Quando `θ < 15°` (vetores quase alinhados, `u · v ≈ 1`), o jogo detecta mira travada."*

5. **Encerramento:**
   - Clique em **`Parar`** para voltar à tela inicial (ou mostre **`Reiniciar`**).

---

## 4. Tabela Resumo de Valores para Consulta Rápida

| Demonstração | Espaço | Operação | Valores / Preset | O que aparece na tela |
| :--- | :--- | :--- | :--- | :--- |
| Soma 2D | `R²` | `Adição` | `u=(3, 0)`, `v=(0, 4)` | `u + v = (3, 4)`, paralelogramo, Comutativa OK |
| Escalar | `R²` | `Escalar` | `u=(3, 0)`, slider `α = -2` | `-2·u = (-6, 0)`, aviso **Sentido invertido** |
| Ortogonais | `R²` | `Prod. Escalar` | Preset **`Ortogonais`** | `u · v = 0`, `θ = 90°`, badge **Ortogonais** |
| Prod. Vetorial | `R³` | `Prod. Vetorial` | Preset **`Base Canônica`** | `u × v = (0, 0, 1)`, Área `= 1`, Anticomutativa OK |
| Cubo Unitário | `R³` | `Prod. Misto` | Preset **`Base Canônica`** | `[u, v, w] = 1`, Volume `= 1`, cubo 3D |
| Coplanares | `R³` | `Prod. Misto` | Preset **`Coplanares`** | `[u, v, w] = 0`, Volume `= 0`, badge **Coplanares** |

---

## 5. Perguntas que a Professora Pode Fazer (e Respostas Prontas)

1. **"Como vocês garantem que a matemática da calculadora e do jogo são iguais?"**
   - *Resposta:* "Todo o cálculo está isolado em um único módulo TypeScript (`src/utils/vectorMath.ts`). Tanto a Calculadora quanto o loop de 60 FPS do jogo importam exatamente as mesmas funções."

2. **"Por que usar Produto Vetorial em um jogo 2D se ele é uma operação de R³?"**
   - *Resposta:* "Consideramos o plano da tela `(x, y)` com coordenada `z = 0`. Pela regra da mão direita, `u × v` gera um vetor paralelo ao eixo Z `(0, 0, z)`. O sinal desse componente `z` indica se o alvo está à esquerda ou à direita da trajetória atual do inimigo, permitindo controlar a curva de perseguição."

3. **"Para que serve a normalização na computação gráfica e em jogos?"**
   - *Resposta:* "A normalização divide o vetor pela sua norma (`u / ‖u‖`), gerando um vetor unitário de comprimento `1`. Isso separa **direção** de **velocidade**: multiplicando esse versor por uma velocidade escalar fixa, garantimos que o objeto se mova sempre na velocidade certa, não importa quão longe esteja do alvo."

4. **"Por que o Produto Misto dá zero quando os vetores são coplanares?"**
   - *Resposta:* "Porque `u × v` gera um vetor perpendicular ao plano de `u` e `v`. Se `w` também está nesse mesmo plano, `w` é perpendicular a `u × v`. Como o produto escalar entre vetores perpendiculares é zero, `(u × v) · w = 0`, logo o paralelepípedo não tem altura e seu volume é zero."


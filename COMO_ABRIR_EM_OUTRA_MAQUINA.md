# Como abrir este projeto em outra máquina (Passo a Passo para Iniciantes)

Este guia foi feito para qualquer pessoa conseguir abrir e rodar o projeto em outro computador, **mesmo sem nunca ter usado GitHub ou programação**.

---

## Opção 1 — Jeito mais fácil (Abrir direto pelo link da internet)

Se você ativar o **GitHub Pages** no repositório (veja como no final deste guia), ninguém precisa instalar nada:
- Basta abrir o link `https://SEU-USUARIO.github.io/vetores_GA/` no navegador (Chrome, Edge, Safari ou celular).

---

## Opção 2 — Rodar no computador de outra pessoa (Passo a Passo)

### 1. Instalar o Node.js (só precisa fazer 1 vez no computador)
1. Acesse **[nodejs.org](https://nodejs.org/)**.
2. Clique no botão grande verde escrito **LTS** para baixar.
3. Abra o arquivo baixado e clique em **Next / Avançar** até terminar a instalação.

---

### 2. Baixar o projeto do GitHub
Você pode fazer de **dois jeitos** (escolha o que achar mais fácil):

#### Jeito A — Sem usar comandos (Baixar ZIP):
1. Abra o link do repositório no GitHub no navegador.
2. Clique no botão verde **`<> Code`**.
3. Clique em **`Download ZIP`**.
4. Vá na pasta **Downloads**, clique com o botão direito no arquivo `.zip` e escolha **Extrair Tudo...**.

#### Jeito B — Usando comando (se o Git estiver instalado):
1. Abra a pasta onde quer salvar o projeto.
2. Clique na barra de endereço da pasta, digite `cmd` e aperte **Enter**.
3. Cole o comando abaixo e aperte **Enter**:
   ```bash
   git clone https://github.com/SEU-USUARIO/vetores_GA.git
   ```

---

### 3. Abrir a pasta e rodar o projeto
1. Entre na pasta extraída/baixada do projeto (`vetores_GA`).
2. Clique na **barra de endereço** lá em cima da janela da pasta (onde aparece o caminho), digite **`cmd`** (ou **`powershell`**) e aperte **Enter**.
   *(Isso vai abrir uma tela preta/azul de terminal já dentro da pasta certa).*
3. Digite o comando abaixo para instalar as bibliotecas do projeto e aperte **Enter** *(espere terminar, pode levar 20 a 40 segundos)*:
   ```bash
   npm install
   ```
4. Depois que terminar, digite o comando abaixo para ligar o site e aperte **Enter**:
   ```bash
   npm run dev
   ```
5. Vai aparecer um link parecido com:
   ```text
   ➜  Local:   http://localhost:5173/
   ```
6. **Segure a tecla `Ctrl` e clique nesse link** (ou copie `http://localhost:5173/` e cole no navegador).
   Pronto! O site vai abrir funcionando perfeitamente.

> **Importante:** Enquanto estiver usando o site, **não feche** a janela preta/azul do terminal. Quando terminar de apresentar, pode fechar a janela normalmente.

---

## Resumo de problemas comuns (e como resolver)

- **Erro `'npm' não é reconhecido`:** O Node.js não foi instalado ou o terminal foi aberto antes de instalar. Instale o Node.js, feche a janela do terminal e abra de novo.
- **Erro `package.json not found`:** Você está fora da pasta `vetores_GA`. Dê `cd vetores_GA` no terminal ou abra o terminal direto dentro da pasta onde está o arquivo `package.json`.
- **Porta 5173 ocupada:** O próprio Vite escolhe outra porta (ex.: `5174` ou `5175`). Sempre olhe qual número apareceu após `Local: http://localhost:...`.

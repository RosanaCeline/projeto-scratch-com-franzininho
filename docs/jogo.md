# O jogo (ScrEM v7)

A versão atual fica em `scratch/ScrEM-v7`. É um site estático feito com **React 19** e **Vite 6**, sem servidor nem banco de dados. O progresso fica guardado no próprio navegador.

## Comandos

```bash
cd scratch/ScrEM-v7
npm install        # instala as dependências
npm run dev        # servidor de desenvolvimento em http://localhost:5173
npm run build      # gera o site final em dist/
npm run preview    # testa o site gerado em dist/
```

No `npm run build`, o `vite.config.js` copia `index.html` para `404.html`. Assim, hospedagens estáticas mostram a tela 404 do próprio jogo quando alguém abre um endereço que não existe.

## Publicação

O site está publicado na Vercel: https://projeto-scratch-com-franzininho.vercel.app/
A pasta do projeto é `scratch/ScrEM-v7`, o comando de build é `npm run build` e a pasta de saída é `dist`.

## Organização do código

```
src/
├── App.jsx            controla qual tela aparece
├── main.jsx           ponto de entrada
├── components/        telas e peças visuais
├── data/              conteúdo editável: assuntos, mapas e configurações
├── game/              regras do jogo (funções puras, sem React)
├── hooks/             estado e navegação
├── services/          som e armazenamento
├── styles/            CSS de cada tela
└── assets/audio/      música de fundo
```

### Telas (`components/`)

| Arquivo | Tela |
|---|---|
| `HomeScreen.jsx` | Inicial, com um tabuleiro de demonstração (`TabuleiroDemo.jsx`) |
| `HowToPlayScreen.jsx` | Como jogar |
| `SubjectsScreen.jsx` | Escolha do assunto (carrossel) |
| `MapsScreen.jsx` | Escolha do mapa (carrossel) |
| `GameScreen.jsx` | Tabuleiro, sequência de comandos e janelas de acerto, erro e saída |
| `FinishScreen.jsx` | Mapa concluído, com as estrelas de cada missão |
| `NotFoundScreen.jsx` | Página 404 |

Componentes de apoio:
- `Carrossel.jsx`: o carrossel dos assuntos e dos mapas.
- `Dialogo.jsx`: janelas modais acessíveis, com o `<dialog>` nativo.
- `Estrelas.jsx`: as estrelas animadas.
- `PixelRobot.jsx`: o robô em pixel art, de frente, de costas e de lado.

### Regras (`game/`)

- `constants.js`: direções, teclas e tipos de terreno.
- `layout.js`: monta o tabuleiro de cada partida e sorteia posições, respostas e terrenos nos mapas não fixos.
- `movement.js`: simula a sequência de comandos passo a passo e gera eventos (`agua`, `choque`, `perdeu`, `bloqueio`, atalhos…), que a tela usa nas animações.
- `pathfinding.js`: calcula o menor caminho até a resposta, usado nas estrelas.
- `mapUtils.js`: progresso e estrelas de cada mapa.

### Estado e navegação (`hooks/`)

- `useGame.js`: a partida (comandos, execução, acertos, erros, dica, fim do mapa).
- `useProgress.js`: progresso salvo.
- `useNavigation.js`: a troca entre telas.
- `useNavigationArduino.js`: move o foco entre botões com as setas, o que permite usar os menus só com a placa.
- `useSelecaoCarrossel.js`: teclado nos carrosséis.

### Serviços (`services/`)

- `sound.js`: música de fundo e efeitos sonoros. Começa no mudo.
- `storage.js`: salva o progresso e a opção de som no `localStorage`, na chave `screm-v6`.

## Regras do jogo

### Configurações gerais (`data/config.js`)

| Chave | Valor | Significado |
|---|---|---|
| `tamanhoGrade` | 5 | Tabuleiro 5×5 |
| `maxComandos` | 20 | Máximo de comandos numa sequência |
| `intervaloPassoMs` | 520 | Tempo de cada passo na execução (ms) |
| `dicaAposErros` | 3 | Erros seguidos até aparecer o botão de dica |
| `custoChoque` | 3 | Passos extras na casa amarela |
| `margemEstrelas` | 2 | Folga para 2 estrelas (ver abaixo) |
| `escalaJogo` | 0.9 | Escala visual da tela do jogo |

### Terrenos

| Letra | Cor | Regra |
|---|---|---|
| `v` | Vermelho | Perde o passo: fica parado |
| `a` | Azul | Água: escorrega uma casa a mais |
| `y` | Amarelo | Choque: custa `custoChoque` passos extras |
| `g` | Verde | Atalho: leva ao outro verde (sempre em pares) |

### Estrelas

Cada missão compara o custo do caminho usado com o menor caminho possível (`otimo`):

- **3 estrelas:** custo ≤ ótimo.
- **2 estrelas:** custo ≤ ótimo + `margemEstrelas`.
- **1 estrela:** acertou, mas com um caminho mais longo.

Se a missão for jogada de novo, fica guardada a maior nota. Um mapa vale até 3 × (número de missões) estrelas.

### Teclas

| Tecla | No jogo | Nos menus |
|---|---|---|
| Setas / WASD | Adiciona um movimento | Move o foco |
| Enter / Espaço | Executa | Confirma |
| Backspace | Apaga o último comando | Volta |
| Delete | Limpa todos os comandos | — |
| H | Mostra a dica | — |
| Esc | Abre a janela de sair | Volta / fecha janela |

## Como criar um mapa novo

Os mapas ficam em `src/data/maps.js`. Exemplo:

```js
{
  id: 'tab23',                 // identificador único
  assunto: 'mult',             // id de um assunto em data/subjects.js
  nome: 'Tabuada do 2 e do 3',
  tema: 'Multiplicar por 2 e por 3',
  nivel: 1,                    // 1 fácil, 2 médio, 3 difícil
  limite: 16,                  // limite de passos mostrado no cartão do mapa
  concluir: 5,                 // acertos necessários para concluir
  inicio: 20,                  // casa inicial do robô (0 a 24, linha por linha)
  celulas: [                   // os 25 rótulos do tabuleiro ('' = vazia)
    '25', '11', '31', '4', '27',
    '3', '12', '', '18', '32',
    '6', '22', '', '14', '37',
    '15', '23', '2', '21', '8',
    '', '30', '36', '17', '24'
  ],
  obstaculos: [7, 12],         // casas bloqueadas
  missoes: [
    { texto: 'Leve o personagem até o resultado de 2 × 3.', alvos: ['6'], dica: 'some o 2 três vezes.' }
    // ...
  ],
  fixo: true,                  // false = sorteia posições a cada partida
  terreno: { g: 2, y: 1 }      // quantas casas de cada terreno sortear
}
```

Para um assunto novo, acrescente um item em `src/data/subjects.js` (`id`, `nome`, `cor`, `icone`, `mapasDescricao`, `area`).

## Testar antes de publicar

- Jogue pelo menos uma missão de cada mapa alterado, no `npm run dev` e também no `npm run preview`. O modo de desenvolvimento usa o StrictMode do React, que monta os componentes duas vezes e revela erros que o site final esconde.
- Confira a navegação só pelo teclado: Tab, setas, Enter, Backspace e Esc.
- Teste com a placa: [placa-franzininho.md](placa-franzininho.md).

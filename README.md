# ScrEM: jogo de missões com a Franzininho WiFi

ScrEM é um jogo educativo de matemática. O aluno recebe uma missão (por exemplo, "leve o robô até o resultado de 3 × 4"), descobre qual casa do tabuleiro é a resposta, **planeja** a sequência de movimentos e só depois manda **executar**. Assim, além do conteúdo da disciplina, o jogo exercita o pensamento computacional: decompor o problema, reconhecer padrões e montar um algoritmo antes de rodá-lo.

O jogo pode ser controlado pelo teclado ou por uma **placa Franzininho WiFi LAB01**, que funciona como um controle físico: os botões da placa movem o robô, e o display, o LED e o buzzer da placa mostram cada ação.

**Jogue agora:** https://projeto-scratch-com-franzininho.vercel.app/

![Uma partida completa do mapa "Somar e subtrair até 20", com 3 estrelas em cada missão](docs/img/partida.gif)

*Partida completa do mapa "Somar e subtrair até 20". O robô usa a casa amarela, a azul e o atalho verde, faz o menor caminho nas duas missões e conclui o mapa com 6 de 6 estrelas.*

## Como se joga

1. Escolha um assunto (multiplicação, frações, funções, geometria e outros) e um mapa.
2. Leia a missão e encontre no tabuleiro 5×5 a casa com a resposta.
3. Monte a sequência de setas que leva o robô até lá.
4. Aperte **Executar** e veja o robô andar passo a passo.
5. Acertou? Você ganha de 1 a 3 estrelas, conforme o tamanho do caminho. Errou? Ajuste a sequência e tente de novo.

O tabuleiro tem obstáculos e casas coloridas que mudam o caminho:

| Casa | O que acontece |
|---|---|
| 🟥 Vermelha | O robô perde o passo e fica parado. |
| 🟦 Azul (água) | O robô escorrega uma casa a mais. |
| 🟨 Amarela (choque) | Custa passos extras. |
| 🟩 Verde (atalho) | Leva o robô até a outra casa verde. |

Depois de 3 erros seguidos aparece um botão de dica. Ao acertar as missões necessárias, o mapa é concluído e o jogo mostra as estrelas de cada missão.

## O que tem no jogo

- **7 assuntos e 13 mapas** de matemática, em três níveis (fácil, médio e difícil). Parte dos mapas sorteia as posições a cada partida.
- **Estrelas por missão** e progresso salvo no navegador.
- **Música e efeitos sonoros** (começam desligados).
- **Acessibilidade:** dá para jogar só com o teclado, o foco é bem visível, as janelas funcionam com leitores de tela e as animações ficam reduzidas para quem pede menos movimento no sistema.
- **Controle pela placa Franzininho**, sem instalar nada no computador.

## Controles

| Ação | Teclado | Placa Franzininho |
|---|---|---|
| Mover | Setas ou W A S D | BT1 a BT4 (setas) |
| Executar / confirmar | Enter ou Espaço | BT6 |
| Apagar o último comando / voltar | Backspace | BT5 (toque rápido) |
| Limpar todos os comandos | Delete | BT5 segurado por 1,5 s |
| Dica | H | BT5 segurado + BT6 |
| Sair do mapa | Esc | BT5 segurado + BT1 |

## Rodar o jogo no computador

É preciso ter o [Node.js](https://nodejs.org/) instalado.

```bash
cd scratch/ScrEM-v7
npm install
npm run dev
```

O jogo abre em http://localhost:5173.

## Usar a placa como controle

A placa vira um teclado USB: cada botão manda uma tecla que o jogo já entende. Então não há programa extra no computador nem mudança no site. Basta gravar o código `map_tecla_placa/map_tecla_placa.ino` pela Arduino IDE, ligar a placa no USB e abrir o jogo.

O passo a passo de instalação, os pinos e as bibliotecas estão em [docs/placa-franzininho.md](docs/placa-franzininho.md).

## Estrutura do repositório

```
├── README.md
├── docs/                     documentação técnica
├── map_tecla_placa/          código da placa Franzininho (Arduino)
└── scratch/
    ├── ScrEM-v1 … ScrEM-v6/  versões anteriores (Scratch e HTML)
    └── ScrEM-v7/             versão atual (React + Vite)
```

## Documentação

- [docs/jogo.md](docs/jogo.md): como o código do jogo está organizado, as regras em detalhe e como criar um mapa novo.
- [docs/placa-franzininho.md](docs/placa-franzininho.md): a placa, a instalação na Arduino IDE, os pinos, o funcionamento do código e os testes.
- [docs/historico.md](docs/historico.md): a evolução do projeto, do Scratch até o React, e como a equipe trabalhava com os arquivos `.sb3`.

## Equipe

Projeto da faculdade desenvolvido por Laís Coutinho, Rosana Celine e Thalyta Lima.

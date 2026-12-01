# Histórico do projeto

O ScrEM começou como um jogo em Scratch e foi evoluindo até virar um site em React, controlado pela placa Franzininho.

| Versão | Pasta | Formato | Principais mudanças |
|---|---|---|---|
| v1 | `scratch/ScrEM-v1` | Scratch (`.sb3`) | Primeira versão: tela inicial, instruções e escolha do assunto |
| v2 | `scratch/ScrEM-v2` | Scratch | Novas telas e movimentação no tabuleiro |
| v3 | `scratch/ScrEM-v3` | Scratch | Correções no modo professor e temas das missões |
| v4 | `scratch/ScrEM-v4` | Scratch + HTML | Versão exportada para rodar no navegador |
| v5 | `scratch/ScrEM-v5` | Scratch | Ajustes de jogo |
| v6 | `scratch/ScrEM-v6` | HTML (canvas) | Jogo reescrito em HTML e JavaScript |
| v7 | `scratch/ScrEM-v7` | React + Vite | Versão atual: telas em componentes, responsiva, com som, estrelas, acessibilidade e suporte à placa |

Em paralelo, o código da placa (`map_tecla_placa/`) passou por três etapas:
1. Mapear os botões para teclas.
2. Trocar o BT5 para Backspace.
3. Acrescentar o display OLED, o LED RGB e o buzzer.

## Como a equipe trabalhava com os arquivos Scratch (v1 a v5)

O Git guarda o histórico de um `.sb3`, mas não mostra o que mudou dentro dele nem junta as edições de duas pessoas. Por isso, a regra era **uma pessoa editando o `.sb3` por vez**:

1. `git pull` e um aviso no grupo antes de começar.
2. No Scratch: Arquivo > Carregar do seu computador.
3. Editar, salvar (Arquivo > Salvar no seu computador) e copiar o arquivo por cima do antigo, com o mesmo nome.
4. `git add`, `git commit` e `git push`, e avisar no grupo que terminou.

Para dividir o trabalho, cada pessoa fazia a sua parte num `.sb3` de teste e exportava sprites (`.sprite3`) e cenários. A integradora importava tudo no arquivo principal.

Essa limitação foi um dos motivos da mudança para HTML e depois React: em código de texto, o Git mostra as diferenças e junta o trabalho de várias pessoas.

## Configurações originais (Scratch)

- Acertos para concluir o desafio: 5
- Limite de comandos na sequência: 20
- Cerca de 0,5 s por comando na execução
- Variáveis: coluna, linha, fase (planejar ou executar), missão atual, acertos, tentativas
- Listas: sequência de comandos, textos das missões, alvos, obstáculos

Esses valores continuam na v7, em `src/data/config.js`.

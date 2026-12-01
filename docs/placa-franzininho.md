# Placa Franzininho WiFi LAB01

A placa funciona como um **controle físico** do jogo. Para o computador ela é um teclado USB (HID): cada botão manda uma tecla que o jogo já entende. Não é preciso instalar programa ou driver, nem mudar o site. Além disso, cada ação aparece no display OLED, no LED RGB e no buzzer da placa.

Código: [`map_tecla_placa/map_tecla_placa.ino`](../map_tecla_placa/map_tecla_placa.ino)

## A placa

A Franzininho WiFi LAB01 é uma placa de estudos baseada no **ESP32-S2**, que tem USB nativo e por isso consegue se apresentar ao computador como teclado.

**Entrada e interação**
- 6 chaves tácteis
- Sensor de temperatura e umidade DHT11
- Sensor de luz ambiente (LDR)

**Saídas visuais e sonoras**
- LED RGB
- Buzzer passivo
- Conector para display OLED 0,96" SSD1306 (128×64)
- Conector para display IPS 240×240 ST7789

**Expansão e comunicação**
- 5 portas I2C, 2 interfaces UART e JTAG
- 6 conectores para garras jacaré (toque e entrada digital)
- Acesso a todos os I/Os da Franzininho WiFi
- Jumpers para ligar ou desligar os recursos da placa

### Pinos usados no projeto

| Recurso | Pino |
|---|---|
| BT1 (cima) | IO7 |
| BT2 (esquerda) | IO6 |
| BT3 (direita) | IO5 |
| BT4 (baixo) | IO4 |
| BT5 (apagar) | IO3 |
| BT6 (enter) | IO2 |
| LED RGB | R = IO14, G = IO13, B = IO12 |
| Buzzer | IO17 |
| Display OLED (I2C, endereço 0x3C) | SDA = IO8, SCL = IO9 |

Os botões usam o pull-up interno: o pino fica em LOW quando o botão está apertado.

## Ambientes de programação da placa

| Ambiente | Nível | Exemplos |
|---|---|---|
| Arduino | Iniciante / intermediário | [GitHub](https://github.com/Franzininho/Franzininho-WiFI-LAB01-Arduino) |
| CircuitPython | Iniciante / intermediário | GitHub |
| MicroPython | Iniciante / intermediário | GitHub |
| ESP-IDF | Avançado | [GitHub](https://github.com/Franzininho/Franzininho-WiFi-LAB01-ESP-IDF) |
| Zephyr RTOS | Avançado | Documentação oficial |
| NuttX RTOS | Avançado | Documentação oficial |
| BIPES | Iniciante | [bipes.net.br](https://bipes.net.br) |

O projeto usa **Arduino**, porque o pacote ESP32 já traz a biblioteca `USBHIDKeyboard`, que transforma a placa em teclado.

## Instalação na Arduino IDE

### 1. Instalar a Arduino IDE

O projeto foi testado com a **Arduino IDE 1.8.15**.

```bash
wget https://downloads.arduino.cc/arduino-1.8.15-linux64.tar.xz
```

No Windows: https://www.npackd.org/p/ArduinoSA.arduino/1.8.15

> Se a compilação der um erro estranho que não seja de biblioteca, teste a Arduino IDE 2. O pacote esp32 3.x é bem mais novo que a IDE 1.8.15.

### 2. Instalar o pacote da placa

1. Em **Arquivo > Preferências**, cole em "URLs adicionais para Gerenciadores de Placas":
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
2. Em **Ferramentas > Placa > Gerenciador de Placas**, procure por **esp32** (autor Espressif Systems) e instale a versão **3.3.12**.

### 3. Instalar as bibliotecas

Em **Sketch > Incluir Biblioteca > Gerenciar Bibliotecas**, instale:

| Biblioteca | Para quê |
|---|---|
| **Adafruit SSD1306** | Controlar o display OLED |
| **Adafruit GFX Library** | Desenhar formas e textos no display |
| **Adafruit BusIO** | Exigida pela Adafruit GFX |

Se a IDE perguntar se quer instalar as dependências, clique em "Install all".

`USB.h` e `USBHIDKeyboard.h` vêm junto com o pacote esp32 e não precisam ser instaladas. `Wire.h` (I2C) também já vem.

### 4. Configurar a placa e a porta

- **Ferramentas > Placa > ESP32 Arduino > Franzininho WiFi**
- **Ferramentas > Porta:** a porta USB da placa (no Linux, algo como `/dev/ttyACM0`)
- As outras opções podem ficar no padrão: Flash 4 MB, partição padrão, PSRAM desligada.

### 5. Gravar o código

1. Abra `map_tecla_placa/map_tecla_placa.ino`.
2. Clique em **Verificar** (✓) e depois em **Carregar** (→).
3. Se a gravação não começar, segure o botão BOOT, aperte e solte o RESET e depois solte o BOOT. Isso coloca a placa em modo de gravação.
4. Depois de gravar, aperte RESET ou tire e recoloque o cabo.

Ao ligar, a placa toca uma musiquinha, o LED pisca em ciano e o display mostra o robô com "Pronto!". A partir daí a IDE pode ser fechada: o código fica salvo na placa.

## Botões

| Botão | Tecla enviada | Função no jogo |
|---|---|---|
| BT1 | Seta para cima | Mover para cima |
| BT2 | Seta para a esquerda | Mover para a esquerda |
| BT3 | Seta para a direita | Mover para a direita |
| BT4 | Seta para baixo | Mover para baixo |
| BT6 | Enter | Executar / confirmar |
| BT5, toque rápido | Backspace | Apagar o último comando / voltar |
| BT5 segurado por 1,5 s | Delete | Limpar todos os comandos |
| BT5 segurado + BT6 | H | Dica |
| BT5 segurado + BT1 | Esc | Sair / fechar janela |

O BT5 só manda Backspace **quando é solto**, e só se não foi usado numa combinação. Assim, segurar o BT5 para fazer um combo não apaga nada sem querer.

## Retorno na placa

| Ação | LED | Som | Display |
|---|---|---|---|
| Setas | Azul | Uma nota diferente por direção | O robô vira e dá um passo; a seta "empurra" |
| Executar | Verde | 2 notas subindo | O robô pula; o "play" pulsa |
| Apagar | Vermelho | Nota grave | Tecla de apagar com X |
| Dica | Amarelo | "Plim-plim-plim" | "?" piscando |
| Sair | Roxo | 3 notas descendo | "ESC" |
| Limpar | Laranja | Escadinha descendo | 4 blocos somem um a um |
| Ao ligar | Ciano | Jingle de 4 notas | "Pronto!" com estrelinhas |

Depois de 4 s sem apertar nada, o display volta para "Pronto!". O robô do display é o mesmo desenho do `PixelRobot.jsx` do site.

## Como o código funciona

O código tem um laço principal que nunca usa `delay()`: tudo é controlado com `millis()`, então a leitura dos botões nunca trava.

```
loop()
├── lerBotoes()      debounce de 25 ms, combinações e o "segurar 1,5 s"
├── atualizarTecla() solta a tecla no computador 30 ms depois de apertar
├── atualizarSom()   toca a próxima nota da melodia, se for a hora
├── atualizarLed()   apaga o LED 150 ms depois de acender
└── desenharTela()   redesenha o display (a cada 50 ms animando, 200 ms parado)
```

Toda ação passa pela função `fazer(acao)`, que manda a tecla, acende o LED, toca o som e começa a animação. Os dados de cada ação (tecla, nome, cor e som) ficam juntos na tabela `ACOES`.

### Mudar um som

Cada som é uma lista de notas `{frequência em Hz, duração em ms}`; frequência 0 é uma pausa:

```cpp
const Nota SOM_INICIO[] = { {523, 90}, {659, 90}, {784, 90}, {0, 40}, {1047, 220} };
```

O buzzer é passivo, então toca qualquer nota, mas só uma de cada vez (som de videogame antigo). Algumas notas: Dó 523, Ré 587, Mi 659, Fá 698, Sol 784, Lá 880, Si 988, Dó agudo 1047.

### Mudar uma cor

Na tabela `ACOES`, os três números depois do nome são o vermelho, o verde e o azul (0 a 255).

## Testar

1. Grave o código e abra o jogo no navegador. Clique uma vez na página para ela receber as teclas.
2. Nos menus, as setas mudam a seleção, BT6 entra e BT5 volta.
3. No jogo, teste cada linha da tabela de botões.
4. Em cada botão, confira se o LED, o som e o display mudam.

| Problema | O que fazer |
|---|---|
| Uma seta faz outra coisa | Os pinos podem estar trocados em relação à sua placa. Ajuste as constantes `PINO_*` no começo do código. |
| O display fica apagado, mas o resto funciona | Confira o jumper do display e o endereço I2C (0x3C). |
| Nada funciona | Tire e recoloque o cabo USB, ou aperte RESET. |
| Erro `Adafruit_I2CDevice.h: No such file` | Falta a biblioteca Adafruit BusIO. |

## Ideia futura: o site falando com a placa

Hoje a comunicação vai em uma direção só: a placa manda teclas para o site. A placa não sabe se o aluno acertou ou quantas estrelas ganhou.

Para mostrar "Parabéns!" e as estrelas no display e tocar uma fanfarra no buzzer, o site precisaria mandar mensagens de volta pela **Web Serial API** do navegador (Chrome e Edge). O fluxo seria este:

1. A placa abre uma porta serial USB, junto com o teclado.
2. No site, o aluno clica em "Conectar placa" e escolhe a porta. O navegador exige esse clique.
3. A cada evento, o site manda uma linha de texto, por exemplo `ACERTO 3`, `ERRO` ou `MAPA_CONCLUIDO 12`.
4. A placa lê a linha e mostra a animação e o som correspondentes.

Isso exige mudar o site e o código da placa, por isso ainda não foi feito.

## Fontes

- Franzininho WiFi LAB01: https://docs.franzininho.com.br/
- Exemplos oficiais em ESP-IDF (pinos da placa): https://github.com/Franzininho/Franzininho-WiFi-LAB01-ESP-IDF
- Exemplos oficiais em Arduino: https://github.com/Franzininho/Franzininho-WiFI-LAB01-Arduino
- Franzininho WiFi: primeiros passos na Arduino IDE (Embarcados)
- Tutorial em vídeo de conexão com a Arduino IDE: https://youtu.be/Ka6nfYmEaXI
- Placa, Arduino e Scratch: https://youtu.be/YqnfX0pfbe4 e https://youtu.be/h8OPv0VpkoE

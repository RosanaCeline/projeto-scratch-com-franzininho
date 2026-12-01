/*
 * ScrEM — controle com a Franzininho WiFi LAB01 (ESP32-S2)
 * A placa vira um teclado USB e manda as teclas que o jogo já entende.
 *
 *   Botão      Toque           Segurando Apagar + botão
 *   Setas      ↑ ↓ ← →         Cima  -> Esc (sair / fechar janela)
 *   Enter      Enter           Enter -> H   (dica)
 *   Apagar     Backspace       Apagar sozinho por 1,5 s -> Delete (limpar)
 *
 * Bibliotecas: Adafruit SSD1306 e Adafruit GFX (Gerenciador de Bibliotecas).
 */

#include <USB.h>
#include <USBHIDKeyboard.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// ---------- Pinos da LAB01 ----------
const uint8_t PINO_CIMA = 7, PINO_ESQUERDA = 6, PINO_DIREITA = 5, PINO_BAIXO = 4;
const uint8_t PINO_APAGAR = 3, PINO_ENTER = 2;
const uint8_t LED_R = 14, LED_G = 13, LED_B = 12;
const uint8_t BUZZER = 17;
const uint8_t OLED_SDA = 8, OLED_SCL = 9;

// ---------- Tempos (ms) ----------
const unsigned long DEBOUNCE_MS = 25;
const unsigned long TECLA_MS = 30;       // tempo que a tecla fica apertada no PC
const unsigned long LIMPAR_MS = 1500;    // segurar Apagar sozinho
const unsigned long LED_MS = 150;
const unsigned long ANIMACAO_MS = 1000;
const unsigned long DESCANSO_MS = 4000;  // volta para a tela "Pronto"

// =====================================================================
// Ações: tecla enviada, nome, cor do LED e som
// =====================================================================

enum Acao { CIMA, BAIXO, ESQUERDA, DIREITA, ENTER, APAGAR, DICA, SAIR, LIMPAR, INICIO };

struct Nota { uint16_t freq, ms; };   // freq 0 = pausa

const Nota SOM_CIMA[]     = {{1047, 40}};
const Nota SOM_BAIXO[]    = {{784, 40}};
const Nota SOM_ESQUERDA[] = {{880, 40}};
const Nota SOM_DIREITA[]  = {{988, 40}};
const Nota SOM_ENTER[]    = {{784, 60}, {1047, 90}};
const Nota SOM_APAGAR[]   = {{392, 60}};
const Nota SOM_DICA[]     = {{1319, 70}, {1568, 70}, {2093, 120}};
const Nota SOM_SAIR[]     = {{784, 80}, {587, 80}, {392, 140}};
const Nota SOM_LIMPAR[]   = {{1568, 40}, {1175, 40}, {880, 40}, {659, 40}, {523, 80}};
const Nota SOM_INICIO[]   = {{523, 90}, {659, 90}, {784, 90}, {0, 40}, {1047, 220}};

#define SOM(m) m, sizeof(m) / sizeof(Nota)

struct InfoAcao {
  uint8_t tecla;
  const char *nome;
  uint8_t r, g, b;
  const Nota *som;
  uint8_t notas;
};

const InfoAcao ACOES[] = {
  {KEY_UP_ARROW,    "Cima",     0, 0, 255,     SOM(SOM_CIMA)},
  {KEY_DOWN_ARROW,  "Baixo",    0, 0, 255,     SOM(SOM_BAIXO)},
  {KEY_LEFT_ARROW,  "Esquerda", 0, 0, 255,     SOM(SOM_ESQUERDA)},
  {KEY_RIGHT_ARROW, "Direita",  0, 0, 255,     SOM(SOM_DIREITA)},
  {KEY_RETURN,      "Executar", 0, 255, 0,     SOM(SOM_ENTER)},
  {KEY_BACKSPACE,   "Apagar",   255, 0, 0,     SOM(SOM_APAGAR)},
  {'h',             "Dica",     255, 180, 0,   SOM(SOM_DICA)},
  {KEY_ESC,         "Sair",     255, 0, 255,   SOM(SOM_SAIR)},
  {KEY_DELETE,      "Limpar",   255, 80, 0,    SOM(SOM_LIMPAR)},
  {0,               "Pronto!",  0, 255, 255,   SOM(SOM_INICIO)},
};

USBHIDKeyboard teclado;
Adafruit_SSD1306 tela(128, 64, &Wire, -1, 400000, 400000);
bool telaOk = false;

// =====================================================================
// Buzzer: toca uma sequência de notas sem travar o loop
// =====================================================================

const Nota *musica = nullptr;
uint8_t musicaTotal = 0, musicaIndice = 0;
unsigned long proximaNotaEm = 0;

void tocar(const Nota *notas, uint8_t total) {
  musica = notas;
  musicaTotal = total;
  musicaIndice = 0;
  proximaNotaEm = millis();
}

void atualizarSom(unsigned long agora) {
  if (!musica || agora < proximaNotaEm) return;

  if (musicaIndice >= musicaTotal) {
    noTone(BUZZER);
    musica = nullptr;
    return;
  }

  const Nota &n = musica[musicaIndice++];
  if (n.freq) tone(BUZZER, n.freq);
  else noTone(BUZZER);
  proximaNotaEm = agora + n.ms;
}

// =====================================================================
// LED RGB
// =====================================================================

unsigned long apagarLedEm = 0;

void corLed(uint8_t r, uint8_t g, uint8_t b) {
  analogWrite(LED_R, r);
  analogWrite(LED_G, g);
  analogWrite(LED_B, b);
}

void atualizarLed(unsigned long agora) {
  if (apagarLedEm && agora >= apagarLedEm) {
    corLed(0, 0, 0);
    apagarLedEm = 0;
  }
}

// =====================================================================
// Display: o robô do jogo + ícone + nome da ação
// =====================================================================

// Mesmo desenho do PixelRobot do site (10 x 11).
// Aceso: contorno, corpo, antena, pernas e olhos. Apagado: a tela do rosto.
const char *ROBO_FRENTE[] = {
  "....rr....", "....oo....", "..oooooo..", ".oyyyyyyo.", ".owwwwwwo.", ".owewwewo.",
  ".ocwoowco.", "..oooooo..", "..oyyyyo..", "..oyssyo..", "..og..go.."};
const char *ROBO_COSTAS[] = {
  "....rr....", "....oo....", "..oooooo..", ".oyyyyyyo.", ".oyssssyo.", ".oyyyyyyo.",
  ".oyssssyo.", "..oooooo..", "..oyyyyo..", "..oyssyo..", "..og..go.."};
const char *ROBO_LADO[] = {
  "...rr.....", "...oo.....", "..oooooo..", ".oyyyyyyo.", ".oyywwwwo.", ".oyywewwo.",
  ".oyyyyyyo.", "..oooooo..", "..oyyyyo..", "..oyssyo..", "..og..go.."};

const uint8_t PIXEL = 4;   // cada "pixel" do robô vira 4x4 no display

void desenharRobo(int x, int y, Acao direcao, bool olhosAbertos) {
  const char **sprite = direcao == CIMA ? ROBO_COSTAS
                      : (direcao == ESQUERDA || direcao == DIREITA) ? ROBO_LADO
                      : ROBO_FRENTE;
  bool espelhar = direcao == ESQUERDA;

  for (int linha = 0; linha < 11; linha++) {
    for (int col = 0; col < 10; col++) {
      char c = sprite[linha][espelhar ? 9 - col : col];
      bool aceso = c != '.' && c != 'w' && c != 'c' && (c != 'e' || olhosAbertos);
      if (aceso) tela.fillRect(x + col * PIXEL, y + linha * PIXEL, PIXEL, PIXEL, SSD1306_WHITE);
    }
  }
}

void desenharSeta(int cx, int cy, Acao direcao, int t) {
  int dx = direcao == DIREITA ? t : direcao == ESQUERDA ? -t : 0;
  int dy = direcao == BAIXO ? t : direcao == CIMA ? -t : 0;
  cx += dx;
  cy += dy;

  switch (direcao) {
    case CIMA:     tela.fillTriangle(cx, cy - 14, cx - 14, cy + 8, cx + 14, cy + 8, SSD1306_WHITE); break;
    case BAIXO:    tela.fillTriangle(cx, cy + 14, cx - 14, cy - 8, cx + 14, cy - 8, SSD1306_WHITE); break;
    case ESQUERDA: tela.fillTriangle(cx - 14, cy, cx + 8, cy - 14, cx + 8, cy + 14, SSD1306_WHITE); break;
    default:       tela.fillTriangle(cx + 14, cy, cx - 8, cy - 14, cx - 8, cy + 14, SSD1306_WHITE); break;
  }
}

// Ícone à direita do robô; "t" (0..1000) é o tempo da animação.
void desenharIcone(Acao acao, unsigned long t) {
  const int cx = 92, cy = 22;

  switch (acao) {
    case CIMA: case BAIXO: case ESQUERDA: case DIREITA: {
      int passo = t < 150 ? t / 25 : 0;           // a seta dá um "empurrão"
      desenharSeta(cx, cy, acao, passo);
      break;
    }
    case ENTER: {                                   // "play" pulsando
      int r = 12 + (t / 120) % 2 * 3;
      tela.fillTriangle(cx - r + 4, cy - r, cx - r + 4, cy + r, cx + r + 4, cy, SSD1306_WHITE);
      break;
    }
    case APAGAR:                                    // tecla de apagar com X
      tela.fillTriangle(cx - 22, cy, cx - 10, cy - 12, cx - 10, cy + 12, SSD1306_WHITE);
      tela.fillRect(cx - 10, cy - 12, 30, 25, SSD1306_WHITE);
      tela.drawLine(cx - 2, cy - 6, cx + 10, cy + 6, SSD1306_BLACK);
      tela.drawLine(cx - 2, cy + 6, cx + 10, cy - 6, SSD1306_BLACK);
      break;
    case DICA:                                      // "?" piscando
      if ((t / 150) % 2 == 0) {
        tela.setTextSize(4);
        tela.setCursor(cx - 10, cy - 15);
        tela.print('?');
      }
      break;
    case SAIR:
      tela.drawRoundRect(cx - 22, cy - 12, 44, 25, 5, SSD1306_WHITE);
      tela.setTextSize(2);
      tela.setCursor(cx - 17, cy - 7);
      tela.print("ESC");
      break;
    case LIMPAR:                                    // 4 comandos sumindo um a um
      for (int i = min<int>(4, t / 120); i < 4; i++) {
        tela.fillRect(cx - 26 + i * 14, cy - 5, 10, 10, SSD1306_WHITE);
      }
      break;
    case INICIO:                                    // estrelinhas piscando
      for (int i = 0; i < 3; i++) {
        if ((t / 200 + i) % 2 == 0) {
          int sx = cx - 20 + i * 20, sy = cy - 6 + (i % 2) * 12;
          tela.drawLine(sx - 4, sy, sx + 4, sy, SSD1306_WHITE);
          tela.drawLine(sx, sy - 4, sx, sy + 4, SSD1306_WHITE);
        }
      }
      break;
  }
}

Acao acaoNaTela = INICIO;
unsigned long acaoDesde = 0;
unsigned long ultimoQuadro = 0;

void desenharTela(unsigned long agora) {
  if (!telaOk) return;

  unsigned long t = agora - acaoDesde;
  bool animando = t < ANIMACAO_MS;
  if (agora - ultimoQuadro < (animando ? 50UL : 200UL)) return;
  ultimoQuadro = agora;

  if (t > DESCANSO_MS && acaoNaTela != INICIO) {   // parado: volta ao "Pronto!"
    acaoNaTela = INICIO;
    acaoDesde = agora;
    t = 0;
  }

  bool ehSeta = acaoNaTela <= DIREITA;
  Acao olhar = ehSeta ? acaoNaTela : BAIXO;

  // Robô: dá um passinho na direção da seta e pula ao executar.
  int rx = 6, ry = 2;
  if (ehSeta && t < 150) {
    rx += acaoNaTela == DIREITA ? 3 : acaoNaTela == ESQUERDA ? -3 : 0;
    ry += acaoNaTela == BAIXO ? 2 : acaoNaTela == CIMA ? -2 : 0;
  }
  if (acaoNaTela == ENTER && animando) ry -= (t / 120) % 2 * 2;

  bool piscar = (agora / 150) % 20 == 0;             // pisca a cada ~3 s

  tela.clearDisplay();
  tela.setTextColor(SSD1306_WHITE);
  desenharRobo(rx, ry, olhar, !piscar);
  desenharIcone(acaoNaTela, animando ? t : ANIMACAO_MS);

  const char *nome = ACOES[acaoNaTela].nome;
  tela.setTextSize(2);
  tela.setCursor((128 - strlen(nome) * 12) / 2, 48);
  tela.print(nome);
  tela.display();
}

// =====================================================================
// Envio de teclas + feedback
// =====================================================================

uint8_t teclaApertada = 0;
unsigned long soltarTeclaEm = 0;

void fazer(Acao acao) {
  const InfoAcao &a = ACOES[acao];
  unsigned long agora = millis();

  if (teclaApertada) teclado.release(teclaApertada);
  if (a.tecla) {
    teclado.press(a.tecla);
    teclaApertada = a.tecla;
    soltarTeclaEm = agora + TECLA_MS;
  }

  corLed(a.r, a.g, a.b);
  apagarLedEm = agora + LED_MS;
  tocar(a.som, a.notas);

  acaoNaTela = acao;
  acaoDesde = agora;
  ultimoQuadro = 0;   // redesenha já
}

void atualizarTecla(unsigned long agora) {
  if (teclaApertada && agora >= soltarTeclaEm) {
    teclado.release(teclaApertada);
    teclaApertada = 0;
  }
}

// =====================================================================
// Botões (debounce com millis) e combinações com Apagar
// =====================================================================

struct Botao {
  uint8_t pino;
  Acao acao;
  bool apertado, leitura;
  unsigned long mudouEm;
};

Botao botoes[] = {
  {PINO_CIMA, CIMA}, {PINO_BAIXO, BAIXO}, {PINO_ESQUERDA, ESQUERDA},
  {PINO_DIREITA, DIREITA}, {PINO_ENTER, ENTER}, {PINO_APAGAR, APAGAR},
};
const int TOTAL_BOTOES = sizeof(botoes) / sizeof(Botao);

bool apagarSegurado = false;
bool comboFeito = false;     // usou combinação: ao soltar Apagar não manda Backspace
unsigned long apagarDesde = 0;

void aoApertar(Acao botao, unsigned long agora) {
  if (botao == APAGAR) {
    apagarSegurado = true;
    comboFeito = false;
    apagarDesde = agora;
    return;
  }

  if (apagarSegurado) {
    if (botao == ENTER) fazer(DICA);
    if (botao == CIMA) fazer(SAIR);
    comboFeito = true;
    return;
  }

  fazer(botao);
}

void aoSoltar(Acao botao) {
  if (botao != APAGAR) return;
  if (!comboFeito) fazer(APAGAR);
  apagarSegurado = false;
}

void lerBotoes(unsigned long agora) {
  for (Botao &b : botoes) {
    bool leitura = digitalRead(b.pino) == LOW;

    if (leitura != b.leitura) {
      b.leitura = leitura;
      b.mudouEm = agora;
    }

    if (agora - b.mudouEm >= DEBOUNCE_MS && leitura != b.apertado) {
      b.apertado = leitura;
      if (leitura) aoApertar(b.acao, agora);
      else aoSoltar(b.acao);
    }
  }

  if (apagarSegurado && !comboFeito && agora - apagarDesde >= LIMPAR_MS) {
    fazer(LIMPAR);
    comboFeito = true;
  }
}

// =====================================================================

void setup() {
  for (Botao &b : botoes) pinMode(b.pino, INPUT_PULLUP);

  pinMode(BUZZER, OUTPUT);
  digitalWrite(BUZZER, LOW);   // sem isso o buzzer apita ao ligar
  corLed(0, 0, 0);

  Wire.begin(OLED_SDA, OLED_SCL);
  telaOk = tela.begin(SSD1306_SWITCHCAPVCC, 0x3C, true, false);

  teclado.begin();
  USB.begin();

  fazer(INICIO);
}

void loop() {
  unsigned long agora = millis();

  lerBotoes(agora);
  atualizarTecla(agora);
  atualizarSom(agora);
  atualizarLed(agora);
  desenharTela(agora);
}

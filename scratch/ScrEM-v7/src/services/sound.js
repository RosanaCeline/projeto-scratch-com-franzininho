import temaUrl from '../assets/audio/tema.ogg';

let audioCtx = null;
let musicaFundo = null;

function getContext() {
  if (typeof window === 'undefined') return null;

  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }

  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  return audioCtx;
}

function getMusicaFundo() {
  if (typeof window === 'undefined') return null;

  if (!musicaFundo) {
    musicaFundo = new Audio(temaUrl);
    musicaFundo.loop = true;
    musicaFundo.volume = 0.05;
    musicaFundo.preload = 'auto';
  }

  return musicaFundo;
}

function tocarTom({
  freq = 440,
  freqFim = null,
  duracao = 0.09,
  tipo = 'sine',
  volume = 0.14,
  atraso = 0
}) {
  const ctx = getContext();
  if (!ctx) return;

  const inicio = ctx.currentTime + atraso;
  const fim = inicio + duracao;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, inicio);

  if (freqFim !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqFim), fim);
  }

  gain.gain.setValueAtTime(0.001, inicio);
  gain.gain.linearRampToValueAtTime(volume, inicio + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, fim);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(inicio);
  osc.stop(fim + 0.01);
}

export const somJogo = {
  iniciarMusica(ativo) {
    const audio = getMusicaFundo();
    if (!audio) return;

    if (!ativo) {
      this.pararMusica();
      return;
    }

    // Só chama play() se ainda estiver pausado
    if (audio.paused) {
      audio.play().catch(() => {
        // O navegador ainda aguarda um clique ou tecla do Arduino para liberar
      });
    }
  },

  pararMusica() {
    if (!musicaFundo) return;
    musicaFundo.pause();
  },

  // Opcional: permite ajustar o volume dinamicamente (ex: baixar um pouco durante o modal)
  ajustarVolumeMusica(novoVolume) {
    const audio = getMusicaFundo();
    if (audio) {
      audio.volume = Math.max(0, Math.min(1, novoVolume));
    }
  },

    // Clique ou adição de seta
  comando(ativo) {
    if (!ativo) return;
    tocarTom({ freq: 580, freqFim: 740, duracao: 0.07, tipo: 'triangle', volume: 0.28 });
  },

  // Desfazer / Limpar comando
  apagar(ativo) {
    if (!ativo) return;
    tocarTom({ freq: 420, freqFim: 260, duracao: 0.08, tipo: 'triangle', volume: 0.26 });
  },

  // Passo do robô (mais presente e agudo para furar a música)
  passo(ativo, ev = null) {
    if (!ativo) return;

    if (ev === 'bloqueio' || ev === 'perdeu') {
      tocarTom({ freq: 190, freqFim: 110, duracao: 0.16, tipo: 'sawtooth', volume: 0.32 });
      return;
    }

    if (ev?.includes('atalho')) {
      tocarTom({ freq: 520, freqFim: 1040, duracao: 0.18, tipo: 'sine', volume: 0.34 });
      return;
    }

    if (ev?.includes('agua')) {
      tocarTom({ freq: 380, freqFim: 660, duracao: 0.14, tipo: 'sine', volume: 0.3 });
      return;
    }

    if (ev?.includes('choque')) {
      tocarTom({ freq: 260, freqFim: 150, duracao: 0.16, tipo: 'square', volume: 0.26 });
      return;
    }

    // Passo normal: um "blip" curto e agudo bem audível sobre a trilha
    tocarTom({ freq: 480, freqFim: 600, duracao: 0.075, tipo: 'triangle', volume: 0.32 });
  },

  // Acerto de missão
  acerto(ativo) {
    if (!ativo) return;
    tocarTom({ freq: 523.25, duracao: 0.11, tipo: 'triangle', volume: 0.34, atraso: 0 });
    tocarTom({ freq: 659.25, duracao: 0.11, tipo: 'triangle', volume: 0.34, atraso: 0.09 });
    tocarTom({ freq: 783.99, duracao: 0.2, tipo: 'triangle', volume: 0.36, atraso: 0.18 });
  },

  // Estrelas enchendo na tela de fim: cada uma um "plim" um pouco mais agudo.
  estrelas(ativo, quantidade, intervaloMs, atrasoMs = 0) {
    if (!ativo || quantidade <= 0) return;

    // Escala de dó maior subindo; repete a última nota se passar de 8.
    const notas = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];

    for (let i = 0; i < quantidade; i++) {
      tocarTom({
        freq: notas[Math.min(i, notas.length - 1)],
        duracao: 0.09,
        tipo: 'triangle',
        volume: 0.22,
        atraso: (atrasoMs + i * intervaloMs) / 1000
      });
    }
  },

  // Erro na missão
  erro(ativo) {
    if (!ativo) return;
    tocarTom({ freq: 280, freqFim: 210, duracao: 0.15, tipo: 'sawtooth', volume: 0.3, atraso: 0 });
    tocarTom({ freq: 210, freqFim: 140, duracao: 0.24, tipo: 'sawtooth', volume: 0.3, atraso: 0.13 });
  }
};
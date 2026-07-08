// Web Audio API Sound Effects Synthesizer for William Crazy Eights

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function toggleSound(enabled: boolean) {
  soundEnabled = enabled;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

function getAudioContext(): AudioContext | null {
  if (!soundEnabled) return null;
  if (typeof window === 'undefined') return null;
  
  if (!audioCtx) {
    // Standard AudioContext initialization
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  
  // Resume if suspended (browsers suspend audio until user interaction)
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  return audioCtx;
}

export function playSound(type: 'draw' | 'play' | 'wild' | 'shuffle' | 'win' | 'lose' | 'click') {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    switch (type) {
      case 'click': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);

        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

        osc.start(now);
        osc.stop(now + 0.05);
        break;
      }

      case 'draw': {
        // Soft swish sound
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(350, now + 0.15);

        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }

      case 'play': {
        // High-pitched snap/click
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }

      case 'wild': {
        // Arpeggio / magical chime
        const notes = [300, 450, 600, 900];
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + index * 0.06);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.06, now + index * 0.06 + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.06 + 0.2);

          osc.start(now + index * 0.06);
          osc.stop(now + index * 0.06 + 0.2);
        });
        break;
      }

      case 'shuffle': {
        // 3 consecutive quick paper-like sounds
        for (let i = 0; i < 4; i++) {
          const startTime = now + i * 0.08;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(150 + Math.random() * 50, startTime);
          osc.frequency.exponentialRampToValueAtTime(80, startTime + 0.06);

          gain.gain.setValueAtTime(0.08, startTime);
          gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.06);

          osc.start(startTime);
          osc.stop(startTime + 0.06);
        }
        break;
      }

      case 'win': {
        // Joyful ascending major triad
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + index * 0.1);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.08, now + index * 0.1 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.1 + 0.4);

          osc.start(now + index * 0.1);
          osc.stop(now + index * 0.1 + 0.4);
        });
        break;
      }

      case 'lose': {
        // Melancholy descending sliding notes
        const notes = [392.00, 349.23, 311.13, 246.94]; // G4, F4, Eb4, B3
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + index * 0.15);
          osc.frequency.linearRampToValueAtTime(freq - 30, now + index * 0.15 + 0.12);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.04, now + index * 0.15 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.005, now + index * 0.15 + 0.14);

          osc.start(now + index * 0.15);
          osc.stop(now + index * 0.15 + 0.14);
        });
        break;
      }
    }
  } catch (e) {
    console.error('Failed to play sound:', e);
  }
}

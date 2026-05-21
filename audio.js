// Web Audio API Retro 8-bit Sound Engine
const RetroAudio = {
  ctx: null,
  masterGain: null,
  currentBgm: null,
  bgmInterval: null,
  bgmStep: 0,
  isPlayingBgm: false,
  muted: false,

  // Frequencies for musical notes
  NOTES: {
    'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
    'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
    'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
    'C6': 1046.50, 'D6': 1174.66, 'E6': 1318.51, 'F6': 1396.91, 'G6': 1567.98, 'A6': 1760.00, 'B6': 1975.53,
    ' ': 0 // Rest note
  },

  // Initialize Audio Context on User Action
  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.15, this.ctx.currentTime); // Low baseline volume for safety
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  },

  playSFX(type) {
    this.init();
    if (!this.ctx || this.muted) return;
    
    // Ensure context is running (browsers suspend it occasionally)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;
    
    switch(type) {
      case 'jump': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.exponentialRampToValueAtTime(700, t + 0.16);
        
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.16);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.17);
        break;
      }
      case 'coin': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, t); // B5
        osc.frequency.setValueAtTime(1318.51, t + 0.08); // E6
        
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.setValueAtTime(0.15, t + 0.08);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.35);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.36);
        break;
      }
      case 'stomp': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, t);
        osc.frequency.linearRampToValueAtTime(30, t + 0.12);
        
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.12);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.13);
        break;
      }
      case 'powerup': {
        const notes = [330, 392, 659, 523, 587, 784]; // Retro arpeggio
        const duration = 0.07;
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, t + idx * duration);
          gain.gain.setValueAtTime(0.1, t + idx * duration);
          gain.gain.linearRampToValueAtTime(0.01, t + (idx + 1) * duration);
          
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(t + idx * duration);
          osc.stop(t + (idx + 1) * duration);
        });
        break;
      }
      case 'powerdown': {
        const notes = [784, 587, 523, 330, 261];
        const duration = 0.08;
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t + idx * duration);
          gain.gain.setValueAtTime(0.15, t + idx * duration);
          gain.gain.linearRampToValueAtTime(0.01, t + (idx + 1) * duration);
          
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(t + idx * duration);
          osc.stop(t + (idx + 1) * duration);
        });
        break;
      }
      case 'fireball': {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, t);
        osc.frequency.exponentialRampToValueAtTime(100, t + 0.08);
        
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0.01, t + 0.08);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.09);
        break;
      }
      case 'hit': {
        // Synthesize short white noise burst for hit/bump
        const bufferSize = this.ctx.sampleRate * 0.1;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(400, t);
        
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        noise.start(t);
        noise.stop(t + 0.1);
        break;
      }
      case 'die': {
        this.stopBgm();
        const notes = [500, 450, 400, 350, 300, 250, 200, 150];
        const duration = 0.09;
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, t + idx * duration);
          gain.gain.setValueAtTime(0.18, t + idx * duration);
          gain.gain.linearRampToValueAtTime(0.01, t + (idx + 1) * duration);
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(t + idx * duration);
          osc.stop(t + (idx + 1) * duration);
        });
        break;
      }
      case 'boss_roar': {
        const duration = 0.5;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(90, t);
        osc.frequency.linearRampToValueAtTime(50, t + duration);
        
        // Low frequency lfo for roaring rumble
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(15, t);
        lfoGain.gain.setValueAtTime(25, t);
        
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + duration);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        lfo.start(t);
        osc.start(t);
        lfo.stop(t + duration);
        osc.stop(t + duration);
        break;
      }
      case 'flag': {
        const duration = 1.0;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(700, t);
        osc.frequency.linearRampToValueAtTime(100, t + duration);
        
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0.01, t + duration);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + duration);
        break;
      }
      case 'stage_clear': {
        this.stopBgm();
        // Fanfare! C5, F5, A5, C6, A5, C6
        const fanfare = ['G4', 'C5', 'E5', 'G5', 'C6', 'E6', 'G6'];
        const timing = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
        const lens = [0.08, 0.08, 0.08, 0.08, 0.08, 0.08, 0.4];
        fanfare.forEach((n, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(this.NOTES[n], t + timing[idx]);
          gain.gain.setValueAtTime(0.15, t + timing[idx]);
          gain.gain.linearRampToValueAtTime(0.01, t + timing[idx] + lens[idx]);
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(t + timing[idx]);
          osc.stop(t + timing[idx] + lens[idx]);
        });
        break;
      }
      case 'pipe': {
        const notes = [150, 130, 110, 90, 80];
        const duration = 0.08;
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, t + idx * duration);
          gain.gain.setValueAtTime(0.12, t + idx * duration);
          gain.gain.linearRampToValueAtTime(0.01, t + (idx + 1) * duration);
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(t + idx * duration);
          osc.stop(t + (idx + 1) * duration);
        });
        break;
      }
    }
  },

  // Level Soundtracks (Background Tracks)
  MUSIC: {
    // Classic Mario Theme (Simplified Loop)
    overworld: [
      'E5', 'E5', ' ', 'E5', ' ', 'C5', 'E5', ' ',
      'G5', ' ', ' ', ' ', 'G4', ' ', ' ', ' ',
      'C5', ' ', ' ', 'G4', ' ', ' ', 'E4', ' ',
      ' ', 'A4', ' ', 'B4', ' ', 'A#4', 'A4', ' ',
      'G4', 'E5', 'G5', 'A5', ' ', 'F5', 'G5', ' ',
      'E5', ' ', 'C5', 'D5', 'B4', ' ', ' ', ' '
    ],
    // Underground Bass Theme
    underworld: [
      'C3', 'C4', 'A2', 'A3', 'A#2', 'A#3', ' ', ' ',
      'C3', 'C4', 'A2', 'A3', 'A#2', 'A#3', ' ', ' ',
      'F3', 'F4', 'D3', 'D4', 'D#3', 'D#4', ' ', ' ',
      'F3', 'F4', 'D3', 'D4', 'D#3', 'D#4', ' ', ' ',
      'F#3', ' ', 'F3', ' ', 'E3', ' ', 'D#3', 'D3',
      ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '
    ],
    // Castle Theme (Tense, Fast)
    castle: [
      'C4', 'C#4', 'D4', 'D#4', 'E4', ' ', 'E4', 'E4',
      'D#4', ' ', 'D#4', 'D#4', 'D4', ' ', 'D4', 'D4',
      'C#4', ' ', 'C#4', 'C#4', 'C4', ' ', 'C4', 'C4',
      'F#4', 'F4', 'E4', 'D#4', 'D4', 'C#4', 'C4', 'B3',
      'A#3', 'A3', 'G#3', 'G3', 'F#3', 'F3', 'E3', 'D#3',
      'C4', ' ', ' ', 'C4', ' ', ' ', 'C4', ' '
    ],
    // Romantic Sweet Love Melody
    love: [
      'C5', ' ', 'E5', ' ', 'G5', ' ', 'C6', ' ',
      'B5', ' ', 'G5', ' ', 'A5', ' ', 'F5', ' ',
      'G5', ' ', 'E5', ' ', 'F5', ' ', 'D5', ' ',
      'E5', ' ', 'C5', ' ', 'D5', ' ', 'B4', ' ',
      'C5', ' ', 'E5', ' ', 'G5', ' ', 'C6', ' ',
      'E6', ' ', 'D6', ' ', 'C6', ' ', 'G5', ' ',
      'A5', ' ', 'C6', ' ', 'F5', ' ', 'A5', ' ',
      'G5', ' ', 'C5', ' ', 'D5', ' ', 'C5', ' '
    ]
  },

  startBgm(name) {
    this.init();
    if (!this.ctx) return;
    
    this.stopBgm();
    
    if (this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const track = this.MUSIC[name];
    if (!track) return;

    this.currentBgm = name;
    this.isPlayingBgm = true;
    this.bgmStep = 0;

    // Fast-paced BPM for Castle, classic for Overworld, slow and sweet for Love
    let tempo = 120; // 120 ms per step (eighth notes roughly)
    if (name === 'underworld') tempo = 150;
    if (name === 'castle') tempo = 90;
    if (name === 'love') tempo = 220;

    const playStep = () => {
      if (!this.isPlayingBgm || this.muted) return;
      const note = track[this.bgmStep];
      if (note && note !== ' ') {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        // Select oscillator type based on background feel
        if (name === 'love') {
          osc.type = 'sine'; // Soft
          gain.gain.setValueAtTime(0.12, t);
        } else if (name === 'underworld') {
          osc.type = 'triangle'; // Low bass feel
          gain.gain.setValueAtTime(0.2, t);
        } else {
          osc.type = 'square'; // Classic NES lead
          gain.gain.setValueAtTime(0.08, t);
        }

        const freq = this.NOTES[note];
        osc.frequency.setValueAtTime(freq, t);
        
        // Slightly decay note before next step
        const noteDuration = (tempo / 1000) * 0.85;
        gain.gain.linearRampToValueAtTime(0.001, t + noteDuration);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + noteDuration);
      }
      
      this.bgmStep = (this.bgmStep + 1) % track.length;
      this.bgmInterval = setTimeout(playStep, tempo);
    };

    playStep();
  },

  stopBgm() {
    this.isPlayingBgm = false;
    if (this.bgmInterval) {
      clearTimeout(this.bgmInterval);
      this.bgmInterval = null;
    }
    this.currentBgm = null;
  },

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBgm();
    } else if (this.currentBgm) {
      this.startBgm(this.currentBgm);
    }
    return this.muted;
  }
};
window.RetroAudio = RetroAudio;

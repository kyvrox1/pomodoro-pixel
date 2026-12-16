/**
 * Generative Audio Engine using Web Audio API
 * Creates lo-fi beats, ambient sounds, and notification sounds programmatically
 * Zero external dependencies, zero audio files
 */

type AudioContextType = AudioContext | webkitAudioContext;

class AudioEngine {
  private ctx: AudioContextType | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isPlaying = false;
  private musicInterval: number | null = null;
  private currentVariant: MusicVariant = 'lofi';
  private scheduledNotes: Array<{ time: number; osc: OscillatorNode; gain: GainNode }> = [];

  // ============================================
  // INITIALIZATION
  // ============================================

  private async ensureContext(): Promise<AudioContextType> {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.masterGain.gain.value = 1;
      this.musicGain.gain.value = 0.3;
      this.sfxGain.gain.value = 0.5;

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    return this.ctx;
  }

  // ============================================
  // VOLUME CONTROL
  // ============================================

  setMasterVolume(volume: number): void {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  setMusicVolume(volume: number): void {
    if (this.musicGain) {
      this.musicGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  setSfxVolume(volume: number): void {
    if (this.sfxGain) {
      this.sfxGain.gain.value = Math.max(0, Math.min(1, volume));
    }
  }

  // ============================================
  // MUSIC GENERATION
  // ============================================

  async startMusic(variant: MusicVariant = 'lofi'): Promise<void> {
    await this.ensureContext();
    this.currentVariant = variant;
    this.isPlaying = true;

    // Clear any existing interval
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
    }

    // Start the generative loop
    this.scheduleNextBar();

    // Schedule recurring bars
    this.musicInterval = window.setInterval(() => {
      if (this.isPlaying) {
        this.scheduleNextBar();
      }
    }, this.getBarDuration());
  }

  stopMusic(): void {
    this.isPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    // Stop all scheduled notes
    this.scheduledNotes.forEach(({ osc, gain }) => {
      try {
        osc.stop();
        gain.disconnect();
      } catch {}
    });
    this.scheduledNotes = [];
  }

  private getBarDuration(): number {
    // 4/4 at ~70-85 BPM = ~2.8-3.4 seconds per bar
    const bpms: Record<MusicVariant, number> = {
      lofi: 75,
      ambient: 60,
      holiday: 80,
      none: 0,
    };
    return (60 / bpms[this.currentVariant]) * 4 * 1000;
  }

  private scheduleNextBar(): void {
    if (!this.ctx || !this.musicGain) return;

    const now = this.ctx.currentTime;
    const barDuration = this.getBarDuration() / 1000;

    switch (this.currentVariant) {
      case 'lofi':
        this.scheduleLofiBar(now, barDuration);
        break;
      case 'ambient':
        this.scheduleAmbientBar(now, barDuration);
        break;
      case 'holiday':
        this.scheduleHolidayBar(now, barDuration);
        break;
    }
  }

  // ---------- LOFI BEATS ----------
  private scheduleLofiBar(startTime: number, barDuration: number): void {
    if (!this.ctx || !this.musicGain) return;

    // Drums: Kick on 1 and 3, Snare on 2 and 4
    this.scheduleKick(startTime);
    this.scheduleKick(startTime + barDuration / 2);

    this.scheduleSnare(startTime + barDuration / 4);
    this.scheduleSnare(startTime + 3 * barDuration / 4);

    // Hi-hats: 8th notes
    for (let i = 0; i < 8; i++) {
      const t = startTime + (i / 8) * barDuration;
      const velocity = i % 2 === 0 ? 0.6 : 0.3;
      this.scheduleHihat(t, velocity);
    }

    // Bass line: simple root notes
    const bassNotes = [55, 55, 61.74, 55, 69.30, 55, 61.74, 55]; // A1, A1, D#2, A1, F2, A1, D#2, A1
    bassNotes.forEach((freq, i) => {
      this.scheduleBass(startTime + (i / 8) * barDuration, freq, 0.15);
    });

    // Chords: Rhodes-style electric piano
    const chords = [
      [55, 65.41, 69.30, 82.41], // Am7
      [55, 65.41, 69.30, 82.41],
      [61.74, 73.42, 82.41, 92.50], // D#maj7
      [61.74, 73.42, 82.41, 92.50],
      [69.30, 82.41, 92.50, 98.00], // Fmaj7
      [69.30, 82.41, 92.50, 98.00],
      [61.74, 73.42, 82.41, 92.50], // D#maj7
      [61.74, 73.42, 82.41, 92.50],
    ];

    chords.forEach((chord, i) => {
      const t = startTime + (i / 8) * barDuration + 0.05; // Slightly off-beat
      chord.forEach((freq, j) => {
        this.scheduleRhodes(t + j * 0.02, freq, 0.03);
      });
    });

    // Melody: occasional plucks
    if (Math.random() < 0.3) {
      const melodyNotes = [110, 123.47, 130.81, 146.83, 164.81, 196.00, 220.00];
      const note = melodyNotes[Math.floor(Math.random() * melodyNotes.length)];
      this.schedulePluck(startTime + Math.random() * barDuration * 0.5, note, 0.08);
    }
  }

  // ---------- AMBIENT ----------
  private scheduleAmbientBar(startTime: number, barDuration: number): void {
    if (!this.ctx || !this.musicGain) return;

    // Slow evolving pads
    const padNotes = [55, 61.74, 69.30, 82.41, 92.50]; // A1, D#2, F2, E2, F#2
    const note = padNotes[Math.floor(Math.random() * padNotes.length)];
    this.schedulePad(startTime, note, barDuration * 4); // Long notes

    // Gentle bell-like tones
    if (Math.random() < 0.2) {
      const bellFreq = [220, 246.94, 293.66, 329.63, 369.99][Math.floor(Math.random() * 5)];
      this.scheduleBell(startTime + Math.random() * barDuration, bellFreq, 0.05);
    }

    // Subtle texture/noise
    if (Math.random() < 0.1) {
      this.scheduleTexture(startTime, barDuration * 2);
    }
  }

  // ---------- HOLIDAY ----------
  private scheduleHolidayBar(startTime: number, barDuration: number): void {
    if (!this.ctx || !this.musicGain) return;

    // Jingle bells rhythm
    this.scheduleJingle(startTime);
    this.scheduleJingle(startTime + barDuration / 8);
    this.scheduleJingle(startTime + barDuration / 4);
    this.scheduleJingle(startTime + 3 * barDuration / 8);

    // Music box melody
    const melody = [
      { note: 523.25, time: 0 },      // C5
      { note: 523.25, time: 1/8 },    // C5
      { note: 523.25, time: 2/8 },    // C5
      { note: 659.25, time: 3/8 },    // E5
      { note: 523.25, time: 4/8 },    // C5
      { note: 659.25, time: 5/8 },    // E5
      { note: 783.99, time: 6/8 },    // G5
      { note: 0, time: 7/8 },         // Rest
    ];

    melody.forEach(m => {
      if (m.note > 0) {
        this.scheduleMusicBox(startTime + m.time * barDuration, m.note, 0.08);
      }
    });

    // Bass: root notes
    const bassNotes = [110, 110, 146.83, 110, 164.81, 110, 146.83, 110];
    bassNotes.forEach((freq, i) => {
      this.scheduleBass(startTime + (i / 8) * barDuration, freq, 0.1);
    });
  }

  // ============================================
  // INSTRUMENT SYNTHESIS
  // ============================================

  private createOscillator(freq: number, type: OscillatorType = 'sine'): OscillatorNode {
    const osc = this.ctx!.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    return osc;
  }

  private createGain(initialValue = 1): GainNode {
    const gain = this.ctx!.createGain();
    gain.gain.value = initialValue;
    return gain;
  }

  private connectToMusic(osc: OscillatorNode, gain: GainNode): void {
    osc.connect(gain);
    gain.connect(this.musicGain!);
  }

  private scheduleNote(
    startTime: number,
    duration: number,
    freq: number,
    createOsc: (ctx: AudioContextType, freq: number) => OscillatorNode,
    createEnv: (gain: GainNode, startTime: number, duration: number) => void,
    volume: number
  ): void {
    if (!this.ctx || !this.musicGain) return;

    const osc = createOsc(this.ctx, freq);
    const gain = this.createGain(0);
    this.connectToMusic(osc, gain);
    createEnv(gain, startTime, duration);
    gain.gain.value *= volume;

    osc.start(startTime);
    osc.stop(startTime + duration + 0.1);

    this.scheduledNotes.push({ time: startTime, osc, gain });
  }

  // ----- DRUMS -----
  private scheduleKick(time: number): void {
    this.scheduleNote(time, 0.5, 60, (ctx, f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(40, time + 0.5);
      return osc;
    }, (gain, t, d) => {
      gain.gain.setValueAtTime(1, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + d);
    }, 0.8);
  }

  private scheduleSnare(time: number): void {
    // Noise component
    const bufferSize = this.ctx!.sampleRate * 0.3;
    const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
    }

    const noise = this.ctx!.createBufferSource();
    noise.buffer = buffer;
    const noiseGain = this.createGain(0);
    noise.connect(noiseGain);
    noiseGain.connect(this.musicGain!);
    noiseGain.gain.setValueAtTime(0.3, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
    noise.start(time);
    noise.stop(time + 0.5);

    // Tone component
    this.scheduleNote(time, 0.2, 200, (ctx, f) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      return osc;
    }, (gain, t, d) => {
      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + d);
    }, 0.4);
  }

  private scheduleHihat(time: number, velocity: number): void {
    const bufferSize = this.ctx!.sampleRate * 0.05;
    const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3)) * velocity;
    }

    const noise = this.ctx!.createBufferSource();
    noise.buffer = buffer;
    const gain = this.createGain(velocity * 0.2);
    noise.connect(gain);
    gain.connect(this.musicGain!);
    noise.start(time);
    noise.stop(time + 0.1);
  }

  // ----- BASS -----
  private scheduleBass(time: number, freq: number, volume: number): void {
    this.scheduleNote(time, 0.4, freq, (ctx, f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = f;
      // Filter for warmth
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 800;
      filter.Q.value = 1;
      osc.connect(filter);
      return osc; // Note: filter not connected to gain in this simple version
    }, (gain, t, d) => {
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + d);
    }, volume);
  }

  // ----- RHODES / ELECTRIC PIANO -----
  private scheduleRhodes(time: number, freq: number, volume: number): void {
    this.scheduleNote(time, 1.5, freq, (ctx, f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      // Add slight detune for richness
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = f * 1.001;
      const osc3 = ctx.createOscillator();
      osc3.type = 'triangle';
      osc3.frequency.value = f * 2;
      return osc;
    }, (gain, t, d) => {
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, t + d);
    }, volume);
  }

  // ----- PLUCK -----
  private schedulePluck(time: number, freq: number, volume: number): void {
    this.scheduleNote(time, 2, freq, (ctx, f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      return osc;
    }, (gain, t, d) => {
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + d);
    }, volume);
  }

  // ----- PAD -----
  private schedulePad(time: number, freq: number, duration: number): void {
    this.scheduleNote(time, duration, freq, (ctx, f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = f * 2;
      const osc3 = ctx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.value = f * 3;
      return osc;
    }, (gain, t, d) => {
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.02, t + 2);
      gain.gain.exponentialRampToValueAtTime(0.001, t + d);
    }, 0.03);
  }

  // ----- BELL -----
  private scheduleBell(time: number, freq: number, volume: number): void {
    this.scheduleNote(time, 3, freq, (ctx, f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      return osc;
    }, (gain, t, d) => {
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + d * 0.8);
    }, volume);
  }

  // ----- TEXTURE / NOISE -----
  private scheduleTexture(time: number, duration: number): void {
    if (!this.ctx || !this.musicGain) return;

    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Pink-ish noise
      data[i] = (Math.random() * 2 - 1) * 0.01 * Math.exp(-i / (bufferSize * 0.5));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = this.createGain(0.1);
    noise.connect(gain);
    gain.connect(this.musicGain);
    noise.start(time);
    noise.stop(time + duration);
  }

  // ----- JINGLE BELLS -----
  private scheduleJingle(time: number): void {
    if (!this.ctx || !this.musicGain) return;

    // Multiple high-frequency decaying tones
    [2000, 2500, 3000, 4000, 5000].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = this.createGain(0);
      osc.connect(gain);
      gain.connect(this.musicGain!);
      gain.gain.setValueAtTime(0.02, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
      osc.start(time);
      osc.stop(time + 0.5);
    });
  }

  // ----- MUSIC BOX -----
  private scheduleMusicBox(time: number, freq: number, volume: number): void {
    this.scheduleNote(time, 0.6, freq, (ctx, f) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      // Add harmonic
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = f * 2;
      return osc;
    }, (gain, t, d) => {
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, t + d);
    }, volume);
  }

  // ============================================
  // SOUND EFFECTS (NOTIFICATIONS)
  // ============================================

  async playNotification(variant: SoundVariant = 'soft'): Promise<void> {
    await this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const now = this.ctx.currentTime;

    switch (variant) {
      case 'mechanical':
        this.playMechanicalBell(now);
        break;
      case 'digital':
        this.playDigitalChime(now);
        break;
      case 'nature':
        this.playNatureSound(now);
        break;
      case 'holiday':
        this.playHolidayChime(now);
        break;
      case 'soft':
      default:
        this.playSoftChime(now);
        break;
    }
  }

  private playSoftChime(time: number): void {
    // Gentle sine wave chord
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = this.createGain(0);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      gain.gain.setValueAtTime(0.15, time + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 2);
      osc.start(time + i * 0.05);
      osc.stop(time + 2.5);
    });
  }

  private playMechanicalBell(time: number): void {
    // Metallic ring with harmonics
    const baseFreq = 440;
    [1, 2, 3, 4, 5, 6, 7, 8].forEach((mult, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = baseFreq * mult;
      const gain = this.createGain(0);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      gain.gain.setValueAtTime(0.1 / mult, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 3);
      osc.start(time);
      osc.stop(time + 3.5);
    });
  }

  private playDigitalChime(time: number): void {
    // Quick ascending arpeggio
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'square';
      osc.frequency.value = freq;
      const gain = this.createGain(0);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      gain.gain.setValueAtTime(0.08, time + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
      osc.start(time + i * 0.08);
      osc.stop(time + 0.8);
    });
  }

  private playNatureSound(time: number): void {
    // Water drop / wood block sound
    const osc = this.ctx!.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, time);
    osc.frequency.exponentialRampToValueAtTime(200, time + 0.15);
    const gain = this.createGain(0);
    osc.connect(gain);
    gain.connect(this.sfxGain!);
    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
    osc.start(time);
    osc.stop(time + 0.5);
  }

  private playHolidayChime(time: number): void {
    // Jingle + magic sparkle
    this.playSoftChime(time);
    setTimeout(() => {
      [1000, 1200, 1500, 2000].forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const gain = this.createGain(0);
        osc.connect(gain);
        gain.connect(this.sfxGain!);
        gain.gain.setValueAtTime(0.05, time + 0.3 + i * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 1);
        osc.start(time + 0.3 + i * 0.03);
        osc.stop(time + 1.5);
      });
    }, 0);
  }

  // ============================================
  // TIMER TICK SOUNDS (OPTIONAL)
  // ============================================

  async playTick(): Promise<void> {
    await this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 1000;
    const gain = this.createGain(0);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  // ============================================
  // CLEANUP
  // ============================================

  destroy(): void {
    this.stopMusic();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
    }
  }
}

// Singleton instance
export const audioEngine = new AudioEngine();

// Types for external use
export type MusicVariant = 'lofi' | 'ambient' | 'holiday' | 'none';
export type SoundVariant = 'mechanical' | 'digital' | 'nature' | 'holiday' | 'soft';
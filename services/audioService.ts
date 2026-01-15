
/**
 * Advanced Procedural Audio Synthesis Service for SPIPHYSIC.COM
 * Generates cinematic, medical-tech sounds using Web Audio API nodes.
 */

class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;
  private ambientSource: OscillatorNode | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMute(mute: boolean) {
    this.isMuted = mute;
    if (mute && this.ambientSource) {
      this.ambientSource.stop();
      this.ambientSource = null;
    }
  }

  playTick() {
    if (this.isMuted) return;
    this.init();
    const now = this.ctx!.currentTime;
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2500, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.02);
    
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  playClick() {
    if (this.isMuted) return;
    this.init();
    const now = this.ctx!.currentTime;
    const osc = this.ctx!.createOscillator();
    const filter = this.ctx!.createBiquadFilter();
    const gain = this.ctx!.createGain();
    
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, now);
    filter.Q.setValueAtTime(10, now);

    osc.type = 'square';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
    
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playError() {
    if (this.isMuted) return;
    this.init();
    const now = this.ctx!.currentTime;
    const osc1 = this.ctx!.createOscillator();
    const osc2 = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    
    osc1.frequency.setValueAtTime(110, now);
    osc2.frequency.setValueAtTime(113, now); // Detuned for dissonance
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain!);
    
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.4);
    osc2.stop(now + 0.4);
  }

  playSystemAlert() {
    if (this.isMuted) return;
    this.init();
    const now = this.ctx!.currentTime;
    
    const playBeep = (time: number, freq: number) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.05, time + 0.01);
      gain.gain.linearRampToValueAtTime(0, time + 0.1);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(time);
      osc.stop(time + 0.15);
    };

    playBeep(now, 880);
    playBeep(now + 0.1, 880);
    playBeep(now + 0.2, 1760);
  }

  playLogicSuccess() {
    if (this.isMuted) return;
    this.init();
    const now = this.ctx!.currentTime;
    const frequencies = [523.25, 659.25, 783.99, 1046.50];
    
    frequencies.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.08);
      gain.gain.setValueAtTime(0, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.06, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.5);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.6);
    });
  }

  playCorrect() {
    this.playLogicSuccess();
  }

  playIncorrect() {
    this.playError();
  }

  playSuccess() {
    if (this.isMuted) return;
    this.init();
    const now = this.ctx!.currentTime;
    // Ascending Arpeggio
    [261.63, 329.63, 392.00, 523.25, 659.25].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0, now + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.8);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 1);
    });
  }

  playLevelUp() {
    if (this.isMuted) return;
    this.init();
    const now = this.ctx!.currentTime;
    
    // Low rumble
    const rumble = this.ctx!.createOscillator();
    const rumbleGain = this.ctx!.createGain();
    rumble.type = 'triangle';
    rumble.frequency.setValueAtTime(40, now);
    rumble.frequency.exponentialRampToValueAtTime(80, now + 1.5);
    rumbleGain.gain.setValueAtTime(0, now);
    rumbleGain.gain.linearRampToValueAtTime(0.15, now + 0.5);
    rumbleGain.gain.linearRampToValueAtTime(0, now + 1.5);
    rumble.connect(rumbleGain);
    rumbleGain.connect(this.masterGain!);
    rumble.start(now);
    rumble.stop(now + 1.5);

    // High shimmer
    this.playSuccess();
    setTimeout(() => this.playHarveySync(), 300);
  }

  playHarveySync() {
    if (this.isMuted) return;
    this.init();
    const now = this.ctx!.currentTime;
    
    // FM Synthesis for "Neural Search" sound
    const carrier = this.ctx!.createOscillator();
    const modulator = this.ctx!.createOscillator();
    const modGain = this.ctx!.createGain();
    const carrierGain = this.ctx!.createGain();
    const filter = this.ctx!.createBiquadFilter();

    modulator.frequency.setValueAtTime(150, now);
    modulator.frequency.exponentialRampToValueAtTime(10, now + 0.8);
    modGain.gain.setValueAtTime(500, now);
    modGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    carrier.frequency.setValueAtTime(200, now);
    carrier.frequency.exponentialRampToValueAtTime(1500, now + 0.6);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(100, now);
    filter.frequency.exponentialRampToValueAtTime(5000, now + 0.4);
    filter.Q.value = 12;

    carrierGain.gain.setValueAtTime(0, now);
    carrierGain.gain.linearRampToValueAtTime(0.1, now + 0.1);
    carrierGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(filter);
    filter.connect(carrierGain);
    carrierGain.connect(this.masterGain!);

    modulator.start(now);
    carrier.start(now);
    modulator.stop(now + 0.8);
    carrier.stop(now + 0.8);
  }

  toggleFocusAmbience(type: string = 'GAMMA') {
    if (this.isMuted) return;
    this.init();
    const now = this.ctx!.currentTime;

    if (this.ambientSource) {
      this.ambientSource.stop();
      this.ambientSource = null;
      return;
    }

    const osc = this.ctx!.createOscillator();
    const filter = this.ctx!.createBiquadFilter();
    const gain = this.ctx!.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = type === 'GAMMA' ? 40 : 12;
    
    filter.type = 'lowpass';
    filter.frequency.value = 100;
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.02, now + 2);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);
    
    osc.start(now);
    this.ambientSource = osc;
  }
}

export const audioService = new AudioService();

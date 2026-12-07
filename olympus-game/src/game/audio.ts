/** Tiny procedural WebAudio engine: motor hum, drift noise, chimes. No assets. */
class GameAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private engineGain!: GainNode;
  private osc1!: OscillatorNode;
  private osc2!: OscillatorNode;
  private filter!: BiquadFilterNode;
  private driftGain!: GainNode;
  private windGain!: GainNode;
  private noiseBuf!: AudioBuffer;
  private muted = false;
  private started = false;

  start() {
    if (this.started) return;
    this.started = true;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(ctx.destination);

      // engine
      this.filter = ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 500;
      this.filter.Q.value = 2;
      this.engineGain = ctx.createGain();
      this.engineGain.gain.value = 0;
      this.osc1 = ctx.createOscillator();
      this.osc1.type = 'sawtooth';
      this.osc1.frequency.value = 70;
      this.osc2 = ctx.createOscillator();
      this.osc2.type = 'triangle';
      this.osc2.frequency.value = 35;
      this.osc1.connect(this.filter);
      this.osc2.connect(this.filter);
      this.filter.connect(this.engineGain);
      this.engineGain.connect(this.master);
      this.osc1.start();
      this.osc2.start();

      // noise
      const len = ctx.sampleRate * 2;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const mkNoise = (type: BiquadFilterType, freq: number) => {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        src.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = 0;
        src.connect(f);
        f.connect(g);
        g.connect(this.master);
        src.start();
        return g;
      };
      this.driftGain = mkNoise('bandpass', 900);
      this.windGain = mkNoise('lowpass', 350);
    } catch {
      this.ctx = null;
    }
  }

  update(speedFrac: number, throttle: number, drifting: boolean, boost: number, grounded: boolean) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const rpm = 0.25 + speedFrac * 0.75 + Math.abs(throttle) * 0.1 + boost * 0.25;
    this.osc1.frequency.setTargetAtTime(60 + rpm * 170, t, 0.08);
    this.osc2.frequency.setTargetAtTime(30 + rpm * 85, t, 0.08);
    this.filter.frequency.setTargetAtTime(380 + rpm * 900, t, 0.1);
    this.engineGain.gain.setTargetAtTime(0.035 + speedFrac * 0.05 + boost * 0.03, t, 0.1);
    this.driftGain.gain.setTargetAtTime(drifting && grounded ? 0.07 : 0, t, 0.08);
    this.windGain.gain.setTargetAtTime(speedFrac * speedFrac * 0.09, t, 0.2);
  }

  private blip(freq: number, dur: number, gain: number, type: OscillatorType = 'sine', when = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = ctx.createGain();
    const t = ctx.currentTime + when;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  chime() {
    this.blip(523.25, 0.5, 0.12);
    this.blip(659.25, 0.5, 0.12, 'sine', 0.12);
    this.blip(783.99, 0.9, 0.14, 'sine', 0.24);
  }

  fanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.blip(f, 0.7, 0.12, 'triangle', i * 0.15));
  }

  thump(strength: number) {
    const s = Math.min(1, strength);
    this.blip(90, 0.18, 0.25 * s, 'sine');
  }

  whoosh() {
    this.blip(220, 0.35, 0.06, 'sawtooth');
    this.blip(440, 0.3, 0.04, 'sine', 0.05);
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.05);
  }
}

export const audio = new GameAudio();

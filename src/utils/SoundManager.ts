class SoundManager {
  private audioCtx: AudioContext | null = null;
  private ambientNoiseSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private isAmbientPlaying = false;
  private masterVolume = 0.5;

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  public init() {
    if (this.audioCtx) return;
    try {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn("Web Audio API not supported in this browser.", e);
    }
  }

  private createNoiseBuffer(): AudioBuffer {
    if (!this.audioCtx) throw new Error("AudioContext not initialized");
    const bufferSize = this.audioCtx.sampleRate * 4; // 4 seconds of noise
    const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Generate pink-ish/brownian noise for a softer ocean rumble
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Simple brown noise filter
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // compensation gain
    }
    return buffer;
  }

  public startAmbient() {
    this.init();
    if (!this.audioCtx) return;

    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }

    if (this.isAmbientPlaying) return;

    try {
      // Create components
      this.ambientNoiseSource = this.audioCtx.createBufferSource();
      this.ambientNoiseSource.buffer = this.createNoiseBuffer();
      this.ambientNoiseSource.loop = true;

      this.ambientFilter = this.audioCtx.createBiquadFilter();
      this.ambientFilter.type = "lowpass";
      this.ambientFilter.frequency.setValueAtTime(150, this.audioCtx.currentTime);
      this.ambientFilter.Q.setValueAtTime(1, this.audioCtx.currentTime);

      this.ambientGain = this.audioCtx.createGain();
      this.ambientGain.gain.setValueAtTime(this.masterVolume * 0.4, this.audioCtx.currentTime);

      // Create LFO to simulate waves swelling (modulates filter cutoff frequency and volume slightly)
      this.lfo = this.audioCtx.createOscillator();
      this.lfo.type = "sine";
      this.lfo.frequency.setValueAtTime(0.08, this.audioCtx.currentTime); // very slow: ~12 seconds cycle

      const lfoGain = this.audioCtx.createGain();
      lfoGain.gain.setValueAtTime(60, this.audioCtx.currentTime); // sweep filter between 90Hz and 210Hz

      const lfoVolumeGain = this.audioCtx.createGain();
      lfoVolumeGain.gain.setValueAtTime(0.1, this.audioCtx.currentTime); // modulate volume slightly

      // Connect LFO
      this.lfo.connect(lfoGain);
      lfoGain.connect(this.ambientFilter.frequency);

      // Connect audio path
      this.ambientNoiseSource.connect(this.ambientFilter);
      this.ambientFilter.connect(this.ambientGain);
      this.ambientGain.connect(this.audioCtx.destination);

      // Start nodes
      this.ambientNoiseSource.start(0);
      this.lfo.start(0);
      this.isAmbientPlaying = true;
    } catch (err) {
      console.error("Failed to start ambient audio:", err);
    }
  }

  public stopAmbient() {
    if (!this.isAmbientPlaying) return;

    try {
      if (this.ambientNoiseSource) {
        this.ambientNoiseSource.stop();
        this.ambientNoiseSource.disconnect();
        this.ambientNoiseSource = null;
      }
      if (this.lfo) {
        this.lfo.stop();
        this.lfo.disconnect();
        this.lfo = null;
      }
      if (this.ambientFilter) {
        this.ambientFilter.disconnect();
        this.ambientFilter = null;
      }
      if (this.ambientGain) {
        this.ambientGain.disconnect();
        this.ambientGain = null;
      }
      this.isAmbientPlaying = false;
    } catch (err) {
      console.error("Failed to stop ambient audio:", err);
    }
  }

  public setVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.ambientGain && this.audioCtx) {
      this.ambientGain.gain.setValueAtTime(this.masterVolume * 0.4, this.audioCtx.currentTime);
    }
  }

  public playBubblePop(pan = 0) {
    this.init();
    if (!this.audioCtx) return;

    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }

    const now = this.audioCtx.currentTime;

    // Create oscillator
    const osc = this.audioCtx.createOscillator();
    osc.type = "sine";

    // Quick frequency sweep upwards for a popping sound
    const startFreq = 150 + Math.random() * 50;
    const endFreq = 900 + Math.random() * 200;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.08);

    // Gain node for envelope
    const gain = this.audioCtx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(this.masterVolume * 0.3, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    // Stereo panning (relative to mouse position)
    const panner = this.audioCtx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);

    // Connections
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(this.audioCtx.destination);

    // Play and cleanup
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playHydroChime() {
    this.init();
    if (!this.audioCtx) return;

    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }

    const now = this.audioCtx.currentTime;

    // We'll play a triad of harmonized chiming frequencies (Pentatonic-ish)
    // 523.25Hz (C5), 659.25Hz (E5), 783.99Hz (G5), 987.77Hz (B5)
    const baseFreqs = [523.25, 659.25, 783.99, 987.77];
    
    // Choose 3 random harmonized frequencies
    const selectedFreqs = baseFreqs
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);

    // Create a shared delay line for an underwater reverb effect
    const delay = this.audioCtx.createDelay();
    delay.delayTime.setValueAtTime(0.15, now);

    const delayGain = this.audioCtx.createGain();
    delayGain.gain.setValueAtTime(0.3, now); // feedback gain

    // Connect delay feedback loop
    delay.connect(delayGain);
    delayGain.connect(delay);

    const masterChimeGain = this.audioCtx.createGain();
    masterChimeGain.gain.setValueAtTime(this.masterVolume * 0.4, now);
    masterChimeGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

    selectedFreqs.forEach((freq, idx) => {
      if (!this.audioCtx) return;
      const osc = this.audioCtx.createOscillator();
      osc.type = "sine";
      // Slightly de-tune each for a chorus effect
      osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 4, now);

      const gain = this.audioCtx.createGain();
      // stagger the start times slightly for arpeggio effect
      const noteDelay = idx * 0.05;
      
      gain.gain.setValueAtTime(0.001, now + noteDelay);
      gain.gain.linearRampToValueAtTime(0.2, now + noteDelay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + noteDelay + 0.6);

      osc.connect(gain);
      gain.connect(masterChimeGain);

      // also connect to delay for reverb echo
      gain.connect(delay);

      osc.start(now + noteDelay);
      osc.stop(now + noteDelay + 0.7);
    });

    // Connect delay line output
    delay.connect(masterChimeGain);
    masterChimeGain.connect(this.audioCtx.destination);
  }
}

export const soundManager = new SoundManager();

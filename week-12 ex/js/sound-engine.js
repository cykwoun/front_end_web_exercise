class SoundEngine {
  constructor() {
    this.context = null;
    this.enabled = true;
    this.activeNodes = [];
    this.stopTimer = null;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) this.stop();
  }

  async play(notes = []) {
    if (!this.enabled || !notes.length) return false;
    this.stop();

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    this.context ||= new AudioContext();
    if (this.context.state === "suspended") await this.context.resume();

    const now = this.context.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const filter = this.context.createBiquadFilter();
      const start = now + index * 0.12;
      const end = start + 0.2;

      oscillator.type = index % 2 ? "square" : "sawtooth";
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.02, end);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900 + index * 280, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      oscillator.connect(filter).connect(gain).connect(this.context.destination);
      oscillator.start(start);
      oscillator.stop(end + 0.02);
      this.activeNodes.push(oscillator);
    });

    clearTimeout(this.stopTimer);
    this.stopTimer = setTimeout(() => this.stop(), notes.length * 120 + 280);
    return true;
  }

  stop() {
    this.activeNodes.forEach(node => {
      try { node.stop(); } catch { /* node already stopped */ }
    });
    this.activeNodes = [];
    clearTimeout(this.stopTimer);
  }
}

export const soundEngine = new SoundEngine();

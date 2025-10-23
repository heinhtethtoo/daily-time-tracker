export class AudioManager {
  private audioContext: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initAudio();
    }
  }

  private initAudio() {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioContext = new AudioContextClass();
    } catch (error) {
      console.error("Web Audio API is not supported in this browser:", error);
    }
  }

  public playSpiritualTone(frequency: number = 432, duration: number = 1.5, volume: number = 0.3) {
    try {
      if (!this.audioContext) {
        this.initAudio();
      }

      if (!this.audioContext) return;

      // Resume context if it was suspended (browser policy)
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      // Connect nodes
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // Set tone properties
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;

      // Volume envelope for smoother sound
      const now = this.audioContext.currentTime;
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(volume, now + 0.1);
      gainNode.gain.linearRampToValueAtTime(0, now + duration);

      // Start and stop the tone
      oscillator.start();
      oscillator.stop(now + duration);

      // Vibrate if supported
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200]);
      }
    } catch (error) {
      console.error("Error playing spiritual tone:", error);
    }
  }
}
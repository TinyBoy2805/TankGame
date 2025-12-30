/**
 * AudioManager - Centralized audio management using Web Audio API
 * Creates procedural sound effects without requiring audio files
 */
export class AudioManager {
  private static instance: AudioManager;
  private audioContext: AudioContext;
  private masterVolume: GainNode;
  private enabled: boolean = true;
  private musicNodes: OscillatorNode[] = [];
  private musicGains: GainNode[] = [];
  private isMusicPlaying: boolean = false;

  private constructor() {
    this.audioContext = new AudioContext();
    this.masterVolume = this.audioContext.createGain();
    this.masterVolume.connect(this.audioContext.destination);
    this.masterVolume.gain.value = 0.3; // Default volume at 30%
  }

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  /**
   * Resume audio context (required for browsers that block autoplay)
   */
  public async resume() {
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  /**
   * Set master volume (0-1)
   */
  public setVolume(volume: number) {
    this.masterVolume.gain.value = Math.max(0, Math.min(1, volume));
  }

  /**
   * Enable/disable all sounds
   */
  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  /**
   * Player laser shot - bright cyan energy blast
   */
  public playPlayerShoot() {
    if (!this.enabled) return;
    this.resume();

    const now = this.audioContext.currentTime;
    
    // Oscillator for main laser sound
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);
    
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    osc.connect(gain);
    gain.connect(this.masterVolume);
    
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /**
   * Agent laser shot - deeper magenta energy blast
   */
  public playAgentShoot() {
    if (!this.enabled) return;
    this.resume();

    const now = this.audioContext.currentTime;
    
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.2);
    
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    
    osc.connect(gain);
    gain.connect(this.masterVolume);
    
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Bullet impact/hit sound
   */
  public playImpact() {
    if (!this.enabled) return;
    this.resume();

    const now = this.audioContext.currentTime;
    
    // White noise for impact
    const bufferSize = this.audioContext.sampleRate * 0.1;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.audioContext.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1000;
    
    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterVolume);
    
    noise.start(now);
    noise.stop(now + 0.1);
  }

  /**
   * Movement sound - subtle tech beep
   */
  public playMove() {
    if (!this.enabled) return;
    this.resume();

    const now = this.audioContext.currentTime;
    
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.setValueAtTime(450, now + 0.05);
    
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    osc.connect(gain);
    gain.connect(this.masterVolume);
    
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /**
   * Button click - subtle UI feedback
   */
  public playButtonClick() {
    if (!this.enabled) return;
    this.resume();

    const now = this.audioContext.currentTime;
    
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.setValueAtTime(800, now + 0.02);
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
    
    osc.connect(gain);
    gain.connect(this.masterVolume);
    
    osc.start(now);
    osc.stop(now + 0.05);
  }

  /**
   * Victory sound - uplifting ascending tones
   */
  public playVictory() {
    if (!this.enabled) return;
    this.resume();

    const now = this.audioContext.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    
    notes.forEach((freq, i) => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const startTime = now + (i * 0.15);
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
      
      osc.connect(gain);
      gain.connect(this.masterVolume);
      
      osc.start(startTime);
      osc.stop(startTime + 0.4);
    });
  }

  /**
   * Defeat sound - descending ominous tones
   */
  public playDefeat() {
    if (!this.enabled) return;
    this.resume();

    const now = this.audioContext.currentTime;
    const notes = [440, 392, 349.23, 293.66]; // A4, G4, F4, D4
    
    notes.forEach((freq, i) => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc.type = 'triangle';
      osc.frequency.value = freq;
      
      const startTime = now + (i * 0.2);
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.25, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);
      
      osc.connect(gain);
      gain.connect(this.masterVolume);
      
      osc.start(startTime);
      osc.stop(startTime + 0.5);
    });
  }

  /**
   * Draw sound - neutral tone
   */
  public playDraw() {
    if (!this.enabled) return;
    this.resume();

    const now = this.audioContext.currentTime;
    
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
    
    osc.connect(gain);
    gain.connect(this.masterVolume);
    
    osc.start(now);
    osc.stop(now + 0.8);
  }

  /**
   * Background ambient music - cyberpunk style loop
   * Creates a continuous atmospheric soundscape with bass drones, pads, and arpeggios
   */
  public startBackgroundMusic() {
    if (!this.enabled || this.isMusicPlaying) return;
    this.resume();

    this.isMusicPlaying = true;
    this.createMusicLoop();
  }

  /**
   * Stop background music
   */
  public stopBackgroundMusic() {
    this.isMusicPlaying = false;
    
    // Fade out and stop all music nodes
    const now = this.audioContext.currentTime;
    this.musicGains.forEach(gain => {
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1);
    });
    
    setTimeout(() => {
      this.musicNodes.forEach(osc => {
        try { osc.stop(); } catch (e) { /* already stopped */ }
      });
      this.musicNodes = [];
      this.musicGains = [];
    }, 1100);
  }

  /**
   * Create layered cyberpunk ambient music loop
   */
  private createMusicLoop() {
    if (!this.isMusicPlaying) return;

    const now = this.audioContext.currentTime;
    const loopDuration = 8; // 8 second loop
    
    // Layer 1: Deep bass drone (A1 - 55Hz)
    const bass = this.audioContext.createOscillator();
    const bassGain = this.audioContext.createGain();
    bass.type = 'sine';
    bass.frequency.value = 55; // A1
    bassGain.gain.value = 0.08;
    bass.connect(bassGain);
    bassGain.connect(this.masterVolume);
    this.musicNodes.push(bass);
    this.musicGains.push(bassGain);

    // Layer 2: Mid drone with slow LFO (E2 - 82.41Hz)
    const mid = this.audioContext.createOscillator();
    const midGain = this.audioContext.createGain();
    const lfo = this.audioContext.createOscillator();
    const lfoGain = this.audioContext.createGain();
    
    mid.type = 'triangle';
    mid.frequency.value = 82.41; // E2
    
    lfo.type = 'sine';
    lfo.frequency.value = 0.2; // Slow wobble
    lfoGain.gain.value = 0.03; // Subtle volume modulation
    
    lfo.connect(lfoGain);
    lfoGain.connect(midGain.gain);
    
    midGain.gain.value = 0.05;
    mid.connect(midGain);
    midGain.connect(this.masterVolume);
    
    this.musicNodes.push(mid, lfo);
    this.musicGains.push(midGain);

    // Layer 3: High pad (A3 - 220Hz) with filter
    const pad = this.audioContext.createOscillator();
    const padGain = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();
    
    pad.type = 'sawtooth';
    pad.frequency.value = 220; // A3
    
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    filter.Q.value = 5;
    
    padGain.gain.value = 0.02;
    
    pad.connect(filter);
    filter.connect(padGain);
    padGain.connect(this.masterVolume);
    
    this.musicNodes.push(pad);
    this.musicGains.push(padGain);

    // Layer 4: Arpeggio notes (plays sequence)
    const arpNotes = [220, 277.18, 329.63, 440]; // A3, C#4, E4, A4
    arpNotes.forEach((freq, i) => {
      const arp = this.audioContext.createOscillator();
      const arpGain = this.audioContext.createGain();
      
      arp.type = 'square';
      arp.frequency.value = freq;
      
      const startTime = now + (i * 2); // Stagger notes
      const duration = 1.5;
      
      arpGain.gain.setValueAtTime(0, startTime);
      arpGain.gain.linearRampToValueAtTime(0.015, startTime + 0.05);
      arpGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      arp.connect(arpGain);
      arpGain.connect(this.masterVolume);
      
      arp.start(startTime);
      arp.stop(startTime + duration);
    });

    // Start all continuous oscillators
    bass.start(now);
    mid.start(now);
    lfo.start(now);
    pad.start(now);

    // Stop and restart loop after duration
    setTimeout(() => {
      if (this.isMusicPlaying) {
        // Fade out current loop
        this.musicGains.forEach(gain => {
          const fadeTime = this.audioContext.currentTime;
          gain.gain.exponentialRampToValueAtTime(0.001, fadeTime + 1);
        });
        
        setTimeout(() => {
          this.musicNodes.forEach(osc => {
            try { osc.stop(); } catch (e) { /* already stopped */ }
          });
          this.musicNodes = [];
          this.musicGains = [];
          
          // Start next loop
          this.createMusicLoop();
        }, 1000);
      }
    }, loopDuration * 1000);
  }

  /**
   * Cleanup
   */
  public dispose() {
    this.stopBackgroundMusic();
    this.audioContext.close();
  }
}

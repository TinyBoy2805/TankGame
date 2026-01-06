
    // ============================================
    // ===           AUDIO MANAGER              ===
    // ============================================

export class AudioManager
{
    private static instance: AudioManager;
    private audioContext: AudioContext;
    private masterVolume: GainNode;
    private enabled: boolean = true;
    private musicNodes: OscillatorNode[] = [];
    private musicGains: GainNode[] = [];
    private isMusicPlaying: boolean = false;

    private constructor()
    {
        this.audioContext = new AudioContext();
        this.masterVolume = this.audioContext.createGain();
        this.masterVolume.connect(this.audioContext.destination);
        this.masterVolume.gain.value = 0.3;
    }

    public static getInstance(): AudioManager
    {
        if (!AudioManager.instance) AudioManager.instance = new AudioManager();
        return AudioManager.instance;
    }

    public async resume()
    {
        if (this.audioContext.state === 'suspended') await this.audioContext.resume();
    }

    public setVolume(volume: number)
    {
        this.masterVolume.gain.value = Math.max(0, Math.min(1, volume));
    }

    public setEnabled(enabled: boolean)
    {
        this.enabled = enabled;
    }

    //INFO: Helper to create oscillator with envelope

    private playTone(type: OscillatorType, freq: number | number[], duration: number, volume: number = 0.5)
    {
        if (!this.enabled) return;
        this.resume();

        const now = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.type = type;
        osc.connect(gain);
        gain.connect(this.masterVolume);

        //INFO: Handle frequency (single value or sweep)
        if (Array.isArray(freq))
        {
            osc.frequency.setValueAtTime(freq[0], now);
            osc.frequency.exponentialRampToValueAtTime(freq[1], now + duration);
        } else
        {
            osc.frequency.value = freq;
        }

        //INFO: Envelope
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

        osc.start(now);
        osc.stop(now + duration);
    }

    //INFO: Helper to create white noise

    private playNoise(duration: number, filterFreq: number = 1000, volume: number = 0.5)
    {
        if (!this.enabled) return;
        this.resume();

        const now = this.audioContext.currentTime;
        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = this.audioContext.createBufferSource();
        noise.buffer = buffer;

        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = filterFreq;

        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterVolume);

        noise.start(now);
        noise.stop(now + duration);
    }

    //INFO: Helper to play note sequences

    private playSequence(notes: number[], type: OscillatorType, noteDuration: number, interval: number, volume: number = 0.5)
    {
        if (!this.enabled) return;
        this.resume();

        const now = this.audioContext.currentTime;
        notes.forEach((freq, i) =>
        {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.type = type;
            osc.frequency.value = freq;
            osc.connect(gain);
            gain.connect(this.masterVolume);

            const startTime = now + (i * interval);
            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + noteDuration);

            osc.start(startTime);
            osc.stop(startTime + noteDuration);
        });
    }

    //INFO: Sound effects - clean and concise

    public playPlayerShoot() { this.playTone('sine', [800, 200], 0.15, 0.4); }
    public playAgentShoot() { this.playTone('sawtooth', [600, 150], 0.2, 0.35); }
    public playImpact() { this.playNoise(0.1, 1000, 0.3); }
    public playMove() { this.playTone('square', 400, 0.08, 0.15); }
    public playButtonClick() { this.playTone('sine', 700, 0.05, 0.2); }
    public playVictory() { this.playSequence([523.25, 659.25, 783.99, 1046.50], 'sine', 0.4, 0.15, 0.3); }
    public playDefeat() { this.playSequence([440, 392, 349.23, 293.66], 'triangle', 0.5, 0.2, 0.25); }
    public playDraw() { this.playTone('sine', 440, 0.8, 0.2); }

    //INFO: Background music

    public startBackgroundMusic()
    {
        if (!this.enabled || this.isMusicPlaying) return;
        this.resume();
        this.isMusicPlaying = true;
        this.createMusicLoop();
    }

    public stopBackgroundMusic()
    {
        this.isMusicPlaying = false;
        const now = this.audioContext.currentTime;

        this.musicGains.forEach(gain => gain.gain.exponentialRampToValueAtTime(0.001, now + 1));

        setTimeout(() =>
        {
            this.musicNodes.forEach(osc =>
            {
                try
                {
                  osc.stop();
                } catch (e)
                {
                  console.log(e);
                }
            });
            this.musicNodes = [];
            this.musicGains = [];
        }, 1100);
    }

    private createMusicLoop()
    {
        if (!this.isMusicPlaying) return;

        const now = this.audioContext.currentTime;
        const loopDuration = 8;

        //INFO: Helper to create oscillator layers
        const createLayer = (type: OscillatorType, freq: number, volume: number) =>
        {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.type = type;
            osc.frequency.value = freq;
            gain.gain.value = volume;
            osc.connect(gain);
            gain.connect(this.masterVolume);
            osc.start(now);
            this.musicNodes.push(osc);
            this.musicGains.push(gain);
        };

        //INFO: Create 3 main layers
        createLayer('sine', 55, 0.08);      //NOTE: Bass
        createLayer('triangle', 82.41, 0.05); //NOTE: Mid
        createLayer('sawtooth', 220, 0.02);   //NOTE: Pad

        //INFO: Arpeggio pattern
        [220, 277.18, 329.63, 440].forEach((freq, i) =>
        {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.type = 'square';
            osc.frequency.value = freq;
            const startTime = now + (i * 2);
            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.015, startTime + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.5);
            osc.connect(gain);
            gain.connect(this.masterVolume);
            osc.start(startTime);
            osc.stop(startTime + 1.5);
        });

        //INFO: Loop restart logic
        setTimeout(() =>
        {
            if (this.isMusicPlaying)
            {
                this.musicGains.forEach(gain =>
                {
                    gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 1);
                });
                setTimeout(() =>
                {
                    this.musicNodes.forEach(osc => { try { osc.stop(); } catch (e) {} });
                    this.musicNodes = [];
                    this.musicGains = [];
                    this.createMusicLoop();
                }, 1000);
            }
        }, loopDuration * 1000);
    }

    public dispose()
    {
        this.stopBackgroundMusic();
        this.audioContext.close();
    }
}

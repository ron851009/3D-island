'use strict';
class IslandAudio {
        constructor() {
          this.ctx = null;
          this.master = null;
          this.musicGain = null;
          this.sfxGain = null;
          // Percent of the original mix, independent of the existing master switch.
          this.levels = {music:100, ambience:100, steps:100, effects:100};
          this.outputs = null;
          this.echoes = Object.create(null);
          try {
            const saved=JSON.parse(trialStorage.getItem('island-mix-v1'));
            for(const k of Object.keys(this.levels)){
              const v=saved?.[k];
              if(Number.isInteger(v)&&v>=0&&v<=100)this.levels[k]=v;
            }
          } catch {}
          this.hasVolume=Object.values(this.levels).some(Boolean);
          this.windGain = null;
          this.windFilter = null;
          this.waveGain = null;
          this.enabled = true;
          try{this.enabled=trialStorage.getItem('sound-enabled-v1')!=='off'}catch{}
          this.away=false;
          this.fadeTimer=null;
          this.field=null;
          window.addEventListener('pagehide',()=>{this.away=true;this.sync(true)});
          window.addEventListener('pageshow',()=>{this.away=false;this.sync()});
          document.addEventListener('visibilitychange',()=>this.sync(document.hidden));
          this.started = false;
          this.shards = 0;
          this.lighthouseLit = false;
          this.stepIndex = 0;
          this.musicTimer = null;
          this.footstepTimer = 0;
          this.currentTrack = 'sunset';
          this.lastSceneTrack = 'sunset';
          this.lockedTrack = 'auto'; // 'auto' or specific track id
          this.trackElapsed = 0;
          this.trackOrder = ['sunset', 'ruins', 'night', 'village', 'rainpiano'];
          this.rainGain = null;
        }

        setLevel(key,value){
          if(!Object.hasOwn(this.levels,key)||!Number.isFinite(value))return;
          const level=Math.max(0,Math.min(100,Math.round(value)));
          if(level===this.levels[key])return;
          this.levels[key]=level;
          const wasOn=this.hasVolume;
          this.hasVolume=Object.values(this.levels).some(Boolean);
          if(this.outputs){
            const param=this.outputs[key].gain, now=this.ctx.currentTime;
            // Ramp changes on the audio clock, even on a 30 Hz phone.
            if(this.ctx.state!=='running'){
              param.cancelScheduledValues?.(now);
              param.value=level/100;
            }else{
              if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
              else {
                const v=param.value;
                param.cancelScheduledValues?.(now);
                param.setValueAtTime(v,now);
              }
              param.linearRampToValueAtTime(level/100,now+.024);
            }
          }
          if(wasOn!==this.hasVolume){
            if(this.started)this.sync();
            else if(this.hasVolume)this.init();
          }
        }

        saveLevels(){
          try {trialStorage.setItem('island-mix-v1',JSON.stringify(this.levels));return true}
          catch {return false}
        }

        // Keep each echo return on its own fader, so lowering the music
        // cannot silence a piano key or leave its own delay audible.
        echo(group){
          if(this.echoes[group])return this.echoes[group];
          const delay=this.ctx.createDelay(1),filter=this.ctx.createBiquadFilter(),feedback=this.ctx.createGain();
          delay.delayTime.value=.34;feedback.gain.value=.32;
          filter.type='lowpass';filter.frequency.value=1800;
          delay.connect(filter);filter.connect(feedback);feedback.connect(delay);
          filter.connect(this.outputs[group]);
          return this.echoes[group]=delay;
        }

        route(group,gain,echo=false){
          const bus=this.ctx.createGain();
          bus.gain.value=gain;
          bus.connect(this.outputs[group]);
          if(echo)bus.connect(this.echo(group));
          return bus;
        }

        get effectTone(){
          return this._effectTone||(this.started&&(this._effectTone=this.route('effects',.42,true)));
        }

        audible() {
          return this.enabled && this.hasVolume && !this.away && !document.hidden && this.ctx?.state==='running';
        }

        resume(){
          if(!this.ctx||this.away||document.hidden||!this.enabled||!this.hasVolume)return;
          if(this.ctx.state==='running'||this.ctx.state==='closed')return;
          // iOS may wait for a gesture after an interruption. A subsequent
          // canvas touch can retry without creating another context.
          try{Promise.resolve(this.ctx.resume()).catch(()=>{})}catch{}
        }

        sync(immediate=false){
          if(!this.started)return;
          const ctx=this.ctx,on=this.enabled&&this.hasVolume&&!this.away&&!document.hidden;
          clearTimeout(this.fadeTimer);
          this.master.gain.setTargetAtTime(on ? .72 : 0,ctx.currentTime,on ? .077 : .023);
          if(on){
            this.resume();
            if(this.musicTimer===null)this._startMusicLoop();
            return
          }
          clearInterval(this.musicTimer);this.musicTimer=null;
          const sleep=()=>{
            if(this.enabled&&this.hasVolume&&!this.away&&!document.hidden)return;
            this.field.stop();
            if(ctx.state==='suspended')return;
            // A rapid foreground change can race the async suspend on iOS.
            const settled=()=>this.resume();
            try{Promise.resolve(ctx.suspend()).then(settled,settled)}catch{settled()}
          };
          if(immediate)sleep();
          else this.fadeTimer=setTimeout(sleep,135)
        }

        init() {
          if(!this.enabled||!this.hasVolume||this.away||document.hidden)return;
          if(this.started){this.resume();return}
          const AudioCtx=window.AudioContext||window.webkitAudioContext;
          if(!AudioCtx)return;
          try{this.ctx=new AudioCtx()}catch{return}
          this.master = this.ctx.createGain();
          this.master.gain.value = this.enabled ? 0.72 : 0;
          this.master.connect(this.ctx.destination);

          this.outputs={};
          for(const key of Object.keys(this.levels)){
            const out=this.ctx.createGain();
            out.gain.value=this.levels[key]/100;
            out.connect(this.master);
            this.outputs[key]=out;
          }
          this.musicGain=this.route('music',.42,true);
          this.sfxGain=this.route('effects',.65);
          // Keep the saved steps slider common to the family. Only the
          // player's samples and fallback tones get the extra reduction.
          const stepGain=.65;
          this.stepsGain=this.route('steps',stepGain);
          this.playerStepsGain=this.route('steps',stepGain*.8);
          this.ambientCues=this.route('ambience',.65);
          this._setupNoiseLoops();
          this.field=new IslandSoundscape(this);
          this.started=true;
          this.sync();
        }

        _createNoiseBuffer() {
          const sr = this.ctx.sampleRate;
          const len = sr * 2.5;
          const buf = this.ctx.createBuffer(1, len, sr);
          const data = buf.getChannelData(0);
          let last = 0;
          for (let i = 0; i < len; i++) {
            const white = Math.random() * 2 - 1;
            last = (last + 0.04 * white) / 1.04;
            data[i] = last * 3.2;
          }
          return buf;
        }

        _setupNoiseLoops() {
          const noiseBuf = this._createNoiseBuffer();

          // Ocean waves
          const waveSrc = this.ctx.createBufferSource();
          waveSrc.buffer = noiseBuf;
          waveSrc.loop = true;
          const waveFilter = this.ctx.createBiquadFilter();
          waveFilter.type = 'lowpass';
          waveFilter.frequency.value = 340;
          this.waveGain = this.ctx.createGain();
          this.waveGain.gain.value = 0.08;
          waveSrc.connect(waveFilter);
          waveFilter.connect(this.waveGain);
          this.waveGain.connect(this.outputs.ambience);
          waveSrc.start();

          // Gliding & hilltop wind
          const windSrc = this.ctx.createBufferSource();
          windSrc.buffer = noiseBuf;
          windSrc.loop = true;
          this.windFilter = this.ctx.createBiquadFilter();
          this.windFilter.type = 'bandpass';
          this.windFilter.frequency.value = 520;
          this.windFilter.Q.value = 1.4;
          this.windGain = this.ctx.createGain();
          this.windGain.gain.value = 0.015;
          windSrc.connect(this.windFilter);
          this.windFilter.connect(this.windGain);
          this.windGain.connect(this.outputs.ambience);
          windSrc.start();

          // Gentle Cozy Rain Ambience
          const rainSrc = this.ctx.createBufferSource();
          rainSrc.buffer = noiseBuf;
          rainSrc.loop = true;
          const rainFilter = this.ctx.createBiquadFilter();
          this.rainFilter=rainFilter;
          rainFilter.type = 'bandpass';
          rainFilter.frequency.value = 1150;
          rainFilter.Q.value = 0.6;
          this.rainGain = this.ctx.createGain();
          this.rainGain.gain.value = 0.0001;
          rainSrc.connect(rainFilter);
          rainFilter.connect(this.rainGain);
          this.rainGain.connect(this.outputs.ambience);
          rainSrc.start();
        }

        _playTone(freq, duration, type, volume, target, attack = 0.03) {
          if (!this.audible()) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(volume, now + attack);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

          osc.connect(gain);
          gain.connect(target || this.musicGain);
          osc.start(now);
          osc.stop(now + duration + 0.05);
        }

        _playFilteredTone(freq, duration, type, volume, attack = 0.03, cutoff = 2400) {
          if (!this.audible() || !this.levels.music || freq <= 0) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(cutoff, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(volume, now + attack);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.musicGain);
          osc.start(now);
          osc.stop(now + duration + 0.05);
        }

        _switchTrack(trackId) {
          if (this.currentTrack === trackId) return;
          this.currentTrack = trackId;
          this.trackElapsed = 0;
          this.stepIndex = 0;
          if (this.started && this.enabled && this.hasVolume && !this.away && !document.hidden) this._startMusicLoop();
        }

        _startMusicLoop() {
          // Track 0: Original Warm F Lydian / D minor pentatonic sunset progression (unchanged)
          const sunsetChords = [
            [174.61, 220.0, 261.63, 329.63], // Fmaj7
            [196.0, 246.94, 293.66, 392.0],  // G6
            [146.83, 220.0, 261.63, 329.63], // Dm9
            [130.81, 196.0, 246.94, 329.63]  // Cmaj7
          ];
          const sunsetMelodyScale = [329.63, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99];

          // Track 2: Blossom Ruins Music Box
          const ruinsChords = [
            [146.83, 220.0, 261.63, 349.23],
            [116.54, 174.61, 220.0, 293.66],
            [130.81, 196.0, 261.63, 329.63],
            [146.83, 220.0, 293.66, 329.63]
          ];
          const ruinsMelody = [
            587.33, 0, 659.25, 0, 698.46, 0, 880.0, 0, 783.99, 0, 698.46, 0, 659.25, 0, 0, 0,
            587.33, 0, 523.25, 0, 440.0, 0, 466.16, 0, 523.25, 0, 587.33, 0, 440.0, 0, 0, 0,
            523.25, 0, 587.33, 0, 659.25, 0, 783.99, 0, 659.25, 0, 587.33, 0, 523.25, 0, 0, 0,
            659.25, 0, 698.46, 0, 880.0, 0, 659.25, 0, 587.33, 0, 0, 0, 440.0, 0, 0, 0
          ];

          // Track 4: Starlight Lullaby
          const nightChords = [
            [155.56, 233.08, 293.66, 349.23],
            [130.81, 196.0, 233.08, 311.13],
            [103.83, 155.56, 196.0, 261.63],
            [116.54, 174.61, 233.08, 293.66]
          ];
          const nightMelody = [
            466.16, 0, 0, 587.33, 622.25, 0, 0, 466.16, 523.25, 0, 0, 392.0, 466.16, 0, 0, 0,
            392.0, 0, 466.16, 0, 523.25, 0, 622.25, 0, 587.33, 0, 0, 466.16, 392.0, 0, 0, 0,
            349.23, 0, 392.0, 0, 466.16, 0, 523.25, 0, 622.25, 0, 587.33, 0, 466.16, 0, 0, 0,
            523.25, 0, 466.16, 0, 392.0, 0, 349.23, 0, 311.13, 0, 0, 0, 0, 0, 0, 0
          ];

          // Track 1: Harbor Morning Guitar
          const villageChords = [
            [130.81, 196.0, 261.63, 329.63],
            [196.0, 246.94, 293.66, 392.0],
            [220.0, 261.63, 329.63, 392.0],
            [174.61, 220.0, 261.63, 349.23]
          ];
          const villageMelody = [
            523.25, 0, 587.33, 659.25, 0, 523.25, 659.25, 0, 783.99, 0, 659.25, 587.33, 523.25, 0, 0, 0,
            587.33, 0, 659.25, 783.99, 0, 659.25, 587.33, 0, 493.88, 0, 587.33, 523.25, 493.88, 0, 392.0, 0,
            440.0, 0, 523.25, 659.25, 0, 587.33, 523.25, 0, 440.0, 0, 523.25, 587.33, 523.25, 0, 0, 0,
            698.46, 0, 659.25, 587.33, 0, 523.25, 440.0, 0, 523.25, 0, 587.33, 0, 523.25, 0, 0, 0
          ];
          // Track 5: Rainy Window Felt Piano
          const rainChords = [
            [174.61, 220.0, 261.63, 329.63],
            [164.81, 196.0, 246.94, 293.66],
            [146.83, 174.61, 220.0, 261.63],
            [130.81, 196.0, 246.94, 293.66]
          ];
          const rainMelody = [
            523.25, 0, 0, 659.25, 0, 587.33, 0, 0, 493.88, 0, 523.25, 0, 440.0, 0, 0, 0,
            493.88, 0, 0, 587.33, 0, 523.25, 0, 0, 392.0, 0, 440.0, 0, 493.88, 0, 0, 0,
            440.0, 0, 523.25, 0, 587.33, 0, 0, 523.25, 440.0, 0, 392.0, 0, 349.23, 0, 0, 0,
            392.0, 0, 493.88, 0, 523.25, 0, 0, 0, 493.88, 0, 0, 0, 392.0, 0, 0, 0
          ];

          const stepMs = this.currentTrack === 'ruins' ? 420
            : this.currentTrack === 'night' ? 480
            : this.currentTrack === 'village' ? 325
            : this.currentTrack === 'rainpiano' ? 450 : 360;
          if (this.musicTimer) clearInterval(this.musicTimer);
          this.musicTimer = setInterval(() => {
            if (!this.audible()) return;
            if(!this.levels.music){this.stepIndex++;return}
            const step64 = this.stepIndex % 64;
            const beat = this.stepIndex % 16;

            if (this.currentTrack === 'sunset') {
              const chordIdx = Math.floor(this.stepIndex / 16) % sunsetChords.length;
              const chord = sunsetChords[chordIdx];

              // Warm pad on bar start
              if (beat === 0) {
                chord.forEach((f, idx) => {
                  if (idx < 3 || this.shards >= 2) {
                    this._playTone(f, 4.4, 'sine', 0.065, this.musicGain, 0.55);
                  }
                });
              }

              // Gentle harp arpeggio
              if (beat % 2 === 0) {
                const note = chord[(beat / 2) % chord.length] * 2;
                this._playTone(note, 1.35, 'triangle', 0.045, this.musicGain, 0.02);
              }

              // Extra melodic sparkle as player gathers shards
              if ((this.shards >= 1 || this.lighthouseLit) && (beat === 4 || beat === 10 || beat === 14)) {
                const prob = this.lighthouseLit ? 0.9 : 0.35 + this.shards * 0.08;
                if (Math.random() < prob) {
                  const idx = Math.floor(Math.random() * sunsetMelodyScale.length);
                  const octave = this.shards >= 4 || this.lighthouseLit ? 1 : 0.5;
                  this._playTone(sunsetMelodyScale[idx] * octave, 1.6, 'sine', 0.042, this.musicGain, 0.03);
                }
              }
            } else if (this.currentTrack === 'ruins') {
              const chordIdx = Math.floor(step64 / 16) % ruinsChords.length;
              const chord = ruinsChords[chordIdx];
              const melFreq = ruinsMelody[step64] || 0;
              if (beat === 0) {
                chord.forEach((f) => this._playFilteredTone(f, 5.2, 'sine', 0.05, 0.65, 1400));
              }
              if (beat === 0 || beat === 6 || beat === 10) {
                const n = chord[(beat / 2) % chord.length] * 2;
                this._playFilteredTone(n, 1.6, 'triangle', 0.048, 0.008, 2800);
              }
              if (melFreq > 0) {
                this._playFilteredTone(melFreq, 1.8, 'sine', 0.068, 0.006, 4800);
                this._playFilteredTone(melFreq * 2, 0.7, 'sine', 0.02, 0.005, 5200);
              }
            } else if (this.currentTrack === 'night') {
              const chordIdx = Math.floor(step64 / 16) % nightChords.length;
              const chord = nightChords[chordIdx];
              const melFreq = nightMelody[step64] || 0;
              if (beat === 0) {
                chord.forEach((f) => this._playFilteredTone(f, 6.2, 'sine', 0.055, 0.8, 1100));
                this._playFilteredTone(chord[0] * 0.5, 4.5, 'sine', 0.075, 0.4, 500);
              }
              if (beat === 2 || beat === 6 || beat === 12) {
                const n = chord[(beat / 2) % chord.length] * 2;
                this._playFilteredTone(n, 1.5, 'sine', 0.045, 0.008, 1900);
              }
              if (melFreq > 0) {
                this._playFilteredTone(melFreq, 2.2, 'sine', 0.064, 0.025, 2200);
              }
            } else if (this.currentTrack === 'village') {
              const chordIdx = Math.floor(step64 / 16) % villageChords.length;
              const chord = villageChords[chordIdx];
              const melFreq = villageMelody[step64] || 0;
              if (beat === 0 || beat === 8) this._playFilteredTone(chord[0] * 0.5, 1.2, 'triangle', 0.09, 0.02, 700);
              const arpOrder = [0, 1, 2, 3, 2, 1, 2, 3];
              if (beat % 2 === 0) {
                const n = chord[arpOrder[(beat / 2) % arpOrder.length]] * 2;
                this._playFilteredTone(n, 0.85, 'triangle', 0.05, 0.01, 2400);
              }
              if (melFreq > 0) this._playFilteredTone(melFreq, 0.95, 'sine', 0.068, 0.035, 3000);
            } else if (this.currentTrack === 'rainpiano') {
              const chordIdx = Math.floor(step64 / 16) % rainChords.length;
              const chord = rainChords[chordIdx];
              const melFreq = rainMelody[step64] || 0;
              if (beat === 0) {
                chord.forEach((f, idx) => {
                  setTimeout(() => this._playFilteredTone(f, 4.2, 'triangle', 0.042, 0.04, 980), idx * 55);
                });
              }
              if (beat === 8) {
                this._playFilteredTone(chord[1] * 2, 2.2, 'sine', 0.038, 0.02, 1300);
              }
              if (melFreq > 0) {
                this._playFilteredTone(melFreq, 2.1, 'triangle', 0.056, 0.02, 1450);
              }
            }

            this.stepIndex++;
          }, stepMs);
        }

        setTrackLock(trackId) {
          this.lockedTrack = trackId;
          if (trackId !== 'auto') {
            this._switchTrack(trackId);
          }
        }

        playWhaleSong() {
          if (!this.audible() || !this.levels.ambience) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(165, now);
          osc.frequency.exponentialRampToValueAtTime(118, now + 1.8);
          osc.frequency.exponentialRampToValueAtTime(142, now + 3.2);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.085, now + 0.65);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
          osc.connect(gain);
          if(!this.whaleGain)this.whaleGain=this.route('ambience',.42,true);
          gain.connect(this.whaleGain);
          osc.start(now);
          osc.stop(now + 3.5);
        }

        updateEnvironment(time, glideSpeed, altitude, dt = 0.016, sceneTrack = 'sunset', isRaining = false) {
          if (!this.started || !this.audible()) return;
          if (this.lockedTrack !== 'auto') {
            if (this.currentTrack !== this.lockedTrack) this._switchTrack(this.lockedTrack);
          } else if (sceneTrack !== this.lastSceneTrack) {
            this.lastSceneTrack = sceneTrack;
            this._switchTrack(sceneTrack);
          } else {
            this.trackElapsed += dt;
            if (this.trackElapsed >= 58 && (this.stepIndex % 16 === 0)) {
              const nextIdx = (this.trackOrder.indexOf(this.currentTrack) + 1) % this.trackOrder.length;
              this._switchTrack(this.trackOrder[nextIdx]);
            }
          }
          this.field.mix(time,glideSpeed,altitude,isRaining);
        }

        playFootstep(inWater) {
          if (!this.audible() || !this.levels.steps || this.field.step(inWater)) return;
          if (inWater) {
            this._playTone(210 + Math.random() * 80, 0.14, 'sine', 0.042, this.playerStepsGain, 0.01);
          } else {
            this._playTone(95 + Math.random() * 35, 0.07, 'triangle', 0.033, this.playerStepsGain, 0.005);
          }
        }

        playJump(isDouble) {
          if (!this.audible() || !this.levels.effects) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          const base = isDouble ? 360 : 220;
          osc.frequency.setValueAtTime(base, now);
          osc.frequency.exponentialRampToValueAtTime(base * 1.85, now + 0.16);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.2);
        }

        playGlideOpen() {
          if (!this.audible() || !this.levels.effects) return;
          this._playTone(440, 0.25, 'triangle', 0.09, this.sfxGain, 0.02);
          this._playTone(659.25, 0.35, 'sine', 0.07, this.sfxGain, 0.04);
        }

        playPianoNote(freq) {
          if (!this.audible() || !this.levels.effects) return;
          this._playTone(freq, 1.35, 'triangle', 0.14, this.effectTone, 0.012);
          this._playTone(freq * 2.0, 0.85, 'sine', 0.055, this.effectTone, 0.015);
        }

        playShardCollect(count) {
          this.shards = count;
          if (!this.audible() || !this.levels.effects) return;
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((n, i) => {
            setTimeout(() => {
              this._playTone(n * (1 + count * 0.02), 0.75, 'sine', 0.13, this.effectTone, 0.015);
            }, i * 75);
          });
        }

        playLighthouseRekindle() {
          this.lighthouseLit = true;
          if (!this.audible() || !this.levels.effects) return;
          const fanfare = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
          fanfare.forEach((n, i) => {
            setTimeout(() => {
              this._playTone(n, 2.8, 'triangle', 0.11, this.effectTone, 0.04);
              this._playTone(n * 0.5, 3.0, 'sine', 0.09, this.effectTone, 0.06);
            }, i * 110);
          });
        }

        playRingPass(index, complete) {
          if (!this.audible() || !this.levels.effects) return;
          const scale = [523.25, 587.33, 659.25, 783.99, 1046.5];
          const base = scale[Math.min(index, scale.length - 1)];
          this._playTone(base, 0.45, 'triangle', 0.14, this.effectTone, 0.01);
          this._playTone(base * 1.5, 0.55, 'sine', 0.09, this.effectTone, 0.02);
          if (complete) {
            [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
              setTimeout(() => this._playTone(n, 1.1, 'sine', 0.12, this.effectTone, 0.02), i * 80);
            });
          }
        }

        playSplash() {
          if (!this.audible() || !this.levels.effects) return;
          this._playTone(170, 0.18, 'sine', 0.1, this.sfxGain, 0.008);
          this._playTone(320, 0.12, 'triangle', 0.06, this.sfxGain, 0.01);
        }

        playAnimalSound(species) {
          if (!this.audible() || !this.levels.effects) return;
          const now = this.ctx.currentTime;
          if (species === 'fox') {
            // Playful fox yip / chirp
            this._playTone(680, 0.12, 'triangle', 0.12, this.sfxGain, 0.01);
            setTimeout(() => this._playTone(940, 0.16, 'sine', 0.11, this.sfxGain, 0.01), 95);
          } else if (species === 'deer') {
            // Gentle warm bell-like deer chime
            this._playTone(523.25, 0.32, 'sine', 0.11, this.effectTone, 0.02);
            setTimeout(() => this._playTone(659.25, 0.42, 'triangle', 0.1, this.effectTone, 0.02), 110);
          } else if (species === 'crab') {
            // Cute double pincer clack
            this._playTone(420, 0.06, 'square', 0.06, this.sfxGain, 0.005);
            setTimeout(() => this._playTone(560, 0.06, 'square', 0.06, this.sfxGain, 0.005), 75);
          } else if (species === 'cat') {
            // Warm melodic shrine-cat meow chime
            this._playTone(620, 0.16, 'sine', 0.12, this.sfxGain, 0.015);
            setTimeout(() => this._playTone(790, 0.22, 'triangle', 0.11, this.sfxGain, 0.015), 95);
            setTimeout(() => this._playTone(660, 0.18, 'sine', 0.08, this.sfxGain, 0.015), 210);
          } else if (species === 'sheep') {
            // Gentle soft sheep baa
            this._playTone(340, 0.18, 'triangle', 0.11, this.sfxGain, 0.015);
            setTimeout(() => this._playTone(310, 0.22, 'sine', 0.10, this.sfxGain, 0.015), 110);
          } else if (species === 'hen') {
            // Cute double hen cluck
            this._playTone(540, 0.08, 'triangle', 0.09, this.sfxGain, 0.008);
            setTimeout(() => this._playTone(680, 0.10, 'triangle', 0.09, this.sfxGain, 0.008), 85);
          } else if (species === 'farm') {
            // Cozy sparkling garden chime
            this._playTone(523.25, 0.18, 'sine', 0.11, this.effectTone, 0.01);
            setTimeout(() => this._playTone(783.99, 0.26, 'sine', 0.11, this.effectTone, 0.01), 80);
          } else {
            // Happy rabbit hop chirp
            this._playTone(587.33, 0.14, 'sine', 0.11, this.sfxGain, 0.01);
            setTimeout(() => this._playTone(880, 0.18, 'sine', 0.1, this.sfxGain, 0.01), 85);
          }
        }

        playSeagull() {
          if (!this.audible() || !this.levels.ambience || this.field.gull()) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          const base = 1350 + Math.random() * 280;
          osc.frequency.setValueAtTime(base, now);
          osc.frequency.exponentialRampToValueAtTime(base * 1.24, now + 0.14);
          osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.44);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.022, now + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
          osc.connect(gain);
          gain.connect(this.echo('ambience'));
          osc.start(now);
          osc.stop(now + 0.5);
        }

        toggle() {
          this.enabled = !this.enabled;
          try{trialStorage.setItem('sound-enabled-v1',this.enabled?'on':'off')}catch{}
          if(this.started)this.sync();else if(this.enabled)this.init();
          return this.enabled;
        }
      }
const audio = new IslandAudio();

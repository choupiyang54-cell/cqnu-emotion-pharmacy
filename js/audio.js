/**
 * 混合音频引擎：真实校园 MP3 配乐/音效 + Web Audio API 交互微音效
 * - 开场 BGM（开场.mp3）：首页至生成药方前低音量循环，支持右上角小喇叭随时静音
 * - 药方 BGM（药方.mp3）：生成处方单及实景直达转场页持续轻柔播放
 * - 详情页环境音：进入查看药材详情时暂停配乐，仅播放真实录制的湖水/鸟叫/猫咪呼噜/猫咪叫声等场景音效
 */

const BGM_TRACKS = {
  opening: 'assets/audio/opening.mp3',
  prescription: 'assets/audio/prescription.mp3'
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.globalMuted = false;
    this.sceneMuted = false;
    this.bgmVolume = 0.24;   // 默认低音量，轻柔不刺耳
    this.sceneVolume = 0.42; // 详情页环境音默认低音量

    this.uiGain = null;
    this.sceneGain = null;

    this.bgmAudios = {};
    this.currentBgmName = null;
    this.pendingBgmName = null;

    this.ambientAudios = [];
    this.ambientNodes = [];
    this.ambientTimers = [];
    this.currentScene = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.uiGain = this.ctx.createGain();
      this.uiGain.gain.value = this.globalMuted ? 0 : 0.65;
      this.uiGain.connect(this.ctx.destination);

      this.sceneGain = this.ctx.createGain();
      this.sceneGain.gain.value = this.getEffectiveSceneGain();
      this.sceneGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _getBgmAudio(name) {
    if (!BGM_TRACKS[name]) return null;
    if (!this.bgmAudios[name]) {
      // 优先复用 HTML 中带 autoplay 的开场音频标签，避免重复创建或打断微信自动播放
      const domEl = name === 'opening' ? document.getElementById('bgmOpeningAudio') : null;
      const audio = domEl || new Audio(BGM_TRACKS[name]);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.globalMuted ? 0 : this.bgmVolume;
      this.bgmAudios[name] = audio;
    }
    return this.bgmAudios[name];
  }

  /** 播放指定 BGM（opening | prescription），自动停止其他 BGM */
  playBgm(name, restart = false) {
    if (!BGM_TRACKS[name]) return Promise.resolve(false);
    const existing = this._getBgmAudio(name);
    if (this.currentBgmName === name && !restart) {
      if (existing && existing.paused && !this.globalMuted) {
        return existing.play().then(() => {
          this.pendingBgmName = null;
          return true;
        }).catch(() => {
          this.pendingBgmName = name;
          return false;
        });
      }
      return Promise.resolve(!this.globalMuted);
    }

    // 停止其他 BGM
    Object.entries(this.bgmAudios).forEach(([key, audio]) => {
      if (key !== name) {
        audio.pause();
        audio.currentTime = 0;
      }
    });

    this.currentBgmName = name;
    this.pendingBgmName = name;

    const target = existing;
    if (!target) return Promise.resolve(false);
    // 如果 DOM 里的 opening 音频已经在自动播放且不需要重置，保持无缝续播
    if (restart && target.paused) {
      try { target.currentTime = 0; } catch (_) {}
    } else if (restart && name !== 'opening') {
      try { target.currentTime = 0; } catch (_) {}
    }
    target.volume = this.globalMuted ? 0 : this.bgmVolume;

    if (!this.globalMuted) {
      if (!target.paused) {
        this.pendingBgmName = null;
        return Promise.resolve(true);
      }
      const p = target.play();
      if (p && typeof p.then === 'function') {
        return p.then(() => {
          this.pendingBgmName = null;
          return true;
        }).catch(() => {
          // 浏览器首次自动播放策略受限，等待用户首次触碰后自动解锁
          this.pendingBgmName = name;
          return false;
        });
      }
    }
    return Promise.resolve(false);
  }

  /** 仅暂停当前 BGM（例如进入详情页听场景环境音时） */
  pauseBgm() {
    if (this.currentBgmName && this.bgmAudios[this.currentBgmName]) {
      this.bgmAudios[this.currentBgmName].pause();
    }
  }

  /** 恢复当前 BGM */
  resumeBgm() {
    if (this.globalMuted || !this.currentBgmName) return;
    const audio = this.bgmAudios[this.currentBgmName];
    if (audio && audio.paused) {
      audio.volume = this.bgmVolume;
      audio.play().catch(() => { this.pendingBgmName = this.currentBgmName; });
    }
  }

  stopBgm() {
    Object.values(this.bgmAudios).forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });
    this.currentBgmName = null;
    this.pendingBgmName = null;
  }

  /** 首次用户手势时解锁被浏览器拦截的 BGM 与 AudioContext */
  unlockAudio() {
    this.ensureContext();
    if (!this.globalMuted && this.pendingBgmName && !this.currentScene) {
      const name = this.pendingBgmName;
      const audio = this._getBgmAudio(name);
      if (audio && audio.paused) {
        audio.volume = this.bgmVolume;
        audio.play().then(() => {
          this.pendingBgmName = null;
        }).catch(() => {});
      }
    }
  }

  getEffectiveSceneGain() {
    if (this.globalMuted || this.sceneMuted) return 0;
    return this.sceneVolume;
  }

  _syncAllAudioVolumes() {
    const effBgm = this.globalMuted ? 0 : this.bgmVolume;
    Object.values(this.bgmAudios).forEach(audio => {
      audio.volume = effBgm;
      if (this.globalMuted && !audio.paused) {
        audio.pause();
      }
    });
    if (!this.globalMuted && this.currentBgmName && !this.currentScene) {
      const cur = this.bgmAudios[this.currentBgmName];
      if (cur && cur.paused) {
        cur.play().catch(() => { this.pendingBgmName = this.currentBgmName; });
      }
    }

    const effScene = this.getEffectiveSceneGain();
    this.ambientAudios.forEach(item => {
      item.audio.volume = Math.max(0, Math.min(1, effScene * item.gainScale));
    });
  }

  setGlobalMuted(muted) {
    this.globalMuted = muted;
    if (this.ctx) {
      const now = this.ctx.currentTime;
      this.uiGain.gain.setTargetAtTime(muted ? 0 : 0.65, now, 0.06);
      this.sceneGain.gain.setTargetAtTime(this.getEffectiveSceneGain(), now, 0.06);
    }
    this._syncAllAudioVolumes();
  }

  setSceneMuted(muted) {
    this.sceneMuted = muted;
    if (this.ctx && this.sceneGain) {
      this.sceneGain.gain.setTargetAtTime(this.getEffectiveSceneGain(), this.ctx.currentTime, 0.06);
    }
    this._syncAllAudioVolumes();
  }

  setSceneVolume(val) {
    this.sceneVolume = Math.max(0, Math.min(1, val));
    if (this.sceneVolume > 0 && this.sceneMuted) {
      this.sceneMuted = false;
    }
    if (this.ctx && this.sceneGain) {
      this.sceneGain.gain.setTargetAtTime(this.getEffectiveSceneGain(), this.ctx.currentTime, 0.05);
    }
    this._syncAllAudioVolumes();
  }

  createSoftNoiseBuffer(seconds = 2, type = 'white') {
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, Math.floor(sampleRate * seconds), sampleRate);
    const data = buffer.getChannelData(0);
    if (type === 'brown') {
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.025 * w) / 1.025;
        data[i] = last * 2.2;
      }
    } else {
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return buffer;
  }

  // ===== UI 交互微音效 =====

  playDoorOpen() {
    if (this.globalMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    // 柔和木门推开质感 + 欢迎铃音
    const creak = this.ctx.createBufferSource();
    creak.buffer = this.createSoftNoiseBuffer(0.35, 'brown');
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(320, now);
    lp.frequency.linearRampToValueAtTime(160, now + 0.32);
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(0.001, now);
    cg.gain.linearRampToValueAtTime(0.14, now + 0.08);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    creak.connect(lp);
    lp.connect(cg);
    cg.connect(this.uiGain);
    creak.start(now);
    creak.stop(now + 0.35);

    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.1 + idx * 0.09);
      g.gain.setValueAtTime(0.001, now + 0.1 + idx * 0.09);
      g.gain.exponentialRampToValueAtTime(0.08, now + 0.1 + idx * 0.09 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.1 + idx * 0.09 + 0.85);
      osc.connect(g);
      g.connect(this.uiGain);
      osc.start(now + 0.1 + idx * 0.09);
      osc.stop(now + 0.1 + idx * 0.09 + 0.9);
    });
  }

  playSlotTick() {
    if (this.globalMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520 + Math.random() * 160, now);
    g.gain.setValueAtTime(0.025, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
    osc.connect(g);
    g.connect(this.uiGain);
    osc.start(now);
    osc.stop(now + 0.026);
  }

  playSlotStop(stepIdx = 0) {
    if (this.globalMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const notes = [523.25, 587.33, 659.25, 783.99];
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(notes[stepIdx % notes.length], now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.uiGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /** 撕出挂号单的逼真纸张撕裂音效 */
  playPaperTear() {
    if (this.globalMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const dur = 0.48;
    const src = this.ctx.createBufferSource();
    src.buffer = this.createSoftNoiseBuffer(dur, 'white');

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(4200, now + 0.22);
    bp.frequency.exponentialRampToValueAtTime(2100, now + dur);
    bp.Q.value = 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.05);
    g.gain.setValueAtTime(0.18, now + 0.14);
    g.gain.linearRampToValueAtTime(0.28, now + 0.26);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.uiGain);
    src.start(now);
    src.stop(now + dur);

    // 撕完后的轻柔提示叮咚
    const chime = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(880, now + 0.36);
    cg.gain.setValueAtTime(0.001, now + 0.36);
    cg.gain.linearRampToValueAtTime(0.09, now + 0.38);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    chime.connect(cg);
    cg.connect(this.uiGain);
    chime.start(now + 0.36);
    chime.stop(now + 0.85);
  }

  playPop(pitch = 480) {
    if (this.globalMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.38, now + 0.06);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(this.uiGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playTick() {
    if (this.globalMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, now);
    g.gain.setValueAtTime(0.025, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
    osc.connect(g);
    g.connect(this.uiGain);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  playBrewing() {
    if (this.globalMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    [392, 493.88, 587.33, 659.25].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.22);
      g.gain.setValueAtTime(0.001, now + i * 0.22);
      g.gain.linearRampToValueAtTime(0.075, now + i * 0.22 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.22 + 0.42);
      osc.connect(g);
      g.connect(this.uiGain);
      osc.start(now + i * 0.22);
      osc.stop(now + i * 0.22 + 0.45);
    });
  }

  playShutterAndPrint() {
    if (this.globalMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    [0, 0.065].forEach(offset => {
      const src = this.ctx.createBufferSource();
      src.buffer = this.createSoftNoiseBuffer(0.12, 'white');
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = offset === 0 ? 2400 : 1700;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.045);
      src.connect(f);
      f.connect(g);
      g.connect(this.uiGain);
      src.start(now + offset);
      src.stop(now + offset + 0.05);
    });
  }

  playRechargeSuccess() {
    if (this.globalMuted) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.12;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.2);
      osc.connect(g);
      g.connect(this.uiGain);
      osc.start(t);
      osc.stop(t + 1.25);
    });
  }

  // ===== 独立场景环境音（结合真实 MP3 音效） =====

  _addLoopMp3(src, gainScale = 1.0, loop = true) {
    const audio = new Audio(src);
    audio.loop = loop;
    audio.volume = Math.max(0, Math.min(1, this.getEffectiveSceneGain() * gainScale));
    this.ambientAudios.push({ audio, gainScale });
    audio.play().catch(() => {});
    return audio;
  }

  stopAmbient() {
    this.ambientTimers.forEach(t => {
      clearInterval(t);
      clearTimeout(t);
    });
    this.ambientTimers = [];

    this.ambientAudios.forEach(item => {
      try {
        item.audio.pause();
        item.audio.currentTime = 0;
      } catch (_) {}
    });
    this.ambientAudios = [];

    this.ambientNodes.forEach(node => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (_) {}
    });
    this.ambientNodes = [];
    this.currentScene = null;
  }

  playSceneAmbient(sceneType) {
    this.ensureContext();
    this.stopAmbient();
    this.currentScene = sceneType;

    switch (sceneType) {
      case 'lake':
        // 真实湖水.mp3 + 间歇真实鸟叫声.mp3
        this._addLoopMp3('assets/audio/lake.mp3', 0.85, true);
        this._scheduleBirdCalls(0.45);
        break;
      case 'cat':
        // 真实猫咪呼噜.mp3 循环 + 初次与间歇真实猫咪叫声.mp3
        this._addLoopMp3('assets/audio/cat_purr.mp3', 0.9, true);
        this._scheduleCatMeow();
        break;
      case 'road':
        // 真实鸟叫声.mp3 + 柔和微风树叶声
        this._addLoopMp3('assets/audio/bird.mp3', 0.52, true);
        this._playRoadGentleLeaves();
        break;
      case 'library':
        this._playLibraryPageTurn();
        break;
      case 'canteen':
        this._playCanteenCutleryAndMurmur();
        break;
      case 'basketball':
        this._playBasketballBounce();
        this._scheduleBirdCalls(0.25);
        break;
      default:
        this._addLoopMp3('assets/audio/bird.mp3', 0.45, true);
        this._playRoadGentleLeaves();
    }
  }

  _scheduleBirdCalls(scale = 0.45) {
    const trigger = () => {
      if (!this.currentScene) return;
      const bird = this._addLoopMp3('assets/audio/bird.mp3', scale, false);
      const stopTid = setTimeout(() => {
        try { bird.pause(); bird.currentTime = 0; } catch (_) {}
      }, 4200);
      this.ambientTimers.push(stopTid);

      const nextTid = setTimeout(trigger, 7500 + Math.random() * 4000);
      this.ambientTimers.push(nextTid);
    };
    const first = setTimeout(trigger, 900);
    this.ambientTimers.push(first);
  }

  _scheduleCatMeow() {
    const trigger = () => {
      if (this.currentScene !== 'cat') return;
      this._addLoopMp3('assets/audio/cat_meow.mp3', 0.65, false);
      const nextTid = setTimeout(trigger, 6500 + Math.random() * 4500);
      this.ambientTimers.push(nextTid);
    };
    const first = setTimeout(trigger, 450);
    this.ambientTimers.push(first);
  }

  _playLibraryPageTurn() {
    const triggerFlip = () => {
      if (this.currentScene !== 'library' || !this.ctx) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.createSoftNoiseBuffer(0.38, 'white');

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1900, now);
      bp.frequency.exponentialRampToValueAtTime(3400, now + 0.14);
      bp.frequency.exponentialRampToValueAtTime(1400, now + 0.34);
      bp.Q.value = 1.6;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.04, now + 0.18);
      g.gain.linearRampToValueAtTime(0.11, now + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.36);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.sceneGain);
      src.start(now);
      src.stop(now + 0.38);

      const tid = setTimeout(triggerFlip, 2200 + Math.random() * 2400);
      this.ambientTimers.push(tid);
    };
    const first = setTimeout(triggerFlip, 350);
    this.ambientTimers.push(first);
  }

  _playBasketballBounce() {
    let stepInPattern = 0;
    const intervals = [480, 480, 520, 1150, 460, 460, 980];

    const bounce = () => {
      if (this.currentScene !== 'basketball' || !this.ctx) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(155, now);
      osc.frequency.exponentialRampToValueAtTime(54, now + 0.095);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(this.sceneGain);
      osc.start(now);
      osc.stop(now + 0.2);

      const slap = this.ctx.createBufferSource();
      slap.buffer = this.createSoftNoiseBuffer(0.04, 'white');
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 950;
      bp.Q.value = 1.8;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.09, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      slap.connect(bp);
      bp.connect(sg);
      sg.connect(this.sceneGain);
      slap.start(now);
      slap.stop(now + 0.038);

      const wait = intervals[stepInPattern % intervals.length] + (Math.random() * 50 - 25);
      stepInPattern++;
      const tid = setTimeout(bounce, wait);
      this.ambientTimers.push(tid);
    };
    const start = setTimeout(bounce, 250);
    this.ambientTimers.push(start);
  }

  _playRoadGentleLeaves() {
    const breeze = () => {
      if (this.currentScene !== 'road' || !this.ctx) return;
      const now = this.ctx.currentTime;
      const dur = 2.6;
      const src = this.ctx.createBufferSource();
      src.buffer = this.createSoftNoiseBuffer(dur, 'white');

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(1600, now);
      hp.frequency.linearRampToValueAtTime(2400, now + 1.1);
      hp.frequency.linearRampToValueAtTime(1400, now + dur);
      hp.Q.value = 1.4;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(0.055, now + 1.0);
      g.gain.exponentialRampToValueAtTime(0.0005, now + dur);

      src.connect(hp);
      hp.connect(g);
      g.connect(this.sceneGain);
      src.start(now);
      src.stop(now + dur);

      const tid = setTimeout(breeze, 2800 + Math.random() * 1400);
      this.ambientTimers.push(tid);
    };
    breeze();
  }

  _playCanteenCutleryAndMurmur() {
    const murmurSrc = this.ctx.createBufferSource();
    murmurSrc.buffer = this.createSoftNoiseBuffer(4, 'brown');
    murmurSrc.loop = true;

    const formant = this.ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.value = 540;
    formant.Q.value = 2.2;

    const lfo = this.ctx.createOscillator();
    const lfoG = this.ctx.createGain();
    lfo.frequency.value = 0.55;
    lfoG.gain.value = 95;
    lfo.connect(lfoG);
    lfoG.connect(formant.frequency);

    const mg = this.ctx.createGain();
    mg.gain.value = 0.065;

    murmurSrc.connect(formant);
    formant.connect(mg);
    mg.connect(this.sceneGain);
    murmurSrc.start();
    lfo.start();
    this.ambientNodes.push(murmurSrc, formant, lfo, lfoG, mg);

    const clink = () => {
      if (this.currentScene !== 'canteen' || !this.ctx) return;
      const now = this.ctx.currentTime;
      const base = 2400 + Math.random() * 900;
      [1, 1.52].forEach((ratio, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * ratio, now);
        g.gain.setValueAtTime(idx === 0 ? 0.045 : 0.02, now);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.16);
        osc.connect(g);
        g.connect(this.sceneGain);
        osc.start(now);
        osc.stop(now + 0.18);
      });

      const tid = setTimeout(clink, 1900 + Math.random() * 2400);
      this.ambientTimers.push(tid);
    };
    const firstClink = setTimeout(clink, 600);
    this.ambientTimers.push(firstClink);
  }
}

export const soundEngine = new SoundEngine();

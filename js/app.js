import {
  PLACES,
  getEmotionsByRole,
  pickRandomPhoto,
  generatePrescription
} from './data.js';
import { soundEngine } from './audio.js';
import { renderPrescriptionPosterJPG } from './poster.js';

// ===== 全局状态 =====
const state = {
  nickname: '',
  regNumber: '2048',
  role: null, // 'undergrad' | 'postgrad'，在药房大厅选择
  selectedEmotions: [],
  pressure: 88,
  battery: 18,
  social: 26,
  seedOffset: 0,
  currentRx: null,
  activeDetailPlace: null,
  activeDetailRoleLabel: '主药详情',
  sceneSoundPlaying: false,
  posterDataUrl: '',
  globalMuted: false,

  // 定时器管理
  splashRevealTimer: null,
  splashRevealed: false,
  slotTimers: [],
  regTicketTimer: null,
  autoJumpTimer: null,
  autoJumpInterval: null,
  autoJumpConsumed: false,
  realSceneSlideTimer: null,
  detailSlideTimer: null
};

const $ = id => document.getElementById(id);
const appShell = $('appShell');
const screens = {
  splash: $('screenSplash'),
  lobby: $('screenLobby'),
  emotion: $('screenEmotion'),
  pulse: $('screenPulse'),
  result: $('screenResult'),
  realScene: $('screenRealScene'),
  detail: $('screenDetail')
};

// ===== 辅助渲染：单张实景照片 =====
function renderSinglePhoto(container, photoUrl, placeName) {
  container.innerHTML = '';
  const img = document.createElement('img');
  img.className = 'real-photo-img';
  img.src = photoUrl;
  img.alt = `重庆师范大学大学城校区 · ${placeName}实景`;
  container.appendChild(img);
}

function clearRealSceneSlideshow() {
  if (state.realSceneSlideTimer) {
    clearInterval(state.realSceneSlideTimer);
    state.realSceneSlideTimer = null;
  }
}

function clearDetailSlideshow() {
  if (state.detailSlideTimer) {
    clearInterval(state.detailSlideTimer);
    state.detailSlideTimer = null;
  }
}

function clearSlotTimers() {
  state.slotTimers.forEach(t => {
    clearTimeout(t);
    clearInterval(t);
  });
  state.slotTimers = [];
}

function clearRegTicketTimer() {
  if (state.regTicketTimer) {
    clearTimeout(state.regTicketTimer);
    state.regTicketTimer = null;
  }
}

function clearAutoJumpTimers() {
  if (state.autoJumpTimer) {
    clearTimeout(state.autoJumpTimer);
    state.autoJumpTimer = null;
  }
  if (state.autoJumpInterval) {
    clearInterval(state.autoJumpInterval);
    state.autoJumpInterval = null;
  }
}

function switchScreen(name) {
  if (name !== 'detail') {
    stopDetailSound();
    clearDetailSlideshow();
  }
  if (name !== 'result') {
    clearAutoJumpTimers();
  }
  if (name !== 'realScene') {
    clearRealSceneSlideshow();
  }
  if (name !== 'lobby') {
    clearSlotTimers();
    clearRegTicketTimer();
    $('regTicketOverlay').classList.remove('show');
  }

  if (name !== 'splash') {
    const video = $('splashVideo');
    if (video && !video.paused) video.pause();
  }

  appShell.classList.toggle('on-splash', name === 'splash');

  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle('active', key === name);
    if (key === name) el.scrollTop = 0;
  });
}

function inkTransitionTo(targetScreen, onMidpoint) {
  const layer = $('inkTransitionLayer');
  layer.classList.add('active');
  setTimeout(() => {
    if (onMidpoint) onMidpoint();
    switchScreen(targetScreen);
    setTimeout(() => {
      layer.classList.remove('active');
    }, 180);
  }, 560);
}

function updateMiniBattery(val, forceGreen = false) {
  const fill = $('miniBatteryFill');
  const txt = $('miniBatteryText');
  fill.style.width = `${Math.max(8, Math.min(100, val))}%`;
  txt.textContent = `${Math.round(val)}%`;
  if (forceGreen || val >= 75) {
    fill.style.background = '#34c77b';
  } else if (val >= 40) {
    fill.style.background = '#f4b942';
  } else {
    fill.style.background = '#ef6351';
  }
}

// ===== 1. 首页动态视频 + 第 6 秒渐显文案与按钮 + 开场音乐 =====
function revealSplashUI() {
  if (state.splashRevealed) return;
  state.splashRevealed = true;
  if (state.splashRevealTimer) {
    clearTimeout(state.splashRevealTimer);
    state.splashRevealTimer = null;
  }
  $('splashContent').classList.add('revealed');
  $('splashVignette').classList.add('revealed');
}

function syncSplashAudioState() {
  const video = $('splashVideo');
  if (!video) return;
  video.volume = 0.35;
  video.muted = state.globalMuted;
}

function hideSoundUnlockPill() {
  $('soundUnlockPill').classList.add('hidden');
}

function showSoundUnlockPill() {
  if (!state.globalMuted) {
    $('soundUnlockPill').classList.remove('hidden');
  }
}

async function tryPlaySplashWithSound(resetTime = false) {
  const video = $('splashVideo');
  if (!video) return;

  if (resetTime && video.paused) {
    try { video.currentTime = 0; } catch (_) {}
  }

  video.volume = 0.35;
  video.muted = state.globalMuted;

  try {
    if (video.paused) {
      await video.play();
    }
  } catch (_) {
    // 浏览器策略拦截了有声视频自动播放：先静音保证视频流畅播放
    video.muted = true;
    video.play().catch(() => {});
  }

  await soundEngine.playBgm('opening', resetTime);
  // 默认不弹出「轻触开启声音」胶囊，保持开屏画面干净；若被系统拦截则在首次触碰时静默续播
  hideSoundUnlockPill();
}

function startSplashIntro(waitSixSeconds = true) {
  const content = $('splashContent');
  const vignette = $('splashVignette');

  if (state.splashRevealTimer) {
    clearTimeout(state.splashRevealTimer);
    state.splashRevealTimer = null;
  }

  if (waitSixSeconds) {
    state.splashRevealed = false;
    content.classList.remove('revealed');
    vignette.classList.remove('revealed');

    // 兜底 6 秒定时器（正常由视频 currentTime >= 6 精准触发）
    state.splashRevealTimer = setTimeout(() => {
      revealSplashUI();
    }, 6150);
  } else {
    revealSplashUI();
  }

  // 默认尝试直接有声播放视频与开场音乐
  tryPlaySplashWithSound(waitSixSeconds);
}

function initSplashVideo() {
  const video = $('splashVideo');
  video.addEventListener('timeupdate', () => {
    if (!state.splashRevealed && video.currentTime >= 6) {
      revealSplashUI();
    }
  });

  // 微信内置浏览器自动触发有声播放（兼容 WeixinJSBridge 已就绪与尚未就绪两种时机）
  const triggerWechatAutoPlay = () => {
    if (state.globalMuted || !screens.splash.classList.contains('active')) return;
    if (window.WeixinJSBridge && window.WeixinJSBridge.invoke) {
      window.WeixinJSBridge.invoke('getNetworkType', {}, () => {
        tryPlaySplashWithSound(false);
      });
    } else {
      tryPlaySplashWithSound(false);
    }
  };
  if (window.WeixinJSBridge) {
    triggerWechatAutoPlay();
  } else {
    document.addEventListener('WeixinJSBridgeReady', triggerWechatAutoPlay, false);
  }
  window.addEventListener('pageshow', () => {
    if (!state.globalMuted && screens.splash.classList.contains('active')) {
      tryPlaySplashWithSound(false);
    }
  });

  startSplashIntro(true);
}

// 开屏柔和萤火粒子
function initFireflies() {
  const canvas = $('fireflyCanvas');
  const ctx = canvas.getContext('2d');
  let w, h;
  const particles = Array.from({ length: 20 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.3 + Math.random() * 2.1,
    vx: (Math.random() - 0.5) * 0.00045,
    vy: -0.0002 - Math.random() * 0.00055,
    phase: Math.random() * Math.PI * 2
  }));

  function resize() {
    w = canvas.width = canvas.offsetWidth || 430;
    h = canvas.height = canvas.offsetHeight || 820;
  }
  resize();
  window.addEventListener('resize', resize);

  function loop() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.phase += 0.025;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      if (p.x < -0.05) p.x = 1.05;
      if (p.x > 1.05) p.x = -0.05;

      const alpha = 0.18 + 0.48 * (0.5 + 0.5 * Math.sin(p.phase));
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 240, 196, ${alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(loop);
  }
  loop();
}

// ===== 1.5 药房大厅：四位老虎机叫号 + 昵称 + 科室 + 向右滑撕挂号单 =====
function enterLobby() {
  clearSlotTimers();
  clearRegTicketTimer();

  // 重置科室与滑动撕票状态
  state.role = null;
  state.selectedEmotions = [];
  document.querySelectorAll('.dept-card').forEach(c => c.classList.remove('selected'));
  resetTearTrack(true);
  $('regTicketOverlay').classList.remove('show');

  // 随机生成四位数号码 (1000 ~ 9999)
  const randNum = String(Math.floor(1000 + Math.random() * 9000));
  state.regNumber = randNum;
  $('inputNickname').value = '';
  $('inputNickname').placeholder = '正在生成重师er编号…';

  // 开场音乐在药房大厅继续轻柔播放
  soundEngine.playBgm('opening');

  runSlotMachine(randNum);
}

function runSlotMachine(numStr) {
  const digitHeight = 40;
  const digits = numStr.split('').map(Number);

  // 老虎机滚动滴答音效
  const tickInterval = setInterval(() => {
    soundEngine.playSlotTick();
  }, 95);
  state.slotTimers.push(tickInterval);

  digits.forEach((targetDigit, reelIdx) => {
    const reel = $(`slotReel${reelIdx}`);
    reel.style.transition = 'none';
    reel.style.transform = 'translateY(0px)';

    // 生成 2 轮完整 0-9 + 停到 targetDigit
    const cycles = 2 + reelIdx;
    const seq = [];
    for (let c = 0; c < cycles; c++) {
      for (let d = 0; d <= 9; d++) seq.push(d);
    }
    for (let d = 0; d <= targetDigit; d++) seq.push(d);

    reel.innerHTML = seq.map(d => `<div class="slot-digit">${d}</div>`).join('');

    const finalIndex = seq.length - 1;
    const durationMs = 780 + reelIdx * 340;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        reel.style.transition = `transform ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1)`;
        reel.style.transform = `translateY(-${finalIndex * digitHeight}px)`;
      });
    });

    const stopTid = setTimeout(() => {
      soundEngine.playSlotStop(reelIdx);
      if (reelIdx === 3) {
        clearInterval(tickInterval);
        if (!$('inputNickname').value.trim()) {
          $('inputNickname').value = `重师er${numStr}`;
        }
        state.nickname = $('inputNickname').value.trim() || `重师er${numStr}`;
      }
    }, durationMs);
    state.slotTimers.push(stopTid);
  });
}

function resetTearTrack(locked = false) {
  const track = $('tearTrack');
  const fill = $('tearFill');
  const handle = $('tearHandle');
  const hint = $('tearHint');

  handle.style.transition = 'transform 0.25s ease';
  fill.style.transition = 'width 0.25s ease';
  handle.style.transform = 'translateX(0px)';
  fill.style.width = '0%';

  if (locked) {
    track.classList.add('locked');
    track.classList.remove('ready');
    hint.textContent = '请先选择上方就诊科室';
  } else {
    track.classList.remove('locked');
    track.classList.add('ready');
    hint.textContent = '向右滑动，撕出你的专属挂号单 >>>';
  }
}

function initTearSlider() {
  const track = $('tearTrack');
  const handle = $('tearHandle');
  const fill = $('tearFill');

  let dragging = false;
  let startX = 0;
  let maxDist = 0;
  let currentX = 0;
  let lastTickStep = 0;

  const onDown = e => {
    soundEngine.unlockAudio();
    if (!state.role) {
      soundEngine.playPop(320);
      $('tearHint').textContent = '请先点击上方「本科生科室」或「研究生科室」';
      return;
    }
    dragging = true;
    startX = e.clientX;
    maxDist = Math.max(80, track.clientWidth - handle.offsetWidth - 8);
    currentX = 0;
    lastTickStep = 0;
    handle.style.transition = 'none';
    fill.style.transition = 'none';
    if (handle.setPointerCapture) {
      try { handle.setPointerCapture(e.pointerId); } catch (_) {}
    }
  };

  const onMove = e => {
    if (!dragging) return;
    const dx = Math.max(0, Math.min(maxDist, e.clientX - startX));
    currentX = dx;
    const ratio = dx / maxDist;
    handle.style.transform = `translateX(${dx}px)`;
    fill.style.width = `${Math.min(100, (dx + handle.offsetWidth) / track.clientWidth * 100)}%`;

    const step = Math.floor(ratio * 7);
    if (step > lastTickStep) {
      soundEngine.playTick();
      lastTickStep = step;
    }
  };

  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    const ratio = maxDist > 0 ? currentX / maxDist : 0;

    if (ratio >= 0.8) {
      handle.style.transition = 'transform 0.16s ease';
      fill.style.transition = 'width 0.16s ease';
      handle.style.transform = `translateX(${maxDist}px)`;
      fill.style.width = '100%';
      $('tearHint').textContent = '挂号单已撕出 ✓';
      showRegistrationTicketAndProceed();
    } else {
      resetTearTrack(false);
    }
  };

  handle.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}

function showRegistrationTicketAndProceed() {
  soundEngine.playPaperTear();

  const rawNick = $('inputNickname').value.trim();
  state.nickname = rawNick || `重师er${state.regNumber}`;
  $('inputNickname').value = state.nickname;

  const deptName = state.role === 'postgrad' ? '研究生科室' : '本科生科室';
  const now = new Date();
  const dateText = `${now.getFullYear()}年${String(now.getMonth() + 1).padStart(2, '0')}月${String(now.getDate()).padStart(2, '0')}日`;

  $('regTicketNo').textContent = `NO. ${state.regNumber}`;
  $('regTicketNick').textContent = state.nickname;
  $('regTicketDept').textContent = deptName;
  $('regTicketDate').textContent = dateText;

  $('regTicketOverlay').classList.add('show');

  clearRegTicketTimer();
  state.regTicketTimer = setTimeout(() => {
    proceedToClinic();
  }, 2600);
}

function proceedToClinic() {
  clearRegTicketTimer();
  $('regTicketOverlay').classList.remove('show');
  renderEmotionGrids();
  syncRoleLabels();
  switchScreen('emotion');
}

// ===== 2. 诊室：按本科生 / 研究生科室渲染差异化 6 大正负情绪 =====
function renderEmotionGrids() {
  const negGrid = $('negativeGrid');
  const posGrid = $('positiveGrid');
  negGrid.innerHTML = '';
  posGrid.innerHTML = '';
  state.selectedEmotions = [];
  $('btnToPulse').disabled = true;

  const isPG = state.role === 'postgrad';
  $('emotionStepTag').textContent = isPG ? '研究生科室 · 望诊选科' : '本科生科室 · 望诊选科';
  $('negGroupLabel').textContent = isPG ? '🌙 急需充电 · 研途承压与内耗' : '🌙 急需充电 · 压力与低谷';
  $('posGroupLabel').textContent = isPG ? '☀️ 快乐保鲜 · 研途微光与放空' : '☀️ 快乐保鲜 · 松弛与晴朗';

  const roleEmotions = getEmotionsByRole(state.role);
  roleEmotions.forEach(em => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'emotion-pill';
    btn.dataset.id = em.id;
    btn.innerHTML = `
      <div class="pill-top"><span>${em.icon}</span><span>${em.name}</span></div>
      <div class="pill-desc">${em.tagline}</div>
    `;
    btn.addEventListener('click', () => toggleEmotion(em));
    (em.polarity === 'negative' ? negGrid : posGrid).appendChild(btn);
  });
}

function toggleEmotion(em) {
  soundEngine.playPop(em.polarity === 'positive' ? 560 : 440);
  const idx = state.selectedEmotions.indexOf(em.id);
  if (idx >= 0) {
    state.selectedEmotions.splice(idx, 1);
  } else {
    if (state.selectedEmotions.length >= 2) {
      state.selectedEmotions.shift();
    }
    state.selectedEmotions.push(em.id);
  }

  document.querySelectorAll('.emotion-pill').forEach(el => {
    el.classList.toggle('selected', state.selectedEmotions.includes(el.dataset.id));
  });

  const roleEmotions = getEmotionsByRole(state.role);
  const primary = roleEmotions.find(e => e.id === state.selectedEmotions[0]);
  if (primary) {
    appShell.style.setProperty('--shell-bg', primary.themeBg);
    appShell.style.background = primary.themeBg;
    state.pressure = primary.defaultPressure;
    state.battery = primary.defaultBattery;
    state.social = primary.defaultSocial;
    syncSliders();
    updateMiniBattery(state.battery);
  }

  $('btnToPulse').disabled = state.selectedEmotions.length === 0;
}

// ===== 3. 滑块与科室文案联动 =====
function syncRoleLabels() {
  const isPG = state.role === 'postgrad';
  $('roleHintInline').textContent = isPG ? '研究生科室' : '本科生科室';
  $('labelPressure').textContent = isPG ? '🔥 科研 / 论文 / 组会压力值' : '🔥 期末 / 备考 / 实习压力值';
}

function syncSliders() {
  syncRoleLabels();
  $('sliderPressure').value = state.pressure;
  $('sliderBattery').value = state.battery;
  $('sliderSocial').value = state.social;
  $('valPressure').textContent = `${state.pressure}%`;
  $('valBattery').textContent = `${state.battery}%`;
  $('valSocial').textContent = `${state.social}%`;
  $('statPressure').textContent = `${state.pressure}%`;
  $('statBattery').textContent = `${state.battery}%`;
  $('statSocial').textContent = `${state.social}%`;

  const roleEmotions = getEmotionsByRole(state.role);
  const names = state.selectedEmotions
    .map(id => roleEmotions.find(e => e.id === id)?.name)
    .filter(Boolean)
    .join(' + ');
  $('selectedEmotionBadge').textContent = names || '未选择';
}

function initPulseWave() {
  const canvas = $('pulseWaveCanvas');
  const ctx = canvas.getContext('2d');
  let offset = 0;

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 240, 210, 0.08)';
    ctx.lineWidth = 1;
    for (let y = 24; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const speed = 0.04 + (state.pressure / 100) * 0.13;
    const amp = 10 + (state.pressure / 100) * 30;
    offset += speed;

    ctx.beginPath();
    for (let x = 0; x < w; x += 4) {
      const t = (x / w) * Math.PI * (4 + state.pressure / 22) + offset;
      const pulse = Math.sin(t) * amp * (0.55 + 0.45 * Math.sin(t * 0.4));
      const y = h / 2 + pulse;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    const color = state.battery >= 70 ? '#5be39d' : state.pressure >= 70 ? '#f07167' : '#f4b971';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();

    requestAnimationFrame(draw);
  }
  draw();
}

// ===== 4. 百子柜抓药 -> 生成处方单（切药方.mp3） + 5 秒自动跳转实景 =====
function runBrewingAndShowResult() {
  soundEngine.playBrewing();
  const overlay = $('brewingOverlay');
  const drawers = ['drawer1', 'drawer2', 'drawer3', 'drawer4', 'drawer5', 'drawer6'].map(id => $(id));
  overlay.classList.add('show');

  drawers.forEach(d => d.classList.remove('pop'));
  const roleWord = state.role === 'postgrad' ? '研究生科室专属' : '本科生科室专属';
  $('brewingText').textContent = `正在从重师大学城 17 处实景药柜中配伍${roleWord}药方…`;

  setTimeout(() => drawers[0].classList.add('pop'), 200);
  setTimeout(() => drawers[2].classList.add('pop'), 560);
  setTimeout(() => {
    drawers[4].classList.add('pop');
    $('brewingText').textContent = '重师空间情绪药房 · 专属处方单已开具！';
  }, 940);

  setTimeout(() => {
    state.autoJumpConsumed = false;
    renderPrescription(true);
    overlay.classList.remove('show');
    switchScreen('result');
    // 生出药方后停止开场音乐，切换为「药方.mp3」
    soundEngine.playBgm('prescription', true);
    startAutoJumpCountdown();
  }, 1480);
}

function renderPrescription(resetCountdown = false) {
  const rx = generatePrescription({
    emotionIds: state.selectedEmotions,
    pressure: state.pressure,
    battery: state.battery,
    social: state.social,
    role: state.role,
    nickname: state.nickname,
    regNumber: state.regNumber,
    seedOffset: state.seedOffset
  });
  state.currentRx = rx;

  $('rxNickname').textContent = rx.nickname;
  $('rxRole').textContent = rx.roleLabel;
  $('rxCode').textContent = rx.code;
  $('rxSyndrome').textContent = rx.syndrome;
  $('rxDate').textContent = rx.dateStr;

  // 主药（多图随机抽取的一张）
  $('mainPlaceName').textContent = rx.mainPlace.placeName;
  $('mainHerbName').textContent = rx.mainPlace.herbName;
  $('mainStayTime').textContent = rx.mainPlace.stayTime;
  $('mainHealing').textContent = rx.mainPlace.healingMeaning;
  renderSinglePhoto($('mainPhotoBox'), rx.mainPhoto, rx.mainPlace.placeName);

  // 辅药（多图随机抽取的一张）
  $('subPlaceName').textContent = rx.subPlace.placeName;
  $('subHerbName').textContent = rx.subPlace.herbName;
  $('subStayTime').textContent = rx.subPlace.stayTime;
  renderSinglePhoto($('subPhotoBox'), rx.subPhoto, rx.subPlace.placeName);

  // 药引 + 随机定位的校园实景小图
  $('rxPrimer').textContent = rx.primer;
  if (rx.primerSpot) {
    $('rxPrimerImg').src = rx.primerSpot.photo;
    $('rxPrimerSpotName').textContent = `📍 ${rx.primerSpot.placeName}`;
  }

  $('rxAdvice').textContent = rx.advice;

  if (resetCountdown) {
    $('autoJumpBar').classList.remove('hidden');
  }
}

function startAutoJumpCountdown() {
  clearAutoJumpTimers();
  if (!state.currentRx || state.autoJumpConsumed) {
    $('autoJumpBar').classList.add('hidden');
    return;
  }

  const bar = $('autoJumpBar');
  const fill = $('autoJumpFill');
  const text = $('autoJumpText');
  const placeName = state.currentRx.mainPlace.placeName;

  bar.classList.remove('hidden');
  const totalMs = 5000;
  const start = Date.now();
  text.textContent = `5 秒后带你走入重师实景 · ${placeName}`;
  fill.style.width = '100%';

  state.autoJumpInterval = setInterval(() => {
    const elapsed = Date.now() - start;
    const remainMs = Math.max(0, totalMs - elapsed);
    const remainSec = Math.ceil(remainMs / 1000);
    text.textContent = `${remainSec} 秒后带你走入重师实景 · ${placeName}`;
    fill.style.width = `${(remainMs / totalMs) * 100}%`;
  }, 100);

  state.autoJumpTimer = setTimeout(() => {
    clearAutoJumpTimers();
    state.autoJumpConsumed = true;
    bar.classList.add('hidden');
    openRealSceneTransition(state.currentRx.mainPlace);
  }, totalMs);
}

// ===== 4.5 真实校园场景转场页（支持多图连续播放） =====
function mountRealSceneSlideshow(place) {
  clearRealSceneSlideshow();
  const backdrop = $('realSceneBackdrop');
  const dotsWrap = $('realSceneDots');
  const counterEl = $('realSceneCounter');

  backdrop.innerHTML = '';
  dotsWrap.innerHTML = '';

  const photos = place.photos && place.photos.length ? place.photos : [];
  if (!photos.length) return;

  const slides = photos.map((src, idx) => {
    const div = document.createElement('div');
    div.className = `real-scene-slide${idx === 0 ? ' active' : ''}`;
    const img = document.createElement('img');
    img.src = src;
    img.alt = `重师实景 · ${place.placeName} (${idx + 1}/${photos.length})`;
    div.appendChild(img);
    backdrop.appendChild(div);
    return div;
  });

  if (photos.length <= 1) {
    dotsWrap.classList.add('hidden');
    counterEl.classList.add('hidden');
    return;
  }

  dotsWrap.classList.remove('hidden');
  counterEl.classList.remove('hidden');
  let curIdx = 0;

  const dots = photos.map((_, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `slide-dot${idx === 0 ? ' active' : ''}`;
    btn.setAttribute('aria-label', `切换到第 ${idx + 1} 张实景照片`);
    btn.addEventListener('click', () => {
      goToSlide(idx);
      restartInterval();
    });
    dotsWrap.appendChild(btn);
    return btn;
  });

  const goToSlide = nextIdx => {
    slides[curIdx].classList.remove('active');
    dots[curIdx].classList.remove('active');
    curIdx = (nextIdx + slides.length) % slides.length;
    slides[curIdx].classList.add('active');
    dots[curIdx].classList.add('active');
    counterEl.textContent = `${curIdx + 1} / ${slides.length}`;
  };

  counterEl.textContent = `1 / ${slides.length}`;

  const restartInterval = () => {
    clearRealSceneSlideshow();
    state.realSceneSlideTimer = setInterval(() => {
      goToSlide(curIdx + 1);
    }, 2800);
  };

  restartInterval();
}

function openRealSceneTransition(place) {
  if (!place) return;
  clearAutoJumpTimers();
  state.autoJumpConsumed = true;

  inkTransitionTo('realScene', () => {
    mountRealSceneSlideshow(place);
    $('realSceneCategory').textContent = place.category;
    $('realScenePlaceName').textContent = place.placeName;
    $('realSceneIntro').textContent = place.intro;
    $('realSceneQuote').textContent = state.role === 'postgrad' ? place.quotePostgrad : place.quoteUndergrad;
    // 实景直达沿用药方音乐（药方.mp3），保持无缝连贯播放
    soundEngine.playBgm('prescription');
  });
}

// ===== 5. 独立实景药材详情页（支持多图轮播 + 真实环境音） =====
function mountDetailGallery(place) {
  clearDetailSlideshow();
  const stage = $('detailPhotoStage');
  const dotsWrap = $('detailGalleryDots');
  stage.innerHTML = '';
  dotsWrap.innerHTML = '';

  const photos = place.photos && place.photos.length ? place.photos : [];
  if (!photos.length) return;

  const imgs = photos.map((src, idx) => {
    const img = document.createElement('img');
    img.className = `detail-slide-img${idx === 0 ? ' active' : ''}`;
    img.src = src;
    img.alt = `重师实景 · ${place.placeName}`;
    stage.appendChild(img);
    return img;
  });

  if (photos.length <= 1) {
    dotsWrap.classList.add('hidden');
    return;
  }

  dotsWrap.classList.remove('hidden');
  let cur = 0;

  const dots = photos.map((_, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `slide-dot${idx === 0 ? ' active' : ''}`;
    btn.addEventListener('click', () => {
      setSlide(idx);
      restartTimer();
    });
    dotsWrap.appendChild(btn);
    return btn;
  });

  const setSlide = next => {
    imgs[cur].classList.remove('active');
    dots[cur].classList.remove('active');
    cur = (next + imgs.length) % imgs.length;
    imgs[cur].classList.add('active');
    dots[cur].classList.add('active');
  };

  const restartTimer = () => {
    clearDetailSlideshow();
    state.detailSlideTimer = setInterval(() => {
      setSlide(cur + 1);
    }, 3400);
  };
  restartTimer();
}

function openDetailPage(place, badgeLabel = '主药详情') {
  if (!place) return;
  clearAutoJumpTimers();
  state.autoJumpConsumed = true;
  state.activeDetailPlace = place;
  state.activeDetailRoleLabel = badgeLabel;

  $('detailHerbRoleBadge').textContent = badgeLabel;
  $('detailCategoryTag').textContent = place.category;
  $('detailPlaceName').textContent = place.placeName;
  $('detailHerbName').textContent = place.herbName;
  $('detailStayTime').textContent = place.stayTime;
  $('detailHealingMeaning').textContent = place.healingMeaning;
  $('detailActionTask').textContent = state.role === 'postgrad' ? place.actionPostgrad : place.actionUndergrad;
  $('detailSoundLabel').textContent = place.soundLabel;

  mountDetailGallery(place);

  const volPct = Math.round(soundEngine.sceneVolume * 100);
  $('detailVolumeSlider').value = volPct;
  $('detailVolumeVal').textContent = `${volPct}%`;
  $('btnDetailSceneMute').textContent = (soundEngine.sceneMuted || state.globalMuted) ? '🔇' : '🔊';

  switchScreen('detail');

  // 暂停 BGM，专注聆听该地点的真实校园环境音
  soundEngine.pauseBgm();
  if (!state.globalMuted && !soundEngine.sceneMuted) {
    soundEngine.playSceneAmbient(place.soundType);
    setSceneSoundUI(true);
  } else {
    setSceneSoundUI(false);
  }
}

function stopDetailSound() {
  soundEngine.stopAmbient();
  setSceneSoundUI(false);
}

function setSceneSoundUI(playing) {
  state.sceneSoundPlaying = playing;
  $('btnToggleSceneSound').textContent = playing ? '⏸' : '▶';
}

// ===== 6. 拍照导出 JPG + 保存后满格充能 =====
async function handlePrintTicketJPG() {
  if (!state.currentRx) return;
  clearAutoJumpTimers();
  state.autoJumpConsumed = true;
  $('autoJumpBar').classList.add('hidden');

  soundEngine.playShutterAndPrint();

  const flash = $('cameraFlash');
  flash.classList.remove('flash');
  void flash.offsetWidth;
  flash.classList.add('flash');

  const dataUrl = await renderPrescriptionPosterJPG($('posterCanvas'), state.currentRx);
  state.posterDataUrl = dataUrl;
  $('posterPreviewImg').src = dataUrl;

  const sheet = $('printedSheet');
  sheet.classList.remove('eject');
  $('printModal').classList.add('open');

  setTimeout(() => {
    sheet.classList.add('eject');
  }, 120);
}

function triggerDownloadJPGAndRecharge() {
  if (state.posterDataUrl) {
    const link = document.createElement('a');
    link.href = state.posterDataUrl;
    link.download = `重师空间情绪药房_${state.currentRx.code}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  $('printModal').classList.remove('open');
  playRechargeEffect();
}

function playRechargeEffect() {
  const overlay = $('rechargeOverlay');
  const fill = $('bigBatteryFill');
  const pctEl = $('rechargePercent');
  const titleEl = $('rechargeTitle');
  const btns = $('rechargeBtns');
  const ipImg = $('rechargeIpImg');

  btns.classList.remove('ready');
  pctEl.classList.remove('full');
  ipImg.classList.remove('cheer');
  titleEl.textContent = `正在接收来自「${state.currentRx?.mainPlace.placeName || '三春湖'}」的治愈能量…`;

  const startVal = Math.min(state.battery, 65);
  let cur = startVal;
  fill.style.width = `${cur}%`;
  pctEl.textContent = `${cur}%`;

  overlay.classList.add('show');
  runSparkles();

  const startTime = performance.now();
  const duration = 2000;

  function step(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    cur = Math.round(startVal + (100 - startVal) * eased);

    fill.style.width = `${cur}%`;
    pctEl.textContent = `${cur}%`;
    updateMiniBattery(cur, cur >= 85);

    if (cur < 45) {
      fill.style.background = '#ef5b4c';
      pctEl.style.color = '#ff8e7a';
    } else if (cur < 78) {
      fill.style.background = '#f4b942';
      pctEl.style.color = '#ffd573';
    } else {
      fill.style.background = 'linear-gradient(90deg, #34c77b, #5cf2a1)';
      pctEl.style.color = '#5cf2a1';
    }

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      pctEl.classList.add('full');
      ipImg.classList.add('cheer');
      titleEl.textContent = '叮！你的重师专属电量已回满 100%';
      soundEngine.playRechargeSuccess();
      btns.classList.add('ready');
    }
  }
  requestAnimationFrame(step);
}

function runSparkles() {
  const canvas = $('sparkleCanvas');
  const ctx = canvas.getContext('2d');
  const w = canvas.width = canvas.offsetWidth || 430;
  const h = canvas.height = canvas.offsetHeight || 820;
  const stars = Array.from({ length: 34 }, () => ({
    x: Math.random() * w,
    y: h + Math.random() * 140,
    r: 2 + Math.random() * 3.2,
    vy: 1.1 + Math.random() * 2.0,
    alpha: 0.4 + Math.random() * 0.6
  }));

  let frames = 0;
  function tick() {
    ctx.clearRect(0, 0, w, h);
    stars.forEach(s => {
      s.y -= s.vy;
      if (s.y < -10) { s.y = h + 10; s.x = Math.random() * w; }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(116, 247, 174, ${s.alpha})`;
      ctx.fill();
    });
    frames++;
    if (frames < 240 && $('rechargeOverlay').classList.contains('show')) {
      requestAnimationFrame(tick);
    }
  }
  tick();
}

// ===== 17 处重师真实校园地点图鉴 =====
function renderAtlas() {
  const grid = $('atlasGrid');
  grid.innerHTML = '';
  Object.values(PLACES).forEach(place => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'atlas-item';
    item.innerHTML = `
      <div class="atlas-thumb-wrap"></div>
      <div class="atlas-item-meta">
        <strong>${place.placeName}</strong>
        <span>${place.category} · ${place.herbName}</span>
      </div>
    `;
    renderSinglePhoto(item.querySelector('.atlas-thumb-wrap'), pickRandomPhoto(place), place.placeName);
    item.addEventListener('click', () => {
      soundEngine.playPop(520);
      $('atlasModal').classList.remove('open');
      openDetailPage(place, '校园实景药材');
    });
    grid.appendChild(item);
  });
}

// ===== 回到最初页面（满血回归校园） =====
function returnToInitialSplash() {
  $('rechargeOverlay').classList.remove('show');
  $('printModal').classList.remove('open');
  $('atlasModal').classList.remove('open');

  state.selectedEmotions = [];
  state.currentRx = null;
  state.role = null;
  state.battery = 24;
  updateMiniBattery(24);
  appShell.style.removeProperty('--shell-bg');
  appShell.style.background = '';

  switchScreen('splash');
  startSplashIntro(true);
}

// ===== 绑定交互事件 =====
function bindEvents() {
  // 若浏览器策略拦截了初始有声自动播放，任意触碰/按键后立即静默续播
  const unlockOnce = () => {
    if (state.globalMuted) return;
    soundEngine.unlockAudio();
    if (screens.splash.classList.contains('active')) {
      soundEngine.playBgm('opening', false);
      const video = $('splashVideo');
      if (video) {
        video.muted = false;
        video.volume = 0.35;
        if (video.paused) video.play().catch(() => {});
      }
    }
    hideSoundUnlockPill();
  };
  ['touchstart', 'touchend', 'pointerdown', 'click', 'keydown'].forEach(evt => {
    window.addEventListener(evt, unlockOnce, { passive: true });
  });
  $('soundUnlockPill').addEventListener('click', unlockOnce);

  // 首页点击挂号 -> 推门特效 -> 药房大厅
  $('btnEnter').addEventListener('click', () => {
    soundEngine.unlockAudio();
    soundEngine.playDoorOpen();
    const door = $('doorOverlay');
    door.classList.add('closing');
    setTimeout(() => {
      switchScreen('lobby');
      enterLobby();
      door.classList.remove('closing');
      door.classList.add('opening');
      setTimeout(() => door.classList.remove('opening'), 900);
    }, 520);
  });

  // 药房大厅：科室选择（本科生科室 / 研究生科室）
  $('deptSwitch').addEventListener('click', e => {
    const card = e.target.closest('.dept-card');
    if (!card) return;
    soundEngine.playPop(540);
    state.role = card.dataset.role;
    document.querySelectorAll('.dept-card').forEach(c => c.classList.toggle('selected', c === card));
    resetTearTrack(false);
  });

  // 挂号单立即进入诊室快捷按钮
  $('btnEnterClinicNow').addEventListener('click', () => {
    soundEngine.playPop(540);
    proceedToClinic();
  });

  // 诊室返回大厅
  $('btnBackLobby').addEventListener('click', () => {
    soundEngine.playPop(400);
    switchScreen('lobby');
    resetTearTrack(!state.role);
  });

  $('btnToPulse').addEventListener('click', () => {
    soundEngine.playPop(540);
    syncSliders();
    switchScreen('pulse');
  });

  $('btnBackEmotion').addEventListener('click', () => {
    soundEngine.playPop(420);
    switchScreen('emotion');
  });

  // 滑块联动
  let lastTick = 0;
  const onSliderInput = () => {
    state.pressure = Number($('sliderPressure').value);
    state.battery = Number($('sliderBattery').value);
    state.social = Number($('sliderSocial').value);
    syncSliders();
    updateMiniBattery(state.battery);
    const now = Date.now();
    if (now - lastTick > 75) {
      soundEngine.playTick();
      lastTick = now;
    }
  };
  ['sliderPressure', 'sliderBattery', 'sliderSocial'].forEach(id => {
    $(id).addEventListener('input', onSliderInput);
  });

  // 辨证开方
  $('btnBrew').addEventListener('click', () => {
    state.seedOffset = 0;
    runBrewingAndShowResult();
  });

  // 5 秒自动跳转实景控制
  $('btnGoRealNow').addEventListener('click', () => {
    if (state.currentRx) openRealSceneTransition(state.currentRx.mainPlace);
  });

  $('btnCancelAutoJump').addEventListener('click', () => {
    clearAutoJumpTimers();
    state.autoJumpConsumed = true;
    $('autoJumpBar').classList.add('hidden');
  });

  // 处方单点击主药 / 辅药 / 药引随机定位景点
  $('btnOpenMainDetail').addEventListener('click', () => {
    if (state.currentRx) openDetailPage(state.currentRx.mainPlace, '主药详情');
  });
  $('mainPhotoBox').addEventListener('click', () => {
    if (state.currentRx) openDetailPage(state.currentRx.mainPlace, '主药详情');
  });
  $('btnOpenSubDetail').addEventListener('click', () => {
    if (state.currentRx) openDetailPage(state.currentRx.subPlace, '辅药详情');
  });
  $('subPhotoBox').addEventListener('click', () => {
    if (state.currentRx) openDetailPage(state.currentRx.subPlace, '辅药详情');
  });
  $('btnPrimerSpot').addEventListener('click', () => {
    const spotId = state.currentRx?.primerSpot?.placeId;
    if (spotId && PLACES[spotId]) {
      soundEngine.playPop(520);
      openDetailPage(PLACES[spotId], '药引定位实景');
    }
  });

  // 真实场景转场页按钮
  $('btnSceneViewHerb').addEventListener('click', () => {
    soundEngine.playPop(540);
    if (state.currentRx) openDetailPage(state.currentRx.mainPlace, '主药详情');
  });

  $('btnSceneSkip').addEventListener('click', () => {
    soundEngine.playPop(420);
    switchScreen('result');
    soundEngine.playBgm('prescription');
  });

  // 独立药材详情页返回处方单
  const backToRx = () => {
    soundEngine.playPop(420);
    stopDetailSound();
    if (state.currentRx) {
      switchScreen('result');
      soundEngine.playBgm('prescription');
    } else {
      switchScreen('lobby');
      soundEngine.playBgm('opening');
    }
  };
  $('btnDetailBackRx').addEventListener('click', backToRx);
  $('btnDetailBackBottom').addEventListener('click', backToRx);

  // 详情页独立环境音播放 / 暂停 / 音量 / 静音
  $('btnToggleSceneSound').addEventListener('click', () => {
    if (!state.activeDetailPlace) return;
    if (state.sceneSoundPlaying) {
      soundEngine.stopAmbient();
      setSceneSoundUI(false);
    } else {
      soundEngine.setSceneMuted(false);
      $('btnDetailSceneMute').textContent = state.globalMuted ? '🔇' : '🔊';
      soundEngine.playSceneAmbient(state.activeDetailPlace.soundType);
      setSceneSoundUI(true);
    }
  });

  $('detailVolumeSlider').addEventListener('input', e => {
    const val = Number(e.target.value);
    $('detailVolumeVal').textContent = `${val}%`;
    soundEngine.setSceneVolume(val / 100);
    $('btnDetailSceneMute').textContent = (val === 0 || state.globalMuted) ? '🔇' : '🔊';
  });

  $('btnDetailSceneMute').addEventListener('click', () => {
    const nextMuted = !soundEngine.sceneMuted;
    soundEngine.setSceneMuted(nextMuted);
    $('btnDetailSceneMute').textContent = (nextMuted || state.globalMuted) ? '🔇' : '🔊';
  });

  // 换一剂配方（不重复近期组合，重新随机配图与药引定位，并重新触发 5 秒实景转场）
  $('btnReroll').addEventListener('click', () => {
    soundEngine.playPop(560);
    state.seedOffset += 1;
    state.autoJumpConsumed = false;
    renderPrescription(true);
    startAutoJumpCountdown();
  });

  // 重新把脉 -> 返回诊室（切回开场音乐）
  $('btnRestart').addEventListener('click', () => {
    soundEngine.playPop(420);
    clearAutoJumpTimers();
    renderEmotionGrids();
    switchScreen('emotion');
    soundEngine.playBgm('opening');
  });

  // 拍照保存 JPG
  $('btnPrintTicket').addEventListener('click', handlePrintTicketJPG);
  $('btnSavePoster').addEventListener('click', triggerDownloadJPGAndRecharge);
  $('btnClosePrint').addEventListener('click', () => $('printModal').classList.remove('open'));

  // 满血回归校园 -> 返回最初视频首页
  $('btnFinishRecharge').addEventListener('click', () => {
    soundEngine.playPop(620);
    returnToInitialSplash();
  });

  $('btnOpenAtlasFromEnd').addEventListener('click', () => {
    soundEngine.playPop(520);
    $('rechargeOverlay').classList.remove('show');
    $('atlasModal').classList.add('open');
  });

  // 顶部图鉴与全局小喇叭静音开关
  $('btnAtlas').addEventListener('click', () => {
    soundEngine.playPop(520);
    $('atlasModal').classList.add('open');
  });
  $('btnCloseAtlas').addEventListener('click', () => $('atlasModal').classList.remove('open'));
  $('atlasModal').addEventListener('click', e => {
    if (e.target === $('atlasModal')) $('atlasModal').classList.remove('open');
  });

  $('btnMute').addEventListener('click', e => {
    e.stopPropagation();
    state.globalMuted = !state.globalMuted;
    soundEngine.setGlobalMuted(state.globalMuted);
    syncSplashAudioState();
    if (state.globalMuted) {
      hideSoundUnlockPill();
    } else if (screens.splash.classList.contains('active')) {
      const video = $('splashVideo');
      if (video && video.paused) video.play().catch(() => {});
    }
    $('btnMute').textContent = state.globalMuted ? '🔇' : '🔊';
    $('btnDetailSceneMute').textContent = (state.globalMuted || soundEngine.sceneMuted) ? '🔇' : '🔊';
  });
}

function init() {
  initSplashVideo();
  initFireflies();
  initTearSlider();
  renderAtlas();
  initPulseWave();
  bindEvents();
  updateMiniBattery(state.battery);
}

init();

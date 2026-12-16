/**
 * Pomodoro Pixel - Main Application Logic
 * Handles timer, settings, profile, backgrounds, audio, and all interactions
 */

import { storage, type Profile, type UserSettings, type SessionStats, type Badge, type TimerMode, type CustomTimerSettings, type TimerPreset } from './lib/storage.js';
import { audioEngine, type MusicVariant, type SoundVariant } from './lib/audio.js';
import { backgrounds, getBackgroundsForMode, getBackground, BackgroundConfig } from './lib/backgrounds.js';
import { t, type Language, formatTime, getBadgeTranslation } from './lib/i18n.js';

// ============================================
// STATE MANAGEMENT
// ============================================

const state = {
  profile: null as Profile | null,
  settings: null as UserSettings | null,
  stats: null as SessionStats | null,
  badges: [] as Badge[],
  currentMode: 'work' as TimerMode,
  timeLeft: 25 * 60,
  totalTime: 25 * 60,
  isRunning: false,
  sessionCount: 0,
  timerInterval: null as number | null,
  animationFrame: null as number | null,
  currentBackground: null as BackgroundConfig | null,
  backgrounds: [] as BackgroundConfig[],
  language: 'pl' as Language,
  isPixelMode: false,
  isHolidayMode: false,
  holidayAuto: false,
  presets: [] as TimerPreset[],
  customTimerSettings: null as CustomTimerSettings | null,
  lastTickTime: 0,
  reducedMotion: false,
};

// DOM Element references
const els = {
  // Timer
  timerRoot: document.getElementById('timer-root'),
  timerDisplay: null as HTMLElement | null,
  timerModeLabel: null as HTMLElement | null,
  timerProgress: null as SVGCircleElement | null,
  timerGlow: null as SVGCircleElement | null,
  startPauseBtn: null as HTMLButtonElement | null,
  skipBtn: null as HTMLButtonElement | null,
  resetBtn: null as HTMLButtonElement | null,
  modeButtons: [] as HTMLButtonElement[],

  // Stats
  statPomodoros: document.getElementById('stat-pomodoros'),
  statStreak: document.getElementById('stat-streak'),
  statFocus: document.getElementById('stat-focus'),
  todaySessions: document.getElementById('today-sessions'),
  sessionsList: document.getElementById('sessions-list'),

  // Header controls
  musicToggle: document.getElementById('music-toggle'),
  musicIconOn: document.getElementById('music-icon-on'),
  musicIconOff: document.getElementById('music-icon-off'),
  themeToggle: document.getElementById('theme-toggle'),
  themeIconNormal: document.getElementById('theme-icon-normal'),
  themeIconPixel: document.getElementById('theme-icon-pixel'),
  holidayToggle: document.getElementById('holiday-toggle'),
  holidayIconOff: document.getElementById('holiday-icon-off'),
  holidayIconOn: document.getElementById('holiday-icon-on'),
  settingsBtn: document.getElementById('settings-btn'),
  profileBtn: document.getElementById('profile-btn'),

  // Modals
  settingsModal: document.getElementById('settings-modal'),
  profileModal: document.getElementById('profile-modal'),
  welcomeModal: document.getElementById('welcome-modal'),
  presetModal: document.getElementById('preset-modal'),
  recoverySuccessModal: document.getElementById('recovery-success-modal'),

  // Settings tabs
  tabButtons: [] as HTMLButtonElement[],
  tabPanels: {} as Record<string, HTMLElement>,

  // Settings form elements
  settingLanguage: document.getElementById('setting-language'),
  settingNotifications: document.getElementById('setting-notifications'),
  settingAutosave: document.getElementById('setting-autosave'),
  settingReducedMotion: document.getElementById('setting-reduced-motion'),
  settingWorkDuration: document.getElementById('setting-work-duration'),
  settingBreakDuration: document.getElementById('setting-break-duration'),
  settingLongBreakDuration: document.getElementById('setting-long-break-duration'),
  settingSessionsLongBreak: document.getElementById('setting-sessions-long-break'),
  settingAutoBreaks: document.getElementById('setting-auto-breaks'),
  settingAutoWork: document.getElementById('setting-auto-work'),
  presetsList: document.getElementById('presets-list'),
  addPresetBtn: document.getElementById('add-preset-btn'),
  settingMusicEnabled: document.getElementById('setting-music-enabled'),
  settingMusicVariant: document.getElementById('setting-music-variant'),
  settingMusicVolume: document.getElementById('setting-music-volume'),
  musicVolumeValue: document.getElementById('music-volume-value'),
  settingSoundEnabled: document.getElementById('setting-sound-enabled'),
  settingSoundVariant: document.getElementById('setting-sound-variant'),
  testSoundBtn: document.getElementById('test-sound-btn'),
  themeOptions: [] as HTMLElement[],
  holidayOptions: [] as HTMLElement[],
  backgroundsGrid: document.getElementById('backgrounds-grid'),
  recoveryHex: document.getElementById('recovery-hex'),
  recoveryMnemonic: document.getElementById('recovery-mnemonic'),
  copyHex: document.getElementById('copy-hex'),
  copyMnemonic: document.getElementById('copy-mnemonic'),
  exportJson: document.getElementById('export-json'),
  exportSave: document.getElementById('export-save'),
  importJsonBtn: document.getElementById('import-json-btn'),
  importSaveBtn: document.getElementById('import-save-btn'),
  importJson: document.getElementById('import-json'),
  importSave: document.getElementById('import-save'),
  recoveryInput: document.getElementById('recovery-input'),
  recoveryBtn: document.getElementById('recovery-btn'),
  resetAllBtn: document.getElementById('reset-all-btn'),
  settingsSave: document.getElementById('settings-save'),
  settingsClose: document.getElementById('settings-close'),

  // Profile modal
  profileClose: document.getElementById('profile-close'),
  avatarDisplay: document.getElementById('avatar-display'),
  profileNickname: document.getElementById('profile-nickname'),
  profileTotalPomodoros: document.getElementById('profile-total-pomodoros'),
  profileWorkTime: document.getElementById('profile-work-time'),
  profileStreak: document.getElementById('profile-streak'),
  profileLongestStreak: document.getElementById('profile-longest-streak'),
  badgesGrid: document.getElementById('badges-grid'),
  createBadgeBtn: document.getElementById('create-badge-btn'),
  customBadgeForm: document.getElementById('custom-badge-form'),
  customBadgeName: document.getElementById('custom-badge-name'),
  customBadgeDesc: document.getElementById('custom-badge-desc'),
  customBadgeIcon: document.getElementById('custom-badge-icon'),
  customBadgeType: document.getElementById('custom-badge-type'),
  customBadgeTargetWrapper: document.getElementById('custom-badge-target-wrapper'),
  customBadgeTarget: document.getElementById('custom-badge-target'),
  customBadgeSave: document.getElementById('custom-badge-save'),
  customBadgeCancel: document.getElementById('custom-badge-cancel'),

  // Welcome modal
  welcomeCreateProfile: document.getElementById('welcome-create-profile'),
  welcomeSkip: document.getElementById('welcome-skip'),

  // Preset modal
  presetClose: document.getElementById('preset-cancel'),
  presetSave: document.getElementById('preset-save'),
  presetName: document.getElementById('preset-name'),
  presetWork: document.getElementById('preset-work'),
  presetBreak: document.getElementById('preset-break'),
  presetLongbreak: document.getElementById('preset-longbreak'),
  presetSessions: document.getElementById('preset-sessions'),

  // Recovery success
  recoverySuccessClose: document.getElementById('recovery-success-close'),

  // Background
  bgCanvas: document.getElementById('bg-canvas'),
  holidaySnow: document.getElementById('holiday-snow'),
  toastContainer: document.getElementById('toast-container'),
};

// ============================================
// INITIALIZATION
// ============================================

async function init() {
  console.log('[Pomodoro Pixel] Initializing...');

  // Load data from storage
  await storage.init();
  const data = storage.getData();

  state.profile = data.profile;
  state.settings = data.profile?.settings ?? {
    language: 'pl',
    theme: 'normal',
    holidayMode: 'auto',
    backgroundId: 'gradient-1',
    musicEnabled: true,
    musicVariant: 'lofi',
    musicVolume: 0.3,
    timerSettings: {
      workMinutes: 25,
      breakMinutes: 5,
      longBreakMinutes: 15,
      sessionsBeforeLongBreak: 4,
      autoStartBreaks: false,
      autoStartWork: false,
      soundEnabled: true,
      soundVariant: 'soft',
      timerVariant: 'pomodoro',
    },
    notificationsEnabled: true,
    reducedMotion: false,
    autoSave: true,
  };
  state.stats = data.profile?.stats ?? {
    totalPomodoros: 0,
    totalWorkMinutes: 0,
    totalBreakMinutes: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    dailyHistory: {},
    sessions: [],
  };
  state.badges = data.profile ? [...data.profile.badges, ...data.profile.customBadges] : [];
  state.customTimerSettings = state.settings.timerSettings;
  state.presets = getDefaultPresets();
  state.language = state.settings.language;
  state.isPixelMode = state.settings.theme === 'pixel';
  state.holidayAuto = state.settings.holidayMode === 'auto';
  state.isHolidayMode = state.settings.holidayMode === 'on' || (state.holidayAuto && isDecember());
  state.reducedMotion = state.settings.reducedMotion;

  // Apply initial theme
  applyTheme();

  // Initialize backgrounds
  initBackgrounds();

  // Initialize audio
  if (state.settings.musicEnabled) {
    await audioEngine.setMusicVolume(state.settings.musicVolume);
    await audioEngine.startMusic(state.settings.musicVariant);
  }
  audioEngine.setSfxVolume(0.5);

  // Cache DOM elements
  cacheElements();

  // Render timer UI
  renderTimer();

  // Render backgrounds grid
  renderBackgroundsGrid();

  // Render presets
  renderPresetsList();

  // Update stats display
  updateStatsDisplay();

  // Update quick stats
  updateQuickStats();

  // Update today's sessions
  updateTodaySessions();

  // Set form values
  populateSettingsForm();

  // Set up event listeners
  setupEventListeners();

  // Check for welcome
  if (!data.hasSeenWelcome) {
    showModal(els.welcomeModal);
  }

  // Check holiday auto
  checkHolidayAuto();

  // Start background animation
  startBackgroundAnimation();

  // Start timer loop if running
  if (state.isRunning) {
    startTimer();
  }

  // Notify storage of profile changes
  storage.subscribe(() => {
    const newData = storage.getData();
    state.profile = newData.profile;
    state.settings = newData.profile?.settings ?? state.settings;
    state.stats = newData.profile?.stats ?? state.stats;
    state.badges = newData.profile ? [...newData.profile.badges, ...newData.profile.customBadges] : [];
    updateStatsDisplay();
    updateQuickStats();
    updateTodaySessions();
    renderBadgesGrid();
  });

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // SW registration failed, app still works
    });
  }

  console.log('[Pomodoro Pixel] Initialized!');
  state.initialized = true;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function getDefaultPresets(): TimerPreset[] {
  return [
    { id: 'pomodoro', name: 'Pomodoro Classic', workMinutes: 25, breakMinutes: 5, longBreakMinutes: 15, sessionsBeforeLongBreak: 4 },
    { id: 'short', name: 'Quick Focus (15/3)', workMinutes: 15, breakMinutes: 3, longBreakMinutes: 10, sessionsBeforeLongBreak: 3 },
    { id: 'long', name: 'Deep Work (50/10)', workMinutes: 50, breakMinutes: 10, longBreakMinutes: 20, sessionsBeforeLongBreak: 2 },
    { id: 'ultradian', name: 'Ultradian (90/20)', workMinutes: 90, breakMinutes: 20, longBreakMinutes: 30, sessionsBeforeLongBreak: 1 },
    { id: 'flow', name: 'Flow Mode', workMinutes: 0, breakMinutes: 0, longBreakMinutes: 0, sessionsBeforeLongBreak: 0 },
  ];
}

function isDecember(): boolean {
  return new Date().getMonth() === 11; // 0-indexed
}

function checkHolidayAuto() {
  const now = new Date();
  const isDec = now.getMonth() === 11;
  const day = now.getDate();

  if (state.holidayAuto && isDec && day >= 1 && day <= 26) {
    if (!state.isHolidayMode) {
      state.isHolidayMode = true;
      applyTheme();
      initBackgrounds();
      showToast(t(state.language, 'toastSettingsSaved'), 'info');
    }
  } else if (state.isHolidayMode && state.settings.holidayMode === 'auto' && (!isDec || day > 26)) {
    state.isHolidayMode = false;
    applyTheme();
    initBackgrounds();
  }
}

function applyTheme() {
  const html = document.documentElement;
  html.classList.toggle('pixel-mode', state.isPixelMode);
  html.classList.toggle('holiday-mode', state.isHolidayMode);

  // Update theme toggle icons
  if (els.themeIconNormal && els.themeIconPixel) {
    els.themeIconNormal.classList.toggle('hidden', state.isPixelMode);
    els.themeIconPixel.classList.toggle('hidden', !state.isPixelMode);
  }

  // Update holiday toggle icons
  if (els.holidayIconOff && els.holidayIconOn) {
    els.holidayIconOff.classList.toggle('hidden', state.isHolidayMode);
    els.holidayIconOn.classList.toggle('hidden', !state.isHolidayMode);
  }

  // Update music toggle icons
  if (els.musicIconOn && els.musicIconOff) {
    els.musicIconOn.classList.toggle('hidden', !state.settings.musicEnabled);
    els.musicIconOff.classList.toggle('hidden', state.settings.musicEnabled);
  }

  // Update timer display font
  if (els.timerDisplay) {
    els.timerDisplay.classList.toggle('pixel-mode', state.isPixelMode);
  }
  if (els.timerModeLabel) {
    els.timerModeLabel.classList.toggle('pixel-mode', state.isPixelMode);
  }
}

function cacheElements() {
  // Timer elements (rendered after renderTimer)
  els.timerDisplay = document.querySelector('.timer-display');
  els.timerModeLabel = document.querySelector('.timer-mode-label');
  els.timerProgress = document.querySelector('.timer-ring-progress');
  els.timerGlow = document.querySelector('.timer-glow');
  els.startPauseBtn = document.getElementById('timer-start-pause');
  els.skipBtn = document.getElementById('timer-skip');
  els.resetBtn = document.getElementById('timer-reset');
  els.modeButtons = Array.from(document.querySelectorAll('.mode-btn'));

  // Settings tabs
  els.tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
  els.tabPanels = {
    general: document.getElementById('tab-general'),
    timer: document.getElementById('tab-timer'),
    audio: document.getElementById('tab-audio'),
    appearance: document.getElementById('tab-appearance'),
    data: document.getElementById('tab-data'),
  };

  // Theme options
  els.themeOptions = Array.from(document.querySelectorAll('.theme-option'));
  els.holidayOptions = Array.from(document.querySelectorAll('.holiday-option'));
}

function setupEventListeners() {
  // Timer controls
  els.startPauseBtn?.addEventListener('click', toggleTimer);
  els.skipBtn?.addEventListener('click', skipSession);
  els.resetBtn?.addEventListener('click', resetTimer);

  // Mode buttons
  els.modeButtons.forEach(btn => {
    btn.addEventListener('click', () => changeMode(btn.dataset.mode as TimerMode));
  });

  // Header controls
  els.musicToggle?.addEventListener('click', toggleMusic);
  els.themeToggle?.addEventListener('click', toggleTheme);
  els.holidayToggle?.addEventListener('click', toggleHoliday);
  els.settingsBtn?.addEventListener('click', () => showModal(els.settingsModal));
  els.profileBtn?.addEventListener('click', () => showProfileModal());

  // Modal close buttons
  els.settingsClose?.addEventListener('click', () => hideModal(els.settingsModal));
  els.profileClose?.addEventListener('click', () => hideModal(els.profileModal));
  els.welcomeCreateProfile?.addEventListener('click', createProfileFromWelcome);
  els.welcomeSkip?.addEventListener('click', () => {
    hideModal(els.welcomeModal);
    storage.setWelcomeSeen();
  });
  els.presetClose?.addEventListener('click', () => hideModal(els.presetModal));
  els.presetSave?.addEventListener('click', savePreset);
  els.recoverySuccessClose?.addEventListener('click', () => hideModal(els.recoverySuccessModal));

  // Settings tabs
  els.tabButtons.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab!));
  });

  // Settings form
  els.settingLanguage?.addEventListener('change', (e) => {
    state.language = (e.target as HTMLSelectElement).value as Language;
    updateAllTexts();
  });

  els.settingNotifications?.addEventListener('change', (e) => {
    state.settings!.notificationsEnabled = (e.target as HTMLInputElement).checked;
  });

  els.settingAutosave?.addEventListener('change', (e) => {
    state.settings!.autoSave = (e.target as HTMLInputElement).checked;
  });

  els.settingReducedMotion?.addEventListener('change', (e) => {
    state.reducedMotion = (e.target as HTMLInputElement).checked;
    state.settings!.reducedMotion = state.reducedMotion;
    document.documentElement.classList.toggle('reduced-motion', state.reducedMotion);
  });

  els.settingWorkDuration?.addEventListener('change', (e) => {
    state.customTimerSettings!.workMinutes = parseInt((e.target as HTMLInputElement).value) || 25;
  });

  els.settingBreakDuration?.addEventListener('change', (e) => {
    state.customTimerSettings!.breakMinutes = parseInt((e.target as HTMLInputElement).value) || 5;
  });

  els.settingLongBreakDuration?.addEventListener('change', (e) => {
    state.customTimerSettings!.longBreakMinutes = parseInt((e.target as HTMLInputElement).value) || 15;
  });

  els.settingSessionsLongBreak?.addEventListener('change', (e) => {
    state.customTimerSettings!.sessionsBeforeLongBreak = parseInt((e.target as HTMLInputElement).value) || 4;
  });

  els.settingAutoBreaks?.addEventListener('change', (e) => {
    state.customTimerSettings!.autoStartBreaks = (e.target as HTMLInputElement).checked;
  });

  els.settingAutoWork?.addEventListener('change', (e) => {
    state.customTimerSettings!.autoStartWork = (e.target as HTMLInputElement).checked;
  });

  els.addPresetBtn?.addEventListener('click', () => showModal(els.presetModal));

  // Audio settings
  els.settingMusicEnabled?.addEventListener('change', async (e) => {
    const enabled = (e.target as HTMLInputElement).checked;
    state.settings!.musicEnabled = enabled;
    if (enabled) {
      await audioEngine.startMusic(state.settings!.musicVariant);
    } else {
      audioEngine.stopMusic();
    }
    updateMusicIcons();
  });

  els.settingMusicVariant?.addEventListener('change', async (e) => {
    const variant = (e.target as HTMLSelectElement).value as MusicVariant;
    state.settings!.musicVariant = variant;
    if (state.settings!.musicEnabled) {
      await audioEngine.startMusic(variant);
    }
  });

  els.settingMusicVolume?.addEventListener('input', (e) => {
    const vol = parseInt((e.target as HTMLInputElement).value) / 100;
    state.settings!.musicVolume = vol;
    audioEngine.setMusicVolume(vol);
    if (els.musicVolumeValue) els.musicVolumeValue.textContent = `${(e.target as HTMLInputElement).value}%`;
  });

  els.settingSoundEnabled?.addEventListener('change', (e) => {
    state.customTimerSettings!.soundEnabled = (e.target as HTMLInputElement).checked;
  });

  els.settingSoundVariant?.addEventListener('change', (e) => {
    state.customTimerSettings!.soundVariant = (e.target as HTMLSelectElement).value as SoundVariant;
  });

  els.testSoundBtn?.addEventListener('click', () => {
    audioEngine.playNotification(state.customTimerSettings!.soundVariant);
  });

  // Theme options
  els.themeOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      const theme = opt.dataset.theme!;
      setTheme(theme);
    });
  });

  // Holiday options
  els.holidayOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      const mode = opt.dataset.holiday!;
      setHolidayMode(mode);
    });
  });

  // Recovery code copy
  els.copyHex?.addEventListener('click', () => copyToClipboard(els.recoveryHex!.value, 'HEX code'));
  els.copyMnemonic?.addEventListener('click', () => copyToClipboard(els.recoveryMnemonic!.value, 'Mnemonic'));

  // Export/Import
  els.exportJson?.addEventListener('click', exportJSON);
  els.exportSave?.addEventListener('click', exportSaveFile);
  els.importJsonBtn?.addEventListener('click', () => els.importJson!.click());
  els.importSaveBtn?.addEventListener('click', () => els.importSave!.click());
  els.importJson?.addEventListener('change', importJSON);
  els.importSave?.addEventListener('change', importSaveFile);

  // Recovery
  els.recoveryBtn?.addEventListener('click', recoverAccount);

  // Reset
  els.resetAllBtn?.addEventListener('click', resetAllData);

  // Settings save
  els.settingsSave?.addEventListener('click', saveSettings);

  // Profile modal
  els.profileNickname?.addEventListener('input', (e) => {
    // Nickname updates on save
  });
  els.createBadgeBtn?.addEventListener('click', () => showCustomBadgeForm());
  els.customBadgeCancel?.addEventListener('click', () => hideCustomBadgeForm());
  els.customBadgeSave?.addEventListener('click', saveCustomBadge);
  els.customBadgeType?.addEventListener('change', (e) => {
    const type = (e.target as HTMLSelectElement).value;
    els.customBadgeTargetWrapper!.style.display = type === 'custom' ? 'none' : 'block';
  });

  // Modal backdrop clicks
  [els.settingsModal, els.profileModal, els.welcomeModal, els.presetModal, els.recoverySuccessModal].forEach(modal => {
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) hideModal(modal);
    });
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', handleKeyboardShortcuts);

  // Visibility change (pause timer when tab hidden)
  document.addEventListener('visibilitychange', handleVisibilityChange);

  // Window resize
  window.addEventListener('resize', debounce(() => {
    if (state.currentBackground?.resize) {
      state.currentBackground.resize(els.bgCanvas!);
    }
    initBackgroundCanvas();
  }, 250));
}

function handleKeyboardShortcuts(e: KeyboardEvent) {
  // Don't trigger if typing in input
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
    return;
  }

  switch (e.code) {
    case 'Space':
      e.preventDefault();
      toggleTimer();
      break;
    case 'KeyR':
      if (!e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        resetTimer();
      }
      break;
    case 'KeyS':
      e.preventDefault();
      skipSession();
      break;
    case 'Comma':
      e.preventDefault();
      showModal(els.settingsModal);
      break;
    case 'KeyP':
      e.preventDefault();
      showProfileModal();
      break;
    case 'KeyT':
      e.preventDefault();
      toggleTheme();
      break;
    case 'KeyM':
      e.preventDefault();
      toggleMusic();
      break;
  }
}

function handleVisibilityChange() {
  if (document.hidden && state.isRunning) {
    // Timer continues in background using timestamps
    state.lastTickTime = Date.now();
  } else if (!document.hidden && state.isRunning) {
    // Catch up
    const now = Date.now();
    const elapsed = Math.floor((now - state.lastTickTime) / 1000);
    if (elapsed > 0) {
      tickTimer(elapsed);
    }
    state.lastTickTime = now;
  }
}

// ============================================
// TIMER LOGIC
// ============================================

function getModeDuration(mode: TimerMode): number {
  const settings = state.customTimerSettings!;
  switch (mode) {
    case 'work': return settings.workMinutes * 60;
    case 'break': return settings.breakMinutes * 60;
    case 'longbreak': return settings.longBreakMinutes * 60;
    case 'custom': return settings.workMinutes * 60;
    default: return 25 * 60;
  }
}

function getModeLabel(mode: TimerMode): string {
  switch (mode) {
    case 'work': return t(state.language, 'timerWork');
    case 'break': return t(state.language, 'timerBreak');
    case 'longbreak': return t(state.language, 'timerLongBreak');
    case 'custom': return t(state.language, 'timerCustom');
    default: return '';
  }
}

function getModeColor(mode: TimerMode): string {
  switch (mode) {
    case 'work': return 'var(--color-work)';
    case 'break': return 'var(--color-break)';
    case 'longbreak': return 'var(--color-longbreak)';
    default: return 'var(--color-accent)';
  }
}

function changeMode(mode: TimerMode) {
  if (state.isRunning) return;

  state.currentMode = mode;
  state.timeLeft = getModeDuration(mode);
  state.totalTime = state.timeLeft;
  state.sessionCount = 0;

  renderTimer();
  updateModeButtons();
  updateTimerProgress(0);
}

function toggleTimer() {
  if (state.isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  if (state.isRunning) return;

  state.isRunning = true;
  state.lastTickTime = Date.now();

  // Start timer loop
  state.timerInterval = window.setInterval(() => {
    tickTimer(1);
  }, 1000);

  // Start animation frame for smooth progress
  animateTimer();

  // Update UI
  renderTimer();

  // Play music if enabled
  if (state.settings.musicEnabled && audioEngine) {
    // Music already playing
  }
}

function pauseTimer() {
  if (!state.isRunning) return;

  state.isRunning = false;

  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }

  if (state.animationFrame) {
    cancelAnimationFrame(state.animationFrame);
    state.animationFrame = null;
  }

  renderTimer();
}

function resetTimer() {
  pauseTimer();
  state.timeLeft = getModeDuration(state.currentMode);
  state.totalTime = state.timeLeft;
  state.sessionCount = 0;
  renderTimer();
  updateTimerProgress(0);
}

function skipSession() {
  if (!state.isRunning && state.timeLeft === state.totalTime) {
    // Not started, just switch to next mode
    advanceToNextMode();
    return;
  }

  completeSession(false);
}

function tickTimer(seconds: number) {
  state.timeLeft = Math.max(0, state.timeLeft - seconds);
  renderTimerDisplay();

  const progress = 1 - (state.timeLeft / state.totalTime);
  updateTimerProgress(progress);

  if (state.timeLeft <= 0) {
    completeSession(true);
  }
}

function completeSession(autoCompleted: boolean) {
  pauseTimer();

  // Play notification sound
  if (state.customTimerSettings?.soundEnabled) {
    audioEngine.playNotification(state.customTimerSettings.soundVariant);
  }

  // Show notification
  if (state.settings.notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
    const mode = state.currentMode;
    let title = '', body = '';
    if (mode === 'work') {
      title = t(state.language, 'sessionComplete');
      body = t(state.language, 'takeABreak');
    } else if (mode === 'longbreak') {
      title = t(state.language, 'sessionComplete');
      body = t(state.language, 'backToWork');
    } else {
      title = t(state.language, 'sessionComplete');
      body = t(state.language, 'longBreakTime');
    }
    new Notification(title, { body, icon: '/favicon.svg' });
  }

  // Record session
  const completed = autoCompleted || state.timeLeft <= 0;
  if (completed) {
    recordSession(completed);
  }

  // Advance to next mode
  advanceToNextMode();
}

async function recordSession(completed: boolean) {
  if (!state.profile) return;

  const session = {
    date: new Date().toISOString().split('T')[0],
    mode: state.currentMode,
    durationMinutes: Math.floor(state.totalTime / 60),
    completed,
  };

  await storage.addSession(session);

  // Update streak
  await storage.updateStreak();

  // Check badges
  const newBadges = await storage.checkAndAwardBadges();
  if (newBadges.length > 0) {
    newBadges.forEach(badge => {
      const trans = getBadgeTranslation(state.language, badge.id);
      showToast(`${t(state.language, 'toastBadgeEarned')}${trans.name}`, 'success');
    });
    renderBadgesGrid();
  }

  // Update stats
  updateStatsDisplay();
  updateQuickStats();
  updateTodaySessions();
}

function advanceToNextMode() {
  const settings = state.customTimerSettings!;

  if (state.currentMode === 'work') {
    state.sessionCount++;

    // Check if long break
    if (state.sessionCount >= settings.sessionsBeforeLongBreak) {
      state.currentMode = 'longbreak';
      state.sessionCount = 0;
    } else {
      state.currentMode = 'break';
    }
  } else {
    state.currentMode = 'work';
  }

  state.timeLeft = getModeDuration(state.currentMode);
  state.totalTime = state.timeLeft;

  renderTimer();
  updateModeButtons();
  updateTimerProgress(0);

  // Auto-start
  if ((state.currentMode === 'work' && settings.autoStartWork) ||
      (state.currentMode !== 'work' && settings.autoStartBreaks)) {
    setTimeout(() => startTimer(), 500);
  }
}

function animateTimer() {
  if (!state.isRunning) return;

  state.animationFrame = requestAnimationFrame(() => {
    // Smooth progress interpolation for visual appeal
    animateTimer();
  });
}

function updateTimerProgress(progress: number) {
  if (!els.timerProgress) return;

  const circumference = 2 * Math.PI * 90;
  const offset = circumference * (1 - progress);

  els.timerProgress.style.strokeDashoffset = String(offset);

  // Update glow
  if (els.timerGlow && !state.isPixelMode) {
    els.timerGlow.style.opacity = String(0.3 + progress * 0.3);
  }
}

function renderTimer() {
  if (!els.timerRoot) return;

  const mode = state.currentMode;
  const circumference = 2 * Math.PI * 90;
  const progress = 1 - (state.timeLeft / state.totalTime);
  const offset = circumference * (1 - progress);
  const modeLabel = getModeLabel(mode);
  const modeColor = getModeColor(mode);

  // Session info for work mode
  let sessionInfo = '';
  if (mode === 'work' && state.customTimerSettings) {
    const total = state.customTimerSettings.sessionsBeforeLongBreak;
    sessionInfo = `${t(state.language, 'timerWork')} ${state.sessionCount + 1} / ${total}`;
  }

  els.timerRoot.innerHTML = `
    <div class="relative w-64 h-64 sm:w-80 sm:h-80 mx-auto" role="timer" aria-live="polite" aria-label="${t(state.language, 'timerWork')}">
      <svg class="timer-ring w-full h-full" viewBox="0 0 200 200" aria-hidden="true">
        <circle class="timer-ring-bg" cx="100" cy="100" r="90" />
        <circle
          class="timer-ring-progress ${mode}"
          cx="100" cy="100" r="90"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${offset}"
          style="stroke: ${modeColor};"
        />
        <circle
          v-if="!isPixelMode"
          class="timer-glow"
          cx="100" cy="100" r="85"
          stroke="${modeColor}"
          stroke-width="2"
          fill="none"
          style="opacity: ${0.3 + progress * 0.3}; filter: blur(8px);"
        />
      </svg>

      <div class="absolute inset-0 flex flex-col items-center justify-center">
        <span class="timer-mode-label text-xs sm:text-sm font-medium uppercase tracking-wider mb-2 ${state.isPixelMode ? 'pixel-mode' : ''}" style="color: var(--color-fg-muted);">
          ${modeLabel}
        </span>
        <time class="timer-display font-mono tabular-nums ${state.isPixelMode ? 'text-4xl sm:text-6xl pixel-mode' : 'text-5xl sm:text-7xl'}" style="color: var(--color-fg);" datetime="">
          ${formatTime(state.language, state.timeLeft)}
        </time>
        ${sessionInfo ? `<span class="mt-2 text-xs" style="color: var(--color-fg-muted);">${sessionInfo}</span>` : ''}
      </div>
    </div>

    <div class="timer-controls flex flex-wrap items-center justify-center gap-3 mt-8">
      <button id="timer-start-pause" class="btn btn-primary px-6 py-3 text-lg" aria-label="${state.isRunning ? t(state.language, 'pause') : t(state.language, 'start')}">
        <span class="flex items-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            ${state.isRunning
              ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />'
              : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />'}
          </svg>
          ${state.isRunning ? t(state.language, 'pause') : t(state.language, 'start')}
        </span>
      </button>

      <button id="timer-skip" class="btn btn-secondary px-4 py-2" aria-label="${t(state.language, 'skip')}">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <span class="hidden sm:inline">${t(state.language, 'skip')}</span>
      </button>

      <button id="timer-reset" class="btn btn-secondary px-4 py-2" aria-label="${t(state.language, 'reset')}">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <span class="hidden sm:inline">${t(state.language, 'reset')}</span>
      </button>
    </div>

    <div class="timer-modes flex flex-wrap items-center justify-center gap-2 mt-6" role="tablist" aria-label="Timer modes">
      ${['work', 'break', 'longbreak', 'custom'].map(m => `
        <button
          class="mode-btn px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${mode === m ? 'bg-[var(--color-accent)] text-[var(--color-bg)]' : 'bg-[var(--color-bg-elevated)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-border)]'} ${state.isPixelMode ? 'pixel-mode:border-2 pixel-mode:border-[var(--color-border)] pixel-mode:rounded-none pixel-mode:shadow-[2px_2px_0_0_var(--color-shadow)]' : ''}"
          data-mode="${m}"
          role="tab"
          aria-selected="${mode === m}"
        >
          ${getModeLabel(m as TimerMode)}
        </button>
      `).join('')}
    </div>

    <div class="shortcuts-hint mt-6 text-xs text-center px-4" style="color: var(--color-fg-muted);">
      <kbd class="px-2 py-0.5 bg-[var(--color-bg-elevated)] rounded border" style="border-color: var(--color-border);">Space</kbd> ${t(state.language, 'shortcutStartPause').split(' - ')[1]} &nbsp;
      <kbd class="px-2 py-0.5 bg-[var(--color-bg-elevated)] rounded border" style="border-color: var(--color-border);">R</kbd> ${t(state.language, 'shortcutReset').split(' - ')[1]} &nbsp;
      <kbd class="px-2 py-0.5 bg-[var(--color-bg-elevated)] rounded border" style="border-color: var(--color-border);">S</kbd> ${t(state.language, 'shortcutSkip').split(' - ')[1]} &nbsp;
      <kbd class="px-2 py-0.5 bg-[var(--color-bg-elevated)] rounded border" style="border-color: var(--color-border);">T</kbd> ${t(state.language, 'shortcutTheme').split(' - ')[1]}
    </div>
  `;

  // Re-cache elements and re-attach listeners
  cacheElements();
  setupTimerEventListeners();
}

function setupTimerEventListeners() {
  els.startPauseBtn?.addEventListener('click', toggleTimer);
  els.skipBtn?.addEventListener('click', skipSession);
  els.resetBtn?.addEventListener('click', resetTimer);

  els.modeButtons.forEach(btn => {
    btn.addEventListener('click', () => changeMode(btn.dataset.mode as TimerMode));
  });
}

function renderTimerDisplay() {
  if (els.timerDisplay) {
    els.timerDisplay.textContent = formatTime(state.language, state.timeLeft);
  }
}

function updateModeButtons() {
  els.modeButtons.forEach(btn => {
    const isActive = btn.dataset.mode === state.currentMode;
    btn.classList.toggle('bg-[var(--color-accent)]', isActive);
    btn.classList.toggle('text-[var(--color-bg)]', isActive);
    btn.classList.toggle('bg-[var(--color-bg-elevated)]', !isActive);
    btn.classList.toggle('text-[var(--color-fg-muted)]', !isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
}

// ============================================
// BACKGROUNDS
// ============================================

function initBackgrounds() {
  state.backgrounds = getBackgroundsForMode(state.isPixelMode, state.isHolidayMode);
  const bgId = state.settings.backgroundId;
  state.currentBackground = state.backgrounds.find(b => b.id === bgId) || state.backgrounds[0];

  if (state.currentBackground) {
    state.currentBackground.init(els.bgCanvas!, els.bgCanvas!.getContext('2d')!, state.isPixelMode, state.isHolidayMode);
  }

  // Holiday snow overlay
  if (state.isHolidayMode) {
    els.holidaySnow!.classList.remove('hidden');
    createSnowflakes();
  } else {
    els.holidaySnow!.classList.add('hidden');
  }
}

function initBackgroundCanvas() {
  if (state.currentBackground) {
    state.currentBackground.init(els.bgCanvas!, els.bgCanvas!.getContext('2d')!, state.isPixelMode, state.isHolidayMode);
  }
}

function startBackgroundAnimation() {
  function animate(time: number) {
    if (state.currentBackground?.animate) {
      state.currentBackground.animate(
        els.bgCanvas!.getContext('2d')!,
        time,
        state.isPixelMode,
        state.isHolidayMode
      );
    }
    state.animationFrame = requestAnimationFrame(animate);
  }
  state.animationFrame = requestAnimationFrame(animate);
}

function createSnowflakes() {
  const snow = els.holidaySnow!;
  snow.innerHTML = '';

  for (let i = 0; i < 100; i++) {
    const flake = document.createElement('div');
    flake.className = 'snowflake';
    flake.textContent = ['❄', '❅', '❆', '•'][Math.floor(Math.random() * 4)];
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${Math.random() * 10 + 10}s`;
    flake.style.animationDelay = `${Math.random() * 5}s`;
    flake.style.fontSize = `${Math.random() * 10 + 10}px`;
    flake.style.opacity = String(Math.random() * 0.5 + 0.3);
    snow.appendChild(flake);
  }
}

function renderBackgroundsGrid() {
  if (!els.backgroundsGrid) return;

  const availableBgs = getBackgroundsForMode(state.isPixelMode, state.isHolidayMode);

  els.backgroundsGrid.innerHTML = availableBgs.map(bg => `
    <button
      class="bg-option ${bg.id === state.settings.backgroundId ? 'selected' : ''}"
      data-bg="${bg.id}"
      aria-label="${bg.name.pl} / ${bg.name.en}"
      aria-pressed="${bg.id === state.settings.backgroundId}"
    >
      <canvas width="200" height="200"></canvas>
    </button>
  `).join('');

  // Render preview on each canvas
  availableBgs.forEach(bg => {
    const btn = els.backgroundsGrid.querySelector(`[data-bg="${bg.id}"]`);
    const canvas = btn?.querySelector('canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d')!;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = 200 * dpr;
      canvas.height = 200 * dpr;
      ctx.scale(dpr, dpr);
      bg.init(canvas, ctx, state.isPixelMode, state.isHolidayMode);
      if (bg.animate) {
        bg.animate(ctx, performance.now(), state.isPixelMode, state.isHolidayMode);
      }
    }
  });

  // Attach click listeners
  els.backgroundsGrid.querySelectorAll('.bg-option').forEach(btn => {
    btn.addEventListener('click', () => {
      const bgId = btn.getAttribute('data-bg')!;
      selectBackground(bgId);
    });
  });
}

function selectBackground(bgId: string) {
  state.settings!.backgroundId = bgId;
  state.currentBackground = getBackground(bgId as any) || null;
  if (state.currentBackground) {
    state.currentBackground.init(els.bgCanvas!, els.bgCanvas!.getContext('2d')!, state.isPixelMode, state.isHolidayMode);
  }
  renderBackgroundsGrid();
}

// ============================================
// SETTINGS & THEME
// ============================================

function setTheme(theme: 'normal' | 'pixel') {
  state.isPixelMode = theme === 'pixel';
  state.settings!.theme = theme;
  applyTheme();
  initBackgrounds();
  renderTimer();
  renderBackgroundsGrid();
  updateStatsDisplay();
  updateQuickStats();
  updateProfileModal();

  // Update theme options
  els.themeOptions.forEach(opt => {
    opt.classList.toggle('selected', opt.dataset.theme === theme);
  });
}

function toggleTheme() {
  setTheme(state.isPixelMode ? 'normal' : 'pixel');
}

function setHolidayMode(mode: 'off' | 'auto' | 'on') {
  state.settings!.holidayMode = mode;
  state.holidayAuto = mode === 'auto';
  state.isHolidayMode = mode === 'on' || (mode === 'auto' && isDecember());
  applyTheme();
  initBackgrounds();
  renderTimer();
  renderBackgroundsGrid();

  // Update holiday options
  els.holidayOptions.forEach(opt => {
    opt.classList.toggle('selected', opt.dataset.holiday === mode);
  });
}

function toggleHoliday() {
  const modes: Array<'off' | 'auto' | 'on'> = ['off', 'auto', 'on'];
  const currentIndex = modes.indexOf(state.settings.holidayMode);
  const nextIndex = (currentIndex + 1) % modes.length;
  setHolidayMode(modes[nextIndex]);
}

function toggleMusic() {
  const enabled = !state.settings.musicEnabled;
  state.settings.musicEnabled = enabled;
  if (enabled) {
    audioEngine.startMusic(state.settings.musicVariant);
  } else {
    audioEngine.stopMusic();
  }
  updateMusicIcons();
}

function updateMusicIcons() {
  if (els.musicIconOn && els.musicIconOff) {
    els.musicIconOn.classList.toggle('hidden', !state.settings.musicEnabled);
    els.musicIconOff.classList.toggle('hidden', state.settings.musicEnabled);
  }
}

function switchTab(tab: string) {
  els.tabButtons.forEach(btn => {
    const isActive = btn.dataset.tab === tab;
    btn.setAttribute('aria-selected', String(isActive));
    btn.classList.toggle('text-[var(--color-accent)]', isActive);
    btn.classList.toggle('border-[var(--color-accent)]', isActive);
    btn.classList.toggle('text-[var(--color-fg-muted)]', !isActive);
  });

  Object.entries(els.tabPanels).forEach(([key, panel]) => {
    panel.classList.toggle('hidden', key !== tab);
  });
}

function populateSettingsForm() {
  // General
  (els.settingLanguage as HTMLSelectElement).value = state.settings.language;
  (els.settingNotifications as HTMLInputElement).checked = state.settings.notificationsEnabled;
  (els.settingAutosave as HTMLInputElement).checked = state.settings.autoSave;
  (els.settingReducedMotion as HTMLInputElement).checked = state.settings.reducedMotion;

  // Timer
  (els.settingWorkDuration as HTMLInputElement).value = String(state.customTimerSettings!.workMinutes);
  (els.settingBreakDuration as HTMLInputElement).value = String(state.customTimerSettings!.breakMinutes);
  (els.settingLongBreakDuration as HTMLInputElement).value = String(state.customTimerSettings!.longBreakMinutes);
  (els.settingSessionsLongBreak as HTMLInputElement).value = String(state.customTimerSettings!.sessionsBeforeLongBreak);
  (els.settingAutoBreaks as HTMLInputElement).checked = state.customTimerSettings!.autoStartBreaks;
  (els.settingAutoWork as HTMLInputElement).checked = state.customTimerSettings!.autoStartWork;

  // Audio
  (els.settingMusicEnabled as HTMLInputElement).checked = state.settings.musicEnabled;
  (els.settingMusicVariant as HTMLSelectElement).value = state.settings.musicVariant;
  (els.settingMusicVolume as HTMLInputElement).value = String(Math.round(state.settings.musicVolume * 100));
  if (els.musicVolumeValue) els.musicVolumeValue.textContent = `${Math.round(state.settings.musicVolume * 100)}%`;
  (els.settingSoundEnabled as HTMLInputElement).checked = state.customTimerSettings!.soundEnabled;
  (els.settingSoundVariant as HTMLSelectElement).value = state.customTimerSettings!.soundVariant;

  // Appearance - theme options
  els.themeOptions.forEach(opt => {
    opt.classList.toggle('selected', opt.dataset.theme === state.settings.theme);
  });

  // Holiday options
  els.holidayOptions.forEach(opt => {
    opt.classList.toggle('selected', opt.dataset.holiday === state.settings.holidayMode);
  });

  // Recovery code
  if (state.profile) {
    els.recoveryHex!.value = state.profile.recoveryCode.hex;
    els.recoveryMnemonic!.value = state.profile.recoveryCode.mnemonic;
  }
}

async function saveSettings() {
  if (!state.profile) return;

  // Update settings object
  const newSettings: UserSettings = {
    ...state.settings!,
    language: state.language,
    theme: state.isPixelMode ? 'pixel' : 'normal',
    holidayMode: state.settings.holidayMode,
    backgroundId: state.settings.backgroundId,
    musicEnabled: state.settings.musicEnabled,
    musicVariant: state.settings.musicVariant,
    musicVolume: state.settings.musicVolume,
    timerSettings: { ...state.customTimerSettings! },
    notificationsEnabled: state.settings.notificationsEnabled,
    reducedMotion: state.reducedMotion,
    autoSave: state.settings.autoSave,
  };

  await storage.updateSettings(newSettings);
  state.settings = newSettings;

  // Re-apply theme in case language changed
  applyTheme();

  // Update timer if duration changed
  state.timeLeft = getModeDuration(state.currentMode);
  state.totalTime = state.timeLeft;
  renderTimer();

  showToast(t(state.language, 'toastSettingsSaved'), 'success');
  hideModal(els.settingsModal);
}

// ============================================
// PROFILE & BADGES
// ============================================

async function createProfileFromWelcome() {
  hideModal(els.welcomeModal);

  // Simple prompt for nickname
  const nickname = prompt(t(state.language, 'nicknamePlaceholder') || 'Wpisz swoją nazwę...');
  if (!nickname) return;

  const profile = await storage.createProfile(nickname.trim());
  state.profile = profile;
  state.settings = profile.settings;
  state.stats = profile.stats;
  state.badges = [...profile.badges, ...profile.customBadges];

  // Show recovery code
  showRecoveryCode(profile.recoveryCode);

  // Update UI
  populateSettingsForm();
  updateStatsDisplay();
  updateQuickStats();
  updateTodaySessions();
  renderBadgesGrid();

  await storage.setWelcomeSeen();
  showToast(t(state.language, 'toastProfileCreated'), 'success');
}

function showRecoveryCode(code: { hex: string; mnemonic: string }) {
  // Create a modal to show the recovery code
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content max-w-md">
      <div class="p-6 border-b" style="border-color: var(--color-border);">
        <h2 class="text-xl font-bold" style="color: var(--color-fg);">Twój kod odzyskiwania</h2>
      </div>
      <div class="p-6 space-y-4">
        <p class="text-sm" style="color: var(--color-fg-muted);">Zapisz ten kod w bezpiecznym miejscu. To jedyny sposób na odzyskanie konta!</p>

        <div>
          <label class="label text-xs">HEX (64 znaki)</label>
          <div class="flex gap-2">
            <input type="text" class="input font-mono text-xs" value="${code.hex}" readonly />
            <button class="btn btn-secondary px-3 py-2 whitespace-nowrap" onclick="navigator.clipboard.writeText('${code.hex}'); this.textContent='Skopiowano!'">Kopiuj</button>
          </div>
        </div>
        <div>
          <label class="label text-xs">Mnemonik (12 słów)</label>
          <div class="flex gap-2">
            <input type="text" class="input font-mono text-xs" value="${code.mnemonic}" readonly />
            <button class="btn btn-secondary px-3 py-2 whitespace-nowrap" onclick="navigator.clipboard.writeText('${code.mnemonic}'); this.textContent='Skopiowano!'">Kopiuj</button>
          </div>
        </div>
      </div>
      <div class="p-6 border-t" style="border-color: var(--color-border);">
        <button class="btn btn-primary w-full" onclick="this.closest('.modal-overlay').remove()">Rozumiem, zapiszemy</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function showProfileModal() {
  updateProfileModal();
  showModal(els.profileModal);
}

function updateProfileModal() {
  if (!state.profile) return;

  // Avatar
  const seed = state.profile.avatarSeed;
  const colors = ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#a855f7', '#ec4899', '#06b6d4', '#84cc16'];
  const color = colors[seed.split('-').reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length];
  const initial = state.profile.nickname.charAt(0).toUpperCase() || '?';

  if (els.avatarDisplay) {
    els.avatarDisplay.style.background = color;
    els.avatarDisplay.textContent = initial;
  }

  // Nickname
  if (els.profileNickname) {
    els.profileNickname.value = state.profile.nickname;
  }

  // Stats
  if (els.profileTotalPomodoros) els.profileTotalPomodoros.textContent = String(state.stats?.totalPomodoros || 0);
  if (els.profileWorkTime) els.profileWorkTime.textContent = formatTime(state.language, (state.stats?.totalWorkMinutes || 0) * 60);
  if (els.profileStreak) els.profileStreak.textContent = String(state.stats?.currentStreak || 0);
  if (els.profileLongestStreak) els.profileLongestStreak.textContent = String(state.stats?.longestStreak || 0);

  // Badges
  renderBadgesGrid();
}

function renderBadgesGrid() {
  if (!els.badgesGrid) return;

  const allBadges = state.badges;

  els.badgesGrid.innerHTML = allBadges.map(badge => {
    const earned = badge.earnedAt !== null;
    const trans = getBadgeTranslation(state.language, badge.id.replace('custom-', ''));
    const name = badge.isCustom ? (typeof badge.name === 'object' ? badge.name[state.language] : badge.name) : trans.name;
    const desc = badge.isCustom ? (typeof badge.description === 'object' ? badge.description[state.language] : badge.description) : trans.description;

    return `
      <div class="badge-item ${earned ? 'earned' : 'locked'}" data-badge-id="${badge.id}" ${badge.isCustom ? 'data-custom="true"' : ''}>
        <div class="badge-icon">${badge.icon}</div>
        <div class="badge-name" style="color: ${earned ? 'var(--color-fg)' : 'var(--color-fg-muted)'};">${name}</div>
        <div class="badge-desc" style="color: var(--color-fg-muted);">${desc}</div>
        ${badge.isCustom && !earned ? `
          <button class="delete-badge-btn mt-2 text-xs text-red-400 hover:text-red-300" data-badge-id="${badge.id}">Usuń</button>
        ` : ''}
      </div>
    `;
  }).join('');

  // Attach delete listeners
  els.badgesGrid.querySelectorAll('.delete-badge-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const badgeId = btn.getAttribute('data-badge-id')!;
      deleteCustomBadge(badgeId);
    });
  });
}

function showCustomBadgeForm() {
  els.customBadgeForm!.classList.remove('hidden');
  els.createBadgeBtn!.classList.add('hidden');
  els.customBadgeName!.value = '';
  els.customBadgeDesc!.value = '';
  els.customBadgeIcon!.value = '🏆';
  els.customBadgeType!.value = 'count';
  els.customBadgeTarget!.value = '10';
  els.customBadgeTargetWrapper!.style.display = 'block';
}

function hideCustomBadgeForm() {
  els.customBadgeForm!.classList.add('hidden');
  els.createBadgeBtn!.classList.remove('hidden');
}

async function saveCustomBadge() {
  if (!state.profile) return;

  const name = els.customBadgeName!.value.trim();
  const desc = els.customBadgeDesc!.value.trim();
  const icon = els.customBadgeIcon!.value.trim() || '🏆';
  const type = els.customBadgeType!.value;
  const target = parseInt(els.customBadgeTarget!.value) || 1;

  if (!name || !desc) {
    showToast(t(state.language, 'toastError'), 'error');
    return;
  }

  let condition: any = { type, target };
  if (type === 'timeOfDay') {
    condition.timeRange = { start: 0, end: 6 };
  }

  await storage.addCustomBadge({
    name,
    description: desc,
    icon,
    condition,
    earnedAt: null,
    isCustom: true,
  });

  hideCustomBadgeForm();
  renderBadgesGrid();
  showToast(t(state.language, 'toastBadgeEarned') + name, 'success');
}

async function deleteCustomBadge(badgeId: string) {
  await storage.deleteCustomBadge(badgeId);
  renderBadgesGrid();
  showToast(t(state.language, 'toastSettingsSaved'), 'success');
}

// ============================================
// STATS & SESSIONS
// ============================================

function updateStatsDisplay() {
  // Update quick stats in main view
  updateQuickStats();
  updateTodaySessions();
}

function updateQuickStats() {
  if (!state.stats) return;

  if (els.statPomodoros) els.statPomodoros.textContent = String(state.stats.totalPomodoros);
  if (els.statStreak) els.statStreak.textContent = String(state.stats.currentStreak);
  if (els.statFocus) {
    const hours = Math.floor(state.stats.totalWorkMinutes / 60);
    const mins = state.stats.totalWorkMinutes % 60;
    els.statFocus.textContent = hours > 0 ? `${hours}h ${mins}min` : `${mins}min`;
  }
}

function updateTodaySessions() {
  if (!state.stats || !els.todaySessions || !els.sessionsList) return;

  const today = new Date().toISOString().split('T')[0];
  const todaySessions = state.stats.sessions.filter(s => s.date === today);

  if (todaySessions.length === 0) {
    els.todaySessions.style.display = 'none';
    return;
  }

  els.todaySessions.style.display = 'block';
  els.sessionsList.innerHTML = todaySessions.map(session => {
    const modeColors = {
      work: 'var(--color-work)',
      break: 'var(--color-break)',
      longbreak: 'var(--color-longbreak)',
      custom: 'var(--color-accent)',
    };
    const modeLabels = {
      work: t(state.language, 'timerWork'),
      break: t(state.language, 'timerBreak'),
      longbreak: t(state.language, 'timerLongBreak'),
      custom: t(state.language, 'timerCustom'),
    };

    return `
      <div class="session-item">
        <div class="session-mode">
          <span class="session-mode-dot" style="background: ${modeColors[session.mode]};"></span>
          <span>${modeLabels[session.mode]}</span>
        </div>
        <div class="session-time" style="color: var(--color-fg-muted);">
          ${session.completed ? '✓' : '✗'} ${session.durationMinutes} min
        </div>
      </div>
    `;
  }).join('');
}

// ============================================
// PRESETS
// ============================================

function renderPresetsList() {
  if (!els.presetsList) return;

  const customPresets = state.presets.filter(p => !['pomodoro', 'short', 'long', 'ultradian', 'flow'].includes(p.id));

  if (customPresets.length === 0) {
    els.presetsList.innerHTML = '<p class="text-sm" style="color: var(--color-fg-muted);">Brak niestandardowych presetów</p>';
    return;
  }

  els.presetsList.innerHTML = customPresets.map(preset => `
    <div class="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-elevated)] border" style="border-color: var(--color-border);">
      <div>
        <div class="font-medium">${preset.name}</div>
        <div class="text-xs" style="color: var(--color-fg-muted);">${preset.workMinutes}/${preset.breakMinutes}/${preset.longBreakMinutes} min • ${preset.sessionsBeforeLongBreak} sesje</div>
      </div>
      <div class="flex gap-2">
        <button class="btn btn-secondary px-3 py-1 text-sm load-preset" data-id="${preset.id}">Załaduj</button>
        <button class="btn btn-ghost px-3 py-1 text-sm text-red-400 delete-preset" data-id="${preset.id}">🗑️</button>
      </div>
    </div>
  `).join('');

  els.presetsList.querySelectorAll('.load-preset').forEach(btn => {
    btn.addEventListener('click', () => loadPreset(btn.getAttribute('data-id')!));
  });
  els.presetsList.querySelectorAll('.delete-preset').forEach(btn => {
    btn.addEventListener('click', () => deletePreset(btn.getAttribute('data-id')!));
  });
}

function loadPreset(id: string) {
  const preset = state.presets.find(p => p.id === id);
  if (!preset) return;

  state.customTimerSettings!.workMinutes = preset.workMinutes;
  state.customTimerSettings!.breakMinutes = preset.breakMinutes;
  state.customTimerSettings!.longBreakMinutes = preset.longBreakMinutes;
  state.customTimerSettings!.sessionsBeforeLongBreak = preset.sessionsBeforeLongBreak;

  populateSettingsForm();
  state.timeLeft = getModeDuration(state.currentMode);
  state.totalTime = state.timeLeft;
  renderTimer();

  showToast(`Załadowano preset: ${preset.name}`, 'success');
}

function deletePreset(id: string) {
  state.presets = state.presets.filter(p => p.id !== id);
  renderPresetsList();
  showToast(t(state.language, 'toastSettingsSaved'), 'success');
}

function savePreset() {
  const name = els.presetName!.value.trim();
  const work = parseInt(els.presetWork!.value) || 25;
  const breakMin = parseInt(els.presetBreak!.value) || 5;
  const longbreak = parseInt(els.presetLongbreak!.value) || 15;
  const sessions = parseInt(els.presetSessions!.value) || 4;

  if (!name) {
    showToast(t(state.language, 'toastError'), 'error');
    return;
  }

  const newPreset: TimerPreset = {
    id: 'custom-' + Date.now(),
    name,
    workMinutes: work,
    breakMinutes: breakMin,
    longBreakMinutes: longbreak,
    sessionsBeforeLongBreak: sessions,
  };

  state.presets.push(newPreset);
  renderPresetsList();
  hideModal(els.presetModal);
  showToast(t(state.language, 'toastSettingsSaved'), 'success');
}

// ============================================
// DATA EXPORT/IMPORT
// ============================================

function exportJSON() {
  const json = storage.exportData();
  downloadFile(json, 'pomodoro-pixel-backup.json', 'application/json');
  showToast(t(state.language, 'toastDataExported'), 'success');
}

function exportSaveFile() {
  const json = storage.exportSaveFile();
  downloadFile(json, 'pomodoro-pixel-save.pomodoro', 'application/json');
  showToast(t(state.language, 'toastSaveExported'), 'success');
}

function importJSON(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (event) => {
    try {
      await storage.importData(event.target!.result as string);
      location.reload();
    } catch (err) {
      console.error(err);
      showToast(t(state.language, 'toastError'), 'error');
    }
  };
  reader.readAsText(file);
  (e.target as HTMLInputElement).value = '';
}

function importSaveFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (event) => {
    try {
      await storage.importSaveFile(event.target!.result as string);
      location.reload();
    } catch (err) {
      console.error(err);
      showToast(t(state.language, 'toastError'), 'error');
    }
  };
  reader.readAsText(file);
  (e.target as HTMLInputElement).value = '';
}

async function recoverAccount() {
  const code = els.recoveryInput!.value.trim();
  if (!code) return;

  const profile = await storage.recoverProfile(code);
  if (profile) {
    state.profile = profile;
    state.settings = profile.settings;
    state.stats = profile.stats;
    state.badges = [...profile.badges, ...profile.customBadges];

    populateSettingsForm();
    updateStatsDisplay();
    updateQuickStats();
    updateTodaySessions();
    renderBadgesGrid();
    renderTimer();

    hideModal(els.settingsModal);
    showModal(els.recoverySuccessModal);
  } else {
    showToast(t(state.language, 'toastRecoveryFailed'), 'error');
  }
}

async function resetAllData() {
  if (!confirm(t(state.language, 'resetConfirm'))) return;
  if (!confirm('NA PEWNO? To nie da się cofnąć!')) return;

  await storage.resetAll();
  location.reload();
}

// ============================================
// UTILITIES
// ============================================

function showModal(modal: HTMLElement) {
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  // Focus first focusable element
  setTimeout(() => {
    const focusable = modal.querySelector('button, input, select, textarea');
    (focusable as HTMLElement)?.focus();
  }, 100);
}

function hideModal(modal: HTMLElement) {
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}

function showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
  if (!els.toastContainer) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  els.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function copyToClipboard(text: string, label: string) {
  navigator.clipboard.writeText(text).then(() => {
    showToast(`${label} ${t(state.language, 'toastCodeCopied')}`, 'success');
  }).catch(() => {
    showToast(t(state.language, 'toastError'), 'error');
  });
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function updateAllTexts() {
  // Update all translatable texts
  renderTimer();
  renderPresetsList();
  updateQuickStats();
  updateTodaySessions();
  renderBadgesGrid();
  populateSettingsForm();
}

function debounce(fn: Function, ms: number) {
  let timeoutId: number;
  return (...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => fn(...args), ms);
  };
}

// Request notification permission on first interaction
document.addEventListener('click', async () => {
  if ('Notification' in window && Notification.permission === 'default') {
    await Notification.requestPermission();
  }
}, { once: true });

// ============================================
// START APP
// ============================================

init().catch(console.error);

// Export for debugging
(window as any).pomodoroApp = {
  state,
  storage,
  audioEngine,
};